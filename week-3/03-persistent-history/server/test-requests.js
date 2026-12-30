// Sends real requests to the running server and prints the answers.
// Part 1: npm run test:api              creates two conversations and prints their IDs
// Then stop the server and start it again.
// Part 2: npm run test:api -- <run ID>  continues the same conversations after the restart
const API = `http://localhost:${process.env.PORT || 8082}/api`;

let number = 0;
async function call(name, expected, method, path, body, describe = (data) => data.response) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  console.log(`===== ${++number}. ${name} =====`);
  console.log(`${method} ${path}${body ? ` ${JSON.stringify(body)}` : ""}`);
  console.log(`HTTP ${res.status} (${res.status === expected ? "as expected" : `WRONG, expected ${expected}`})`);
  console.log(`${data.error ?? describe(data)}\n`);
}

const oldRun = process.argv[2];
const run = oldRun ?? Date.now().toString(36);
const A = `chat-A-${run}`;
const B = `chat-B-${run}`;
const WHICH = "Which language do I prefer? One sentence.";
const say = (name, conversationId, prompt) => call(name, 200, "POST", "/tutor/chat", { conversationId, prompt });
const list = () =>
  call("List of the conversations, the latest first", 200, "GET", "/conversations", undefined, (data) =>
    data.filter(({ id }) => id === A || id === B).map(({ id, title }) => `- ${id}: ${title}`).join("\n"));
const messages = (id) =>
  call("Messages of one conversation, in order", 200, "GET", `/conversations/${id}/messages`, undefined, (data) =>
    data.messages.map(({ role, content }) => `- ${role}: ${content.replace(/\s+/g, " ").slice(0, 90)}`).join("\n"));

if (!oldRun) {
  await say("Chat A learns something", A, "My preferred language is JavaScript. I am a beginner.");
  await say("Chat B learns something else", B, "My preferred language is Python. I am a beginner.");
  await say("Chat A remembers", A, WHICH);
  await list();
  await messages(A);
  await call("Unknown conversation", 404, "GET", `/conversations/unknown-${run}/messages`);
  await call("ID with a wrong character", 400, "GET", "/conversations/a.b/messages");
  await call("Empty prompt", 400, "POST", "/tutor/chat", { conversationId: A, prompt: " " });
  await call("No ID", 400, "POST", "/tutor/chat", { prompt: "Hello" });
  console.log(`Now restart the server and run: npm run test:api -- ${run}`);
} else {
  await say("After the restart: chat A still remembers", A, WHICH);
  await say("After the restart: chat B still remembers its own language", B, WHICH);
  await say("A new conversation knows nothing", `chat-C-${run}`, WHICH);
  await list();
  await messages(B);
}
