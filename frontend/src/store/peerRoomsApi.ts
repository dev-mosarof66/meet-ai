import { apiSlice } from "./base-query";
import type { PeerRoomsResponse, GetPeerRoomsQueryParams, SinglePeerRoomResponse, PeerRoom } from "./types/peerRoom";

export const peerRoomsApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPeerRooms: builder.query<PeerRoomsResponse, GetPeerRoomsQueryParams>({
            query: (params) => ({
                url: "/rooms",
                method: "GET",
                params,
            }),
            providesTags: (result) =>
                result
                    ? [
                        ...result.data.map(({ id }) => ({ type: "PeerRoom" as const, id })),
                        { type: "PeerRoom", id: "LIST" },
                    ]
                    : [{ type: "PeerRoom", id: "LIST" }],
        }),
        getPeerRoomById: builder.query<SinglePeerRoomResponse, string>({
            query: (id) => ({
                url: `/rooms/${id}`,
                method: "GET",
            }),
            providesTags: (_result, _error, id) => [{ type: "PeerRoom", id }],
        }),
        createPeerRoom: builder.mutation<SinglePeerRoomResponse, Partial<PeerRoom>>({
            query: (body) => ({
                url: "/rooms",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: "PeerRoom", id: "LIST" }],
        }),
        joinPeerRoom: builder.mutation<SinglePeerRoomResponse, string>({
            query: (id) => ({
                url: `/rooms/${id}/join`,
                method: "PUT",
            }),
            invalidatesTags: (_result, _error, id) => [
                { type: "PeerRoom", id },
                { type: "PeerRoom", id: "LIST" },
            ],
        }),
    }),
});

export const {
    useGetPeerRoomsQuery,
    useGetPeerRoomByIdQuery,
    useCreatePeerRoomMutation,
    useJoinPeerRoomMutation,
} = peerRoomsApi;
