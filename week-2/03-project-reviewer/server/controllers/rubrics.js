import Rubric from "../models/Rubric.js";
import { isText } from "../utils/validate.js";

function findProblem({ title, criteria, assignmentInstructions }) {
  if (!isText(title, 120)) return "title is required (text, at most 120 characters)";
  if (!isText(assignmentInstructions, 5000)) return "assignmentInstructions are required (text, at most 5000 characters)";
  if (!Array.isArray(criteria) || criteria.length < 1 || criteria.length > 10) return "criteria must be a list with 1 to 10 entries";
  if (!criteria.every((criterion) => isText(criterion?.name, 80) && isText(criterion?.description, 500))) {
    return "Every criterion needs a name (at most 80 characters) and a description (at most 500 characters)";
  }
  return null;
}

export async function createRubric(req, res) {
  const { title, criteria, assignmentInstructions } = req.body ?? {};
  const problem = findProblem({ title, criteria, assignmentInstructions });
  if (problem) return res.status(400).json({ error: problem });
  return res.status(201).json(await Rubric.create({ title, criteria, assignmentInstructions }));
}

export async function listRubrics(req, res) {
  res.json(await Rubric.find().sort({ createdAt: -1, _id: -1 }));
}
