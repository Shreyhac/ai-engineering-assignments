import AnswerReview from "../models/AnswerReview.js";
import InterviewProfile, { LEVELS } from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import { isId, isText } from "../utils/validate.js";

function findProblem({ role, experienceLevel, topics }) {
  if (!isText(role, 100)) return "role is required (text, at most 100 characters)";
  if (!LEVELS.includes(experienceLevel)) return `experienceLevel must be one of: ${LEVELS.join(", ")}`;
  if (!Array.isArray(topics) || topics.length < 1 || topics.length > 20 || !topics.every((topic) => isText(topic, 60))) {
    return "topics must be a list of 1 to 20 texts";
  }
  return null;
}

export async function createProfile(req, res) {
  const { role, experienceLevel, topics } = req.body ?? {};
  const problem = findProblem({ role, experienceLevel, topics });
  if (problem) return res.status(400).json({ error: problem });
  return res.status(201).json(await InterviewProfile.create({ role, experienceLevel, topics }));
}

export async function listProfiles(req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1, _id: -1 }));
}

// Lists the saved records of one profile, the newest first. No AI is used here.
const listForProfile = (Model) => async (req, res) => {
  const { id } = req.params;
  if (!isId(id)) return res.status(400).json({ error: "The profile ID is not valid" });
  if (!(await InterviewProfile.exists({ _id: id }))) return res.status(404).json({ error: "Profile not found" });
  return res.json(await Model.find({ profileId: id }).sort({ createdAt: -1, _id: -1 }));
};

export const listReviews = listForProfile(AnswerReview);
export const listPracticeSets = listForProfile(PracticeSet);
