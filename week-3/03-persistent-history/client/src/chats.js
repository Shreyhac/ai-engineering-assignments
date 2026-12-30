// The state of all chats and the changes to it. Plain functions without React, so they are easy to test.
// chats looks like this: { "<id>": { id, title, messages: [{ role, content }], loaded, draft, pending, error } }
// loaded is false for a saved chat until its messages have been read from the server.

export function createChat(id = crypto.randomUUID()) {
  return { id, title: "New chat", messages: [], loaded: true, draft: "", pending: false, error: "" };
}

// Turns the answer of GET /api/conversations into chats. The messages are loaded later, when a chat is opened.
export const fromServer = (conversations) =>
  Object.fromEntries(conversations.map(({ id, title }) => [id, { ...createChat(id), title, loaded: false }]));

export const setMessages = (chats, id, messages) => update(chats, id, () => ({ messages, loaded: true, error: "" }));
export const setError = (chats, id, error) => update(chats, id, () => ({ error }));

// Changes one chat and leaves all others as they are. A chat that was deleted in the meantime is ignored.
function update(chats, id, change) {
  const chat = chats[id];
  return chat ? { ...chats, [id]: { ...chat, ...change(chat) } } : chats;
}

export const setDraft = (chats, id, draft) => update(chats, id, () => ({ draft }));

// The question shows up at once. The first question becomes the title.
export const startTurn = (chats, id, prompt) =>
  update(chats, id, (chat) => ({
    title: chat.messages.length ? chat.title : prompt.slice(0, 40),
    messages: [...chat.messages, { role: "user", content: prompt }],
    draft: "",
    pending: true,
    error: "",
  }));

export const finishTurn = (chats, id, response) =>
  update(chats, id, (chat) => ({
    messages: [...chat.messages, { role: "assistant", content: response }],
    pending: false,
  }));

// The server did not save the question, so it goes back into the input field and can be sent again.
// Text that was typed while waiting stays below it.
export const failTurn = (chats, id, error) =>
  update(chats, id, (chat) => {
    const messages = chat.messages.slice(0, -1);
    const draft = [chat.messages.at(-1).content, chat.draft].filter(Boolean).join("\n");
    return { messages, title: messages.length ? chat.title : "New chat", draft, pending: false, error };
  });
