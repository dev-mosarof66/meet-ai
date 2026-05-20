export interface MockTest {
    id: string;
    title: string;
    company: string;
    duration: string;
    questions: number;
    difficulty: "Easy" | "Medium" | "Hard";
    category: string;
    isLocked: boolean;
    stats?: string;
    acceptance: string;
    createdAt: string;
    updatedAt: string;
    problems?: string[];
}

export interface MockTestsResponse {
    success: boolean;
    data: MockTest[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface SingleMockTestResponse {
    success: boolean;
    data: MockTest;
}

export interface GetMockTestsQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    difficulty?: string;
}
