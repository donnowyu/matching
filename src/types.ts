/**
 * Standalone type definitions for the byvibration matching engine.
 *
 * Mirrors the subset of @soulmate/types this package consumes. Kept
 * narrow on purpose — a connection app embedding this engine only needs
 * to construct values matching these shapes.
 */

export const CONNECTION_INTENTS = [
  "friendship",
  "relationship",
  "community",
] as const;
export type ConnectionIntent = (typeof CONNECTION_INTENTS)[number];

/**
 * The 10 ideology axes used by the matching engine. All values are 0..1
 * except `politics`, which is -1..1 (centered at 0).
 */
export interface Ideologies {
  spirituality: number;
  sustainability: number;
  family: number;
  career: number;
  adventure: number;
  creativity: number;
  /** -1..1, centered at 0. */
  politics: number;
  introversion: number;
  compassion: number;
  discipline: number;
}

export const IDEOLOGY_AXES = [
  "spirituality",
  "sustainability",
  "family",
  "career",
  "adventure",
  "creativity",
  "politics",
  "introversion",
  "compassion",
  "discipline",
] as const satisfies readonly (keyof Ideologies)[];

export interface VibePrompt {
  questionId: string;
  question: string;
  answer: string;
}

export interface VibeProfile {
  userId: string;
  ideologies: Ideologies;
  values: string[];
  passions: string[];
  diet?:
    | "omnivore"
    | "vegetarian"
    | "vegan"
    | "pescatarian"
    | "other";
  loveLanguage?: "words" | "time" | "touch" | "service" | "gifts";
  seeking: ConnectionIntent[];
  prompts: VibePrompt[];
  manifesto?: string;
  /** 1536-dim embedding (OpenAI text-embedding-3-small or similar). */
  embedding?: number[];
}

export interface Community {
  id?: string;
  slug?: string;
  name: string;
  description?: string;
  centroidValues: string[];
  centroidPassions: string[];
  centroidIdeology?: Partial<Ideologies>;
}
