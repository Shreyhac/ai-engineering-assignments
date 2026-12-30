import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
    draftFeedback: { type: String, required: true }, // written by the AI, never changed afterwards
    finalFeedback: { type: String, trim: true, maxlength: 10000 }, // written or approved by the instructor
    status: { type: String, enum: ["draft", "approved"], default: "draft" },
  },
  { timestamps: true }
);

// A submission can have many drafts, but only one approved review. The database itself guarantees it.
schema.index({ submissionId: 1, status: 1 }, { name: "one_approved_review", unique: true, partialFilterExpression: { status: "approved" } });

export default mongoose.model("Review", schema);
