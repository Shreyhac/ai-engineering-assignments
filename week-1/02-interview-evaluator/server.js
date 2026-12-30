import express from "express";
import { llm } from "./llm.js";
import { buildMessages } from "./prompt.js";

const app = express();
app.use(express.json());

const REQUIRED_FIELDS = ["topic", "difficulty", "question", "candidateAnswer"];
const MAX_LENGTH = 4000;
const TIMEOUT_MS = 20000;

const isText = (value) => typeof value === "string" && value.trim() !== "";

// Returns an error message, or null if the request is fine.
function findProblem(body) {
  const missing = REQUIRED_FIELDS.find((field) => !isText(body[field]));
  if (missing) return `${missing} is required`;
  if (body.referenceAnswer !== undefined && !isText(body.referenceAnswer)) {
    return "referenceAnswer must be text, or left out";
  }
  const tooLong = [...REQUIRED_FIELDS, "referenceAnswer"].find((field) => body[field]?.length > MAX_LENGTH);
  if (tooLong) return `${tooLong} can have at most ${MAX_LENGTH} characters`;
  return null;
}

app.post("/interview/evaluate", async (req, res) => {
  // STEP 1: check the input before making a paid model call.
  const body = req.body ?? {};
  const problem = findProblem(body);
  if (problem) return res.status(400).json({ error: problem });

  // Take only the fields we know. JSON leaves out referenceAnswer when it is undefined.
  const { topic, difficulty, question, candidateAnswer, referenceAnswer } = body;

  try {
    // STEP 2: invoke returns an AIMessage: an object with the text and extra details.
    const message = await llm.invoke(
      buildMessages({ topic, difficulty, question, candidateAnswer, referenceAnswer }),
      { timeout: TIMEOUT_MS }
    );

    // STEP 3: send only the text.
    const response = message.text.trim();
    if (!response) return res.status(502).json({ error: "The AI service returned no answer" });
    return res.json({ response });
  } catch (error) {
    // The details stay in the server log. The client gets a general message.
    console.error("LangChain call failed:", error.message);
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
  console.log(`Interview evaluator: http://localhost:${PORT}`);
});
