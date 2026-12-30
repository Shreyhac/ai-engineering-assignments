import { TUTOR_PROMPT } from "../prompts/tutorPrompt.js";
import { askModel } from "./llm.service.js";

// The order is important: rules, old messages, new question. The new question is in the list only once.
export function buildMessages(history, prompt) {
  return [{ role: "system", content: TUTOR_PROMPT }, ...history, { role: "user", content: prompt }];
}

// One turn of a chat. If the model fails, askModel throws and nothing is saved.
export async function chatTurn(memory, conversationId, prompt, ask = askModel) {
  const messages = buildMessages(memory.getHistory(conversationId), prompt);
  const response = await ask(messages);
  memory.saveTurn(conversationId, prompt, response);
  return { response, messages };
}
