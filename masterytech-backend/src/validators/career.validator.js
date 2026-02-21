import { z } from "zod";

export const careerResponseSchema = z.object({
  strengthSummary: z.string(),
  suggestedCareers: z.array(z.string()),
  improvementAreas: z.array(z.string()),
});
