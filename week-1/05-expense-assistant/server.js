import express from "express";
import { askExpenseAssistant } from "./agent.js";

const app = express();
app.use(express.json());

app.post("/expenses/chat", async (req, res) => {
  // STEP 1: check the input before calling the model.
  const { prompt, allowChanges = false } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 1000) {
    return res.status(400).json({ error: "prompt is required (text, at most 1000 characters)" });
  }
  // Bonus: only a real true allows the assistant to add an expense during this request.
  if (typeof allowChanges !== "boolean") {
    return res.status(400).json({ error: "allowChanges must be true or false" });
  }

  try {
    // STEP 2: the agent decides which tools to use.
    console.log(`[question] ${JSON.stringify(prompt)}`);
    const response = await askExpenseAssistant(prompt.trim(), allowChanges);

    // STEP 3: send only the final text.
    if (!response) return res.status(502).json({ error: "The AI service returned no answer" });
    return res.json({ response });
  } catch (error) {
    // The details stay in the server log. The client gets a general message.
    console.error("Agent failed:", error.message);
    return res.status(502).json({ error: "The AI service failed. Please try again." });
  }
});

// Express calls this when the request body is not valid JSON or is too large.
app.use((error, req, res, next) => {
  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  res.status(status).json({ error: status === 500 ? "Something went wrong" : "The request body is not valid" });
});

const PORT = process.env.PORT || 8082;
app.listen(PORT, (error) => {
  if (error) throw error; // for example: the port is already in use
  console.log(`Expense assistant: http://localhost:${PORT}`);
});
