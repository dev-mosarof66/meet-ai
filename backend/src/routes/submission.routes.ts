import { Router } from "express";
import { getSubmission, streamSubmission } from "../controllers/submission.controller";

const router = Router();

router.get("/:id", getSubmission);
router.get("/:id/stream", streamSubmission);

export default router;
