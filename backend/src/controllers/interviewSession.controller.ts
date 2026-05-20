import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { InterviewSession } from "../models/InterviewSession.entity";
import { ILike } from "typeorm";
import { AuthenticatedRequest } from "../config/middleware";

const interviewSessionRepository = AppDataSource.getRepository(InterviewSession);

/**
 * Get all interview sessions with pagination, search, and category/status filtering
 */
export const getAllInterviewSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const search = (req.query.search as string) || "";
        const category = req.query.category as string;
        const status = req.query.status as string;

        // Build conditional where clauses
        const whereClause: any[] = [];

        if (search) {
            const filterBase: any = {};
            if (category && category !== "All") {
                filterBase.category = category;
            }
            if (status) {
                filterBase.status = status;
            }

            whereClause.push(
                { title: ILike(`%${search}%`), ...filterBase },
                { company: ILike(`%${search}%`), ...filterBase }
            );
        } else {
            const singleWhere: any = {};
            if (category && category !== "All") {
                singleWhere.category = category;
            }
            if (status) {
                singleWhere.status = status;
            }
            whereClause.push(singleWhere);
        }

        const [sessions, total] = await interviewSessionRepository.findAndCount({
            where: whereClause.length > 0 ? whereClause : undefined,
            relations: ["host", "partner"],
            order: { createdAt: "DESC" },
            skip,
            take: limit,
        });

        res.status(200).json({
            success: true,
            data: sessions,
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
 * Get a single interview session by ID
 */
export const getInterviewSessionById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const session = await interviewSessionRepository.findOne({ 
            where: { id },
            relations: ["host", "partner"]
        });

        if (!session) {
            res.status(404).json({
                success: false,
                message: `Interview session with ID ${id} not found`,
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: session,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create a new interview session
 */
export const createInterviewSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authReq = req as AuthenticatedRequest;
        const hostId = authReq.user?.id;

        if (!hostId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Please log in to create an interview session",
            });
            return;
        }

        const {
            type,
            title,
            partnerName,
            time,
            duration,
            status,
            category,
            company,
        } = req.body;

        if (!title || !type || !time) {
            res.status(400).json({
                success: false,
                message: "Title, Type, and Time are required fields",
            });
            return;
        }

        const newSession = interviewSessionRepository.create({
            type,
            title,
            partnerName,
            time,
            duration: duration || "45 mins",
            status: status || "scheduled",
            category: category || (type === "AI Interview" ? "AI" : "Peer"),
            company: company || "General",
            host: { id: hostId },
        });

        const savedSession = await interviewSessionRepository.save(newSession);

        res.status(201).json({
            success: true,
            message: "Interview session created successfully",
            data: savedSession,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an existing interview session by ID
 */
export const updateInterviewSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const session = await interviewSessionRepository.findOne({ where: { id } });

        if (!session) {
            res.status(404).json({
                success: false,
                message: `Interview session with ID ${id} not found`,
            });
            return;
        }

        interviewSessionRepository.merge(session, req.body);
        const updatedSession = await interviewSessionRepository.save(session);

        res.status(200).json({
            success: true,
            message: "Interview session updated successfully",
            data: updatedSession,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete an interview session by ID
 */
export const deleteInterviewSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const session = await interviewSessionRepository.findOne({ where: { id } });

        if (!session) {
            res.status(404).json({
                success: false,
                message: `Interview session with ID ${id} not found`,
            });
            return;
        }

        await interviewSessionRepository.remove(session);

        res.status(200).json({
            success: true,
            message: `Interview session with ID ${id} deleted successfully`,
        });
    } catch (error) {
        next(error);
    }
};
