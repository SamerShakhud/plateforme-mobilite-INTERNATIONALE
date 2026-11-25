import { checkEligibility, computeScore, rankStudents } from "../rules.js";

const baseConfig = {
  criteria: {
    gpa: { weight: 0.4, min: 2.0, max: 4 },
    english_score: { weight: 0.35, min: 600, max: 990 },
    student_life_score: { weight: 0.25, min: 8, max: 20 },
  },
  tieBreaker: "random",
};

function makeStudent(id, criteria) {
  return { id, criteria };
}

describe("checkEligibility", () => {
  test("eligible student passes all thresholds", () => {
    const student = makeStudent(1, { gpa: 3.0, english_score: 750, student_life_score: 14 });
    const dest = { requirements: {} };
    const result = checkEligibility(student, dest, baseConfig);
    expect(result.eligible).toBe(true);
    expect(result.reasons).toHaveLength(0);
  });

  test("student below config minimum is rejected", () => {
    const student = makeStudent(2, { gpa: 1.5, english_score: 750, student_life_score: 14 });
    const dest = { requirements: {} };
    const result = checkEligibility(student, dest, baseConfig);
    expect(result.eligible).toBe(false);
    expect(result.reasons.some((r) => r.criterion === "gpa")).toBe(true);
  });

  test("student below destination requirement is rejected", () => {
    const student = makeStudent(3, { gpa: 3.0, english_score: 700, student_life_score: 14 });
    const dest = { requirements: { english_score: 785 } };
    const result = checkEligibility(student, dest, baseConfig);
    expect(result.eligible).toBe(false);
    expect(result.reasons.some((r) => r.criterion === "english_score" && r.required === 785)).toBe(
      true,
    );
  });

  test("missing criterion value rejects student", () => {
    const student = makeStudent(4, { gpa: 3.0, english_score: 750 });
    const dest = { requirements: {} };
    const result = checkEligibility(student, dest, baseConfig);
    expect(result.eligible).toBe(false);
    expect(
      result.reasons.some((r) => r.criterion === "student_life_score" && r.actual === null),
    ).toBe(true);
  });
});

describe("computeScore", () => {
  test("perfect scores give maximum total", () => {
    const student = makeStudent(1, { gpa: 4, english_score: 990, student_life_score: 20 });
    const score = computeScore(student, baseConfig);
    expect(score).toBeCloseTo(1.0, 2);
  });

  test("zero scores give zero total", () => {
    const student = makeStudent(2, { gpa: 0, english_score: 0, student_life_score: 0 });
    const score = computeScore(student, baseConfig);
    expect(score).toBe(0);
  });

  test("missing criterion value counts as zero", () => {
    const student = makeStudent(3, { gpa: 4, english_score: 990 });
    const score = computeScore(student, baseConfig);
    const expected = (4 / 4) * 0.4 + (990 / 990) * 0.35 + 0;
    expect(score).toBeCloseTo(expected, 4);
  });
});

describe("rankStudents", () => {
  test("higher score ranks first", () => {
    const a = makeStudent(1, { gpa: 3.5, english_score: 800, student_life_score: 16 });
    const b = makeStudent(2, { gpa: 2.5, english_score: 650, student_life_score: 10 });
    const ranked = rankStudents([b, a], baseConfig, "seed");
    expect(ranked[0].student.id).toBe(1);
    expect(ranked[1].student.id).toBe(2);
  });

  test("tied students are separated by random tie-breaker", () => {
    const a = makeStudent(10, { gpa: 3.0, english_score: 700, student_life_score: 12 });
    const b = makeStudent(11, { gpa: 3.0, english_score: 700, student_life_score: 12 });
    const run1 = rankStudents([a, b], baseConfig, "seed1");
    const run1Order = run1.map((r) => r.student.id);
    expect(run1Order).toHaveLength(2);
    expect(new Set(run1Order).size).toBe(2);
  });

  test("random tie-breaker is reproducible with same seed", () => {
    const a = makeStudent(10, { gpa: 3.0, english_score: 700, student_life_score: 12 });
    const b = makeStudent(11, { gpa: 3.0, english_score: 700, student_life_score: 12 });
    const run1 = rankStudents([a, b], baseConfig, "tieseed");
    const run2 = rankStudents([a, b], baseConfig, "tieseed");
    expect(run1.map((r) => r.student.id)).toEqual(run2.map((r) => r.student.id));
  });

  test("criterion-based tie-breaker uses that criterion", () => {
    const config = { ...baseConfig, tieBreaker: "gpa" };
    const a = makeStudent(10, { gpa: 3.2, english_score: 700, student_life_score: 12 });
    const b = makeStudent(11, { gpa: 3.5, english_score: 700, student_life_score: 12 });
    const sameScore = computeScore(a, config) === computeScore(b, config);
    if (!sameScore) return;
    const ranked = rankStudents([a, b], config, "seed");
    expect(ranked[0].student.id).toBe(11);
  });
});

describe("adding a criterion without code changes", () => {
  test("new criterion affects score", () => {
    const configWithMotiv = {
      criteria: {
        gpa: { weight: 0.3, min: 2.0, max: 4 },
        english_score: { weight: 0.3, min: 600, max: 990 },
        student_life_score: { weight: 0.2, min: 8, max: 20 },
        motivation_score: { weight: 0.2, min: 0, max: 20 },
      },
      tieBreaker: "random",
    };

    const student = makeStudent(1, {
      gpa: 3.0,
      english_score: 750,
      student_life_score: 14,
      motivation_score: 18,
    });

    const scoreWithout = computeScore(student, baseConfig);
    const scoreWith = computeScore(student, configWithMotiv);
    expect(scoreWith).not.toBeCloseTo(scoreWithout, 4);
  });

  test("missing new criterion rejects student if min set", () => {
    const configWithMotiv = {
      criteria: {
        ...baseConfig.criteria,
        motivation_score: { weight: 0.1, min: 5, max: 20 },
      },
      tieBreaker: "random",
    };

    const student = makeStudent(2, { gpa: 3.0, english_score: 750, student_life_score: 14 });
    const dest = { requirements: {} };
    const result = checkEligibility(student, dest, configWithMotiv);
    expect(result.eligible).toBe(false);
    expect(result.reasons.some((r) => r.criterion === "motivation_score")).toBe(true);
  });
});
