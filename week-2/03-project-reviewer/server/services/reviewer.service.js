import { REVIEWER_PROMPT, buildReviewRequest } from "../prompts/reviewerPrompt.js";
import { askModel } from "./llm.service.js";

export async function writeDraftReview(rubric, submission) {
  const text = await askModel(REVIEWER_PROMPT, buildReviewRequest(rubric, submission));
  console.log(`[ai] draft for "${submission.projectName}": ${rubric.criteria.length} criteria, ${text.length} characters`);
  return text;
}
