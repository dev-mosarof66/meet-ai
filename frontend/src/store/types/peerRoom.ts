import type { User } from "./user";
import type { Problem } from "./problem";

export interface PeerRoom {
    id: string;
    title: string;
    intensity: "Low" | "Medium" | "High";
    language: string;
    tags?: string[];
    participants: number;
    maxParticipants: number;
    status: "Live" | "Starting" | "Finished";
    host: User;
    createdAt: string;
    updatedAt: string;
    problems?: Problem[];
}

export interface GetPeerRoomsQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    intensity?: string;
    status?: string;
}

export interface PeerRoomsResponse {
    success: boolean;
    data: PeerRoom[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface SinglePeerRoomResponse {
    success: boolean;
    message: string;
    data: PeerRoom;
}
