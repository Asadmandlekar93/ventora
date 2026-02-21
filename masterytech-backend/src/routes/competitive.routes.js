import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { calculatePercentile } from "../services/competitiveIntelligence.service.js";

const router = express.Router();

router.get("/percentile", authenticate, async (req, res) => {
  try {
    const result =
      await calculatePercentile(req.user.id);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
