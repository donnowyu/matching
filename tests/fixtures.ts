/**
 * Named test fixtures — small cast of distinct souls used across the suite.
 * These should read like *people*, not test rows.
 */

import type { VibeProfile } from "../src/types";

/** Build an embedding vector by repeating a small pattern to length 16. */
function embed(pattern: readonly number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < 16; i++) out.push(pattern[i % pattern.length] ?? 0);
  return out;
}

export const veganVibhuti: VibeProfile = {
  userId: "u_vibhuti",
  ideologies: {
    spirituality: 0.85,
    sustainability: 0.95,
    family: 0.6,
    career: 0.4,
    adventure: 0.55,
    creativity: 0.7,
    politics: -0.4,
    introversion: 0.7,
    compassion: 0.95,
    discipline: 0.7,
  },
  values: ["compassion", "stewardship", "kindness", "presence", "humility"],
  passions: ["yoga", "meditation", "cooking", "gardening", "philosophy"],
  diet: "vegan",
  loveLanguage: "service",
  seeking: ["friendship", "community"],
  prompts: [
    {
      questionId: "what_makes_you_alive",
      question: "What makes you feel most alive?",
      answer:
        "the smell of wet earth after the first monsoon rain, and the way the dogs at the temple stretch in it.",
    },
  ],
  manifesto: "live softly, eat plants, leave less.",
  embedding: embed([0.9, 0.7, 0.2, 0.1, 0.85]),
};

export const veganAmal: VibeProfile = {
  userId: "u_amal",
  ideologies: {
    spirituality: 0.8,
    sustainability: 0.9,
    family: 0.55,
    career: 0.45,
    adventure: 0.5,
    creativity: 0.65,
    politics: -0.35,
    introversion: 0.65,
    compassion: 0.9,
    discipline: 0.7,
  },
  values: ["compassion", "stewardship", "humility", "kindness", "gratitude"],
  passions: ["yoga", "meditation", "cooking", "gardening", "reading"],
  diet: "vegan",
  loveLanguage: "service",
  seeking: ["friendship", "relationship", "community"],
  prompts: [
    {
      questionId: "what_makes_you_alive",
      question: "What makes you feel most alive?",
      answer:
        "the slow morning ritual: tea, the cats, the light moving across the kitchen wall.",
    },
  ],
  manifesto: "the small daily kindness is the whole thing.",
  embedding: embed([0.88, 0.72, 0.25, 0.12, 0.82]),
};

export const wandererArjun: VibeProfile = {
  userId: "u_arjun",
  ideologies: {
    spirituality: 0.4,
    sustainability: 0.55,
    family: 0.3,
    career: 0.55,
    adventure: 0.95,
    creativity: 0.7,
    politics: 0.1,
    introversion: 0.25,
    compassion: 0.6,
    discipline: 0.4,
  },
  values: ["freedom", "curiosity", "courage", "playfulness"],
  passions: ["travel", "languages", "photography", "hiking", "surfing"],
  diet: "omnivore",
  loveLanguage: "time",
  seeking: ["friendship", "relationship"],
  prompts: [
    {
      questionId: "perfect_sunday",
      question: "Describe a perfect Sunday.",
      answer: "lost in a city i can't pronounce, finding the one quiet park.",
    },
  ],
  embedding: embed([0.2, 0.8, 0.9, 0.3, 0.4]),
};

export const wandererLina: VibeProfile = {
  userId: "u_lina",
  ideologies: {
    spirituality: 0.45,
    sustainability: 0.6,
    family: 0.35,
    career: 0.5,
    adventure: 0.9,
    creativity: 0.75,
    politics: 0.15,
    introversion: 0.3,
    compassion: 0.65,
    discipline: 0.45,
  },
  values: ["freedom", "curiosity", "courage"],
  passions: ["travel", "languages", "photography", "hiking", "music"],
  diet: "omnivore",
  loveLanguage: "time",
  seeking: ["friendship", "relationship"],
  prompts: [
    {
      questionId: "perfect_sunday",
      question: "Describe a perfect Sunday.",
      answer: "a long bus ride, a strange snack, finishing a book on a strange bench.",
    },
  ],
  embedding: embed([0.22, 0.78, 0.88, 0.32, 0.42]),
};

