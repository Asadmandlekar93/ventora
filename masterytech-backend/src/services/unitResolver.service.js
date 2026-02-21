/**
 * UNIT RESOLVER
 * ------------------------------------
 * Maps AI-provided unitName -> actual unitId
 * Rejects if unit not found
 */

import Unit from "../models/Unit.js";

export async function resolveUnitByName(userId, unitName) {
  const unit = await Unit.findOne({
    userId,
    name: unitName,
  });

  if (!unit) {
    return null;
  }

  return unit;
}
