/**
 * BullMQ queue for submission orchestration.
 *
 * Producer (HTTP handler) calls `enqueueSubmission(submissionId)` after
 * persisting the row. The worker (see worker.ts) consumes the job and runs
 * the strategy pipeline.
 */

import { Queue } from "bullmq";
import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

// BullMQ requires `maxRetriesPerRequest: null` on the underlying ioredis client.
export const queueConnection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

export const JUDGE_QUEUE = "judge";

export const judgeQueue = new Queue<{ submissionId: string }>(JUDGE_QUEUE, {
    connection: queueConnection,
    defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: { age: 3600, count: 1000 },
        removeOnFail: { age: 24 * 3600 },
    },
});

export async function enqueueSubmission(submissionId: string): Promise<void> {
    await judgeQueue.add(
        "judge-submission",
        { submissionId },
        { jobId: `sub_${submissionId}` }, // dedupe — re-enqueue is a no-op (colons disallowed in BullMQ job IDs)
    );
}
