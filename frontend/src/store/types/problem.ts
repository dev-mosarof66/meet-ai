
export interface StarterCodeTemplate {
    language: string;
    code: string;
}

export interface TestCase {
    input: string;
    output: string;
    isSample: boolean;
    explanation?: string;
}

export interface Problem {
    id: string;
    title: string;
    difficulty: "Easy" | "Medium" | "Hard";
    category: string;
    acceptance: string;
    tags?: string[];
    description?: string;
    constraints?: string[];
    starterCode?: StarterCodeTemplate[];
    testCases?: TestCase[];
    status?: "solved" | "attempted" | "todo";
    judgeType?: "exact" | "custom" | "function";
    languageSupport?: string[];
    functionName?: string;
    checkerCode?: string;
    timeLimit?: number;
    memoryLimit?: number;
    createdAt: string;
    updatedAt: string;
}

export interface ProblemsResponse {
    success: boolean;
    data: Problem[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface SingleProblemResponse {
    success: boolean;
    data: Problem;
}

export interface GetProblemsQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    difficulty?: string;
}

