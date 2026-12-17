import { Router } from "express";
import pool from "../db.js";
import { requireAdmin } from "../auth/middleware.js";
import { isNonEmptyString } from "../validation.js";

const router = Router();

router.get("/", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, criteria, tie_breaker, created_at FROM configurations ORDER BY created_at DESC",
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM configurations WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Configuration not found" });
    }
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  const { name, criteria, tieBreaker } = req.body;

  if (!isNonEmptyString(name)) {
    return res.status(400).json({ error: "Name is required" });
  }
  if (!criteria || typeof criteria !== "object") {
    return res.status(400).json({ error: "Criteria object is required" });
  }

  const tb = tieBreaker || "random";

  try {
    const result = await pool.query(
      "INSERT INTO configurations (name, created_by, criteria, tie_breaker) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, req.session.user.id, JSON.stringify(criteria), tb],
    );
    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, criteria, tieBreaker } = req.body;

  if (!isNonEmptyString(name)) {
    return res.status(400).json({ error: "Name is required" });
  }
  if (!criteria || typeof criteria !== "object") {
    return res.status(400).json({ error: "Criteria object is required" });
  }

  const tb = tieBreaker || "random";

  try {
    const result = await pool.query(
      "UPDATE configurations SET name = $1, criteria = $2, tie_breaker = $3 WHERE id = $4 RETURNING *",
      [name, JSON.stringify(criteria), tb, id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Configuration not found" });
    }
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
