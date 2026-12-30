import express from "express";
import { researchCareer } from "./research.js";

const app = express();
app.use(express.json());

const isText = (value, max = 100) => typeof value === "string" && value.trim() !== "" && value.length <= max;

// Returns an error message, or null if the request is fine.
function findProblem({ targetRole, currentSkills, experienceLevel, location, weeksAvailable }) {
  if (!isText(targetRole)) return "targetRole is required (text, at most 100 characters)";
  if (!isText(experienceLevel)) return "experienceLevel is required (text, at most 100 characters)";
  if (!isText(location)) return "location is required (text, at most 100 characters)";
  // An empty list is fine: that is a beginner.
  if (!Array.isArray(currentSkills) || currentSkills.length > 50 || !currentSkills.every((skill) => isText(skill))) {
    return "currentSkills must be a list of texts (it can be empty)";
  }
  if (weeksAvailable !== undefined && !(Number.isInteger(weeksAvailable) && weeksAvailable >= 1 && weeksAvailable <= 12)) {
    return "weeksAvailable must be a whole number from 1 to 12";
  }
  return null;
}

app.post("/career/analyze", async (req, res) => {
  // STEP 1: check the input before making paid calls.
  const body = req.body ?? {};
  const problem = findProblem(body);
  if (problem) return res.status(400).json({ error: problem });

  const { targetRole, currentSkills, experienceLevel, location, weeksAvailable = 4 } = body;

  try {
    // STEP 2: let the agent search and write.
    const response = await researchCareer({ targetRole, currentSkills, experienceLevel, location, weeksAvailable });

    // STEP 3: no research means no answer. Say so instead of guessing.
    if (response === null) {
      return res.status(502).json({ error: "The web search failed, so there is no reliable market information. Please try again." });
    }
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
  console.log(`Career research assistant: http://localhost:${PORT}`);
});
