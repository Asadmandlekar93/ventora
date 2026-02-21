import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    fullName: String,
    dob: Date,
    gender: String,
    location: {
      country: String,
      state: String,
      city: String,
    },
    academic: {
      courseType: String,
      branch: String,
      semester: Number,
      weeklyStudyHours: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Profile", profileSchema);
