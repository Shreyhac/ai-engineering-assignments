import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { isId, isText } from "../utils/validate.js";

function findProblem({ rubricId, projectName, summary, codeExcerpt }) {
  if (!isId(rubricId)) return "A valid rubricId is required";
  if (!isText(projectName, 120)) return "projectName is required (text, at most 120 characters)";
  if (!isText(summary, 5000)) return "summary is required (text, at most 5000 characters)";
  if (typeof codeExcerpt !== "string" || codeExcerpt.length > 15000) return "codeExcerpt must be text, at most 15000 characters";
  return null;
}

export async function createSubmission(req, res) {
  const { rubricId, projectName, summary, codeExcerpt = "" } = req.body ?? {};
  const problem = findProblem({ rubricId, projectName, summary, codeExcerpt });
  if (problem) return res.status(400).json({ error: problem });
  if (!(await Rubric.exists({ _id: rubricId }))) return res.status(404).json({ error: "Rubric not found" });
  // The status is not taken from the request: every submission starts as "pending".
  return res.status(201).json(await Submission.create({ rubricId, projectName, summary, codeExcerpt }));
}

export async function listSubmissions(req, res) {
  res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1, _id: -1 }));
}
