import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import problemRoutes from "./routes/problem.routes";
import mockTestRoutes from "./routes/mocktest.routes";
import interviewSessionRoutes from "./routes/interviewSession.routes";
import userRoutes from "./routes/user.routes";
import peerRoomRoutes from "./routes/peerRoom.routes";
import submissionRoutes from "./routes/submission.routes";
import { judge0Webhook } from "./controllers/submission.controller";

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));

app.all("/api/auth/*any", toNodeHandler(auth));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// Mount API Routes
app.use("/api/problems", problemRoutes);
app.use("/api/mocktests", mockTestRoutes);
app.use("/api/interviews", interviewSessionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/rooms", peerRoomRoutes);
app.use("/api/submissions", submissionRoutes);

// Judge0 calls back here when a submission completes.
// PUT is what Judge0 uses by default; accept POST too for ngrok/proxy ergonomics.
app.put("/api/judge0-webhook", judge0Webhook);
app.post("/api/judge0-webhook", judge0Webhook);

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Global Error Handler Middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("Unhandled Application Error:", err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
});

export default app;
