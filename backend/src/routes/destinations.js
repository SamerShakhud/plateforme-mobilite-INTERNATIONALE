import { Router } from "express";
import prisma from "../db.js";
import { requireAuth } from "../auth/middleware.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const destinations = await prisma.destination.findMany({
      orderBy: { name: "asc" },
    });
    res.json(destinations);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const dest = await prisma.destination.findUnique({
      where: { id },
      include: {
        requirements: { select: { criterion: true, minValue: true } },
      },
    });

    if (!dest) {
      return res.status(404).json({ error: "Destination not found" });
    }

    res.json(dest);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
