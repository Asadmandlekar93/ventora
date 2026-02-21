import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { callGeminiJSON } from "../controllers/gemini.controller.js";
import { careerResponseSchema } from "../validators/career.validator.js";
import Unit from "../models/Unit.js";
import AttemptHistory from "../models/AttemptHistory.js";

const router = express.Router();

router.get("/analyze", authenticate, async (req, res) => {
  try {
    const units = await Unit.find({ userId: req.user.id });
    const attempts = await AttemptHistory.countDocuments({
      userId: req.user.id,
    });

    if (attempts < 15) {
      return res.json({
        message: "Insufficient learning data.",
      });
    }

    const attemptedUnits =
      units.filter((u) => u.attempts > 0).length;

    if (!units.length || attemptedUnits / units.length < 0.4) {
      return res.json({
        message: "Insufficient learning data.",
      });
    }

    const summary = units.map((u) => ({
      unit: u.name,
      mastery: u.masteryPercentage,
      stability: u.stabilityScore,
      confidence: u.confidenceLevel,
    }));

    const prompt = `
Based on this structured academic performance data:

${JSON.stringify(summary)}

Generate structured academic strength and career advisory report.

Return JSON:
{
  "strengthSummary": "",
  "suggestedCareers": [],
  "improvementAreas": []
}
`;

    const aiResponse = await callGeminiJSON(
      prompt,
      careerResponseSchema
    );

    res.json(aiResponse);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
