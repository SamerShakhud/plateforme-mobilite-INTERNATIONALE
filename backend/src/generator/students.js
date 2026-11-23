import { createRng } from "./rng.js";

export function generateStudents(count, seed) {
  const rng = createRng(seed);
  const students = [];

  for (let i = 0; i < count; i++) {
    const englishTest = rng.pick(["toeic", "ielts"]);
    students.push({
      id: i + 1,
      gpa: generateGpa(rng),
      englishTest,
      englishScore: generateEnglishScore(rng, englishTest),
      studentLifeScore: generateLifeScore(rng),
    });
  }

  return students;
}

function generateGpa(rng) {
  const mean = 2.8;
  const spread = 0.6;
  const raw = mean + (rng.next() + rng.next() + rng.next() - 1.5) * spread;
  return parseFloat(Math.min(4, Math.max(0, raw)).toFixed(2));
}

function generateEnglishScore(rng, test) {
  if (test === "toeic") {
    const mean = 720;
    const spread = 120;
    const raw = mean + (rng.next() + rng.next() + rng.next() - 1.5) * spread;
    return Math.round(Math.min(990, Math.max(10, raw)) / 5) * 5;
  }
  const mean = 6.0;
  const spread = 1.2;
  const raw = mean + (rng.next() + rng.next() + rng.next() - 1.5) * spread;
  return parseFloat(Math.min(9, Math.max(1, raw)).toFixed(1));
}

function generateLifeScore(rng) {
  const mean = 12;
  const spread = 4;
  const raw = mean + (rng.next() + rng.next() + rng.next() - 1.5) * spread;
  return parseFloat(Math.min(20, Math.max(0, raw)).toFixed(2));
}
