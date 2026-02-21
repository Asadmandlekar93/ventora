import { z } from "zod";

export const checkpointSchema = z.object({
  unitId: z.string(),
  selectedIndex: z.number().int(),
  correctIndex: z.number().int(),
  conceptTags: z.array(z.string()),
  responseTime: z.number().optional(),
});
