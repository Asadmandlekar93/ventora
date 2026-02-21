import cron from "node-cron";
import Unit from "../models/Unit.js";
import logger from "../utils/logger.js";
import { computeLearningState } from "./learningState.service.js";
import { recordDecayRun } from "../utils/metrics.js";
import { decayRunsCounter } from "../utils/prometheus.js";

function startOfToday(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * STABILITY DECAY JOB
 * Runs daily at 2 AM server time
 */
export async function runDecayCycle(now = new Date()) {
  const nowMs = now.getTime();
  const todayStart = startOfToday(now);

  const units = await Unit.find({
    lastAttemptDate: { $exists: true, $ne: null },
    $or: [
      { lastDecayDate: { $exists: false } },
      { lastDecayDate: { $lt: todayStart } },
      { lastDecayDate: null },
    ],
  });

  let decayedCount = 0;

  for (const unit of units) {
    const daysSinceLast =
      (nowMs - new Date(unit.lastAttemptDate).getTime()) /
      (1000 * 60 * 60 * 24);

    if (daysSinceLast >= 14) {
      unit.masteryPercentage = Math.max(0, unit.masteryPercentage - 5);
      unit.stabilityScore = Math.max(0, unit.stabilityScore - 3);
      unit.lastDecayDate = now;
      unit.learningState = computeLearningState(unit);
      await unit.save();
      decayedCount++;
    }
  }

  logger.info(`Decay job executed. Decayed units: ${decayedCount}`);
  recordDecayRun();
  decayRunsCounter.inc();
}

export function startDecayJob() {
  cron.schedule("0 2 * * *", async () => {
    try {
      await runDecayCycle();
    } catch (error) {
      logger.error(`Decay job failed: ${error.message}`);
    }
  });
}
