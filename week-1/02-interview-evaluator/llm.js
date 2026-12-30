import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

// Stop early with a clear message. Never print the key itself.
if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
}

// One LangChain chat model for the whole server, instead of a new one for every request.
export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2, // low, so the same answer gets a similar score each time
  maxRetries: 1,
});
