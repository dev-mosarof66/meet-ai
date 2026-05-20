/**
 * Strategy router. Today we only have STDIO; function/SPJ/etc. will plug in
 * here in later phases. The worker calls `orchestrate(submissionId)` once
 * per submission; webhook handler calls `dispatchWebhook(...)`.
 */

import { AppDataSource } from "../data-source";
import { Submission } from "../models/Submission.entity";
import { publish } from "../queue/pubsub";
import { StdioStrategy } from "./strategies/stdio";
import type { JudgeStrategy } from "./types";
import type { Judge0Result } from "../lib/judge0";

const STRATEGIES: Record<string, JudgeStrategy> = {
    exact:    new StdioStrategy(),
    // `function` and `custom` will route here once their strategies land.
    function: new StdioStrategy(),
    custom:   new StdioStrategy(),
};

function pickStrategy(judgeType: string): JudgeStrategy {
    return STRATEGIES[judgeType] || STRATEGIES.exact;
}

export async function orchestrate(submissionId: string): Promise<void> {
    const repo = AppDataSource.getRepository(Submission);
    const sub = await repo.findOne({
        where: { id: submissionId },
        relations: ["problem", "user"],
    });
    if (!sub) throw new Error(`Submission ${submissionId} not found`);
    if (!sub.problem) throw new Error(`Submission ${submissionId} has no problem`);

    const strategy = pickStrategy(sub.problem.judgeType || "exact");

    await repo.update(sub.id, { runStatus: "PREPARING" });
    await publish(sub.id, { type: "status", status: "PREPARING" });

    const job = await strategy.prepare(sub, sub.problem);
    await strategy.submit(job);
    // From here on, webhooks drive the rest. `finalize()` runs from the last webhook.
}

export async function dispatchWebhook(submissionId: string, token: string, result: Judge0Result): Promise<void> {
    const repo = AppDataSource.getRepository(Submission);
    const sub = await repo.findOne({
        where: { id: submissionId },
        relations: ["problem", "user"],
    });
    if (!sub) throw new Error(`Submission ${submissionId} not found`);
    const strategy = pickStrategy(sub.problem?.judgeType || "exact");
    await strategy.onWebhook(token, result, sub);
}
