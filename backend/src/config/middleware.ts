import { Request, Response, NextFunction } from "express";
import { auth } from "../lib/auth";

/**
 * Custom request interface to include authenticated user and session metadata
 */
export interface AuthenticatedRequest extends Request {
    user?: typeof auth.$Infer.Session.user;
    session?: typeof auth.$Infer.Session.session;
}

/**
 * Reusable Express middleware to enforce authentication via Better-Auth
 */
export const isAuthenticated = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // Better-Auth retrieves session directly from incoming HTTP headers/cookies
        const sessionData = await auth.api.getSession({
            headers: req.headers,
        });

        if (!sessionData || !sessionData.user) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Please log in to access this resource",
            });
            return;
        }

        // Attach authenticated user and session data to the request object
        req.user = sessionData.user;
        req.session = sessionData.session;

        next();
    } catch (error) {
        console.error("Authentication middleware error:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error during authentication check",
        });
    }
};
