/**
 * COMPETITIVE INTELLIGENCE ENGINE
 * -----------------------------------------
 * - Aggregation-based
 * - No N+1 queries
 * - Uses MongoDB window functions
 */

import Profile from "../models/Profile.js";

export async function calculatePercentile(userId) {
  const profile = await Profile.findOne({ userId });

  if (!profile) {
    return { message: "Profile not found." };
  }

  const matchCriteria = {
    "academic.courseType": profile.academic.courseType,
    "academic.branch": profile.academic.branch,
    "academic.semester": profile.academic.semester,
  };

  const results = await Profile.aggregate([
    { $match: matchCriteria },

    {
      $lookup: {
        from: "units",
        localField: "userId",
        foreignField: "userId",
        as: "units",
      },
    },

    {
      $addFields: {
        masteryAverage: { $avg: "$units.masteryPercentage" },
      },
    },

    { $sort: { masteryAverage: -1 } },

    {
      $setWindowFields: {
        sortBy: { masteryAverage: -1 },
        output: {
          rank: { $rank: {} },
        },
      },
    },
  ]);

  const currentUser = results.find(
    (r) => r.userId.toString() === userId.toString()
  );

  if (!currentUser) {
    return { message: "User not ranked." };
  }

  const total = results.length;

  let percentile;

  if (total === 1) {
    percentile = 100;
  } else {
    percentile =
      ((total - currentUser.rank) / (total - 1)) * 100;
  }

  const category =
    percentile >= 80
      ? "Top Performer"
      : percentile >= 50
      ? "Average Performer"
      : "Needs Improvement";

  return {
    totalStudents: total,
    rank: currentUser.rank,
    percentile: Math.round(percentile),
    category,
  };
}