export const builderMei: VibeProfile = {
  userId: "u_mei",
  ideologies: {
    spirituality: 0.3,
    sustainability: 0.5,
    family: 0.5,
    career: 0.95,
    adventure: 0.55,
    creativity: 0.85,
    politics: 0.0,
    introversion: 0.55,
    compassion: 0.55,
    discipline: 0.9,
  },
  values: ["growth", "discipline", "courage", "integrity"],
  passions: ["startups", "tech", "design", "running"],
  diet: "omnivore",
  loveLanguage: "words",
  seeking: ["friendship", "relationship"],
  prompts: [
    {
      questionId: "growing_into",
      question: "Who are you growing into?",
      answer: "someone who ships and stays kind while doing it.",
    },
  ],
  embedding: embed([0.4, 0.3, 0.2, 0.9, 0.7]),
};

export const builderRavi: VibeProfile = {
  userId: "u_ravi",
  ideologies: {
    spirituality: 0.35,
    sustainability: 0.45,
    family: 0.45,
    career: 0.9,
    adventure: 0.5,
    creativity: 0.8,
    politics: 0.05,
    introversion: 0.5,
    compassion: 0.5,
    discipline: 0.85,
  },
  values: ["growth", "discipline", "integrity", "courage"],
  passions: ["startups", "tech", "design", "cycling"],
  diet: "omnivore",
  loveLanguage: "words",
  seeking: ["friendship", "relationship"],
  prompts: [
    {
      questionId: "growing_into",
      question: "Who are you growing into?",
      answer: "less reactive, more patient. shipping less, listening more.",
    },
  ],
  embedding: embed([0.42, 0.32, 0.22, 0.88, 0.72]),
};

export const introvertPoetSam: VibeProfile = {
  userId: "u_sam",
  ideologies: {
    spirituality: 0.7,
    sustainability: 0.7,
    family: 0.5,
    career: 0.3,
    adventure: 0.3,
    creativity: 0.9,
    politics: -0.3,
    introversion: 0.95,
    compassion: 0.85,
    discipline: 0.55,
  },
  values: ["presence", "vulnerability", "wisdom", "humility", "honesty"],
  passions: ["poetry", "reading", "writing", "philosophy", "music"],
  diet: "vegetarian",
  loveLanguage: "words",
  seeking: ["friendship"],
  prompts: [
    {
      questionId: "rare_belief",
      question: "What do you believe that few around you do?",
      answer: "that silence is a form of speech.",
    },
  ],
  embedding: embed([0.7, 0.2, 0.1, 0.3, 0.9]),
};

/** A fully *opposite* profile to vegan-vibhuti — used in the contrast tests. */
export const partyBroChad: VibeProfile = {
  userId: "u_chad",
  ideologies: {
    spirituality: 0.05,
    sustainability: 0.1,
    family: 0.2,
    career: 0.95,
    adventure: 0.95,
    creativity: 0.2,
    politics: 0.9,
    introversion: 0.05,
    compassion: 0.15,
    discipline: 0.2,
  },
  values: ["freedom", "courage", "playfulness"],
  passions: ["fitness", "skiing", "fashion"],
  diet: "omnivore",
  loveLanguage: "touch",
  seeking: ["relationship"],
  prompts: [
    {
      questionId: "what_makes_you_alive",
      question: "What makes you feel most alive?",
      answer: "winning. the next thing. the climb.",
    },
  ],
  embedding: embed([-0.9, -0.5, 0.4, 0.6, -0.7]),
};

/** A profile with no embedding — used to test embedding-fallback redistribution. */
export const minimalNoEmbedding: VibeProfile = {
  userId: "u_minimal",
  ideologies: {
    spirituality: 0.5,
    sustainability: 0.5,
    family: 0.5,
    career: 0.5,
    adventure: 0.5,
    creativity: 0.5,
    politics: 0.0,
    introversion: 0.5,
    compassion: 0.5,
    discipline: 0.5,
  },
  values: ["honesty", "growth"],
  passions: ["reading"],
  seeking: ["friendship"],
  prompts: [],
};

export const allFixtures: VibeProfile[] = [
  veganVibhuti,
  veganAmal,
  wandererArjun,
  wandererLina,
  builderMei,
  builderRavi,
  introvertPoetSam,
  partyBroChad,
  minimalNoEmbedding,
];
