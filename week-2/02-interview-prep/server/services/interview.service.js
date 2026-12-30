import { EVALUATOR_PROMPTS, buildReviewRequest } from "../prompts/evaluatorPrompt.js";
import { INTERVIEWER_PROMPT, buildQuestionRequest } from "../prompts/interviewerPrompt.js";
import { askModel } from "./llm.service.js";

// The model remembers nothing between calls. So every call gets the saved profile again.
export async function writeQuestions(profile, count) {
  const text = await askModel(INTERVIEWER_PROMPT, buildQuestionRequest(profile, count));
  console.log(`[ai] interviewer: ${count} questions for "${profile.role}" (${profile.experienceLevel}), ${text.length} characters`);
  return text;
}

export async function evaluateAnswer(profile, { question, answer, rubric }) {
  const text = await askModel(EVALUATOR_PROMPTS[rubric], buildReviewRequest(profile, question, answer));
  console.log(`[ai] evaluator (${rubric}): "${profile.role}" (${profile.experienceLevel}), ${text.length} characters`);
  return text;
}
