/**
 * CHECKPOINT EVALUATION ROUTE
 * -------------------------------------
 * - Auth required
 * - Zod validation
 * - Mastery update
 * - Deterministic result
 */

import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { checkpointSchema } from "../validators/checkpoint.validator.js";
import { updateMastery } from "../services/masteryEngine.service.js";

const router = express.Router();

router.post("/evaluate", authenticate, async (req, res) => {
  try {
    const data = checkpointSchema.parse(req.body);

    const isCorrect = data.selectedIndex === data.correctIndex;

    const updatedUnit = await updateMastery({
      userId: req.user.id,
      unitId: data.unitId,
      isCorrect,
      conceptTags: data.conceptTags,
      responseTime: data.responseTime || 0,
    });

    res.json({
      correct: isCorrect,
      mastery: updatedUnit.masteryPercentage,
      stability: updatedUnit.stabilityScore,
      confidence: updatedUnit.confidenceLevel,
      learningState: updatedUnit.learningState,
      attempts: updatedUnit.attempts,
      correctAttempts: updatedUnit.correctAttempts,
    });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
