import { Router } from "express";
import { createDraft, listReviews } from "../controllers/reviews.js";
import { createSubmission, listSubmissions } from "../controllers/submissions.js";

const router = Router();
router.route("/").get(listSubmissions).post(createSubmission);
router.route("/:id/reviews").get(listReviews).post(createDraft);
export default router;
