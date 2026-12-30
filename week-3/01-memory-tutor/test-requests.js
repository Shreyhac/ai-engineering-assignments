// Sends real requests to the running server and prints the answers.
// Start the server first (npm start), then run this in a second terminal: npm run test:api
import { setTimeout as wait } from "node:timers/promises";

const API = `http://localhost:${process.env.PORT || 8082}/api/tutor`;
const PAUSE_MS = 4_000; // the free Gemini plan allows 15 calls per minute

let number = 0;
async function send(name, conversationId, prompt) {
  const res = await fetch(`${API}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });
  const data = await res.json();
  console.log(`===== ${++number}. ${name} =====`);
  console.log(`Request: ${JSON.stringify({ conversationId, prompt })}`);
  console.log(`HTTP ${res.status}\n${data.response ?? data.error}\n`);
  if (res.status !== 400) await wait(PAUSE_MS);
}

const run = Date.now(); // new IDs for every run
const A = `chat-A-${run}`;
const B = `chat-B-${run}`;
const WHICH = "Which language do I prefer? One sentence.";

await send("Chat A learns something", A, "My preferred language is JavaScript. I am a beginner.");
await send("Chat B learns something else", B, "My preferred language is Python. I am a beginner.");
await send("Chat A remembers", A, WHICH);
await send("Chat B remembers its own language", B, WHICH);
await send("An example", A, "Explain closures with a small example.");
await send("A follow-up about this example", A, "Explain the previous example again, but simpler.");

const cleared = await fetch(`${API}/conversations/${A}`, { method: "DELETE" });
console.log(`===== ${++number}. Clear chat A =====\nHTTP ${cleared.status}\n`);
await send("Chat A is empty now", A, WHICH);
await send("Chat B still remembers", B, WHICH);
await send("No ID", undefined, "Hello");
await send("ID with a space", "chat A", "Hello");
await send("Empty prompt", A, "  ");
