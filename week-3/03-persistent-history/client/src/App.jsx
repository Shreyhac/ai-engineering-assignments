import React, { useEffect, useState } from "react";
import { createChat, failTurn, finishTurn, fromServer, setDraft, setError, setMessages, startTurn } from "./chats.js";
import ChatWindow from "./ChatWindow.jsx";
import { api } from "./services/api.js";

export default function App() {
  // The function runs only for the first render, so the first chat keeps the same ID.
  const [state, setState] = useState(() => {
    const chat = createChat();
    return { chats: { [chat.id]: chat }, activeId: chat.id };
  });
  const [listError, setListError] = useState("");
  const { chats, activeId } = state;
  const active = chats[activeId];
  const setChats = (change) => setState((current) => ({ ...current, chats: change(current.chats) }));

  // Reads the saved chats after a page refresh. New chats of this page stay first and win over the saved copy.
  async function loadList() {
    setListError("");
    try {
      const saved = fromServer(await api("/conversations"));
      setChats((all) => ({ ...all, ...Object.fromEntries(Object.entries(saved).filter(([id]) => !all[id])) }));
    } catch (err) {
      setListError(err.message);
    }
  }

  useEffect(() => {
    loadList();
  }, []);

  async function loadMessages(id) {
    setChats((all) => setError(all, id, ""));
    try {
      const data = await api(`/conversations/${id}/messages`);
      setChats((all) => setMessages(all, id, data.messages));
    } catch (err) {
      setChats((all) => setError(all, id, err.message));
    }
  }

  function openChat(id) {
    setState((current) => ({ ...current, activeId: id }));
    if (!chats[id].loaded) loadMessages(id);
  }

  function newChat() {
    const chat = createChat();
    setState((current) => ({ chats: { [chat.id]: chat, ...current.chats }, activeId: chat.id }));
  }

  async function send() {
    // The ID is remembered here. The student may open another chat before the answer comes.
    const id = activeId;
    const prompt = active.draft.trim();
    if (!prompt || active.pending || !active.loaded) return;

    setChats((all) => startTurn(all, id, prompt));
    try {
      const data = await api("/tutor/chat", "POST", { conversationId: id, prompt });
      setChats((all) => finishTurn(all, id, data.response));
    } catch (err) {
      setChats((all) => failTurn(all, id, err.message));
    }
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">Coding <span>tutor</span></div>
        <button onClick={newChat}>+ New chat</button>
        <nav aria-label="Chats">
          {Object.values(chats).map((chat) => (
            <button key={chat.id} className={chat.id === activeId ? "active" : ""} aria-current={chat.id === activeId} onClick={() => openChat(chat.id)}>
              {chat.title}
              {chat.pending && " …"}
            </button>
          ))}
        </nav>
        {listError && (
          <p role="alert" className="error">
            {listError} <button className="secondary" onClick={loadList}>Load again</button>
          </p>
        )}
        <footer>Chats are saved in MongoDB</footer>
      </aside>
      <main>
        <ChatWindow
          key={activeId}
          chat={active}
          onDraft={(text) => setChats((all) => setDraft(all, activeId, text))}
          onSend={send}
          onReload={() => loadMessages(activeId)}
        />
      </main>
    </div>
  );
}
