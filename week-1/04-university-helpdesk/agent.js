import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { createAgent, toolCallLimitMiddleware } from "langchain";
import { SYSTEM_PROMPT } from "./prompt.js";
import { getUniversityInformation } from "./tools.js";

const TIMEOUT_MS = 30_000;

// Stop early with a clear message. Never print the key itself.
if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
}

const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0,
  maxRetries: 1,
});

const agent = createAgent({
  model: llm,
  tools: [getUniversityInformation],
  systemPrompt: SYSTEM_PROMPT,
  middleware: [toolCallLimitMiddleware({ runLimit: 8 })], // a real limit, so the agent cannot run forever
});

// Returns only the final text. It is empty if the agent stopped without an answer.
export async function askHelpdesk(prompt) {
  const { messages } = await agent.invoke(
    { messages: [{ role: "user", content: prompt }] },
    { signal: AbortSignal.timeout(TIMEOUT_MS) }
  );
  const last = messages.at(-1);
  return last.type === "ai" ? last.text.trim() : "";
}
