import React, { useState } from "react";
import { api } from "../services/api.js";

// The four criteria from the assignment as a starting point.
const START = {
  title: "",
  assignmentInstructions: "",
  criteria: [
    { name: "Functionality", description: "" },
    { name: "Validation", description: "" },
    { name: "Error handling", description: "" },
    { name: "Code organization", description: "" },
  ],
};

export default function Rubrics({ rubrics, onCreated }) {
  const [form, setForm] = useState(START);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function changeCriterion(index, key, value) {
    setForm({ ...form, criteria: form.criteria.map((item, i) => (i === index ? { ...item, [key]: value } : item)) });
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/rubrics", "POST", form);
      setForm(START);
      await onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Rubrics</h1>
      <section className="panel">
        <h2>New rubric</h2>
        <form onSubmit={submit}>
          <label>
            Title
            <input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label>
            Assignment instructions
            <textarea required maxLength={5000} value={form.assignmentInstructions} onChange={(e) => setForm({ ...form, assignmentInstructions: e.target.value })} />
          </label>
          <h2>Criteria</h2>
          {form.criteria.map((criterion, index) => (
            <div className="criterion" key={index}>
              <input required maxLength={80} aria-label={`Name of criterion ${index + 1}`} placeholder="Name" value={criterion.name} onChange={(e) => changeCriterion(index, "name", e.target.value)} />
              <input required maxLength={500} aria-label={`Description of criterion ${index + 1}`} placeholder="What do you expect?" value={criterion.description} onChange={(e) => changeCriterion(index, "description", e.target.value)} />
              <button type="button" className="secondary" disabled={form.criteria.length === 1} onClick={() => setForm({ ...form, criteria: form.criteria.filter((_, i) => i !== index) })}>
                Remove
              </button>
            </div>
          ))}
          {error && <p role="alert" className="error">{error}</p>}
          <div className="actions">
            <button type="button" className="secondary" disabled={form.criteria.length === 10} onClick={() => setForm({ ...form, criteria: [...form.criteria, { name: "", description: "" }] })}>
              Add a criterion
            </button>
            <button disabled={busy}>{busy ? "Saving…" : "Save rubric"}</button>
          </div>
        </form>
      </section>
      {rubrics.map((rubric) => (
        <article key={rubric._id}>
          <h2>{rubric.title}</h2>
          <p className="notes">{rubric.assignmentInstructions}</p>
          <ul>
            {rubric.criteria.map((criterion) => (
              <li key={criterion.name}><strong>{criterion.name}:</strong> {criterion.description}</li>
            ))}
          </ul>
        </article>
      ))}
    </>
  );
}
