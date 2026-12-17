import { Router } from "express";
import prisma from "../db.js";
import { requireAdmin } from "../auth/middleware.js";
import { isNonEmptyString } from "../validation.js";

const router = Router();

router.get("/", requireAdmin, async (req, res) => {
  try {
    const configs = await prisma.configuration.findMany({
      select: { id: true, name: true, criteria: true, tieBreaker: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(configs);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const config = await prisma.configuration.findUnique({ where: { id } });
    if (!config) {
      return res.status(404).json({ error: "Configuration not found" });
    }
    res.json(config);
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

  try {
    const config = await prisma.configuration.create({
      data: {
        name,
        createdBy: req.session.user.id,
        criteria,
        tieBreaker: tieBreaker || "random",
      },
    });
    res.status(201).json(config);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, criteria, tieBreaker } = req.body;

  if (!isNonEmptyString(name)) {
    return res.status(400).json({ error: "Name is required" });
  }
  if (!criteria || typeof criteria !== "object") {
    return res.status(400).json({ error: "Criteria object is required" });
  }

  try {
    const existing = await prisma.configuration.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: "Configuration not found" });
    }

    const config = await prisma.configuration.update({
      where: { id },
      data: { name, criteria, tieBreaker: tieBreaker || "random" },
    });
    res.json(config);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
