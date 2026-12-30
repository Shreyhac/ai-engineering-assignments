import "../config/env.js";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in week-3/.env");
}

const llm = new ChatGoogleGenerativeAI({
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.3,
  maxRetries: 1,
  maxOutputTokens: 8192,
});

// Sends the whole list of messages. The model knows nothing except this list.
// Returns only the text. Throws if the model fails, answers with nothing or stops in the middle.
export async function askModel(messages) {
  const result = await llm.invoke(messages, { signal: AbortSignal.timeout(60_000) });

  const text = result.text?.trim();
  if (!text) throw new Error("The model returned an empty answer");
  if (result.response_metadata?.finishReason === "MAX_TOKENS") throw new Error("The answer was cut off");
  return text;
}
