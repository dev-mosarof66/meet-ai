import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const BASE_URL = rawApiUrl.endsWith("/api") ? rawApiUrl : `${rawApiUrl}/api`;

export const apiSlice = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({
        baseUrl: BASE_URL,
        prepareHeaders: (headers) => {
            return headers;
        },
        credentials: "include",
    }),
    tagTypes: ["Problem", "User", "Session", "MockTest", "InterviewSession", "PeerRoom", "Submission"],
    endpoints: () => ({}),
});
