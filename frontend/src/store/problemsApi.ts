import { apiSlice } from "./base-query";
import type { ProblemsResponse, GetProblemsQueryParams, SingleProblemResponse, Problem } from "./types/problem";

export const problemsApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getProblems: builder.query<ProblemsResponse, GetProblemsQueryParams>({
            query: (params) => ({
                url: "/problems",
                method: "GET",
                params,
            }),
            providesTags: (result) =>
                result
                    ? [
                        ...result.data.map(({ id }) => ({ type: "Problem" as const, id })),
                        { type: "Problem", id: "LIST" },
                    ]
                    : [{ type: "Problem", id: "LIST" }],
        }),
        getProblemById: builder.query<SingleProblemResponse, string>({
            query: (id) => ({
                url: `/problems/${id}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "Problem", id }],
        }),
        createProblem: builder.mutation<SingleProblemResponse, Partial<Problem>>({
            query: (body) => ({
                url: "/problems",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: "Problem", id: "LIST" }],
        }),
        updateProblem: builder.mutation<SingleProblemResponse, { id: string; body: Partial<Problem> }>({
            query: ({ id, body }) => ({
                url: `/problems/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "Problem", id },
                { type: "Problem", id: "LIST" },
            ],
        }),
        deleteProblem: builder.mutation<{ success: boolean; message: string }, string>({
            query: (id) => ({
                url: `/problems/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: [{ type: "Problem", id: "LIST" }],
        }),
        runCode: builder.mutation<{ success: boolean; data: { passed: boolean; results: any[]; firstFailed: any } }, { id: string; code: string; language: string }>({
            query: ({ id, code, language }) => ({
                url: `/problems/${id}/run`,
                method: "POST",
                body: { code, language },
            }),
        }),
        // Submit returns either:
        //   - 202 { data: { submissionId, runStatus, streamUrl } }  (USE_QUEUE=true)
        //   - 200 { data: { passed, results, ... } }                (legacy inline path)
        // Caller should branch on `submissionId` presence.
        submitCode: builder.mutation<{
            success: boolean;
            data: {
                submissionId?: string;
                runStatus?: string;
                streamUrl?: string;
                passed?: boolean;
                results?: any[];
                firstFailed?: any;
                eloGained?: number;
                xpGained?: number;
                oldElo?: number;
                newElo?: number;
            };
        }, { id: string; code: string; language: string }>({
            query: ({ id, code, language }) => ({
                url: `/problems/${id}/submit`,
                method: "POST",
                body: { code, language },
            }),
        }),
    }),
});

export const {
    useGetProblemsQuery,
    useGetProblemByIdQuery,
    useCreateProblemMutation,
    useUpdateProblemMutation,
    useDeleteProblemMutation,
    useRunCodeMutation,
    useSubmitCodeMutation,
} = problemsApi;
