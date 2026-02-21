import mongoose from "mongoose";

const studyPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    version: Number,
    weeklyPlan: [
      {
        day: String,
        focusUnits: [String],
        durationHours: Number,
        objective: String,
      },
    ],
  },
  { timestamps: true }
);

studyPlanSchema.index({ userId: 1, version: 1 }, { unique: true });

export default mongoose.model("StudyPlan", studyPlanSchema);
