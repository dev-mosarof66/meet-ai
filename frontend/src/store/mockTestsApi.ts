import { apiSlice } from "./base-query";
import type { MockTestsResponse, GetMockTestsQueryParams, SingleMockTestResponse, MockTest } from "./types/mockTest";

export const mockTestsApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMockTests: builder.query<MockTestsResponse, GetMockTestsQueryParams>({
            query: (params) => ({
                url: "/mocktests",
                method: "GET",
                params,
            }),
            providesTags: (result) =>
                result
                    ? [
                        ...result.data.map(({ id }) => ({ type: "MockTest" as const, id })),
                        { type: "MockTest", id: "LIST" },
                    ]
                    : [{ type: "MockTest", id: "LIST" }],
        }),
        getMockTestById: builder.query<SingleMockTestResponse, string>({
            query: (id) => ({
                url: `/mocktests/${id}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "MockTest", id }],
        }),
        createMockTest: builder.mutation<SingleMockTestResponse, Partial<MockTest>>({
            query: (body) => ({
                url: "/mocktests",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: "MockTest", id: "LIST" }],
        }),
        updateMockTest: builder.mutation<SingleMockTestResponse, { id: string; body: Partial<MockTest> }>({
            query: ({ id, body }) => ({
                url: `/mocktests/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "MockTest", id },
                { type: "MockTest", id: "LIST" },
            ],
        }),
        deleteMockTest: builder.mutation<{ success: boolean; message: string }, string>({
            query: (id) => ({
                url: `/mocktests/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: [{ type: "MockTest", id: "LIST" }],
        }),
        startMockTestSession: builder.mutation<any, string>({
            query: (mockTestId) => ({
                url: `/mocktests/${mockTestId}/session/start`,
                method: "POST",
            }),
        }),
        syncMockTestSession: builder.mutation<any, { sessionId: string; body: { savedCode?: any; timeRemaining?: number; strikes?: number; status?: string } }>({
            query: ({ sessionId, body }) => ({
                url: `/mocktests/sessions/${sessionId}`,
                method: "PATCH",
                body,
            }),
        }),
        submitMockTestSession: builder.mutation<any, { sessionId: string; body?: { savedCode?: any; timeRemaining?: number; strikes?: number; status?: string } }>({
            query: ({ sessionId, body }) => ({
                url: `/mocktests/sessions/${sessionId}/submit`,
                method: "POST",
                body,
            }),
        }),
    }),
});

export const {
    useGetMockTestsQuery,
    useGetMockTestByIdQuery,
    useCreateMockTestMutation,
    useUpdateMockTestMutation,
    useDeleteMockTestMutation,
    useStartMockTestSessionMutation,
    useSyncMockTestSessionMutation,
    useSubmitMockTestSessionMutation,
} = mockTestsApi;
