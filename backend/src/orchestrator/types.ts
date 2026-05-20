import type { Submission, Verdict } from "../models/Submission.entity";
import type { Problem, TestCase } from "../models/Problem.entity";
import type { Judge0Result } from "../lib/judge0";

export interface PreparedJob {
    submission: Submission;
    problem: Problem;
    tests: TestCase[];
    meta?: Record<string, any>;
}

export interface SubmittedToken {
    token: string;
    testIdx: number;
    stage?: string;
}

export interface FinalVerdict {
    verdict: Verdict;
    score: number;
    maxTimeMs: number | null;
    maxMemoryKb: number | null;
}

export interface JudgeStrategy {
    prepare(sub: Submission, problem: Problem): Promise<PreparedJob>;
    submit(job: PreparedJob): Promise<SubmittedToken[]>;
    onWebhook(token: string, result: Judge0Result, sub: Submission): Promise<void>;
    finalize(sub: Submission): Promise<FinalVerdict>;
}
