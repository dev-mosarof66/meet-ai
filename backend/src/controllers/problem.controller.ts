import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Problem } from "../models/Problem.entity";
import { Submission } from "../models/Submission.entity";
import { User } from "../models/User.entity";
import { ILike } from "typeorm";
import { runJavaScriptSandbox } from "../utils/sandbox";
import { AuthenticatedRequest } from "../config/middleware";
import { enqueueSubmission } from "../queue/queue";

import { auth } from "../lib/auth";

const problemRepository = AppDataSource.getRepository(Problem);
const submissionRepository = AppDataSource.getRepository(Submission);

/**
 * Get all programming problems with advanced pagination, search, and category/difficulty filtering
 */
export const getAllProblems = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const search = (req.query.search as string) || "";
        const category = (req.query.category as string) || "All";
        const difficulty = req.query.difficulty as string;

        // Build conditional where clauses
        const whereClause: any = {};

        if (search) {
            whereClause.title = ILike(`%${search}%`);
        }

        if (category && category !== "All") {
            whereClause.category = category;
        }

        if (difficulty) {
            whereClause.difficulty = difficulty;
        }

        const [problems, total] = await problemRepository.findAndCount({
            where: whereClause,
            order: { createdAt: "DESC" },
            skip,
            take: limit,
        });

        // Resolve authenticated user session to map solved/attempted statuses
        const sessionData = await auth.api.getSession({
            headers: req.headers,
        });
        const userId = sessionData?.user?.id;

        let userSubmissionsMap: Record<string, "solved" | "attempted" | "todo"> = {};

        if (userId) {
            const userSubmissions = await submissionRepository.find({
                where: { user: { id: userId } },
                relations: ["problem"],
            });
            for (const sub of userSubmissions) {
                if (sub.problem?.id) {
                    const currentStatus = userSubmissionsMap[sub.problem.id];
                    if (currentStatus === "solved") continue;
                    userSubmissionsMap[sub.problem.id] = sub.status;
                }
            }
        }

        const enrichedProblems = problems.map(problem => ({
            ...problem,
            status: userSubmissionsMap[problem.id] || "todo"
        }));

        res.status(200).json({
            success: true,
            data: enrichedProblems,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get a single programming problem by ID
 */
export const getProblemById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const problem = await problemRepository.findOne({ where: { id } });

        if (!problem) {
            res.status(404).json({
                success: false,
                message: `Problem with ID ${id} not found`,
            });
            return;
        }

        // Resolve authenticated user session to map solved/attempted status
        const sessionData = await auth.api.getSession({
            headers: req.headers,
        });
        const userId = sessionData?.user?.id;

        let status: "solved" | "attempted" | "todo" = "todo";

        if (userId) {
            const lastSubmission = await submissionRepository.findOne({
                where: { user: { id: userId }, problem: { id } },
                order: { createdAt: "DESC" }
            });
            if (lastSubmission) {
                const hasSolved = await submissionRepository.findOne({
                    where: { user: { id: userId }, problem: { id }, status: "solved" }
                });
                status = hasSolved ? "solved" : lastSubmission.status;
            }
        }

        const enrichedProblem = {
            ...problem,
            status
        };

        res.status(200).json({
            success: true,
            data: enrichedProblem,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create a new programming problem challenge
 */
export const createProblem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const {
            title,
            difficulty,
            category,
            tags,
            description,
            constraints,
            testCases,
            starterCode,
            judgeType,
            languageSupport,
            functionName,
            checkerCode,
            timeLimit,
            memoryLimit
        } = req.body;

        if (!title || !category) {
            res.status(400).json({
                success: false,
                message: "Title and Category are required fields",
            });
            return;
        }

        const newProblem = problemRepository.create({
            title,
            difficulty,
            category,
            acceptance: "0%",
            tags,
            description,
            constraints,
            testCases,
            starterCode,
            judgeType: judgeType || "exact",
            languageSupport: languageSupport || ["javascript", "python"],
            functionName,
            checkerCode,
            timeLimit: timeLimit ? parseFloat(timeLimit) : 2000,
            memoryLimit: memoryLimit ? parseInt(memoryLimit) : 128
        });

        const savedProblem = await problemRepository.save(newProblem);

        res.status(201).json({
            success: true,
            message: "Problem challenge created successfully",
            data: savedProblem,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an existing programming problem by ID
 */
export const updateProblem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const problem = await problemRepository.findOne({ where: { id } });

        if (!problem) {
            res.status(404).json({
                success: false,
                message: `Problem with ID ${id} not found`,
            });
            return;
        }

        // Merge updates
        problemRepository.merge(problem, req.body);
        const updatedProblem = await problemRepository.save(problem);

        res.status(200).json({
            success: true,
            message: "Problem challenge updated successfully",
            data: updatedProblem,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a programming problem by ID
 */
export const deleteProblem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const problem = await problemRepository.findOne({ where: { id } });

        if (!problem) {
            res.status(404).json({
                success: false,
                message: `Problem with ID ${id} not found`,
            });
            return;
        }

        await problemRepository.remove(problem);

        res.status(200).json({
            success: true,
            message: `Problem challenge with ID ${id} deleted successfully`,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Run problem code against sample test cases (Dry Run)
 */
export const runProblemCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const { code, language } = req.body;

        const problem = await problemRepository.findOne({ where: { id } });
        if (!problem) {
            res.status(404).json({ success: false, message: "Problem not found" });
            return;
        }

        // Filter sample test cases for dry run
        const sampleTestCases = (problem.testCases || []).filter(tc => tc.isSample);
        if (sampleTestCases.length === 0 && problem.testCases && problem.testCases.length > 0) {
            // fallback if no sample is explicitly flagged
            sampleTestCases.push(problem.testCases[0]);
        }

        if (sampleTestCases.length === 0) {
            res.status(400).json({ success: false, message: "No sample test cases defined for this problem." });
            return;
        }

        // Run JavaScript execution sandbox
        const results = runJavaScriptSandbox(problem.title, code || "", sampleTestCases);

        // Return first failed result details or standard success payload
        const firstFailed = results.find(r => !r.passed);

        res.status(200).json({
            success: true,
            data: {
                passed: !firstFailed,
                results: results,
                firstFailed: firstFailed || null
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Submit problem code. Two paths controlled by USE_QUEUE:
 *  - true  (default): persist submission as QUEUED, enqueue BullMQ job, return { submissionId }.
 *    The client subscribes to GET /api/submissions/:id/stream for live verdicts.
 *  - false: legacy synchronous JS-VM path; runs inline and returns full results.
 */
export const submitProblemCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authReq = req as AuthenticatedRequest;
        const userId = authReq.user?.id;

        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized: Please log in to submit your solution." });
            return;
        }

        const { id } = req.params as { id: string };
        const { code, language } = req.body;

        const problem = await problemRepository.findOne({ where: { id } });
        if (!problem) {
            res.status(404).json({ success: false, message: "Problem not found" });
            return;
        }

        const testCases = problem.testCases || [];
        if (testCases.length === 0) {
            res.status(400).json({ success: false, message: "No validation test cases defined for this problem." });
            return;
        }

        const useQueue = process.env.USE_QUEUE !== "false";

        // --- Async path (Phase 1) ----------------------------------------
        if (useQueue) {
            const submissionRepository = AppDataSource.getRepository(Submission);
            const newSubmission = submissionRepository.create({
                user: { id: userId },
                problem: { id },
                status: "attempted",
                runStatus: "QUEUED",
                language: language || "javascript",
                code: code || "",
            });
            const saved = await submissionRepository.save(newSubmission);
            await enqueueSubmission(saved.id);

            res.status(202).json({
                success: true,
                data: {
                    submissionId: saved.id,
                    runStatus: saved.runStatus,
                    streamUrl: `/api/submissions/${saved.id}/stream`,
                },
            });
            return;
        }

        // --- Legacy synchronous path (USE_QUEUE=false) -------------------
        const results = runJavaScriptSandbox(problem.title, code || "", testCases);
        const firstFailed = results.find(r => !r.passed);
        const allPassed = !firstFailed;

        const submissionRepository = AppDataSource.getRepository(Submission);
        const newSubmission = submissionRepository.create({
            user: { id: userId },
            problem: { id },
            status: allPassed ? "solved" : "attempted",
            runStatus: "DONE",
            verdict: allPassed ? "AC" : "WA",
            language: language || "javascript",
            code: code || "",
        });
        await submissionRepository.save(newSubmission);

        let eloGained = 0;
        let xpGained = 0;
        let oldElo = 1200;
        let newElo = 1200;

        if (allPassed) {
            const userRepository = AppDataSource.getRepository(User);
            const user = await userRepository.findOne({ where: { id: userId } });
            if (user) {
                oldElo = user.eloRating;
                const diff = problem.difficulty || "Medium";
                const problemElo = diff === "Easy" ? 1000 : diff === "Medium" ? 1400 : 1800;
                const expected = 1 / (1 + Math.pow(10, (problemElo - user.eloRating) / 400));
                eloGained = Math.round(32 * (1.0 - expected));
                if (eloGained < 2) eloGained = 2;
                xpGained = diff === "Easy" ? 50 : diff === "Medium" ? 100 : 200;
                user.eloRating += eloGained;
                user.xp += xpGained;
                user.level = Math.floor(user.xp / 100) + 1;
                await userRepository.save(user);
                newElo = user.eloRating;
            }
        }

        res.status(200).json({
            success: true,
            data: {
                passed: allPassed,
                results,
                firstFailed: firstFailed || null,
                eloGained: allPassed ? eloGained : 0,
                xpGained: allPassed ? xpGained : 0,
                oldElo: allPassed ? oldElo : undefined,
                newElo: allPassed ? newElo : undefined,
            },
        });
    } catch (error) {
        next(error);
    }
};
