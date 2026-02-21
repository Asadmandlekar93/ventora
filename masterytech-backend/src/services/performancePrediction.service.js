/**
 * PERFORMANCE PREDICTION ENGINE
 * ----------------------------------------
 * - Fully normalized (0-1 scale)
 * - Variance-aware
 * - Velocity detection
 * - Stagnation detection
 */

import Unit from "../models/Unit.js";
import AttemptHistory from "../models/AttemptHistory.js";

export async function calculatePerformancePrediction(userId) {
  const units = await Unit.find({ userId });
  const attempts = await AttemptHistory.find({ userId }).sort({
    timestamp: 1
  });

  if (!units.length) {
    return { message: "Insufficient learning data." };
  }

  // 1) Mastery average (0-1)
  const masteryValues = units.map(
    (u) => u.masteryPercentage / 100
  );

  const masteryAvg =
    masteryValues.reduce((a, b) => a + b, 0) /
    masteryValues.length;

  // 2) Stability average (0-1)
  const stabilityAvg =
    units.reduce((sum, u) => sum + (u.stabilityScore / 100), 0) /
    units.length;

  // 3) Mastery variance
  const variance =
    masteryValues.reduce(
      (sum, m) => sum + Math.pow(m - masteryAvg, 2),
      0
    ) / masteryValues.length;

  // 4) Learning velocity (last 10 attempts trend)
  const recent = attempts.slice(-10);

  let velocity = 0;

  if (recent.length >= 2) {
    const first =
      recent[0].wasCorrect ? 1 : 0;
    const last =
      recent[recent.length - 1].wasCorrect ? 1 : 0;

    velocity = last - first; // -1, 0, 1
  }

  // 5) Consistency score (last 14 days)
  const now = Date.now();
  const recent14 = attempts.filter((a) =>
    now - new Date(a.timestamp).getTime() <
    14 * 24 * 60 * 60 * 1000
  );

  const consistency =
    Math.min(recent14.length / 20, 1);

  // 6) Stagnation detection
  const stagnation =
    velocity < 0 && consistency < 0.3 ? 1 : 0;

  // Final normalized score
  const predicted =
    masteryAvg * 0.35 +
    stabilityAvg * 0.2 +
    (1 - variance) * 0.15 +
    consistency * 0.15 +
    (1 - stagnation) * 0.15;

  const predictedScore = Math.round(predicted * 100);

  const riskLevel =
    stagnation === 1
      ? "High"
      : predictedScore < 60
      ? "Moderate"
      : "Low";

  const improvementForecast =
    velocity > 0
      ? "Improving"
      : velocity < 0
      ? "Declining"
      : "Plateau";

  return {
    predictedScore,
    masteryAverage: Math.round(masteryAvg * 100),
    stabilityAverage: Math.round(stabilityAvg * 100),
    masteryVariance: variance,
    velocity,
    consistencyScore: consistency,
    stagnationScore: stagnation,
    riskLevel,
    improvementForecast
  };
}
