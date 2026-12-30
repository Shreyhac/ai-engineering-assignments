import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";
import ReviewCard from "./ReviewCard.jsx";

export default function Reviews({ submissions, selectedId, onSelect, onApproved }) {
  const submission = submissions.find((item) => item._id === selectedId);

  return (
    <>
      <h1>Submissions</h1>
      {!submissions.length && <p>No submissions yet. Add a rubric first, then a submission.</p>}
      <div className="board">
        <div>
          {submissions.map((item) => (
            <button key={item._id} className={`submission ${item._id === selectedId ? "active" : ""}`} onClick={() => onSelect(item._id)}>
              {item.projectName}
              <br />
              <span className={`tag ${item.status}`}>{item.status}</span>
            </button>
          ))}
        </div>
        {/* The key gives every submission a fresh panel, so text of one student never shows up under another one. */}
        {submission && <SubmissionPanel key={submission._id} submission={submission} onApproved={onApproved} />}
      </div>
    </>
  );
}

function SubmissionPanel({ submission, onApproved }) {
  const [reviews, setReviews] = useState(null); // null means: still loading
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = `/submissions/${submission._id}/reviews`;

  useEffect(() => {
    api(path).then(setReviews).catch((err) => setError(err.message));
  }, [path]);

  async function requestDraft() {
    setBusy(true);
    setError("");
    try {
      const draft = await api(path, "POST");
      setReviews((current) => [draft, ...(current ?? [])]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function showApproved(approved) {
    setReviews((current) => current.map((review) => (review._id === approved._id ? approved : review)));
    await onApproved(); // the list on the left shows the new status
  }

  const hasApproved = reviews?.some((review) => review.status === "approved") ?? false;

  return (
    <div>
      <section className="panel">
        <h2>{submission.projectName}</h2>
        <p>Rubric: {submission.rubricId?.title ?? "not found"}</p>
        <p className="notes">{submission.summary}</p>
        {submission.codeExcerpt ? <pre>{submission.codeExcerpt}</pre> : <p>The student did not send any code.</p>}
        <button disabled={busy} onClick={requestDraft}>
          {busy ? "The AI is writing a draft…" : reviews?.length ? "Ask for another draft" : "Ask the AI for a draft"}
        </button>
        {error && <p role="alert" className="error">{error}</p>}
      </section>
      {!reviews && !error && <p role="status">Loading reviews…</p>}
      {reviews?.map((review) => (
        <ReviewCard key={review._id} review={review} canApprove={!hasApproved} onApproved={showApproved} />
      ))}
    </div>
  );
}
