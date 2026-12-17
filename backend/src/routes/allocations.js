import { Router } from "express";
import prisma from "../db.js";
import { requireAdmin } from "../auth/middleware.js";
import { isNonEmptyString } from "../validation.js";
import { runGaleShapley } from "../engine/gale-shapley.js";

const router = Router();

async function loadStudents() {
  const users = await prisma.user.findMany({
    where: { role: "student" },
    select: {
      id: true,
      criteria: { select: { criterion: true, value: true } },
      wishes: { select: { destinationId: true, rank: true }, orderBy: { rank: "asc" } },
    },
  });

  return users.map((u) => {
    const criteriaObj = {};
    for (const c of u.criteria) {
      criteriaObj[c.criterion] = parseFloat(c.value);
    }
    return {
      id: u.id,
      criteria: criteriaObj,
      wishes: u.wishes.map((w) => ({ destinationId: w.destinationId, rank: w.rank })),
    };
  });
}

async function loadDestinations() {
  const dests = await prisma.destination.findMany({
    select: {
      id: true,
      name: true,
      capacity: true,
      requirements: { select: { criterion: true, minValue: true } },
    },
  });

  return dests.map((d) => {
    const requirements = {};
    for (const r of d.requirements) {
      requirements[r.criterion] = parseFloat(r.minValue);
    }
    return { id: d.id, name: d.name, capacity: d.capacity, requirements };
  });
}

async function runAllocation(configurationId, algorithm, seed) {
  const config = await prisma.configuration.findUnique({ where: { id: configurationId } });
  if (!config) {
    return { error: "Configuration not found", status: 404 };
  }

  const students = await loadStudents();
  const destinations = await loadDestinations();

  const run = await prisma.allocationRun.create({
    data: { configurationId, algorithm, seed, studentCount: students.length },
  });

  let output;
  if (algorithm === "gale-shapley") {
    output = runGaleShapley(students, destinations, config, seed);
  } else {
    return { error: "Greedy algorithm not implemented yet", status: 400 };
  }

  for (const result of output.results) {
    await prisma.allocationResult.create({
      data: {
        runId: run.id,
        userId: result.userId,
        destinationId: result.destinationId,
        assignedRank: result.assignedRank,
        explanation: result.explanation,
      },
    });
  }

  await prisma.allocationRun.update({
    where: { id: run.id },
    data: { status: "completed", finishedAt: new Date() },
  });

  return {
    runId: run.id,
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
    const runs = await prisma.allocationRun.findMany({
      orderBy: { startedAt: "desc" },
    });
    res.json(runs);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const run = await prisma.allocationRun.findUnique({
      where: { id },
      include: {
        results: {
          select: {
            userId: true,
            destinationId: true,
            destination: { select: { name: true } },
            assignedRank: true,
            explanation: true,
          },
        },
      },
    });

    if (!run) {
      return res.status(404).json({ error: "Allocation run not found" });
    }

    res.json(run);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/replay", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const original = await prisma.allocationRun.findUnique({ where: { id } });
    if (!original) {
      return res.status(404).json({ error: "Original run not found" });
    }

    const result = await runAllocation(original.configurationId, original.algorithm, original.seed);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.status(201).json(result);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
