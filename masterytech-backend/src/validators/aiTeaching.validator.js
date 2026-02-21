import { z } from "zod";

/**
 * Strict AI Teaching JSON Schema
 */

export const teachingResponseSchema = z.object({
  explanation: z.string(),
  example: z.string(),
  analogy: z.string(),
  realWorldApplication: z.string(),
  checkpoint: z.object({
    question: z.string(),
    options: z.array(z.string()).min(2),
    correctIndex: z.number().int(),
    conceptTags: z.array(z.string()),
  }),
});
