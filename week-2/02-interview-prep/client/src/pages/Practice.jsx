import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Practice({ profileId }) {
  const [count, setCount] = useState(5);
  const [questionsText, setQuestionsText] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [rubric, setRubric] = useState("conceptual");
  const [review, setReview] = useState(null);
  const [busy, setBusy] = useState(""); // "", "questions" or "review"
  const [error, setError] = useState("");

  // Shows the newest saved question set again after a refresh.
  useEffect(() => {
    if (!profileId) return;
    api(`/profiles/${profileId}/practice-sets`)
      .then((sets) => setQuestionsText((current) => current || sets[0]?.questionsText || ""))
      .catch((err) => setError(err.message));
  }, [profileId]);

  if (!profileId) return <p>Please add a profile first.</p>;

  async function run(name, action) {
    setBusy(name);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  function generate(e) {
    e.preventDefault();
    run("questions", async () => {
      const set = await api("/practice/generate", "POST", { profileId, questionCount: Number(count) });
      setQuestionsText(set.questionsText);
    });
  }

  function submitAnswer(e) {
    e.preventDefault();
    setReview(null);
    run("review", async () => setReview(await api("/practice/review", "POST", { profileId, question, answer, rubric })));
  }

  function chooseQuestion(text) {
    setQuestion(text);
    setAnswer("");
    setReview(null);
  }

  const lines = questionsText.split("\n").map((line) => line.trim()).filter(Boolean);

  return (
    <>
      <h1>Practice</h1>
      <section className="panel">
        <h2>Questions</h2>
        <form onSubmit={generate}>
          <label>
            Number of questions (1 to 10)
            <input type="number" min="1" max="10" required value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
          <button disabled={busy !== ""}>{busy === "questions" ? "Writing questions…" : "Write new questions"}</button>
        </form>
        {lines.length > 0 && <p>Click a question to answer it.</p>}
        {lines.map((line) => {
          const text = line.replace(/^\d+[.)]\s*/, "");
          return (
            <button key={line} type="button" className={`question ${question === text ? "active" : ""}`} disabled={busy !== ""} onClick={() => chooseQuestion(text)}>
              {line}
            </button>
          );
        })}
      </section>

      <section className="panel">
        <h2>Your answer</h2>
        <form onSubmit={submitAnswer}>
          <label>
            Question
            <input required maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <label>
            Answer
            <textarea required maxLength={5000} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>
          <label>
            Kind of interview
            <select value={rubric} onChange={(e) => setRubric(e.target.value)}>
              <option value="conceptual">Conceptual: explain an idea</option>
              <option value="coding">Coding: solve a task</option>
            </select>
          </label>
          <button disabled={busy !== "" || !question.trim() || !answer.trim()}>{busy === "review" ? "Reading your answer…" : "Get feedback"}</button>
        </form>
        {error && <p role="alert" className="error">{error}</p>}
        {review && (
          <>
            <h2>Feedback (saved)</h2>
            <p className="notes">{review.feedback}</p>
          </>
        )}
      </section>
    </>
  );
}
