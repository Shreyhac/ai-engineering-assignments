import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { createAgent, toolCallLimitMiddleware } from "langchain";
import { SYSTEM_PROMPT } from "./prompt.js";

// Stop early with a clear message. Never print the keys themselves.
for (const name of ["GEMINI_API_KEY", "TAVILY_API_KEY"]) {
  if (!process.env[name]) throw new Error(`Missing ${name}. Copy .env.example to .env and add your keys.`);
}

// Gemini reads and writes. It cannot open the internet by itself.
const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxRetries: 1,
});

// Tavily searches the web. It returns pages, not advice.
const searchTool = new TavilySearch({
  tavilyApiKey: process.env.TAVILY_API_KEY,
  maxResults: 5, // results for each search, not the number of searches
  topic: "general",
  searchDepth: "basic",
});

export const agent = createAgent({
  model: llm,
  tools: [searchTool],
  systemPrompt: SYSTEM_PROMPT,
  // A sentence in the prompt is only a wish. This is a real limit on the number of searches.
  middleware: [toolCallLimitMiddleware({ runLimit: 4 })],
});
