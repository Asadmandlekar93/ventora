export function computeLearningState(unit) {
  const { masteryPercentage, stabilityScore, attempts } = unit;

  if (attempts === 0) {
    return "UNSEEN";
  }

  if (masteryPercentage < 40) {
    return "LEARNING";
  }

  if (
    stabilityScore < 30 &&
    masteryPercentage > 50 &&
    masteryPercentage < 70
  )
    return "DECLINING";

  if (masteryPercentage < 70) {
    return "ATTEMPTED";
  }

  if (masteryPercentage >= 70 && stabilityScore < 50)
    return "IMPROVING";

  if (masteryPercentage >= 85 && stabilityScore < 80)
    return "MASTERED";

  if (masteryPercentage >= 85 && stabilityScore >= 80)
    return "STABLE";

  return "ATTEMPTED";
}
