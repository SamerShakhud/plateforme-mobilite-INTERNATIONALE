import { Router } from "express";
import pool from "../db.js";
import { requireAdmin } from "../auth/middleware.js";
import { isNonEmptyString } from "../validation.js";
import { runGaleShapley } from "../engine/gale-shapley.js";

const router = Router();

async function loadStudents() {
  const users = await pool.query("SELECT id FROM users WHERE role = 'student'");

  const students = [];
  for (const user of users.rows) {
    const criteria = await pool.query(
      "SELECT criterion, value FROM student_criteria WHERE user_id = $1",
      [user.id],
    );
    const wishes = await pool.query(
      "SELECT destination_id, rank FROM wishes WHERE user_id = $1 ORDER BY rank",
      [user.id],
    );

    const criteriaObj = {};
    for (const c of criteria.rows) {
      criteriaObj[c.criterion] = parseFloat(c.value);
    }

    students.push({
      id: user.id,
      criteria: criteriaObj,
      wishes: wishes.rows.map((w) => ({
        destinationId: w.destination_id,
        rank: w.rank,
      })),
    });
  }
  return students;
}

async function loadDestinations() {
  const dests = await pool.query("SELECT id, name, capacity FROM destinations");

  const destinations = [];
  for (const dest of dests.rows) {
    const reqs = await pool.query(
      "SELECT criterion, min_value FROM destination_requirements WHERE destination_id = $1",
      [dest.id],
    );

    const requirements = {};
    for (const r of reqs.rows) {
      requirements[r.criterion] = parseFloat(r.min_value);
    }

    destinations.push({
      id: dest.id,
      name: dest.name,
      capacity: dest.capacity,
      requirements,
    });
  }
  return destinations;
}

async function runAllocation(configurationId, algorithm, seed) {
  const configResult = await pool.query("SELECT * FROM configurations WHERE id = $1", [
    configurationId,
  ]);
  if (configResult.rows.length === 0) {
    return { error: "Configuration not found", status: 404 };
  }
  const config = configResult.rows[0];

  const students = await loadStudents();
  const destinations = await loadDestinations();

  const run = await pool.query(
    "INSERT INTO allocation_runs (configuration_id, algorithm, seed, student_count) VALUES ($1, $2, $3, $4) RETURNING *",
    [configurationId, algorithm, seed, students.length],
  );
  const runId = run.rows[0].id;

  let output;
  if (algorithm === "gale-shapley") {
    output = runGaleShapley(students, destinations, config, seed);
  } else {
    return { error: "Greedy algorithm not implemented yet", status: 400 };
  }

  for (const result of output.results) {
    await pool.query(
      "INSERT INTO allocation_results (run_id, user_id, destination_id, assigned_rank, explanation) VALUES ($1, $2, $3, $4, $5)",
      [runId, result.userId, result.destinationId, result.assignedRank, result.explanation],
    );
  }

  await pool.query(
    "UPDATE allocation_runs SET status = 'completed', finished_at = now() WHERE id = $1",
    [runId],
  );

  return {
    runId,
    algorithm,
    seed,
    studentCount: output.studentCount,
    durationMs: output.durationMs,
    results: output.results,
  };
}

router.post("/", requireAdmin, async (req, res) => {
  const { configurationId, algorithm, seed } = req.body;

  if (!configurationId) {
    return res.status(400).json({ error: "configurationId is required" });
  }
  if (!algorithm || !["gale-shapley", "greedy"].includes(algorithm)) {
    return res.status(400).json({ error: "algorithm must be gale-shapley or greedy" });
  }
  if (!isNonEmptyString(seed)) {
    return res.status(400).json({ error: "seed is required" });
  }

  try {
    const result = await runAllocation(configurationId, algorithm, seed);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.status(201).json(result);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, configuration_id, algorithm, seed, student_count, started_at, finished_at, status FROM allocation_runs ORDER BY started_at DESC",
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const run = await pool.query("SELECT * FROM allocation_runs WHERE id = $1", [id]);
    if (run.rows.length === 0) {
      return res.status(404).json({ error: "Allocation run not found" });
    }

    const results = await pool.query(
      "SELECT ar.user_id, ar.destination_id, d.name AS destination_name, ar.assigned_rank, ar.explanation FROM allocation_results ar LEFT JOIN destinations d ON d.id = ar.destination_id WHERE ar.run_id = $1",
      [id],
    );

    res.json({
      ...run.rows[0],
      results: results.rows,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/replay", requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const original = await pool.query("SELECT * FROM allocation_runs WHERE id = $1", [id]);
    if (original.rows.length === 0) {
      return res.status(404).json({ error: "Original run not found" });
    }

    const prev = original.rows[0];
    const result = await runAllocation(prev.configuration_id, prev.algorithm, prev.seed);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.status(201).json(result);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
