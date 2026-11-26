import { runGaleShapley } from "../gale-shapley.js";

const config = {
  id: 1,
  criteria: {
    gpa: { weight: 0.5, min: 2.0, max: 4 },
    english_score: { weight: 0.5, min: 600, max: 990 },
  },
  tieBreaker: "random",
};

function makeStudent(id, gpa, eng, wishes) {
  return {
    id,
    criteria: { gpa, english_score: eng },
    wishes: wishes.map((destId, i) => ({ rank: i + 1, destinationId: destId })),
  };
}

describe("runGaleShapley", () => {
  test("assigns students to their top wish when capacity allows", () => {
    const dests = [
      { id: 1, capacity: 2, requirements: {} },
      { id: 2, capacity: 2, requirements: {} },
    ];
    const students = [makeStudent(1, 3.5, 800, [1]), makeStudent(2, 3.0, 700, [2])];

    const run = runGaleShapley(students, dests, config, "s1");
    expect(run.results.find((r) => r.userId === 1).destinationId).toBe(1);
    expect(run.results.find((r) => r.userId === 2).destinationId).toBe(2);
  });

  test("rejects ineligible student with explanation", () => {
    const dests = [{ id: 1, capacity: 5, requirements: { english_score: 785 } }];
    const students = [makeStudent(1, 3.0, 650, [1])];

    const run = runGaleShapley(students, dests, config, "s2");
    const result = run.results[0];
    expect(result.destinationId).toBeNull();
    expect(result.explanation).toContain("english_score");
    expect(result.explanation).toContain("refused");
  });

  test("bumps lower-scored student when destination is full", () => {
    const dests = [{ id: 1, capacity: 1, requirements: {} }];
    const students = [makeStudent(1, 3.5, 800, [1]), makeStudent(2, 2.5, 650, [1])];

    const run = runGaleShapley(students, dests, config, "s3");
    const r1 = run.results.find((r) => r.userId === 1);
    const r2 = run.results.find((r) => r.userId === 2);
    expect(r1.destinationId).toBe(1);
    expect(r2.destinationId).toBeNull();
    expect(r2.explanation).toContain("capacity full");
  });

  test("student gets second wish after first is full", () => {
    const dests = [
      { id: 1, capacity: 1, requirements: {} },
      { id: 2, capacity: 1, requirements: {} },
    ];
    const students = [makeStudent(1, 3.5, 800, [1, 2]), makeStudent(2, 3.0, 700, [1, 2])];

    const run = runGaleShapley(students, dests, config, "s4");
    const r1 = run.results.find((r) => r.userId === 1);
    const r2 = run.results.find((r) => r.userId === 2);
    expect(r1.destinationId).toBe(1);
    expect(r2.destinationId).toBe(2);
    expect(r2.assignedRank).toBe(2);
  });

  test("unassigned student when all wishes refused", () => {
    const dests = [{ id: 1, capacity: 1, requirements: { english_score: 900 } }];
    const students = [makeStudent(1, 3.0, 700, [1])];

    const run = runGaleShapley(students, dests, config, "s5");
    const result = run.results[0];
    expect(result.destinationId).toBeNull();
    expect(result.assignedRank).toBeNull();
    expect(result.explanation).toContain("All wishes refused");
  });

  test("each student assigned at most once", () => {
    const dests = [
      { id: 1, capacity: 2, requirements: {} },
      { id: 2, capacity: 2, requirements: {} },
      { id: 3, capacity: 2, requirements: {} },
    ];
    const students = [
      makeStudent(1, 3.5, 800, [1, 2, 3]),
      makeStudent(2, 3.0, 750, [1, 2, 3]),
      makeStudent(3, 2.5, 700, [1, 2, 3]),
      makeStudent(4, 2.0, 650, [1, 2, 3]),
    ];

    const run = runGaleShapley(students, dests, config, "s6");
    const assigned = run.results.filter((r) => r.destinationId != null);
    const ids = assigned.map((r) => r.userId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("does not exceed destination capacity", () => {
    const dests = [{ id: 1, capacity: 2, requirements: {} }];
    const students = [
      makeStudent(1, 3.5, 800, [1]),
      makeStudent(2, 3.0, 750, [1]),
      makeStudent(3, 2.5, 700, [1]),
    ];

    const run = runGaleShapley(students, dests, config, "s7");
    const atDest1 = run.results.filter((r) => r.destinationId === 1);
    expect(atDest1.length).toBeLessThanOrEqual(2);
  });

  test("identical replay with same seed", () => {
    const dests = [
      { id: 1, capacity: 1, requirements: {} },
      { id: 2, capacity: 1, requirements: {} },
    ];
    const students = [makeStudent(1, 3.0, 700, [1, 2]), makeStudent(2, 3.0, 700, [1, 2])];

    const run1 = runGaleShapley(students, dests, config, "replay");
    const run2 = runGaleShapley(students, dests, config, "replay");
    expect(run1.results).toEqual(run2.results);
  });

  test("run includes metadata for replay", () => {
    const dests = [{ id: 1, capacity: 1, requirements: {} }];
    const students = [makeStudent(1, 3.0, 700, [1])];

    const run = runGaleShapley(students, dests, config, "meta");
    expect(run.algorithm).toBe("gale-shapley");
    expect(run.seed).toBe("meta");
    expect(run.configurationId).toBe(1);
    expect(run.studentCount).toBe(1);
    expect(typeof run.durationMs).toBe("number");
  });
});
