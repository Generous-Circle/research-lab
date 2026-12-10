// Sample-only source for the Model Check demo. Real runs use BenchmarkModelCheck.

import { MOCK_RUNS } from "./fixtures";
import type { ModelCheckInput } from "./types";

export const MOCK_ENABLED = import.meta.env.VITE_MODEL_CHECK_MOCK === "true";

export type ModelCheckSource =
  | { state: "ready"; input: ModelCheckInput; scorerLabel: string | null; isSample: boolean }
  | { state: "unavailable" };

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Sample data picks a mock model by run id, so any run opens a result. */
export function getModelCheckSource(runId: string): ModelCheckSource {
  if (!MOCK_ENABLED) return { state: "unavailable" };
  const exact = MOCK_RUNS.find((m) => m.runId === runId || runId.endsWith(`-${m.runId}`));
  const run = exact ?? MOCK_RUNS[hash(runId) % MOCK_RUNS.length];
  return { state: "ready", input: run.input, scorerLabel: run.scorerLabel, isSample: true };
}
