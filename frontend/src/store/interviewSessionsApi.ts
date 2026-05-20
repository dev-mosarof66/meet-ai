import { apiSlice } from "./base-query";
import type { InterviewSessionsResponse, GetInterviewSessionsQueryParams, SingleInterviewSessionResponse, InterviewSession } from "./types/interviewSession";

export const interviewSessionsApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getInterviewSessions: builder.query<InterviewSessionsResponse, GetInterviewSessionsQueryParams>({
            query: (params) => ({
                url: "/interviews",
                method: "GET",
                params,
            }),
            providesTags: (result) =>
                result
                    ? [
                        ...result.data.map(({ id }) => ({ type: "InterviewSession" as const, id })),
                        { type: "InterviewSession", id: "LIST" },
                    ]
                    : [{ type: "InterviewSession", id: "LIST" }],
        }),
        getInterviewSessionById: builder.query<SingleInterviewSessionResponse, string>({
            query: (id) => ({
                url: `/interviews/${id}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "InterviewSession", id }],
        }),
        createInterviewSession: builder.mutation<SingleInterviewSessionResponse, Partial<InterviewSession>>({
            query: (body) => ({
                url: "/interviews",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: "InterviewSession", id: "LIST" }],
        }),
        updateInterviewSession: builder.mutation<SingleInterviewSessionResponse, { id: string; body: Partial<InterviewSession> }>({
            query: ({ id, body }) => ({
                url: `/interviews/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "InterviewSession", id },
                { type: "InterviewSession", id: "LIST" },
            ],
        }),
        deleteInterviewSession: builder.mutation<{ success: boolean; message: string }, string>({
            query: (id) => ({
                url: `/interviews/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: [{ type: "InterviewSession", id: "LIST" }],
        }),
    }),
});

export const {
    useGetInterviewSessionsQuery,
    useGetInterviewSessionByIdQuery,
    useCreateInterviewSessionMutation,
    useUpdateInterviewSessionMutation,
    useDeleteInterviewSessionMutation,
} = interviewSessionsApi;
