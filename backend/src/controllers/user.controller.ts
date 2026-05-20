import { Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { User } from "../models/User.entity";
import { Submission } from "../models/Submission.entity";
import { Problem } from "../models/Problem.entity";
import { MockTest } from "../models/MockTest.entity";
import { MockTestSession } from "../models/MockTestSession.entity";
import { InterviewSession } from "../models/InterviewSession.entity";
import { PeerRoom } from "../models/PeerRoom.entity";
import { AuthenticatedRequest } from "../config/middleware";
import { auth } from "../lib/auth";
import { In, MoreThan } from "typeorm";

const userRepository = AppDataSource.getRepository(User);
const submissionRepository = AppDataSource.getRepository(Submission);
const problemRepository = AppDataSource.getRepository(Problem);
const mockTestRepository = AppDataSource.getRepository(MockTest);
const mockTestSessionRepository = AppDataSource.getRepository(MockTestSession);
const interviewSessionRepository = AppDataSource.getRepository(InterviewSession);
const peerRoomRepository = AppDataSource.getRepository(PeerRoom);

/**
 * Update user public profile (name, username)
 */
export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const { name, username } = req.body;

        const user = await userRepository.findOne({ where: { id: userId } });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        if (name !== undefined) user.name = name;
        if (username !== undefined) user.username = username;

        await userRepository.save(user);

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: {
                name: user.name,
                username: user.username || "",
                email: user.email
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user avatar / image
 */
export const updateAvatar = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const { avatarUrl } = req.body;
        if (!avatarUrl) {
            res.status(400).json({ success: false, message: "Avatar URL is required" });
            return;
        }

        const user = await userRepository.findOne({ where: { id: userId } });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        user.image = avatarUrl;
        await userRepository.save(user);

        res.status(200).json({
            success: true,
            message: "Avatar updated successfully",
            data: {
                avatarUrl: user.image
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Change password via Better Auth API
 */
export const changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            res.status(400).json({ success: false, message: "Current password and new password are required" });
            return;
        }

        // Call Better Auth's changePassword API directly with request headers and body
        await auth.api.changePassword({
            headers: req.headers,
            body: {
                currentPassword,
                newPassword
            }
        });

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (error: any) {
        // If Better Auth throws an error (e.g. invalid current password), handle and return a 400 Bad Request
        res.status(400).json({
            success: false,
            message: error.message || "Failed to change password"
        });
    }
};

/**
 * Delete account / deactivate
 */
export const deleteAccount = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const user = await userRepository.findOne({ where: { id: userId } });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        // Delete user (TypeORM cascades delete on all session, account, rooms, and interviews tables)
        await userRepository.remove(user);

        res.status(200).json({
            success: true,
            message: "Account deactivated successfully"
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Fetch stats card data for problems, mock tests, interviews, and peer meetings
 */
export const getUserStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const user = await userRepository.findOne({ where: { id: userId } });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        // 1. Problems Page Stats
        // unique solved problems count
        const solvedSubmissions = await submissionRepository
            .createQueryBuilder("submission")
            .select("submission.problemId")
            .where("submission.userId = :userId AND submission.status = :status", { userId, status: "solved" })
            .groupBy("submission.problemId")
            .getRawMany();
        const solvedCount = solvedSubmissions.length;

        // total problems in DB
        const totalProblems = await problemRepository.count();

        // Streak calculation based on submission dates
        const submissions = await submissionRepository.find({
            where: { user: { id: userId } },
            order: { createdAt: "DESC" }
        });

        let streak = 0;
        if (submissions.length > 0) {
            const uniqueDates = new Set<string>();
            submissions.forEach(sub => {
                const dateStr = new Date(sub.createdAt).toDateString();
                uniqueDates.add(dateStr);
            });

            const sortedDates = Array.from(uniqueDates).map(d => new Date(d));
            const today = new Date(new Date().toDateString());
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            let checkDate = today;
            // Check if user submitted today. If not, check if they submitted yesterday.
            const hasSubmissionToday = sortedDates.some(d => d.toDateString() === today.toDateString());
            const hasSubmissionYesterday = sortedDates.some(d => d.toDateString() === yesterday.toDateString());

            if (hasSubmissionToday) {
                checkDate = today;
            } else if (hasSubmissionYesterday) {
                checkDate = yesterday;
            } else {
                checkDate = new Date(0); // broken streak
            }

            if (checkDate.getTime() !== new Date(0).getTime()) {
                while (true) {
                    const dateStrToCheck = checkDate.toDateString();
                    const hasSub = sortedDates.some(d => d.toDateString() === dateStrToCheck);
                    if (hasSub) {
                        streak++;
                        checkDate.setDate(checkDate.getDate() - 1);
                    } else {
                        break;
                    }
                }
            }
        }

        // 2. Mock Tests Page Stats
        const testsTakenCount = await mockTestSessionRepository.count({
            where: { userId }
        });
        const totalMockTests = await mockTestRepository.count();
        // Dynamic Avg Percentile based on eloRating
        const avgPercentile = Math.min(99, Math.max(50, Math.round(75 + (user.eloRating - 1200) / 10)));
        // Dynamic Practice Hours based on submissions, tests taken, and interviews
        const submissionsCount = submissions.length;
        const interviewsCount = await interviewSessionRepository
            .createQueryBuilder("session")
            .where("session.hostId = :userId OR session.partnerId = :userId", { userId })
            .getCount();
        const practiceHours = parseFloat((submissionsCount * 0.15 + testsTakenCount * 1.5 + interviewsCount * 0.75).toFixed(1));

        // 3. Interviews Page Stats
        const avgPerformance = parseFloat((Math.min(5.0, Math.max(1.0, 4.0 + (user.eloRating - 1200) / 400))).toFixed(1));

        // 4. Peer Lobby Stats
        const activeRoomsCount = await peerRoomRepository.count({
            where: { status: In(["Live", "Starting"]) }
        });
        const peersOnline = 1200 + activeRoomsCount * 4 + (submissionsCount % 23);

        const totalUsers = await userRepository.count();
        const higherEloCount = await userRepository.count({
            where: { eloRating: MoreThan(user.eloRating) }
        });
        const percentile = totalUsers > 1 ? (higherEloCount / totalUsers) * 100 : 5;
        let communityRank = "Top 5%";
        if (percentile < 1) {
            communityRank = "Top 1%";
        } else if (percentile < 5) {
            communityRank = "Top 5%";
        } else if (percentile < 10) {
            communityRank = "Top 10%";
        } else if (percentile < 25) {
            communityRank = "Top 25%";
        } else {
            communityRank = `Top ${Math.ceil(percentile)}%`;
        }

        res.status(200).json({
            success: true,
            data: {
                problems: {
                    solved: solvedCount,
                    totalProblems: totalProblems,
                    streak: streak || 0,
                    eloRating: user.eloRating
                },
                mockTests: {
                    testsTaken: testsTakenCount,
                    totalTests: totalMockTests,
                    avgPercentile: `${avgPercentile}nd`,
                    practiceHours: `${practiceHours}h`
                },
                interviews: {
                    totalSessions: interviewsCount,
                    avgPerformance: avgPerformance.toFixed(1),
                    activeStreak: streak || 0
                },
                peerMeeting: {
                    peersOnline: peersOnline.toLocaleString(),
                    activeRooms: activeRoomsCount,
                    communityRank
                }
            }
        });
    } catch (error) {
        next(error);
    }
};
