// Sends real requests to the running server and prints the answers.
// Start the server first (npm run 03), then run this in a second terminal: npm run 03:test
import { setTimeout as wait } from "node:timers/promises";

const URL = `http://localhost:${process.env.PORT || 8082}/career/analyze`;
const PAUSE_MS = 15_000; // the free Gemini plan allows 15 calls per minute, and one answer needs about 3

const backend = {
  targetRole: "Backend Developer",
  currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"],
  experienceLevel: "Fresher",
  location: "India",
};

const tests = [
  ["Backend role, Node.js skills", backend],
  ["Frontend role, React skills", { ...backend, targetRole: "Frontend Developer", currentSkills: ["HTML", "CSS", "JavaScript", "React"] }],
  ["AI Engineer without any skills", { ...backend, targetRole: "AI Engineer", currentSkills: [] }],
  ["Another location", { ...backend, location: "Berlin, Germany" }],
  ["Two weeks only (bonus)", { ...backend, weeksAvailable: 2 }],
  ["Missing target role", { ...backend, targetRole: undefined }],
  ["Skills are not a list", { ...backend, currentSkills: "JavaScript" }],
  ["Weeks are not a whole number", { ...backend, weeksAvailable: 2.5 }],
];

for (const [index, [name, body]] of tests.entries()) {
  const res = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(`===== ${index + 1}. ${name} =====`);
  console.log(`Request: ${JSON.stringify(body)}`);
  console.log(`HTTP ${res.status}`);
  console.log(`${data.response ?? data.error}\n`);
  if (res.status !== 400) await wait(PAUSE_MS);
}
