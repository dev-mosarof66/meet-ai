import { Router } from "express";
import {
    getAllProblems,
    getProblemById,
    createProblem,
    updateProblem,
    deleteProblem,
    runProblemCode,
    submitProblemCode
} from "../controllers/problem.controller";
import { isAuthenticated } from "../config/middleware";

const router = Router();

router.route("/")
    .get(getAllProblems)
    .post(createProblem);

router.route("/:id")
    .get(getProblemById)
    .put(updateProblem)
    .delete(deleteProblem);

router.post("/:id/run", runProblemCode);
router.post("/:id/submit", isAuthenticated, submitProblemCode);

export default router;
