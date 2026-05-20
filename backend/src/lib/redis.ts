import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

console.log(`Initializing Redis client at: ${redisUrl}`);

// Establish a robust Redis connection instance
export const redis = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    reconnectOnError: (err: Error) => {
        const targetError = "READONLY";
        if (err.message.slice(0, targetError.length) === targetError) {
            return true;
        }
        return false;
    }
});

// Event Listeners for telemetry
redis.on("connect", () => {
    console.log("Redis connection has been established successfully!");
});

redis.on("error", (err: Error) => {
    console.error("Redis Client Error:", err);
});
