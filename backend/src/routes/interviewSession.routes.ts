import { Router } from "express";
import {
    getAllInterviewSessions,
    getInterviewSessionById,
    createInterviewSession,
    updateInterviewSession,
    deleteInterviewSession
} from "../controllers/interviewSession.controller";
const router = Router();

router.route("/")
    .get(getAllInterviewSessions)
    .post(createInterviewSession);

router.route("/:id")
    .get(getInterviewSessionById)
    .put(updateInterviewSession)
    .delete(deleteInterviewSession);

export default router;
