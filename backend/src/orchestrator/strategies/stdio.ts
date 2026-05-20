/**
 * STDIO strategy: feed each test's `input` as stdin, capture stdout,
 * compare via the problem's configured checker.
 *
 * Lifecycle:
 *   prepare()    — load problem + tests
 *   submit()     — push all tests to Judge0 as a single batch, store tokens
 *   onWebhook()  — Judge0 calls back per-test; upsert SubmissionTest row,
 *                  publish SSE event. If this was the last test, run finalize.
 *   finalize()   — aggregate verdict + max time/memory + award ELO.
 */

import { AppDataSource } from "../../data-source";
import { Submission, type Verdict } from "../../models/Submission.entity";
import { Problem } from "../../models/Problem.entity";
import { SubmissionTest } from "../../models/SubmissionTest.entity";
import { User } from "../../models/User.entity";
import {
    batchSubmit,
    buildCallbackUrl,
    JUDGE0_STATUS,
    resolveLanguageId,
    type Judge0Result,
} from "../../lib/judge0";
import { runChecker, type CheckerKind } from "../../checker-engine";
import { publish } from "../../queue/pubsub";
import { awardForSubmission } from "../../services/scoring.service";
import type { JudgeStrategy, PreparedJob, SubmittedToken, FinalVerdict } from "../types";

const submissionRepo = () => AppDataSource.getRepository(Submission);
const testRepo = () => AppDataSource.getRepository(SubmissionTest);
const problemRepo = () => AppDataSource.getRepository(Problem);

function mapJudge0Verdict(statusId: number): Verdict {
    if (statusId === JUDGE0_STATUS.ACCEPTED) return "AC";
    if (statusId === JUDGE0_STATUS.WRONG_ANSWER) return "WA";
    if (statusId === JUDGE0_STATUS.TLE) return "TLE";
    if (statusId === JUDGE0_STATUS.COMPILE_ERROR) return "CE";
    if (statusId >= JUDGE0_STATUS.RUNTIME_NZEC && statusId <= JUDGE0_STATUS.RUNTIME_OTHER) return "RE";
    if (statusId === JUDGE0_STATUS.INTERNAL_ERROR) return "IE";
    if (statusId === JUDGE0_STATUS.EXEC_FORMAT_ERROR) return "RE";
    return "IE";
}

export class StdioStrategy implements JudgeStrategy {
    async prepare(sub: Submission, problem: Problem): Promise<PreparedJob> {
        const tests = problem.testCases || [];
        if (tests.length === 0) throw new Error("Problem has no test cases");
        return { submission: sub, problem, tests };
    }

    async submit(job: PreparedJob): Promise<SubmittedToken[]> {
        const { submission, problem, tests } = job;
        const langId = resolveLanguageId(submission.language);

        const submissions = tests.map((tc, idx) => ({
            source_code: submission.code || "",
            language_id: langId,
            stdin: tc.input,
            // We do our own checking — don't let Judge0 short-circuit to WA based on a string match.
            // (Judge0 still reports its own status, but we re-check against expected.)
            cpu_time_limit: Math.max(0.1, (problem.timeLimit || 2000) / 1000),
            memory_limit: (problem.memoryLimit || 128) * 1024, // MB → KB
            callback_url: buildCallbackUrl(submission.id, idx, "run"),
        }));

        const tokens = await batchSubmit(submissions);

        // Pre-create SubmissionTest rows so the UI can render the test grid immediately.
        const rows = tokens.map((t, idx) => testRepo().create({
            submissionId: submission.id,
            testIdx: idx,
            judge0Token: t.token,
            score: 0,
        }));
        await testRepo().save(rows);

        await submissionRepo().update(submission.id, {
            judge0Tokens: tokens.map(t => t.token),
            runStatus: "RUNNING",
        });

        await publish(submission.id, { type: "status", status: "RUNNING" });

        return tokens.map((t, idx) => ({ token: t.token, testIdx: idx, stage: "run" }));
    }

