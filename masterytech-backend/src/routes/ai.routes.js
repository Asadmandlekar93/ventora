/**
 * AI LEARNING WORKSPACE ROUTE
 * ---------------------------------------
 * - Auth required
 * - AI rate limited
 * - Adaptive explanation level
 * - Strict schema validation
 */

import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/aiRateLimiter.middleware.js";
import { callGeminiJSON } from "../controllers/gemini.controller.js";
import { adjustExplanationLevel } from "../services/adaptiveExplanation.service.js";
import { teachingResponseSchema } from "../validators/aiTeaching.validator.js";
import Unit from "../models/Unit.js";

const router = express.Router();

router.post("/learn", authenticate, aiRateLimiter, async (req, res) => {
  try {
    const {
      unitId,
      currentLevel = 3,
      consecutiveCorrect = 0,
      consecutiveWrong = 0,
      userMessage = "",
    } = req.body;

    // 1) Fetch unit
    const unit = await Unit.findById(unitId);
    if (!unit) {
      return res.status(404).json({ message: "Unit not found" });
    }

    // 2) Compute deterministic explanation level
    const newLevel = adjustExplanationLevel({
      currentLevel,
      masteryPercentage: unit.masteryPercentage,
      consecutiveCorrect,
      consecutiveWrong,
      userMessage,
    });

    // 3) Build AI prompt
    const prompt = `
Teach the unit "${unit.name}".

Explanation Level: ${newLevel}

Return JSON:
{
  "explanation": "",
  "example": "",
  "analogy": "",
  "realWorldApplication": "",
  "checkpoint": {
    "question": "",
    "options": [],
    "correctIndex": 0,
    "conceptTags": []
  }
}
`;

    // 4) Call Gemini with strict validation
    const aiResponse = await callGeminiJSON(
      prompt,
      teachingResponseSchema
    );

    res.json({
      ...aiResponse,
      explanationLevel: newLevel,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
