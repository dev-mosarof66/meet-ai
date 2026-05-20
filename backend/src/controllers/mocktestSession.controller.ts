import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../config/middleware";
import { AppDataSource } from "../data-source";
import { MockTestSession } from "../models/MockTestSession.entity";
import { MockTest } from "../models/MockTest.entity";
import { User } from "../models/User.entity";

const sessionRepo = AppDataSource.getRepository(MockTestSession);
const testRepo = AppDataSource.getRepository(MockTest);

export const startSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const mockTestId = req.params.id as string;
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        // 1. Check if session already exists for this user and mock test
        let session = await sessionRepo.findOne({
            where: { userId, mockTestId }
        });

        if (session) {
            if (session.strikes <= 0) {
                res.status(403).json({
                    success: false,
                    message: "Strikes finished. You cannot enter this assessment.",
                    data: session
                });
                return;
            }

            res.status(200).json({
                success: true,
                message: session.status === "submitted" ? "Assessment already submitted" : "Active session recovered",
                data: session
            });
            return;
        }

        // 2. Fetch mock test info to get duration
        const mockTest = await testRepo.findOne({ where: { id: mockTestId } });
        if (!mockTest) {
            res.status(404).json({ success: false, message: "Mock test not found" });
            return;
        }

        const durationMinutes = parseInt(mockTest.duration) || 90;
        const timeRemaining = durationMinutes * 60;

        const newSession = sessionRepo.create({
            userId,
            mockTestId,
            timeRemaining,
            strikes: 3,
            status: "started",
            savedCode: {}
        });

        const savedSession = await sessionRepo.save(newSession);

        res.status(201).json({
            success: true,
            message: "New secure mock test session initialized",
            data: savedSession
        });
    } catch (error) {
        next(error);
    }
};

export const syncSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const sessionId = req.params.sessionId as string;
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const session = await sessionRepo.findOne({
            where: { id: sessionId, userId }
        });

        if (!session) {
            res.status(404).json({ success: false, message: "Mock test session not found" });
            return;
        }

        const { savedCode, timeRemaining, status } = req.body;

        session.timeRemaining = timeRemaining;
        const newStrike = Math.max(0, session.strikes - 1);
        session.strikes = newStrike;

        if (savedCode) {
            session.savedCode = {
                ...session.savedCode,
                ...savedCode
            };
        }

        if (status !== undefined) {
            session.status = status === "ongoing" ? "started" : status;
        }

        const updatedSession = await sessionRepo.save(session);

        res.status(200).json({
            success: true,
            message: "Session sync completed",
            data: updatedSession
        });
    } catch (error) {
        next(error);
    }
};

export const submitSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const sessionId = req.params.sessionId as string;
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const session = await sessionRepo.findOne({
            where: { id: sessionId, userId }
        });

        if (!session) {
            res.status(404).json({ success: false, message: "Mock test session not found" });
            return;
        }

        const { savedCode, timeRemaining, status } = req.body;

        if (timeRemaining !== undefined) session.timeRemaining = timeRemaining;
        if (savedCode) {
            session.savedCode = {
                ...session.savedCode,
                ...savedCode
            };
        }

        const originalStatus = session.status;
        session.status = status === "ongoing" ? "started" : (status || "submitted");
        
        let eloGained = 0;
        let oldElo = 1200;
        let newElo = 1200;

        // Apply Elo rating increase only when transitioning to 'submitted' for the first time
        if (originalStatus !== "submitted" && session.status === "submitted") {
            const mockTest = await testRepo.findOne({ where: { id: session.mockTestId } });
            const userRepo = AppDataSource.getRepository(User);
            const user = await userRepo.findOne({ where: { id: userId } });

            if (user && mockTest) {
                oldElo = user.eloRating;
                const diff = mockTest.difficulty || "Medium";
                const problemElo = diff === "Easy" ? 1000 : diff === "Medium" ? 1400 : 1800;
                
                // Expected score probability based on relative ratings
                const expected = 1 / (1 + Math.pow(10, (problemElo - user.eloRating) / 400));
                const K = 32;
                
                // Elo rating increase calculation
                eloGained = Math.round(K * (1.0 - expected));
                if (eloGained < 2) eloGained = 2; // Always award at least +2 Elo for finishing
                
                user.eloRating += eloGained;
                await userRepo.save(user);
                newElo = user.eloRating;
            }
        }

        const submittedSession = await sessionRepo.save(session);

        res.status(200).json({
            success: true,
            message: eloGained > 0 
                ? `Mock test submitted successfully! You gained +${eloGained} ELO Rating.` 
                : "Mock test submitted successfully",
            data: {
                ...submittedSession,
                eloGained: eloGained > 0 ? eloGained : undefined,
                oldElo: eloGained > 0 ? oldElo : undefined,
                newElo: eloGained > 0 ? newElo : undefined
            }
        });
    } catch (error) {
        next(error);
    }
};
