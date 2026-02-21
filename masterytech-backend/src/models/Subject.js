import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    semester: Number,
    branch: String,
    courseType: String,
  },
  { timestamps: true }
);

subjectSchema.index({ userId: 1, name: 1 });

export default mongoose.model("Subject", subjectSchema);
