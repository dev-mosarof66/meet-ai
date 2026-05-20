/**
 * Redis pub/sub channel for streaming submission progress to SSE clients.
 *
 * We use a dedicated ioredis instance for subscribing (you can't issue
 * normal commands on a connection that's in subscribe mode).
 */

import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

export const publisher = new Redis(redisUrl, { maxRetriesPerRequest: null });
export const subscriber = new Redis(redisUrl, { maxRetriesPerRequest: null });

export const submissionChannel = (submissionId: string): string => `sub:${submissionId}`;

export type SubmissionEvent =
    | { type: "status"; status: string }
    | { type: "test"; testIdx: number; verdict: string; timeMs: number | null; memoryKb: number | null }
    | { type: "final"; verdict: string; score: number; maxTimeMs: number | null; maxMemoryKb: number | null }
    | { type: "error"; message: string };

export async function publish(submissionId: string, event: SubmissionEvent): Promise<void> {
    await publisher.publish(submissionChannel(submissionId), JSON.stringify(event));
}