    async onWebhook(token: string, result: Judge0Result, sub: Submission): Promise<void> {
        // Find the test row by token
        const row = await testRepo().findOne({ where: { judge0Token: token } });
        if (!row) {
            console.warn(`[stdio] webhook for unknown token ${token}`);
            return;
        }

        const problem = await problemRepo().findOne({ where: { id: (sub.problem as any)?.id || (sub as any).problemId } });
        const expected = problem?.testCases?.[row.testIdx]?.output ?? "";

        const statusId = result.status?.id ?? JUDGE0_STATUS.INTERNAL_ERROR;
        let verdict: Verdict = mapJudge0Verdict(statusId);
        let checkerMsg: string | undefined;

        // If Judge0 thinks it accepted OR is wrong-answer (compared expected_output server-side),
        // run our own checker against the actual stdout for a definitive call.
        if (statusId === JUDGE0_STATUS.ACCEPTED || statusId === JUDGE0_STATUS.WRONG_ANSWER) {
            const actual = result.stdout ?? "";
            const kind: CheckerKind = (problem?.checkerKind as CheckerKind) || "token";
            const cfg = problem?.checkerConfig || {};
            const res = runChecker(kind, actual, expected, cfg);
            verdict = res.ok ? "AC" : "WA";
            checkerMsg = res.reason;
        }

        const timeMs = result.time ? Math.round(parseFloat(result.time) * 1000) : null;
        const memoryKb = result.memory ?? null;

        row.verdict = verdict;
        row.timeMs = timeMs ?? undefined;
        row.memoryKb = memoryKb ?? undefined;
        row.checkerMsg = checkerMsg || (result.stderr ?? result.compile_output ?? undefined) || undefined;
        row.score = verdict === "AC" ? 1 : 0;
        await testRepo().save(row);

        await publish(sub.id, {
            type: "test",
            testIdx: row.testIdx,
            verdict,
            timeMs,
            memoryKb,
        });

        // If every expected test has a verdict, finalize.
        const expectedCount = (sub.judge0Tokens || []).length;
        const doneCount = await testRepo().count({
            where: { submissionId: sub.id },
        });
        const settled = await testRepo()
            .createQueryBuilder("t")
            .where("t.submissionId = :id", { id: sub.id })
            .andWhere("t.verdict IS NOT NULL")
            .getCount();

        if (expectedCount > 0 && settled >= expectedCount) {
            const final = await this.finalize(sub);
            await publish(sub.id, {
                type: "final",
                verdict: final.verdict,
                score: final.score,
                maxTimeMs: final.maxTimeMs,
                maxMemoryKb: final.maxMemoryKb,
            });
        }
    }

    async finalize(sub: Submission): Promise<FinalVerdict> {
        const rows = await testRepo().find({ where: { submissionId: sub.id } });
        const total = rows.length || 1;
        const acCount = rows.filter(r => r.verdict === "AC").length;

        // First non-AC verdict wins. Otherwise AC.
        const firstFail = rows.find(r => r.verdict && r.verdict !== "AC");
        const verdict: Verdict = firstFail ? firstFail.verdict! : (acCount === total ? "AC" : "WA");

        const maxTime = rows.reduce((m, r) => Math.max(m, r.timeMs || 0), 0) || null;
        const maxMem  = rows.reduce((m, r) => Math.max(m, r.memoryKb || 0), 0) || null;
        const score = total > 0 ? acCount / total : 0;

        const full = await submissionRepo().findOne({
            where: { id: sub.id },
            relations: ["user", "problem"],
        });
        if (!full) throw new Error(`Submission ${sub.id} vanished mid-finalize`);

        full.verdict = verdict;
        full.score = score;
        full.maxTimeMs = maxTime ?? undefined;
        full.maxMemoryKb = maxMem ?? undefined;
        full.runStatus = "DONE";
        full.status = verdict === "AC" ? "solved" : "attempted";
        full.judgedAt = new Date();
        await submissionRepo().save(full);

        // ELO/XP only on first-time AC (don't reward repeated AC on same problem).
        if (verdict === "AC") {
            const prior = await submissionRepo().count({
                where: {
                    user: { id: (full.user as User).id },
                    problem: { id: (full.problem as Problem).id },
                    status: "solved",
                },
            });
            if (prior <= 1) {
                await awardForSubmission(full);
            }
        }

        return { verdict, score, maxTimeMs: maxTime, maxMemoryKb: maxMem };
    }
}
