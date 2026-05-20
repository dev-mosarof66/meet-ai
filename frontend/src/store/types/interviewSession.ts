export interface InterviewSession {
    id: string;
    type: "AI Interview" | "Peer Interview";
    title: string;
    partnerName?: string;
    time: string;
    duration: string;
    status: "ready" | "scheduled" | "completed";
    category: string;
    company: string;
    createdAt: string;
    updatedAt: string;
}

export interface InterviewSessionsResponse {
    success: boolean;
    data: InterviewSession[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface SingleInterviewSessionResponse {
    success: boolean;
    data: InterviewSession;
}

export interface GetInterviewSessionsQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: string;
}
