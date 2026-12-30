// Sends real requests to the running server and prints the answers.
// Start the server first (npm run 05), then run this in a second terminal: npm run 05:test
import { setTimeout as wait } from "node:timers/promises";

const URL = `http://localhost:${process.env.PORT || 8082}/expenses/chat`;
const PAUSE_MS = 9_000; // the free Gemini plan allows 15 calls per minute, and one answer needs about 2

const tests = [
  ["Total", { prompt: "How much have I spent?" }],
  ["One category", { prompt: "How much did I spend on food?" }],
  ["Highest category and what is left", { prompt: "Where am I spending the most money and how much budget is left?" }],
  ["Budget left", { prompt: "How much budget remains?" }],
  ["A purchase above the budget", { prompt: "Can I spend another INR 8,000?" }],
  ["Saving tips", { prompt: "How can I reduce expenses?" }],
  ["Unknown category", { prompt: "How much did I spend on rent?" }],
  ["Add an expense without permission (bonus)", { prompt: "Add an expense of INR 300 for food." }],
  ["Add an expense with permission (bonus)", { prompt: "Add an expense of INR 300 for food.", allowChanges: true }],
  ["The total has changed", { prompt: "What is my total now?" }],
  ["Empty prompt", { prompt: "" }],
  ["Permission is not true or false", { prompt: "Add INR 300 for food.", allowChanges: "yes" }],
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
