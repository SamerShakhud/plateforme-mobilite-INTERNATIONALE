import { createRng } from "./rng.js";

export const SCENARIOS = {
  default: {},
  oversubscribed: { hotDestinations: 5, hotWeight: 0.6 },
  weakEnglish: { englishMeanShift: -200, ieltsMeanShift: -1.5 },
};

export function generateStudents(count, destinationIds, seed, scenario = {}) {
  const rng = createRng(seed);
  const students = [];

  for (let i = 0; i < count; i++) {
    const englishTest = rng.pick(["toeic", "ielts"]);
    students.push({
      id: i + 1,
      gpa: generateGpa(rng),
      englishTest,
      englishScore: generateEnglishScore(rng, englishTest, scenario),
      studentLifeScore: generateLifeScore(rng),
      wishes: generateWishes(rng, destinationIds, scenario),
    });
  }

  return students;
}

function generateWishes(rng, destinationIds, scenario) {
  const { hotDestinations = 0, hotWeight = 0 } = scenario;

  if (hotDestinations > 0 && rng.next() < hotWeight) {
    const hot = destinationIds.slice(0, hotDestinations);
    const rest = rng.shuffle(destinationIds.slice(hotDestinations));
    const first = rng.pick(hot);
    const filler = rest.filter((id) => id !== first).slice(0, 4);
    return [first, ...filler].map((destinationId, i) => ({
      rank: i + 1,
      destinationId,
    }));
  }

  const shuffled = rng.shuffle(destinationIds);
  return shuffled.slice(0, 5).map((destinationId, i) => ({
    rank: i + 1,
    destinationId,
  }));
}

function generateGpa(rng) {
  const mean = 2.8;
  const spread = 0.6;
  const raw = mean + (rng.next() + rng.next() + rng.next() - 1.5) * spread;
  return parseFloat(Math.min(4, Math.max(0, raw)).toFixed(2));
}

function generateEnglishScore(rng, test, scenario) {
  if (test === "toeic") {
    const mean = 720 + (scenario.englishMeanShift || 0);
    const spread = 120;
    const raw = mean + (rng.next() + rng.next() + rng.next() - 1.5) * spread;
    return Math.round(Math.min(990, Math.max(10, raw)) / 5) * 5;
  }
  const mean = 6.0 + (scenario.ieltsMeanShift || 0);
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
