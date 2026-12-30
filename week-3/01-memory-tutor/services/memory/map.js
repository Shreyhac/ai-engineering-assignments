// STAGE 3: one array for each conversation ID.
// It lives in the RAM of this process: a restart deletes everything, and nothing limits how long a chat gets.
const conversations = new Map();

// Returns a copy, so nobody can change the stored history by accident. An unknown ID is a new, empty chat.
export const getHistory = (id) => [...(conversations.get(id) ?? [])];

export function saveTurn(id, userText, assistantText) {
  if (!conversations.has(id)) conversations.set(id, []);
  conversations.get(id).push({ role: "user", content: userText }, { role: "assistant", content: assistantText });
}

export function clearHistory(id) {
  conversations.delete(id);
}
