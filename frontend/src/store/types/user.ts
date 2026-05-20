export interface User {
    id: string;
    email: string;
    username?: string;
    avatarUrl?: string;
    eloRating: number;
    xp: number;
    level: number;
    createdAt: string;
    updatedAt: string;
}

export interface UpdateProfileRequest {
    name: string;
    username?: string;
    bio?: string;
}

export interface UpdateProfileResponse {
    success: boolean;
    message: string;
    data: {
        name: string;
        username: string;
        email: string;
    };
}

export interface ChangePasswordRequest {
    currentPassword:  string;
    newPassword: string;
}

export interface ChangePasswordResponse {
    success: boolean;
    message: string;
}

export interface UpdateAvatarRequest {
    avatarUrl: string;
}

export interface UpdateAvatarResponse {
    success: boolean;
    message: string;
    data: {
        avatarUrl: string;
    };
}

export interface DeleteAccountResponse {
    success: boolean;
    message: string;
}

export interface UserStatsResponse {
    success: boolean;
    data: {
        problems: {
            solved: number;
            totalProblems: number;
            streak: number;
            eloRating: number;
        };
        mockTests: {
            testsTaken: number;
            totalTests: number;
            avgPercentile: string;
            practiceHours: string;
        };
        interviews: {
            totalSessions: number;
            avgPerformance: string;
            activeStreak: number;
        };
        peerMeeting: {
            peersOnline: string;
            activeRooms: number;
            communityRank: string;
        };
    };
}
