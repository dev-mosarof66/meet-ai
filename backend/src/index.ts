import "reflect-metadata";
import dotenv from "dotenv";
import { AppDataSource } from "./data-source";
import "./lib/redis"; // Initialize Redis connection
import app from "./app";
import { startJudgeWorker } from "./queue/worker";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await AppDataSource.initialize();
        console.log("Data Source has been initialized!");

        if (process.env.USE_QUEUE !== "false") {
            startJudgeWorker();
        }

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (err) {
        console.error("Error during Data Source initialization", err);
        process.exit(1);
    }
};

startServer();
