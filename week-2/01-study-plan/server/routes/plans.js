import { Router } from "express";
import { createPlan, deletePlan, getPlan, listPlans, updatePlan } from "../controllers/plans.js";
import { confirmPlan, previewPlan } from "../controllers/planPreview.js";

const router = Router();
router.post("/preview", previewPlan);
router.post("/confirm", confirmPlan);
router.route("/").get(listPlans).post(createPlan);
router.route("/:id").get(getPlan).patch(updatePlan).delete(deletePlan);
export default router;
