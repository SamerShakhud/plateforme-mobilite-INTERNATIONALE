import { createRng } from "../generator/rng.js";

export function checkEligibility(student, destination, config) {
  const reasons = [];

  for (const [criterion, rule] of Object.entries(config.criteria)) {
    const requirement = destination.requirements?.[criterion];
    const studentValue = student.criteria?.[criterion];

    if (requirement != null && (studentValue == null || studentValue < requirement)) {
      reasons.push({
        criterion,
        required: requirement,
        actual: studentValue ?? null,
      });
    }

    if (rule.min != null && (studentValue == null || studentValue < rule.min)) {
      reasons.push({
        criterion,
        required: rule.min,
        actual: studentValue ?? null,
      });
    }
  }

  return { eligible: reasons.length === 0, reasons };
}

export function computeScore(student, config) {
  let total = 0;

  for (const [criterion, rule] of Object.entries(config.criteria)) {
    const value = student.criteria?.[criterion] ?? 0;
    const max = rule.max ?? 1;
    const normalized = Math.min(value / max, 1);
    total += normalized * rule.weight;
  }

  return parseFloat(total.toFixed(6));
}

export function rankStudents(students, config, seed) {
  const scored = students.map((s) => ({
    student: s,
    score: computeScore(s, config),
  }));

  const rng = config.tieBreaker === "random" && seed ? createRng(seed) : null;

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;

    if (config.tieBreaker === "random" && rng) {
      return rng.next() - 0.5;
    }

    if (config.tieBreaker && config.tieBreaker !== "random") {
      const criterion = config.tieBreaker;
      const aVal = a.student.criteria?.[criterion] ?? 0;
      const bVal = b.student.criteria?.[criterion] ?? 0;
      return bVal - aVal;
    }

    return a.student.id - b.student.id;
  });

  return scored;
}
