/**
 * ADAPTIVE EXPLANATION ENGINE
 * -------------------------------------
 * Deterministic level adjustment (1-4)
 */

const CONFUSION_REGEX =
  /not clear|confusing|simpler|explain again|too complex|didn't understand/i;

/**
 * adjustExplanationLevel
 * @param {Object} params
 * @param {number} params.currentLevel
 * @param {number} params.masteryPercentage
 * @param {number} params.consecutiveCorrect
 * @param {number} params.consecutiveWrong
 * @param {string} params.userMessage
 */

export function adjustExplanationLevel({
  currentLevel,
  masteryPercentage,
  consecutiveCorrect,
  consecutiveWrong,
  userMessage = "",
}) {
  let level = currentLevel;

  // 1) Mastery-based override
  if (masteryPercentage < 40) {
    return 1;
  }

  if (masteryPercentage > 80) {
    return 4;
  }

  // 2) Confusion detection
  if (CONFUSION_REGEX.test(userMessage)) {
    level = Math.max(1, level - 1);
  }

  // 3) Consecutive wrong
  if (consecutiveWrong >= 2) {
    level = Math.max(1, level - 1);
  }

  // 4) Consecutive correct
  if (consecutiveCorrect >= 3) {
    level = Math.min(4, level + 1);
  }

  return level;
}
