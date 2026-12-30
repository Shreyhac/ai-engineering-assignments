import React, { useEffect, useState } from "react";
import NewSubmission from "./pages/NewSubmission.jsx";
import Reviews from "./pages/Reviews.jsx";
import Rubrics from "./pages/Rubrics.jsx";
import { api } from "./services/api.js";

const PAGES = ["Reviews", "New submission", "Rubrics"];

export default function App() {
  const [page, setPage] = useState("Reviews");
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const [rubricList, submissionList] = await Promise.all([api("/rubrics"), api("/submissions")]);
      setRubrics(rubricList);
      setSubmissions(submissionList);
      setSelectedId((current) => current || submissionList[0]?._id || "");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function openSubmission(id) {
    await load();
    setSelectedId(id);
    setPage("Reviews");
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">Project <span>reviews</span></div>
        <nav>
          {PAGES.map((name) => (
            <button key={name} className={page === name ? "active" : ""} onClick={() => setPage(name)}>
              {name}
            </button>
          ))}
        </nav>
        <footer>Week 2 · Assignment 3</footer>
      </aside>
      <main>
        {error && (
          <div role="alert" className="error">
            {error} <button className="secondary" onClick={load}>Try again</button>
          </div>
        )}
        {page === "Reviews" && (
          <Reviews submissions={submissions} selectedId={selectedId} onSelect={setSelectedId} onApproved={load} />
        )}
        {page === "New submission" && <NewSubmission rubrics={rubrics} onCreated={openSubmission} />}
        {page === "Rubrics" && <Rubrics rubrics={rubrics} onCreated={load} />}
      </main>
    </div>
  );
}
