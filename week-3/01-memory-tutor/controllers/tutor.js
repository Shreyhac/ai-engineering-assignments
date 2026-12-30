import { chatTurn } from "../services/chat.service.js";
import { memory } from "../services/memory/index.js";

const isConversationId = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
const ID_RULE = "conversationId needs 1 to 100 letters, digits, hyphens or underscores";

// POST /api/tutor/chat
export async function chat(req, res) {
  const { conversationId, prompt } = req.body ?? {};
  if (!isConversationId(conversationId)) return res.status(400).json({ error: ID_RULE });
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 4000) {
    return res.status(400).json({ error: "prompt is required (text, at most 4000 characters)" });
  }

  try {
    const { response, messages } = await chatTurn(memory, conversationId, prompt.trim());
    // The log shows how many messages were sent, but never the text of a chat.
    console.log(`[ai] ${conversationId}: rules + ${messages.length - 2} old messages + 1 new question`);
    return res.json({ conversationId, response });
  } catch (error) {
    console.error("AI failed:", error.message);
    return res.status(502).json({ error: "The AI could not answer. Please try again." });
  }
}

// DELETE /api/tutor/conversations/:id
export function clearConversation(req, res) {
  if (!isConversationId(req.params.id)) return res.status(400).json({ error: ID_RULE });
  memory.clearHistory(req.params.id);
  return res.status(204).end(); // also if the chat was already empty
}
