// STAGE 2: one array for everybody. Follow-up questions work now, but the ID is ignored,
// so chat B can read what was said in chat A. Only for the demonstration, never for real users.
let history = [];

export const getHistory = () => [...history];

export function saveTurn(id, userText, assistantText) {
  history.push({ role: "user", content: userText }, { role: "assistant", content: assistantText });
}

export function clearHistory() {
  history = []; // clears every chat, there is only one list
}
