import mongoose from "mongoose";

const masteryHistorySchema = new mongoose.Schema({
  value: Number,
  date: Date,
});

const unitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      required: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      index: true,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    masteryPercentage: {
      type: Number,
      default: 0,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    correctAttempts: {
      type: Number,
      default: 0,
    },
    stabilityScore: {
      type: Number,
      default: 0,
    },
    confidenceLevel: {
      type: Number,
      default: 0,
    },
    weakTags: {
      type: [String],
      default: [],
    },
    learningState: {
      type: String,
      enum: [
        "UNSEEN",
        "LEARNING",
        "ATTEMPTED",
        "IMPROVING",
        "MASTERED",
        "STABLE",
        "DECLINING"
      ],
      default: "UNSEEN",
    },
    lastAttemptDate: Date,
    lastDecayDate: Date,
    masteryHistory: [masteryHistorySchema],
  },
  { timestamps: true }
);

unitSchema.index({ userId: 1, subjectId: 1 });

export default mongoose.model("Unit", unitSchema);
