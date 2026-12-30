import React, { useEffect, useState } from "react";
import History from "./pages/History.jsx";
import Practice from "./pages/Practice.jsx";
import Profiles from "./pages/Profiles.jsx";
import { api } from "./services/api.js";

const PAGES = ["Profiles", "Practice", "Feedback"];

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [error, setError] = useState("");

  async function loadProfiles() {
    setError("");
    try {
      const list = await api("/profiles");
      setProfiles(list);
      setProfileId((current) => current || list[0]?._id || "");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  function openPractice(id) {
    setProfileId(id);
    setPage("Practice");
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">Interview <span>practice</span></div>
        <nav>
          {PAGES.map((name) => (
            <button key={name} className={page === name ? "active" : ""} onClick={() => setPage(name)}>
              {name}
            </button>
          ))}
        </nav>
        <footer>Week 2 · Assignment 2</footer>
      </aside>
      <main>
        {error && (
          <div role="alert" className="error">
            {error} <button className="secondary" onClick={loadProfiles}>Try again</button>
          </div>
        )}
        {page !== "Profiles" && profiles.length > 0 && (
          <label>
            Profile
            <select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
              {profiles.map((profile) => (
                <option key={profile._id} value={profile._id}>
                  {profile.role} ({profile.experienceLevel}): {profile.topics.join(", ")}
                </option>
              ))}
            </select>
          </label>
        )}
        {page === "Profiles" && <Profiles profiles={profiles} onCreated={loadProfiles} onPractice={openPractice} />}
        {/* The key gives every profile a fresh page, so an answer of one profile never shows up under another one. */}
        {page === "Practice" && <Practice key={profileId} profileId={profileId} />}
        {page === "Feedback" && <History key={profileId} profileId={profileId} />}
      </main>
    </div>
  );
}
