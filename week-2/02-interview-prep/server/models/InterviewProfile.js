import mongoose from "mongoose";

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const schema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 100 },
    experienceLevel: { type: String, required: true, enum: LEVELS },
    topics: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      validate: {
        validator: (topics) => topics.length >= 1 && topics.length <= 20 && topics.every((topic) => topic !== ""),
        message: "topics needs 1 to 20 texts",
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model("InterviewProfile", schema);
