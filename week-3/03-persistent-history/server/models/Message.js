import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    // "ref" is only a hint for Mongoose. MongoDB does not check that this conversation exists.
    conversationId: { type: String, ref: "Conversation", required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

// Fits the history query exactly: one conversation, sorted by time, and by _id if the times are equal.
schema.index({ conversationId: 1, createdAt: 1, _id: 1 });

export default mongoose.model("Message", schema);
