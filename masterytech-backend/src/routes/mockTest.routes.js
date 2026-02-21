/**
 * MOCK TEST GENERATION ROUTE
 * -----------------------------------------
 * - Auth required
 * - AI rate limited
 * - Strict schema
 * - Unit validation
 * - Drops invalid questions
 */

import express from "express";
import mongoose from "mongoose";
import { authenticate } from "../middleware/auth.middleware.js";
import { aiRateLimiter } from "../middleware/aiRateLimiter.middleware.js";
import { callGeminiJSON } from "../controllers/gemini.controller.js";
import { mockTestSchema, mockEvaluationSchema } from "../validators/mockTest.validator.js";
import { resolveUnitByName } from "../services/unitResolver.service.js";
import { updateMastery } from "../services/masteryEngine.service.js";
import Unit from "../models/Unit.js";
import { recordMockEvaluation } from "../utils/metrics.js";
import { mockEvaluationsCounter } from "../utils/prometheus.js";

const router = express.Router();

router.post("/generate", authenticate, aiRateLimiter, async (req, res) => {
  try {
    const { subjectName } = req.body;

    if (!subjectName) {
      return res.status(400).json({ message: "subjectName required" });
    }

    const prompt = `
Generate 20 MCQs covering all major units of ${subjectName}.
Medium difficulty.

Return JSON:
{
  "questions": [
    {
      "question": "",
      "options": [],
      "correctIndex": 0,
      "unitName": "",
      "conceptTags": []
    }
  ]
}
`;

    const aiResponse = await callGeminiJSON(
      prompt,
      mockTestSchema
    );

    // Validate units exist
    const validatedQuestions = [];

    for (const q of aiResponse.questions) {
      const unit = await resolveUnitByName(
        req.user.id,
        q.unitName
      );

      if (!unit) {
        continue;
      }

      validatedQuestions.push({
        ...q,
        unitId: unit._id,
      });
    }

    if (validatedQuestions.length < 10) {
      return res.status(400).json({
        message: "Insufficient valid questions generated",
      });
    }

    res.json({
      totalGenerated: aiResponse.questions.length,
      validQuestions: validatedQuestions.length,
      questions: validatedQuestions,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/evaluate", authenticate, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const data = mockEvaluationSchema.parse(req.body);

    let score = 0;
    const weakTags = {};
    const unitBreakdown = {};

    for (const ans of data.answers) {
      const unit = await Unit.findOne({
        _id: ans.unitId,
        userId: req.user.id
      }).session(session);

      if (!unit) {
        throw new Error("Invalid unit in submission");
      }

      const isCorrect = ans.selectedIndex === ans.correctIndex;
      if (isCorrect) score++;

      const updatedUnit = await updateMastery({
        userId: req.user.id,
        unitId: ans.unitId,
        isCorrect,
        conceptTags: ans.conceptTags,
        responseTime: ans.responseTime || 0,
        session
      });

      if (!isCorrect) {
        for (const tag of ans.conceptTags) {
          weakTags[tag] = (weakTags[tag] || 0) + 1;
        }
      }

      unitBreakdown[ans.unitId] = {
        mastery: updatedUnit.masteryPercentage,
        stability: updatedUnit.stabilityScore,
        confidence: updatedUnit.confidenceLevel
      };
    }

    await session.commitTransaction();
    session.endSession();
    recordMockEvaluation();
    mockEvaluationsCounter.inc();

    return res.json({
      score,
      total: data.answers.length,
      percentage: Math.round((score / data.answers.length) * 100),
      weakTags,
      unitBreakdown
    });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    return res.status(400).json({ message: err.message });
  }
});

export default router;
