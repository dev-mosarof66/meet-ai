import { apiSlice } from "./base-query";

export type SubmissionVerdict = "AC" | "WA" | "TLE" | "MLE" | "RE" | "CE" | "IE" | "PE";
export type SubmissionRunStatus = "QUEUED" | "PREPARING" | "RUNNING" | "CHECKING" | "DONE" | "ERROR";

export interface SubmissionTestRow {
    testIdx: number;
    verdict: SubmissionVerdict | null;
    timeMs: number | null;
    memoryKb: number | null;
    checkerMsg?: string | null;
}

export interface SubmissionDetail {
    id: string;
    runStatus: SubmissionRunStatus;
    verdict: SubmissionVerdict | null;
    score: number;
    maxTimeMs: number | null;
    maxMemoryKb: number | null;
    language: string;
    createdAt: string;
    judgedAt: string | null;
    problemId: string;
    tests: SubmissionTestRow[];
}

export interface SubmitAsyncResponse {
    success: true;
    data: {
        submissionId: string;
        runStatus: SubmissionRunStatus;
        streamUrl: string;
    };
}

export const submissionsApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getSubmission: builder.query<{ success: boolean; data: SubmissionDetail }, string>({
            query: (id) => ({ url: `/submissions/${id}`, method: "GET" }),
            providesTags: (_r, _e, id) => [{ type: "Submission", id }],
        }),
    }),
});

export const { useGetSubmissionQuery } = submissionsApi;
