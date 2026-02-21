import express from "express";
import { getPrometheusMetrics } from "../utils/prometheus.js";

const router = express.Router();

router.get("/", async (req, res) => {
  res.set("Content-Type", "text/plain");
  res.send(await getPrometheusMetrics());
});

export default router;
