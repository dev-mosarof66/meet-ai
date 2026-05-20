import { apiSlice } from "./base-query";
import type {
    UpdateProfileRequest,
    UpdateProfileResponse,
    ChangePasswordRequest,
    ChangePasswordResponse,
    UpdateAvatarRequest,
    UpdateAvatarResponse,
    DeleteAccountResponse,
    UserStatsResponse
} from "./types/user";

export const usersApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        updateProfile: builder.mutation<UpdateProfileResponse, UpdateProfileRequest>({
            query: (body) => ({
                url: "/users/profile",
                method: "PUT",
                body,
            }),
            invalidatesTags: ["User", "Session"],
        }),
        changePassword: builder.mutation<ChangePasswordResponse, ChangePasswordRequest>({
            query: (body) => ({
                url: "/users/change-password",
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Session"],
        }),
        updateAvatar: builder.mutation<UpdateAvatarResponse, UpdateAvatarRequest>({
            query: (body) => ({
                url: "/users/avatar",
                method: "PUT",
                body,
            }),
            invalidatesTags: ["User", "Session"],
        }),
        deleteAccount: builder.mutation<DeleteAccountResponse, void>({
            query: () => ({
                url: "/users/deactivate",
                method: "DELETE",
            }),
            invalidatesTags: ["User", "Session"],
        }),
        getUserStats: builder.query<UserStatsResponse, void>({
            query: () => ({
                url: "/users/stats",
                method: "GET",
            }),
            providesTags: ["User", "Session"],
        }),
    }),
});

export const {
    useUpdateProfileMutation,
    useChangePasswordMutation,
    useUpdateAvatarMutation,
    useDeleteAccountMutation,
    useGetUserStatsQuery,
} = usersApi;
