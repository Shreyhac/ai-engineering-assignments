import express from "express";
import { ai, model } from "./gemini.js";
import { ALLOWED_TONES, buildPrompt, systemInstruction } from "./prompt.js";

const app = express();
app.use(express.json());

const isText = (value) => typeof value === "string" && value.trim() !== "";

// Returns an error message, or null if the request is fine.
function findProblem({ customerName, complaint, tone }) {
  if (!isText(customerName)) return "customerName is required";
  if (!isText(complaint)) return "complaint is required";
  if (customerName.length > 100) return "customerName can have at most 100 characters";
  if (complaint.length > 2000) return "complaint can have at most 2000 characters";
  if (!ALLOWED_TONES.includes(tone)) return `tone must be one of: ${ALLOWED_TONES.join(", ")}`;
  return null;
}

app.post("/support/reply", async (req, res) => {
  // STEP 1: check the input before making a paid model call.
  const body = req.body ?? {};
  const problem = findProblem(body);
  if (problem) return res.status(400).json({ error: problem });

  try {
    // STEP 2: ask Gemini for a reply.
    const result = await ai.models.generateContent({
      model,
      contents: buildPrompt({
        customerName: body.customerName.trim(),
        complaint: body.complaint.trim(),
        tone: body.tone,
      }),
      config: { systemInstruction },
    });

    // STEP 3: send only the text, not the whole Gemini object.
    const response = result.text?.trim();
    if (!response) return res.status(502).json({ error: "The AI service returned no answer" });
    return res.json({ response });
  } catch (error) {
    // The details stay in the server log. The client gets a general message.
    console.error("Gemini call failed:", error.message);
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
  console.log(`Customer support assistant: http://localhost:${PORT}`);
});
