import { Router } from "express";
import {
    getAllMockTests,
    getMockTestById,
    createMockTest,
    updateMockTest,
    deleteMockTest
} from "../controllers/mocktest.controller";
import { isAuthenticated } from "../config/middleware";
import {
    startSession,
    syncSession,
    submitSession
} from "../controllers/mocktestSession.controller";

const router = Router();

// Secure Proctor Assessment Sessions
router.post("/:id/session/start", isAuthenticated, startSession);
router.patch("/sessions/:sessionId", isAuthenticated, syncSession);
router.post("/sessions/:sessionId/submit", isAuthenticated, submitSession);

router.route("/")
    .get(getAllMockTests)
    .post(createMockTest);

router.route("/:id")
    .get(getMockTestById)
    .put(updateMockTest)
    .delete(deleteMockTest);

export default router;
