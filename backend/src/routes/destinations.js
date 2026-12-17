import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../auth/middleware.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, country, continent, city, language, cost_of_living_eur, capacity, photo_url, photo_credit, description, coordinates FROM destinations ORDER BY name",
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const dest = await pool.query("SELECT * FROM destinations WHERE id = $1", [id]);
    if (dest.rows.length === 0) {
      return res.status(404).json({ error: "Destination not found" });
    }

    const requirements = await pool.query(
      "SELECT criterion, min_value FROM destination_requirements WHERE destination_id = $1",
      [id],
    );

    res.json({
      ...dest.rows[0],
      requirements: requirements.rows,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
