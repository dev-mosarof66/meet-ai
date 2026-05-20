import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { MockTest } from "../models/MockTest.entity";
import { ILike } from "typeorm";

const mockTestRepository = AppDataSource.getRepository(MockTest);

/**
 * Get all mock tests with advanced pagination, search (by title or company), and category/difficulty filtering
 */
export const getAllMockTests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const search = (req.query.search as string) || "";
        const category = (req.query.category as string) || "All";
        const difficulty = req.query.difficulty as string;

        // Build conditional where clauses
        // TypeORM uses array of objects for OR queries
        const whereClause: any[] = [];

        if (search) {
            const filterBase: any = {};
            if (category && category !== "All") {
                filterBase.category = category;
            }
            if (difficulty) {
                filterBase.difficulty = difficulty;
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
            if (difficulty) {
                singleWhere.difficulty = difficulty;
            }
            whereClause.push(singleWhere);
        }

        const [mockTests, total] = await mockTestRepository.findAndCount({
            where: whereClause.length > 0 ? whereClause : undefined,
            order: { createdAt: "DESC" },
            skip,
            take: limit,
        });

        res.status(200).json({
            success: true,
            data: mockTests,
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
 * Get a single mock test by ID
 */
export const getMockTestById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const mockTest = await mockTestRepository.findOne({ where: { id } });

        if (!mockTest) {
            res.status(404).json({
                success: false,
                message: `Mock test with ID ${id} not found`,
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: mockTest,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create a new mock test simulation
 */
export const createMockTest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const {
            title,
            company,
            duration,
            questions,
            difficulty,
            category,
            isLocked,
            stats,
            acceptance,
            problems,
        } = req.body;

        if (!title || !category) {
            res.status(400).json({
                success: false,
                message: "Title and Category are required fields",
            });
            return;
        }

        const newMockTest = mockTestRepository.create({
            title,
            company,
            duration,
            questions,
            difficulty,
            category,
            isLocked: isLocked || false,
            stats,
            acceptance: acceptance || "50%",
            problems,
        });

        const savedMockTest = await mockTestRepository.save(newMockTest);

        res.status(201).json({
            success: true,
            message: "Mock test created successfully",
            data: savedMockTest,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update an existing mock test by ID
 */
export const updateMockTest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const mockTest = await mockTestRepository.findOne({ where: { id } });

        if (!mockTest) {
            res.status(404).json({
                success: false,
                message: `Mock test with ID ${id} not found`,
            });
            return;
        }

        // Merge updates
        mockTestRepository.merge(mockTest, req.body);
        const updatedMockTest = await mockTestRepository.save(mockTest);

        res.status(200).json({
            success: true,
            message: "Mock test updated successfully",
            data: updatedMockTest,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a mock test by ID
 */
export const deleteMockTest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params as { id: string };
        const mockTest = await mockTestRepository.findOne({ where: { id } });

        if (!mockTest) {
            res.status(404).json({
                success: false,
                message: `Mock test with ID ${id} not found`,
            });
            return;
        }

        await mockTestRepository.remove(mockTest);

        res.status(200).json({
            success: true,
            message: `Mock test with ID ${id} deleted successfully`,
        });
    } catch (error) {
        next(error);
    }
};
