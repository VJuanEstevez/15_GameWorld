import { sample, shuffle } from "../core/utils.js";

/**
 * Builds a standardized quiz question consumed by the quiz engine.
 * media: { type: 'image', src, alt } | { type: 'emoji', emoji, alt } | { type: 'clues', clues }
 */
export const MAX_OPTIONS = 5;

/** Builds a standardized quiz question consumed by the quiz engine.
 * media: { type: 'image', src, alt } | { type: 'emoji', emoji, alt } | { type: 'clues', clues }
 */
export function buildQuestion({
  prompt,
  media = null,
  answer,
  distractors,
  optionCount = 4,
  fact = "",
}) {
  const count = Math.min(optionCount, MAX_OPTIONS);
  const options = shuffle([answer, ...sample(distractors, Math.max(0, count - 1))]);
  return {
    prompt,
    media,
    options,
    answerIndex: options.indexOf(answer),
    fact,
  };
}
