import { Router } from "express";
import pool from "../db.js";
import { requireAdmin, requireOwnerOrAdmin } from "../auth/middleware.js";
import { isPositiveInt } from "../validation.js";

const router = Router();

router.get("/", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, email, role, first_name, last_name FROM users WHERE role = 'student' ORDER BY id",
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/profile", requireOwnerOrAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const user = await pool.query(
      "SELECT id, email, first_name, last_name FROM users WHERE id = $1 AND role = 'student'",
      [id],
    );
    if (user.rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    const profile = await pool.query("SELECT * FROM student_profiles WHERE user_id = $1", [id]);

    const criteria = await pool.query(
      "SELECT criterion, value FROM student_criteria WHERE user_id = $1",
      [id],
    );

    res.json({
      ...user.rows[0],
      profile: profile.rows[0] || null,
      criteria: criteria.rows,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/wishes", requireOwnerOrAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "SELECT w.rank, w.destination_id, d.name, d.country FROM wishes w JOIN destinations d ON d.id = w.destination_id WHERE w.user_id = $1 ORDER BY w.rank",
      [id],
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id/wishes", requireOwnerOrAdmin, async (req, res) => {
  const { id } = req.params;
  const { wishes } = req.body;

  if (!Array.isArray(wishes) || wishes.length === 0 || wishes.length > 5) {
    return res.status(400).json({ error: "Wishes must be an array of 1 to 5 items" });
  }

  for (const wish of wishes) {
    if (!isPositiveInt(wish.destinationId) || !isPositiveInt(wish.rank) || wish.rank > 5) {
      return res
        .status(400)
        .json({ error: "Each wish needs a valid destinationId and rank (1-5)" });
    }
  }

  try {
    await pool.query("DELETE FROM wishes WHERE user_id = $1", [id]);

    for (const wish of wishes) {
      await pool.query("INSERT INTO wishes (user_id, destination_id, rank) VALUES ($1, $2, $3)", [
        id,
        wish.destinationId,
        wish.rank,
      ]);
    }

    res.json({ message: "Wishes updated" });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/results", requireOwnerOrAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "SELECT ar.destination_id, d.name, d.country, ar.assigned_rank, ar.explanation FROM allocation_results ar LEFT JOIN destinations d ON d.id = ar.destination_id WHERE ar.user_id = $1",
      [id],
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
