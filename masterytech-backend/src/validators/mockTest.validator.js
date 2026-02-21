import { z } from "zod";

/**
 * Strict Mock Test Schema
 * We do NOT trust AI blindly.
 */

export const mockTestSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).min(2),
        correctIndex: z.number().int(),
        unitName: z.string(),
        conceptTags: z.array(z.string()),
      })
    )
    .length(20),
});

export const mockEvaluationSchema = z.object({
  answers: z.array(
    z.object({
      unitId: z.string(),
      selectedIndex: z.number().int(),
      correctIndex: z.number().int(),
      conceptTags: z.array(z.string()),
      responseTime: z.number().optional()
    })
  ).length(20)
});
