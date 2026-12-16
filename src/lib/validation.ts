import type { z } from "zod";

/**
 * Turns a validation problem into a sentence a person can act on. Rules that already carry our own
 * wording are kept as they are; only the library's built-in English ("Invalid input: expected string…")
 * is replaced, so a raw technical message never reaches a form or an API reply.
 */
export function plainMessage(issue: z.core.$ZodIssue): string {
  const message = issue.message;
  if (!/^(Invalid input|Invalid (string|number|option|key|value|format)|Too (small|big)|Unrecognized key)/i.test(message)) return message;
  if (issue.code === "invalid_type") return /received undefined/.test(message) ? "This is required." : "This does not look right.";
  if (issue.code === "too_small") return "This is too short or too small.";
  if (issue.code === "too_big") return "This is too long or too large.";
  return "This does not look right.";
}
