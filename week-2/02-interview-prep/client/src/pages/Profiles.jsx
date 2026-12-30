import React, { useState } from "react";
import { api } from "../services/api.js";

const EMPTY = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ profiles, onCreated, onPractice }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const topics = form.topics.split(",").map((topic) => topic.trim()).filter(Boolean);
      await api("/profiles", "POST", { ...form, topics });
      setForm(EMPTY);
      await onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Interview profiles</h1>
      <section className="panel">
        <h2>New profile</h2>
        <form onSubmit={submit}>
          <div className="formgrid">
            <label>
              Role
              <input required maxLength={100} placeholder="Frontend Developer" value={form.role} onChange={change("role")} />
            </label>
            <label>
              Experience
              <select value={form.experienceLevel} onChange={change("experienceLevel")}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label>
              Topics (separated by commas)
              <input required placeholder="JavaScript, React" value={form.topics} onChange={change("topics")} />
            </label>
          </div>
          {error && <p role="alert" className="error">{error}</p>}
          <button disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
        </form>
      </section>

      <div className="cards">
        {profiles.map((profile) => (
          <article key={profile._id}>
            <span className="tag">{profile.experienceLevel}</span>
            <h2>{profile.role}</h2>
            <p>{profile.topics.join(", ")}</p>
            <button className="secondary" onClick={() => onPractice(profile._id)}>Practice</button>
          </article>
        ))}
      </div>
      {!profiles.length && <p>No profiles yet. Add the job you want to practise for.</p>}
    </>
  );
}
