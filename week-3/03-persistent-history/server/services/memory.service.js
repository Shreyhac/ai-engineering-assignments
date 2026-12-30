import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

// The messages of one conversation, the oldest first. Only role and content, because that is all the model needs.
export async function getHistory(conversationId) {
  const messages = await Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).lean();
  return messages.map(({ role, content }) => ({ role, content }));
}

// Saves a successful turn. These are two separate writes, not one transaction:
// if the second one fails, the conversation can be in the list without this turn.
export async function saveTurn(conversationId, userText, assistantText) {
  // Creates the conversation with the first turn. Later turns only change updatedAt, the title stays.
  await Conversation.updateOne(
    { _id: conversationId },
    { $setOnInsert: { title: userText.slice(0, 100) } },
    { upsert: true }
  );
  await Message.insertMany([
    { conversationId, role: "user", content: userText },
    { conversationId, role: "assistant", content: assistantText },
  ]);
}

export async function listConversations() {
  const conversations = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).lean();
  return conversations.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt }));
}

export async function conversationExists(conversationId) {
  return (await Conversation.exists({ _id: conversationId })) !== null;
}
