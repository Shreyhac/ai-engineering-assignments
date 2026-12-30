// Sends real requests to the running server and prints the answers.
// Start the server first (npm run 06), then run this in a second terminal: npm run 06:test
import { setTimeout as wait } from "node:timers/promises";

const URL = `http://localhost:${process.env.PORT || 8082}/shopping/chat`;
const PAUSE_MS = 12_000; // the free Gemini plan allows 15 calls per minute, and one answer needs about 3

const tests = [
  ["Price of one product", { prompt: "What is the price of the MacBook Air?" }],
  ["Laptops up to a price", { prompt: "Which laptops do you have under or equal to INR 60,000?" }],
  ["Sold-out product", { prompt: "Is the Dell Inspiron available?" }],
  ["Budget and RAM", { prompt: "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }],
  ["Comparison with online prices", { prompt: "Compare your ASUS Vivobook with online prices." }],
  ["Laptop and accessories (bonus tool)", { prompt: "I need a laptop and accessories within INR 60,000 in total. What do you suggest?" }],
  ["General question", { prompt: "What is an operating system?" }],
  ["Product that we do not sell", { prompt: "How much is the iPhone 17 in your store?" }],
  ["Empty prompt", { prompt: " " }],
  ["No prompt", {}],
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
