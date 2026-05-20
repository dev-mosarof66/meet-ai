import type { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Submission } from "../models/Submission.entity";
import { SubmissionTest } from "../models/SubmissionTest.entity";
import { redis } from "../lib/redis";
import { dispatchWebhook } from "../orchestrator";
import { subscriber, submissionChannel } from "../queue/pubsub";
import type { Judge0Result } from "../lib/judge0";

const submissionRepo = () => AppDataSource.getRepository(Submission);
const testRepo = () => AppDataSource.getRepository(SubmissionTest);

/** GET /api/submissions/:id — current state + per-test breakdown. */
export async function getSubmission(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const { id } = req.params as { id: string };
        const sub = await submissionRepo().findOne({
            where: { id },
            relations: ["problem", "user"],
        });
        if (!sub) {
            res.status(404).json({ success: false, message: "Submission not found" });
            return;
        }
        const tests = await testRepo().find({
            where: { submissionId: id },
            order: { testIdx: "ASC" },
        });

        res.status(200).json({
            success: true,
            data: {
                id: sub.id,
                runStatus: sub.runStatus,
                verdict: sub.verdict ?? null,
                score: sub.score,
                maxTimeMs: sub.maxTimeMs ?? null,
                maxMemoryKb: sub.maxMemoryKb ?? null,
                language: sub.language,
                createdAt: sub.createdAt,
                judgedAt: sub.judgedAt ?? null,
                problemId: (sub.problem as any)?.id,
                tests: tests.map(t => ({
                    testIdx: t.testIdx,
                    verdict: t.verdict ?? null,
                    timeMs: t.timeMs ?? null,
                    memoryKb: t.memoryKb ?? null,
                    checkerMsg: t.checkerMsg ?? null,
                })),
            },
        });
    } catch (err) { next(err); }
}

/**
 * GET /api/submissions/:id/stream — Server-Sent Events.
 * Emits the current snapshot once, then every Redis pub/sub event on
 * channel `sub:{id}` until the client disconnects or final verdict arrives.
 */
export async function streamSubmission(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const send = (event: string, data: unknown) => {
        res.write(`event: ${event}\n`);
        res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    // Initial snapshot
    const sub = await submissionRepo().findOne({ where: { id } });
    if (!sub) {
        send("error", { message: "Submission not found" });
        res.end();
        return;
    }
    const tests = await testRepo().find({ where: { submissionId: id }, order: { testIdx: "ASC" } });
    send("snapshot", {
        runStatus: sub.runStatus,
        verdict: sub.verdict ?? null,
        tests: tests.map(t => ({
            testIdx: t.testIdx,
            verdict: t.verdict ?? null,
            timeMs: t.timeMs ?? null,
            memoryKb: t.memoryKb ?? null,
        })),
    });

    // If already finalised, close immediately.
    if (sub.runStatus === "DONE" || sub.runStatus === "ERROR") {
        res.end();
        return;
    }

    const channel = submissionChannel(id);
    const onMessage = (ch: string, payload: string) => {
        if (ch !== channel) return;
        try {
            const evt = JSON.parse(payload);
            send(evt.type, evt);
            if (evt.type === "final" || evt.type === "error") {
                cleanup();
                res.end();
            }
        } catch {
            // ignore malformed
        }
    };

    const heartbeat = setInterval(() => {
        res.write(`: ping\n\n`);
    }, 15000);

    const cleanup = () => {
        clearInterval(heartbeat);
        subscriber.off("message", onMessage);
        // Note: we don't UNSUBSCRIBE here because the subscriber is shared.
        // ioredis collapses subscriptions; messages flow to all listeners.
    };

    subscriber.on("message", onMessage);
    await subscriber.subscribe(channel);

    req.on("close", () => {
        cleanup();
    });
}

/**
 * POST /api/judge0-webhook — Judge0 calls this when a single submission finishes.
 *
 * Query string carries our routing data (we set it via `callback_url`):
 *   sub=<submissionId>&idx=<testIdx>&stage=<run|checker>&sig=<secret>
 *
 * The body is the standard Judge0 result envelope.
 */
export async function judge0Webhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const { sub, idx, sig } = req.query as Record<string, string>;
        const expected = process.env.JUDGE0_WEBHOOK_SECRET || "";
        if (expected && sig !== expected) {
            res.status(401).json({ ok: false, message: "bad signature" });
            return;
        }
        const result = req.body as Judge0Result;
        if (!sub || !result?.token) {
            res.status(400).json({ ok: false, message: "missing sub or token" });
            return;
        }

        // Idempotency: ignore duplicate webhooks for the same (sub, idx, token).
        const dedupeKey = `webhook:${sub}:${idx}:${result.token}`;
        const fresh = await redis.set(dedupeKey, "1", "EX", 3600, "NX");
        if (fresh === null) {
            res.status(200).json({ ok: true, deduped: true });
            return;
        }

        await dispatchWebhook(sub, result.token, result);
        res.status(200).json({ ok: true });
    } catch (err) {
        next(err);
    }
}
