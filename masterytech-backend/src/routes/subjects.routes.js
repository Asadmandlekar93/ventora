import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import Subject from "../models/Subject.js";

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const subjects = await Subject.aggregate([
      {
        $match: {
          userId: req.user.id,
        },
      },
      {
        $lookup: {
          from: "units",
          localField: "_id",
          foreignField: "subjectId",
          as: "units",
        },
      },
      {
        $project: {
          subjectId: "$_id",
          subjectName: "$name",
          units: {
            $map: {
              input: "$units",
              as: "unit",
              in: {
                _id: "$$unit._id",
                name: "$$unit.name",
                masteryPercentage: "$$unit.masteryPercentage",
                stabilityScore: "$$unit.stabilityScore",
                learningState: "$$unit.learningState",
              },
            },
          },
        },
      },
    ]);

    res.json(subjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
