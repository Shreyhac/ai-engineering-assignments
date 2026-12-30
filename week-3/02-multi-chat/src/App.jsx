import React, { useState } from "react";
import { createChat, failTurn, finishTurn, removeChat, setDraft, startTurn } from "./chats.js";
import ChatWindow from "./ChatWindow.jsx";
import { api } from "./services/api.js";

export default function App() {
  // The function runs only for the first render, so the first chat keeps the same ID.
  const [state, setState] = useState(() => {
    const chat = createChat();
    return { chats: { [chat.id]: chat }, activeId: chat.id };
  });
  const { chats, activeId } = state;
  const active = chats[activeId];
  const setChats = (change) => setState((current) => ({ ...current, chats: change(current.chats) }));

  function newChat() {
    const chat = createChat();
    setState((current) => ({ chats: { [chat.id]: chat, ...current.chats }, activeId: chat.id }));
  }

  async function send() {
    // The ID is remembered here. The student may open another chat before the answer comes.
    const id = activeId;
    const prompt = active.draft.trim();
    if (!prompt || active.pending) return;

    setChats((all) => startTurn(all, id, prompt));
    try {
      const data = await api("/tutor/chat", "POST", { conversationId: id, prompt });
      setChats((all) => finishTurn(all, id, data.response));
    } catch (err) {
      setChats((all) => failTurn(all, id, err.message));
    }
  }

  // Bonus: deletes the history on the server first, then the chat on this page.
  async function deleteChat() {
    const id = activeId;
    try {
      await api(`/tutor/conversations/${id}`, "DELETE");
    } catch (err) {
      return setChats((all) => ({ ...all, [id]: { ...all[id], error: err.message } }));
    }
    setState((current) => {
      let rest = removeChat(current.chats, id);
      if (Object.keys(rest).length === 0) {
        const chat = createChat();
        rest = { [chat.id]: chat };
      }
      return { chats: rest, activeId: current.activeId === id ? Object.keys(rest)[0] : current.activeId };
    });
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">Coding <span>tutor</span></div>
        <button onClick={newChat}>+ New chat</button>
        <nav aria-label="Chats">
          {Object.values(chats).map((chat) => (
            <button key={chat.id} className={chat.id === activeId ? "active" : ""} aria-current={chat.id === activeId} onClick={() => setState((current) => ({ ...current, activeId: chat.id }))}>
              {chat.title}
              {chat.pending && " …"}
            </button>
          ))}
        </nav>
        <footer>Chats are gone after a page refresh</footer>
      </aside>
      <main>
        <ChatWindow key={activeId} chat={active} onDraft={(text) => setChats((all) => setDraft(all, activeId, text))} onSend={send} onDelete={deleteChat} />
      </main>
    </div>
  );
}
