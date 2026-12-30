import Review from "../models/Review.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { writeDraftReview } from "../services/reviewer.service.js";
import { isId, isText } from "../utils/validate.js";

// POST /api/submissions/:id/reviews: the AI writes a draft. It never approves anything.
export async function createDraft(req, res) {
  // STEP 1: load the submission and its rubric.
  const { id } = req.params;
  if (!isId(id)) return res.status(400).json({ error: "The submission ID is not valid" });
  const submission = await Submission.findById(id);
  if (!submission) return res.status(404).json({ error: "Submission not found" });
  const rubric = await Rubric.findById(submission.rubricId);
  if (!rubric) return res.status(404).json({ error: "The rubric of this submission was not found" });

  // STEP 2: ask the model.
  let draftFeedback;
  try {
    draftFeedback = await writeDraftReview(rubric, submission);
  } catch (error) {
    console.error("AI failed:", error.message); // the details stay in the server log
    return res.status(502).json({ error: "The AI could not write a review. Nothing was saved. Please try again." });
  }

  // STEP 3: save it as a new draft. Earlier drafts and an approved review stay as they are.
  return res.status(201).json(await Review.create({ submissionId: id, draftFeedback }));
}

// GET /api/submissions/:id/reviews
export async function listReviews(req, res) {
  const { id } = req.params;
  if (!isId(id)) return res.status(400).json({ error: "The submission ID is not valid" });
  if (!(await Submission.exists({ _id: id }))) return res.status(404).json({ error: "Submission not found" });
  return res.json(await Review.find({ submissionId: id }).sort({ createdAt: -1, _id: -1 }));
}

// PATCH /api/reviews/:id/approve: the decision of the instructor. No AI is used here.
export async function approveReview(req, res) {
  const { id } = req.params;
  const { finalFeedback } = req.body ?? {};
  if (!isId(id)) return res.status(400).json({ error: "The review ID is not valid" });
  if (!isText(finalFeedback, 10000)) return res.status(400).json({ error: "finalFeedback is required (text, at most 10000 characters)" });

  let review;
  try {
    // Finds and changes the review in one step, so two clicks at the same moment cannot both approve it.
    review = await Review.findOneAndUpdate(
      { _id: id, status: "draft" },
      { finalFeedback, status: "approved" },
      { returnDocument: "after", runValidators: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error; // 11000: the unique index found another approved review
    return res.status(409).json({ error: "This submission already has an approved review" });
  }

  if (!review) {
    if (await Review.exists({ _id: id })) return res.status(409).json({ error: "This review is already approved" });
    return res.status(404).json({ error: "Review not found" });
  }

  await Submission.updateOne({ _id: review.submissionId }, { status: "reviewed" });
  return res.json(review);
}
