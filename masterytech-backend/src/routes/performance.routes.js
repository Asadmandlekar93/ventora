import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { calculatePerformancePrediction } from "../services/performancePrediction.service.js";

const router = express.Router();

router.get("/predict", authenticate, async (req, res) => {
  try {
    const result =
      await calculatePerformancePrediction(req.user.id);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
