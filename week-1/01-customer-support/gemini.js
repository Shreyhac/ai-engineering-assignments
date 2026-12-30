import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

// Stop early with a clear message. Never print the key itself.
if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
}

// One client for the whole server, instead of a new one for every request.
export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { timeout: 15000 }, // stop waiting after 15 seconds
});

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
