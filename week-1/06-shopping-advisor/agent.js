import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { createAgent, toolCallLimitMiddleware } from "langchain";
import { SYSTEM_PROMPT } from "./prompt.js";
import { tools } from "./tools.js";
import { readSearches, removeUnknownLinks } from "./web-results.js";

const TIMEOUT_MS = 60_000;

// Stop early with a clear message. Never print the key itself.
if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your keys.");
}

const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0,
  maxRetries: 1,
});

const agent = createAgent({
  model: llm,
  tools,
  systemPrompt: SYSTEM_PROMPT,
  // Real limits, so the agent cannot run forever or use up the paid searches.
  middleware: [toolCallLimitMiddleware({ runLimit: 10 }), toolCallLimitMiddleware({ toolName: "tavily_search", runLimit: 2 })],
});

// Returns only the final text. It is empty if the agent stopped without an answer.
export async function askShoppingAdvisor(prompt) {
  const { messages } = await agent.invoke(
    { messages: [{ role: "user", content: prompt }] },
    { signal: AbortSignal.timeout(TIMEOUT_MS) }
  );

  const searches = readSearches(messages);
  for (const { query, urls, error } of searches) {
    console.log(`[tool] tavily_search("${query}") -> ${error ? `failed: ${error.split("\n")[0].slice(0, 80)}` : `${urls.length} results`}`);
    urls.forEach((url) => console.log(`         ${url}`));
  }

  const last = messages.at(-1);
  if (last.type !== "ai") return "";
  return removeUnknownLinks(last.text.trim(), searches.flatMap((search) => search.urls));
}
