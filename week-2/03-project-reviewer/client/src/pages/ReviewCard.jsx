import React, { useState } from "react";
import { api } from "../services/api.js";

// The AI ends its draft with a note that is only for the instructor. It must not end up in the feedback for the student.
function splitNote(draft) {
  const start = draft.lastIndexOf("Note for the instructor:");
  return start < 1 ? { feedback: draft, note: "" } : { feedback: draft.slice(0, start).trim(), note: draft.slice(start) };
}

// One AI draft. It becomes feedback for the student only when the instructor clicks "Approve".
export default function ReviewCard({ review, canApprove, onApproved }) {
  const { feedback, note } = splitNote(review.draftFeedback);
  const [text, setText] = useState(feedback);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const approved = review.status === "approved";

  async function approve() {
    setBusy(true);
    setError("");
    try {
      await onApproved(await api(`/reviews/${review._id}/approve`, "PATCH", { finalFeedback: text }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article>
      <span className={`tag ${review.status}`}>{approved ? "Approved by the instructor" : "AI draft, not released"}</span>{" "}
      <small>{new Date(review.createdAt).toLocaleString()}</small>

      {approved && (
        <>
          <h2>Final feedback</h2>
          <p className="notes">{review.finalFeedback}</p>
          <details>
            <summary>Show the AI draft</summary>
            <p className="notes">{review.draftFeedback}</p>
          </details>
        </>
      )}

      {!approved && !canApprove && (
        <details>
          <summary>Show this draft (another review is already approved)</summary>
          <p className="notes">{review.draftFeedback}</p>
        </details>
      )}

      {!approved && canApprove && (
        <>
          {note && <p>{note} (The student does not see this note.)</p>}
          <label>
            Check and change the text before you approve it
            <textarea className="final" maxLength={10000} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} />
          </label>
          {error && <p role="alert" className="error">{error}</p>}
          <button disabled={busy || !text.trim()} onClick={approve}>
            {busy ? "Saving…" : "Approve this feedback"}
          </button>
        </>
      )}
    </article>
  );
}
