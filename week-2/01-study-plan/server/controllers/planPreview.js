import { randomUUID } from "node:crypto";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan, { MAX_PLAN_LENGTH } from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { countStudyDays, findDateProblem } from "../utils/studyDays.js";

const isId = (value) => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
const isText = (value, max) => typeof value === "string" && value.trim() !== "" && value.length <= max;

// POST /api/plans/preview: writes a plan with AI and saves nothing.
export async function previewPlan(req, res) {
  // STEP 1: check the input and load the goal. Hours and deadline always come from the database.
  const { goalId } = req.body ?? {};
  if (!isId(goalId)) return res.status(400).json({ error: "A valid goalId is required" });

  const goal = await StudyGoal.findById(goalId);
  if (!goal) return res.status(404).json({ error: "Study goal not found" });

  // STEP 2: check the dates before calling the model.
  const days = countStudyDays(goal.deadline);
  const problem = findDateProblem(days);
  if (problem) return res.status(400).json({ error: problem });

  // STEP 3: ask the model. Only an AI problem ends as 502, a database problem is a 500 (see index.js).
  let generatedPlan;
  try {
    generatedPlan = await generateStudyPlan(goal, days);
  } catch (error) {
    console.error("AI failed:", error.message);
    return res.status(502).json({ error: "The AI could not write a plan. Please try again." });
  }

  return res.json({
    goalId: goal.id,
    days,
    availableHours: days * goal.hoursPerDay,
    goalVersion: goal.updatedAt.toISOString(), // from before the AI call, so an edit during the call is noticed too
    previewId: randomUUID(),
    generatedPlan,
  });
}

// POST /api/plans/confirm: saves the text that the student approved. The model is not called again.
export async function confirmPlan(req, res) {
  // STEP 1: check the input.
  const { goalId, goalVersion, generatedPlan, previewId } = req.body ?? {};
  if (!isId(goalId)) return res.status(400).json({ error: "A valid goalId is required" });
  if (!isText(goalVersion, 40)) return res.status(400).json({ error: "The goalVersion of the preview is required" });
  if (!isText(generatedPlan, MAX_PLAN_LENGTH)) {
    return res.status(400).json({ error: `The plan needs some text, at most ${MAX_PLAN_LENGTH} characters` });
  }
  if (previewId !== undefined && !isText(previewId, 100)) return res.status(400).json({ error: "The previewId is not valid" });

  // STEP 2: the goal must still be the same as in the preview, and the deadline must still be possible.
  const goal = await StudyGoal.findById(goalId);
  if (!goal) return res.status(404).json({ error: "Study goal not found" });

  // Bonus: a second click on "Save" gets the plan that is already saved.
  const saved = previewId && (await StudyPlan.findOne({ previewId, goalId }));
  if (saved) return res.json(saved);

  if (goal.updatedAt.toISOString() !== goalVersion) {
    return res.status(409).json({ error: "The goal was changed after this preview. Please make a new preview." });
  }
  const problem = findDateProblem(countStudyDays(goal.deadline));
  if (problem) return res.status(400).json({ error: problem });

  // STEP 3: save it.
  try {
    const plan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI study plan: ${goal.subject}`.slice(0, 120),
      generatedPlan: generatedPlan.trim(),
      source: "ai",
      previewId,
    });
    return res.status(201).json(plan);
  } catch (error) {
    // Two clicks at the same moment: the unique index lets only one of them save.
    if (error.code !== 11000) throw error;
    const existing = await StudyPlan.findOne({ previewId, goalId });
    if (!existing) return res.status(409).json({ error: "This preview was already used" });
    return res.json(existing);
  }
}
