import React, { useState } from "react";
import { api } from "../services/api.js";

// AI plans: preview, make a new one, save. Only "Save this plan" writes to the database.
export default function PlanPreview({ goals, onSaved }) {
  const [goalId, setGoalId] = useState("");
  const [preview, setPreview] = useState(null); // the answer of the server, with the goal version
  const [draft, setDraft] = useState(""); // the text, which the student may change before saving
  const [busy, setBusy] = useState(""); // "", "writing" or "saving"
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function clearPreview() {
    setPreview(null);
    setDraft("");
  }

  // A preview belongs to one goal, so another goal starts without one.
  function selectGoal(id) {
    setGoalId(id);
    clearPreview();
    setError("");
    setMessage("");
  }

  async function makePreview() {
    setBusy("writing");
    setError("");
    setMessage("");
    try {
      const data = await api("/plans/preview", "POST", { goalId });
      setPreview(data);
      setDraft(data.generatedPlan);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function save() {
    setBusy("saving");
    setError("");
    try {
      const { goalVersion, previewId } = preview;
      await api("/plans/confirm", "POST", { goalId, goalVersion, previewId, generatedPlan: draft });
      clearPreview();
      setMessage("The plan is saved. You find it below.");
      await onSaved();
    } catch (err) {
      if (err.status === 409) clearPreview(); // the goal was changed, so this preview is too old
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="panel">
      <h2>Plan with AI</h2>
      <label>
        Study goal
        <select value={goalId} disabled={busy !== ""} onChange={(e) => selectGoal(e.target.value)}>
          <option value="">Select a goal</option>
          {goals.map((goal) => (
            <option key={goal._id} value={goal._id}>
              {goal.subject} (until {goal.deadline.slice(0, 10)}, {goal.hoursPerDay} h/day)
            </option>
          ))}
        </select>
      </label>

      {preview && (
        <>
          <p>
            <span className="tag">Preview, not saved</span> {preview.days} {preview.days === 1 ? "day" : "days"}, {preview.availableHours} hours in total
          </p>
          <label>
            Your plan (you can change it)
            <textarea className="plan-draft" maxLength={50000} value={draft} disabled={busy !== ""} onChange={(e) => setDraft(e.target.value)} />
          </label>
        </>
      )}

      {busy === "writing" && <p role="status">The AI is writing your plan. This can take some seconds.</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status">{message}</p>}

      <div className="actions">
        {preview && (
          <button type="button" disabled={busy !== "" || !draft.trim()} onClick={save}>
            {busy === "saving" ? "Saving…" : "Save this plan"}
          </button>
        )}
        <button type="button" className={preview ? "secondary" : ""} disabled={!goalId || busy !== ""} onClick={makePreview}>
          {preview ? "Write another one" : "Preview a plan"}
        </button>
        {preview && (
          <button type="button" className="secondary" disabled={busy !== ""} onClick={clearPreview}>
            Discard
          </button>
        )}
      </div>
    </section>
  );
}
