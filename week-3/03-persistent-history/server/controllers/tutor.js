import { TUTOR_PROMPT } from "../prompts/tutorPrompt.js";
import { askModel } from "../services/llm.service.js";
import { conversationExists, getHistory, listConversations, saveTurn } from "../services/memory.service.js";

const isConversationId = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
const ID_RULE = "The conversation ID needs 1 to 100 letters, digits, hyphens or underscores";

// POST /api/tutor/chat
// A database error is not caught here. Express sends it to the error handler in index.js, which answers with 500.
export async function chat(req, res) {
  // STEP 1: check the input.
  const { conversationId, prompt } = req.body ?? {};
  if (!isConversationId(conversationId)) return res.status(400).json({ error: ID_RULE });
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 4000) {
    return res.status(400).json({ error: "prompt is required (text, at most 4000 characters)" });
  }
  const question = prompt.trim();

  // STEP 2: read the history and build the list for the model: rules, old messages, new question.
  const history = await getHistory(conversationId);
  const messages = [{ role: "system", content: TUTOR_PROMPT }, ...history, { role: "user", content: question }];

  // STEP 3: ask the model. If it fails, nothing is saved.
  let response;
  try {
    response = await askModel(messages);
  } catch (error) {
    console.error("AI failed:", error.message);
    return res.status(502).json({ error: "The AI could not answer. Please try again." });
  }
  console.log(`[ai] ${conversationId}: rules + ${history.length} old messages from MongoDB + 1 new question`);

  // STEP 4: save both messages, and only then report success.
  await saveTurn(conversationId, question, response);
  return res.json({ conversationId, response });
}

// GET /api/conversations
export async function getConversations(req, res) {
  res.json(await listConversations());
}

// GET /api/conversations/:id/messages
export async function getMessages(req, res) {
  const { id } = req.params;
  if (!isConversationId(id)) return res.status(400).json({ error: ID_RULE });
  if (!(await conversationExists(id))) return res.status(404).json({ error: "Conversation not found" });
  return res.json({ conversationId: id, messages: await getHistory(id) });
}
