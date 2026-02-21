import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { callGeminiJSON } from "../controllers/gemini.controller.js";
import { plannerResponseSchema } from "../validators/planner.validator.js";
import Unit from "../models/Unit.js";
import Profile from "../models/Profile.js";
import StudyPlan from "../models/StudyPlan.js";
import AttemptHistory from "../models/AttemptHistory.js";

const router = express.Router();

router.get("/generate", authenticate, async (req, res) => {
  try {
    const allUnits = await Unit.find({ userId: req.user.id });
    const attempts = await AttemptHistory.countDocuments({
      userId: req.user.id,
    });

    if (attempts < 15) {
      return res.json({ message: "Insufficient learning data." });
    }

    const attemptedUnits = allUnits.filter((u) => u.attempts > 0).length;
    if (!allUnits.length || attemptedUnits / allUnits.length < 0.4) {
      return res.json({ message: "Insufficient learning data." });
    }

    const units = allUnits.filter((u) => u.masteryPercentage < 60);

    const profile = await Profile.findOne({
      userId: req.user.id,
    });

    if (!profile) {
      return res.status(400).json({
        message: "Profile required.",
      });
    }

    const prompt = `
Generate weekly study plan.

Weak Units:
${units.map((u) => u.name).join(", ")}

Weekly Study Hours:
${profile.academic.weeklyStudyHours}

Return JSON:
{
  "weeklyPlan": [
    {
      "day": "",
      "focusUnits": [],
      "durationHours": 0,
      "objective": ""
    }
  ]
}
`;

    const aiResponse = await callGeminiJSON(
      prompt,
      plannerResponseSchema
    );

    const latestPlan = await StudyPlan.findOne({
      userId: req.user.id,
    }).sort({ version: -1 });

    const newVersion =
      latestPlan ? latestPlan.version + 1 : 1;

    await StudyPlan.create({
      userId: req.user.id,
      version: newVersion,
      weeklyPlan: aiResponse.weeklyPlan,
    });

    res.json({
      version: newVersion,
      weeklyPlan: aiResponse.weeklyPlan,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
