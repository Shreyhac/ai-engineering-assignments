import React, { useState } from "react";
import { api } from "../services/api.js";

export default function NewSubmission({ rubrics, onCreated }) {
  const [form, setForm] = useState({ rubricId: "", projectName: "", summary: "", codeExcerpt: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const submission = await api("/submissions", "POST", form);
      await onCreated(submission._id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <h1>New submission</h1>
      <section className="panel">
        <p>Use synthetic examples only, no real student data.</p>
        <form onSubmit={submit}>
          <label>
            Rubric
            <select required value={form.rubricId} onChange={change("rubricId")}>
              <option value="">Select a rubric</option>
              {rubrics.map((rubric) => (
                <option key={rubric._id} value={rubric._id}>{rubric.title}</option>
              ))}
            </select>
          </label>
          <label>
            Project name
            <input required maxLength={120} value={form.projectName} onChange={change("projectName")} />
          </label>
          <label>
            Summary
            <textarea required maxLength={5000} value={form.summary} onChange={change("summary")} />
          </label>
          <label>
            Code excerpt (optional)
            <textarea className="final" maxLength={15000} value={form.codeExcerpt} onChange={change("codeExcerpt")} />
          </label>
          {error && <p role="alert" className="error">{error}</p>}
          <button disabled={busy}>{busy ? "Saving…" : "Save submission"}</button>
        </form>
      </section>
    </>
  );
}
