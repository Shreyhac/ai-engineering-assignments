import mongoose from "mongoose";
import { RUBRIC_NAMES } from "../prompts/evaluatorPrompt.js";

const schema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewProfile", required: true, index: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    rubric: { type: String, enum: RUBRIC_NAMES, default: "conceptual" },
    feedback: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model("AnswerReview", schema);
