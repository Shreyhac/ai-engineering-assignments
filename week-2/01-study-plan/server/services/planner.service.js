import { askModel } from "./llm.service.js";
import { STUDY_PLANNER_SYSTEM_PROMPT, buildStudyPlannerPrompt } from "../prompts/PlanGenerationPrompt.js";

// Only writes text. It never touches the database, so a preview can use it as often as needed.
export async function generateStudyPlan(goal, days) {
  const plan = await askModel(STUDY_PLANNER_SYSTEM_PROMPT, buildStudyPlannerPrompt(goal, days));
  console.log(`[ai] plan for goal ${goal._id}: ${days} days, ${days * goal.hoursPerDay} hours, ${plan.length} characters`);
  return plan;
}
