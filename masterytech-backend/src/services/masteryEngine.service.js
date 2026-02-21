/**
 * DETERMINISTIC MASTERY ENGINE
 * ----------------------------------
 * - Transaction safe
 * - Mathematical delta
 * - Daily gain cap
 * - Stability ceiling
 * - Confidence recalculation
 */

import mongoose from "mongoose";
import Unit from "../models/Unit.js";
import AttemptHistory from "../models/AttemptHistory.js";
import { computeLearningState } from "./learningState.service.js";
import { recordMasteryUpdate } from "../utils/metrics.js";
import { masteryUpdatesCounter } from "../utils/prometheus.js";

const LEARNING_RATE = 5;
const MAX_DAILY_GAIN = 25;

export async function updateMastery({
  userId,
  unitId,
  isCorrect,
  responseTime = 0,
  conceptTags = [],
  session = null
}) {
  let localSession = session;
  let ownsSession = false;

  if (!localSession) {
    localSession = await mongoose.startSession();
    localSession.startTransaction();
    ownsSession = true;
  }

  try {
    const unit = await Unit.findById(unitId).session(localSession);
    if (!unit) throw new Error("Unit not found");

    // ---------- ACCURACY CALCULATION ----------
    const accuracy =
      unit.attempts > 0
        ? unit.correctAttempts / unit.attempts
        : 0.5;

    const difficultyWeight = 1 + (1 - accuracy);

    const delta =
      LEARNING_RATE *
      (isCorrect ? 1 : -1) *
      difficultyWeight;

    // ---------- UPDATE COUNTERS ----------
    unit.attempts += 1;
    if (isCorrect) {
      unit.correctAttempts += 1;
    } else {
      unit.weakTags.push(...conceptTags);
    }

    // ---------- DAILY GAIN CAP ----------
    const today = new Date().toDateString();

    const todayGain =
      unit.masteryHistory
        ?.filter(entry =>
          new Date(entry.date).toDateString() === today
        )
        .reduce((sum, entry) => sum + entry.value, 0) || 0;

    let adjustedDelta = delta;

    if (todayGain >= MAX_DAILY_GAIN && delta > 0) {
      adjustedDelta = 0;
    }

    // ---------- APPLY MASTERY CHANGE ----------
    unit.masteryPercentage = Math.max(
      0,
      Math.min(100, unit.masteryPercentage + adjustedDelta)
    );

    // ---------- STABILITY CEILING ----------
    if (unit.masteryPercentage > unit.stabilityScore + 20) {
      unit.masteryPercentage = unit.stabilityScore + 20;
    }

    // ---------- UPDATE STABILITY ----------
    const now = new Date();
    const daysSinceLast =
      unit.lastAttemptDate
        ? (now - new Date(unit.lastAttemptDate)) /
          (1000 * 60 * 60 * 24)
        : 0;

    if (isCorrect && daysSinceLast >= 2) {
      unit.stabilityScore = Math.min(
        100,
        unit.stabilityScore + 5
      );
    }

    if (!isCorrect) {
      unit.stabilityScore = Math.max(
        0,
        unit.stabilityScore - 3
      );
    }

    unit.lastAttemptDate = now;

    // ---------- CONFIDENCE RECALCULATION ----------
    const newAccuracy =
      unit.correctAttempts / unit.attempts;

    const confidence =
      (newAccuracy * 0.6) +
      ((unit.stabilityScore / 100) * 0.4);

    unit.confidenceLevel = Math.round(confidence * 100);
    unit.learningState = computeLearningState(unit);

    // ---------- LOG HISTORY ----------
    unit.masteryHistory.push({
      value: adjustedDelta,
      date: now,
    });

    // ---------- CREATE ATTEMPT RECORD ----------
    await AttemptHistory.create([{
      userId,
      unitId,
      wasCorrect: isCorrect,
      responseTime,
      timestamp: now,
    }], { session: localSession });

    await unit.save({ session: localSession });
    recordMasteryUpdate();
    masteryUpdatesCounter.inc();

    if (ownsSession) {
      await localSession.commitTransaction();
      localSession.endSession();
    }

    return unit;

  } catch (err) {
    if (ownsSession) {
      await localSession.abortTransaction();
      localSession.endSession();
    }
    throw err;
  }
}
