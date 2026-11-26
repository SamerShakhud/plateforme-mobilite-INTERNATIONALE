import { checkEligibility, computeScore } from "./rules.js";

export function runGaleShapley(students, destinations, config, seed) {
  const startTime = Date.now();

  const destMap = new Map();
  for (const dest of destinations) {
    destMap.set(dest.id, {
      ...dest,
      accepted: [],
    });
  }

  const proposals = new Map();
  for (const student of students) {
    proposals.set(student.id, {
      student,
      score: computeScore(student, config),
      wishIndex: 0,
      assigned: false,
      rejections: [],
    });
  }

  const free = [...students.map((s) => s.id)];

  while (free.length > 0) {
    const studentId = free.shift();
    const entry = proposals.get(studentId);

    if (entry.wishIndex >= entry.student.wishes.length) {
      continue;
    }

    const wish = entry.student.wishes[entry.wishIndex];
    const dest = destMap.get(wish.destinationId);
    entry.wishIndex++;

    if (!dest) {
      entry.rejections.push({
        rank: wish.rank,
        reason: "destination not found",
      });
      free.push(studentId);
      continue;
    }

    const eligibility = checkEligibility(entry.student, dest, config);
    if (!eligibility.eligible) {
      const reasons = eligibility.reasons
        .map((r) => `${r.criterion} ${r.actual ?? "missing"} below ${r.required}`)
        .join(", ");
      entry.rejections.push({
        rank: wish.rank,
        reason: reasons,
      });
      free.push(studentId);
      continue;
    }

    dest.accepted.push(studentId);

    if (dest.accepted.length <= dest.capacity) {
      entry.assigned = true;
    } else {
      const scores = dest.accepted.map((id) => ({
        id,
        score: proposals.get(id).score,
      }));
      scores.sort((a, b) => b.score - a.score);

      const rejected = scores.slice(dest.capacity);
      dest.accepted = scores.slice(0, dest.capacity).map((s) => s.id);

      for (const r of rejected) {
        const rejEntry = proposals.get(r.id);
        rejEntry.assigned = false;
        rejEntry.rejections.push({
          rank: rejEntry.student.wishes.find((w) => w.destinationId === dest.id).rank,
          reason: `capacity full, outranked`,
        });
        free.push(r.id);
      }

      if (dest.accepted.includes(studentId)) {
        entry.assigned = true;
      }
    }
  }

  const results = [];
  for (const entry of proposals.values()) {
    if (entry.assigned) {
      const assignedDest = findAssignedDest(entry.student.id, destMap);
      const wish = entry.student.wishes.find((w) => w.destinationId === assignedDest);
      results.push({
        userId: entry.student.id,
        destinationId: assignedDest,
        assignedRank: wish.rank,
        explanation: buildExplanation(entry, wish.rank),
      });
    } else {
      results.push({
        userId: entry.student.id,
        destinationId: null,
        assignedRank: null,
        explanation: buildExplanation(entry, null),
      });
    }
  }

  return {
    algorithm: "gale-shapley",
    seed,
    configurationId: config.id ?? null,
    studentCount: students.length,
    durationMs: Date.now() - startTime,
    results,
  };
}

function findAssignedDest(studentId, destMap) {
  for (const [destId, dest] of destMap) {
    if (dest.accepted.includes(studentId)) {
      return destId;
    }
  }
  return null;
}

function buildExplanation(entry, assignedRank) {
  const parts = [];

  for (const rej of entry.rejections) {
    parts.push(`Wish ${rej.rank} refused: ${rej.reason}.`);
  }

  if (assignedRank != null) {
    parts.push(`Assigned to wish ${assignedRank}.`);
  } else if (entry.rejections.length > 0) {
    parts.push("All wishes refused.");
  } else {
    parts.push("No wishes submitted.");
  }

  return parts.join(" ");
}
