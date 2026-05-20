/**
 * BullMQ worker that drives the orchestrator for each submission job.
 *
 * Started from src/index.ts after the DB is ready. Webhook arrivals from
 * Judge0 do NOT come through this worker — they hit the HTTP route and
 * invoke `onWebhook` on the strategy directly. The worker is responsible
 * for the *initial* prepare + submit step, and for polling/finalize if
 * webhooks are disabled.
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";
import { orchestrate } from "../orchestrator";
import { JUDGE_QUEUE } from "./queue";
import { publish } from "./pubsub";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

let worker: Worker | null = null;

export function startJudgeWorker(): Worker {
    if (worker) return worker;

    const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

    worker = new Worker<{ submissionId: string }>(
        JUDGE_QUEUE,
        async (job: Job<{ submissionId: string }>) => {
            const { submissionId } = job.data;
            try {
                await orchestrate(submissionId);
            } catch (err: any) {
                console.error(`[judge worker] orchestrate failed for ${submissionId}:`, err);
                await publish(submissionId, { type: "error", message: err?.message || "Internal error" });
                throw err;
            }
        },
        { connection, concurrency: Number(process.env.JUDGE_WORKER_CONCURRENCY) || 4 },
    );

    worker.on("ready", () => console.log("[judge worker] ready"));
    worker.on("failed", (job, err) => {
        console.error(`[judge worker] job ${job?.id} failed:`, err.message);
    });

    return worker;
}
