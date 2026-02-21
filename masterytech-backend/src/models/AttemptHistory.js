import mongoose from "mongoose";

const attemptHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    unitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Unit",
      index: true,
    },
    wasCorrect: Boolean,
    responseTime: Number,
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

attemptHistorySchema.index({ userId: 1, unitId: 1, timestamp: -1 });

export default mongoose.model("AttemptHistory", attemptHistorySchema);
