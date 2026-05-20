import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { PeerRoom } from "../models/PeerRoom.entity";
import { Problem } from "../models/Problem.entity";
import { ILike } from "typeorm";
import { AuthenticatedRequest } from "../config/middleware";

const peerRoomRepository = AppDataSource.getRepository(PeerRoom);

/**
 * Get all active peer rooms with search, pagination, and intensity/status filtering
 */
export const getAllPeerRooms = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const search = (req.query.search as string) || "";
        const intensity = req.query.intensity as string;
        const status = req.query.status as string;

        // Build conditional where clauses
        const whereClause: any[] = [];

        if (search) {
            const filterBase: any = {};
            if (intensity) {
                filterBase.intensity = intensity;
            }
            if (status) {
                filterBase.status = status;
            }

            whereClause.push(
                { title: ILike(`%${search}%`), ...filterBase },
                { language: ILike(`%${search}%`), ...filterBase }
            );
        } else {
            const singleWhere: any = {};
            if (intensity) {
                singleWhere.intensity = intensity;
            }
            if (status) {
                singleWhere.status = status;
            }
            whereClause.push(singleWhere);
        }

        const [rooms, total] = await peerRoomRepository.findAndCount({
            where: whereClause.length > 0 ? whereClause : undefined,
            relations: ["host"],
            order: { createdAt: "DESC" },
            skip,
            take: limit,
        });

        res.status(200).json({
            success: true,
            data: rooms,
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
 * Get a single peer room by ID
 */
export const getPeerRoomById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const room = await peerRoomRepository.findOne({ 
            where: { id },
            relations: ["host"]
        });

        if (!room) {
            res.status(404).json({
                success: false,
                message: `Peer room with ID ${id} not found`,
            });
            return;
        }

        // Fetch full problems details if room has selected problemIds
        let problems: Problem[] = [];
        if (room.problemIds && room.problemIds.length > 0) {
            const problemRepository = AppDataSource.getRepository(Problem);
            problems = await problemRepository.find({
                where: room.problemIds.map(pid => ({ id: pid }))
            });
        }

        res.status(200).json({
            success: true,
            data: {
                ...room,
                problems
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create a new peer room
 */
export const createPeerRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authReq = req as AuthenticatedRequest;
        const hostId = authReq.user?.id;

        if (!hostId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Please log in to create a peer room",
            });
            return;
        }

        const {
            title,
            intensity,
            language,
            tags,
            maxParticipants,
            status,
            problems, // Selected problem IDs from step 2
        } = req.body;

        if (!title) {
            res.status(400).json({
                success: false,
                message: "Title is a required field",
            });
            return;
        }

        const newRoom = peerRoomRepository.create({
            title,
            intensity: intensity || "Medium",
            language: language || "English",
            tags: tags || [],
            participants: 1,
            maxParticipants: maxParticipants || 2,
            status: status || "Live",
            host: { id: hostId },
            problemIds: problems || [],
        });

        const savedRoom = await peerRoomRepository.save(newRoom);

        res.status(201).json({
            success: true,
            message: "Peer room created successfully",
            data: savedRoom,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Join an existing peer room (increment participants)
 */
export const joinPeerRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const room = await peerRoomRepository.findOne({ where: { id } });

        if (!room) {
            res.status(404).json({
                success: false,
                message: `Peer room with ID ${id} not found`,
            });
            return;
        }

        if (room.participants >= room.maxParticipants) {
            res.status(400).json({
                success: false,
                message: "Room is already full",
            });
            return;
        }

        room.participants += 1;
        await peerRoomRepository.save(room);

        res.status(200).json({
            success: true,
            message: "Joined room successfully",
            data: room,
        });
    } catch (error) {
        next(error);
    }
};
