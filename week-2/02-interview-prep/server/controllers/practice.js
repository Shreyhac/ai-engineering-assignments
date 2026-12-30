import AnswerReview from "../models/AnswerReview.js";
import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import { RUBRIC_NAMES } from "../prompts/evaluatorPrompt.js";
import { evaluateAnswer, writeQuestions } from "../services/interview.service.js";
import { isId, isText } from "../utils/validate.js";

const aiFailed = (res, error) => {
  console.error("AI failed:", error.message); // the details stay in the server log
  return res.status(502).json({ error: "The AI could not answer. Nothing was saved. Please try again." });
};

// POST /api/practice/generate
export async function generatePractice(req, res) {
  // STEP 1: check the input and load the saved profile.
  const { profileId, questionCount } = req.body ?? {};
  if (!isId(profileId)) return res.status(400).json({ error: "A valid profileId is required" });
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
    return res.status(400).json({ error: "questionCount must be a whole number from 1 to 10" });
  }
  const profile = await InterviewProfile.findById(profileId);
  if (!profile) return res.status(404).json({ error: "Profile not found" });

  // STEP 2: ask the interviewer model.
  let questionsText;
  try {
    questionsText = await writeQuestions(profile, questionCount);
  } catch (error) {
    return aiFailed(res, error);
  }

  // STEP 3: save only after a good answer.
  return res.status(201).json(await PracticeSet.create({ profileId, questionsText }));
}

// POST /api/practice/review
export async function reviewAnswer(req, res) {
  // STEP 1: check the input and load the saved profile.
  const { profileId, question, answer, rubric = "conceptual" } = req.body ?? {};
  if (!isId(profileId)) return res.status(400).json({ error: "A valid profileId is required" });
  if (!isText(question, 1000)) return res.status(400).json({ error: "question is required (text, at most 1000 characters)" });
  if (!isText(answer, 5000)) return res.status(400).json({ error: "answer is required (text, at most 5000 characters)" });
  if (!RUBRIC_NAMES.includes(rubric)) return res.status(400).json({ error: `rubric must be one of: ${RUBRIC_NAMES.join(", ")}` });

  const profile = await InterviewProfile.findById(profileId);
  if (!profile) return res.status(404).json({ error: "Profile not found" });

  // STEP 2: ask the evaluator model.
  let feedback;
  try {
    feedback = await evaluateAnswer(profile, { question: question.trim(), answer: answer.trim(), rubric });
  } catch (error) {
    return aiFailed(res, error);
  }

  // STEP 3: save only after a good answer.
  return res.status(201).json(await AnswerReview.create({ profileId, question, answer, rubric, feedback }));
}
