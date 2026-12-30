import React, { useEffect, useRef } from "react";

export default function ChatWindow({ chat, onDraft, onSend, onDelete }) {
  const end = useRef(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [chat.messages.length, chat.pending]);

  function submit(e) {
    e.preventDefault();
    onSend();
  }

  // Enter sends, Shift + Enter starts a new line.
  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
  }

  return (
    <>
      <div className="chat-head">
        <h1>{chat.title}</h1>
        {onDelete && (
          <button className="secondary" disabled={chat.pending} onClick={onDelete}>
            Delete chat
          </button>
        )}
      </div>
      <section className="panel">
        <div className="messages" aria-live="polite">
          {!chat.messages.length && !chat.pending && <p>Ask your first question.</p>}
          {chat.messages.map((message, index) => (
            <div className={`bubble ${message.role}`} key={index}>
              <strong>{message.role === "user" ? "You" : "Tutor"}</strong>
              <p>{message.content}</p>
            </div>
          ))}
          {chat.pending && <p role="status">The tutor is writing…</p>}
          <div ref={end} />
        </div>
        {chat.error && <p role="alert" className="error">{chat.error} Your question is still in the field below.</p>}
        <form onSubmit={submit}>
          <label>
            Your question
            <textarea autoFocus maxLength={4000} value={chat.draft} onChange={(e) => onDraft(e.target.value)} onKeyDown={onKeyDown} />
          </label>
          <button disabled={chat.pending || !chat.draft.trim()}>{chat.pending ? "Waiting…" : "Send"}</button>
        </form>
      </section>
    </>
  );
}
