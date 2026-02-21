import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { getMetricsSnapshot } from "../utils/metrics.js";

const router = express.Router();

// Temporary: require authentication
router.get("/", authenticate, (req, res) => {
  res.json(getMetricsSnapshot());
});

export default router;
