import { Router } from "express";
import prisma from "../db.js";
import { requireAdmin, requireOwnerOrAdmin } from "../auth/middleware.js";
import { isPositiveInt } from "../validation.js";

const router = Router();

router.get("/", requireAdmin, async (req, res) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: "student" },
      select: { id: true, email: true, role: true, firstName: true, lastName: true },
      orderBy: { id: "asc" },
    });
    res.json(students);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/profile", requireOwnerOrAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const user = await prisma.user.findFirst({
      where: { id, role: "student" },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        profile: true,
        criteria: { select: { criterion: true, value: true } },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json(user);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/wishes", requireOwnerOrAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const wishes = await prisma.wish.findMany({
      where: { userId: id },
      select: {
        rank: true,
        destinationId: true,
        destination: { select: { name: true, country: true } },
      },
      orderBy: { rank: "asc" },
    });
    res.json(wishes);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id/wishes", requireOwnerOrAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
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
    await prisma.wish.deleteMany({ where: { userId: id } });

    for (const wish of wishes) {
      await prisma.wish.create({
        data: { userId: id, destinationId: wish.destinationId, rank: wish.rank },
      });
    }

    res.json({ message: "Wishes updated" });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/results", requireOwnerOrAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const results = await prisma.allocationResult.findMany({
      where: { userId: id },
      select: {
        destinationId: true,
        destination: { select: { name: true, country: true } },
        assignedRank: true,
        explanation: true,
      },
    });
    res.json(results);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
