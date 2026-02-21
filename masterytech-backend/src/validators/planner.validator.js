import { z } from "zod";

export const plannerResponseSchema = z.object({
  weeklyPlan: z.array(
    z.object({
      day: z.string(),
      focusUnits: z.array(z.string()),
      durationHours: z.number(),
      objective: z.string(),
    })
  ),
});
