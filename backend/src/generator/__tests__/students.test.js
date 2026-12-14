import { generateStudents, SCENARIOS } from "../students.js";

const DEST_IDS = Array.from({ length: 50 }, (_, i) => i + 1);

describe("generateStudents", () => {
  test("reproducibility: same seed gives identical output", () => {
    const a = generateStudents(100, DEST_IDS, "repro-seed");
    const b = generateStudents(100, DEST_IDS, "repro-seed");
    expect(a).toEqual(b);
  });

  test("different seeds give different output", () => {
    const a = generateStudents(50, DEST_IDS, "seed-a");
    const b = generateStudents(50, DEST_IDS, "seed-b");
    expect(a).not.toEqual(b);
  });

  test("GPA is between 0 and 4", () => {
    const students = generateStudents(1000, DEST_IDS, "bounds-gpa");
    for (const s of students) {
      expect(s.gpa).toBeGreaterThanOrEqual(0);
      expect(s.gpa).toBeLessThanOrEqual(4);
    }
  });

  test("TOEIC score is between 10 and 990, multiple of 5", () => {
    const students = generateStudents(1000, DEST_IDS, "bounds-eng");
    for (const s of students) {
      if (s.englishTest === "toeic") {
        expect(s.englishScore).toBeGreaterThanOrEqual(10);
        expect(s.englishScore).toBeLessThanOrEqual(990);
        expect(s.englishScore % 5).toBe(0);
      }
    }
  });

  test("IELTS score is between 1 and 9", () => {
    const students = generateStudents(1000, DEST_IDS, "bounds-ielts");
    for (const s of students) {
      if (s.englishTest === "ielts") {
        expect(s.englishScore).toBeGreaterThanOrEqual(1);
        expect(s.englishScore).toBeLessThanOrEqual(9);
      }
    }
  });

  test("student life score is between 0 and 20", () => {
    const students = generateStudents(1000, DEST_IDS, "bounds-life");
    for (const s of students) {
      expect(s.studentLifeScore).toBeGreaterThanOrEqual(0);
      expect(s.studentLifeScore).toBeLessThanOrEqual(20);
    }
  });

  test("each student has exactly 5 distinct wishes with ranks 1-5", () => {
    const students = generateStudents(1000, DEST_IDS, "wishes-valid");
    for (const s of students) {
      expect(s.wishes).toHaveLength(5);
      const ranks = s.wishes.map((w) => w.rank);
      expect(ranks).toEqual([1, 2, 3, 4, 5]);
      const destIds = s.wishes.map((w) => w.destinationId);
      expect(new Set(destIds).size).toBe(5);
      for (const id of destIds) {
        expect(DEST_IDS).toContain(id);
      }
    }
  });

  test("1000-student cohort generates without error", () => {
    const students = generateStudents(1000, DEST_IDS, "big-cohort");
    expect(students).toHaveLength(1000);
  });

  test("oversubscribed scenario concentrates first wishes", () => {
    const students = generateStudents(200, DEST_IDS, "hot", SCENARIOS.oversubscribed);
    const hotIds = new Set(DEST_IDS.slice(0, 5));
    const hotFirstWishes = students.filter((s) => hotIds.has(s.wishes[0].destinationId)).length;
    expect(hotFirstWishes).toBeGreaterThan(students.length * 0.3);
  });

  test("weakEnglish scenario lowers english scores", () => {
    const normal = generateStudents(500, DEST_IDS, "cmp", SCENARIOS.default);
    const weak = generateStudents(500, DEST_IDS, "cmp", SCENARIOS.weakEnglish);
    const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const normalToeic = normal.filter((s) => s.englishTest === "toeic").map((s) => s.englishScore);
    const weakToeic = weak.filter((s) => s.englishTest === "toeic").map((s) => s.englishScore);
    if (normalToeic.length > 0 && weakToeic.length > 0) {
      expect(avg(weakToeic)).toBeLessThan(avg(normalToeic));
    }
  });
});
