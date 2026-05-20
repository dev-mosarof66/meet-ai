/**
 * Judge0 CE client.
 * Docs: https://ce.judge0.com/
 *
 * Two interesting behaviours:
 *  - `wait=false` (default) returns immediately with a token; the worker polls
 *    or Judge0 calls our webhook (`callback_url`) when the run completes.
 *  - `/submissions/batch` accepts up to ~20 submissions per call. We chunk
 *    larger test sets ourselves.
 */

const BATCH_CHUNK_SIZE = 20;

const JUDGE0_URL = (process.env.JUDGE0_URL || "http://localhost:2358").replace(/\/$/, "");
const JUDGE0_AUTH_TOKEN = process.env.JUDGE0_AUTH_TOKEN || "";
const WEBHOOK_BASE = (process.env.JUDGE0_WEBHOOK_BASE || "").replace(/\/$/, "");

export interface Judge0Submission {
    source_code: string;
    language_id: number;
    stdin?: string;
    expected_output?: string;
    cpu_time_limit?: number;   // seconds (float)
    memory_limit?: number;     // KB
    callback_url?: string;
}

export interface Judge0Result {
    token: string;
    status: { id: number; description: string };
    stdout: string | null;
    stderr: string | null;
    compile_output: string | null;
    message: string | null;
    time: string | null;       // seconds, e.g. "0.012"
    memory: number | null;     // KB
    exit_code: number | null;
}

// Judge0 status codes — see /statuses on a running Judge0 instance.
export const JUDGE0_STATUS = {
    IN_QUEUE: 1,
    PROCESSING: 2,
    ACCEPTED: 3,
    WRONG_ANSWER: 4,
    TLE: 5,
    COMPILE_ERROR: 6,
    RUNTIME_NZEC: 7,           // non-zero exit
    RUNTIME_SIGSEGV: 8,
    RUNTIME_SIGXFSZ: 9,
    RUNTIME_SIGFPE: 10,
    RUNTIME_SIGABRT: 11,
    RUNTIME_OTHER: 12,
    INTERNAL_ERROR: 13,
    EXEC_FORMAT_ERROR: 14,
} as const;

// Map common language names → Judge0 language IDs (CE 1.13.x).
// Extend as needed; full list at GET /languages.
export const LANGUAGE_IDS: Record<string, number> = {
    "c": 50,
    "cpp": 54,
    "c++": 54,
    "java": 62,
    "python": 71,
    "python3": 71,
    "javascript": 63,
    "typescript": 74,
    "go": 60,
    "rust": 73,
    "ruby": 72,
    "csharp": 51,
    "kotlin": 78,
    "swift": 83,
};

export const resolveLanguageId = (lang: string): number => {
    const id = LANGUAGE_IDS[lang.toLowerCase()];
    if (!id) throw new Error(`Unsupported language: ${lang}`);
    return id;
};

function authHeaders(): Record<string, string> {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (JUDGE0_AUTH_TOKEN) h["X-Auth-Token"] = JUDGE0_AUTH_TOKEN;
    return h;
}

/** Build the callback URL Judge0 will POST results to. */
export function buildCallbackUrl(submissionId: string, testIdx: number, stage: string = "run"): string {
    if (!WEBHOOK_BASE) return "";
    const secret = process.env.JUDGE0_WEBHOOK_SECRET || "";
    const qs = new URLSearchParams({ sub: submissionId, idx: String(testIdx), stage, sig: secret });
    return `${WEBHOOK_BASE}/api/judge0-webhook?${qs.toString()}`;
}

/** Submit a batch and return the per-item tokens. Chunks transparently. */
export async function batchSubmit(submissions: Judge0Submission[]): Promise<Array<{ token: string }>> {
    const tokens: Array<{ token: string }> = [];
    for (let i = 0; i < submissions.length; i += BATCH_CHUNK_SIZE) {
        const chunk = submissions.slice(i, i + BATCH_CHUNK_SIZE);
        const res = await fetch(`${JUDGE0_URL}/submissions/batch?base64_encoded=false`, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ submissions: chunk }),
        });
        if (!res.ok) {
            throw new Error(`Judge0 batch submit failed: ${res.status} ${await res.text()}`);
        }
        const body = (await res.json()) as Array<{ token: string }>;
        tokens.push(...body);
    }
    return tokens;
}

/** Fetch a single submission's full result by token. */
export async function getResult(token: string): Promise<Judge0Result> {
    const res = await fetch(`${JUDGE0_URL}/submissions/${token}?base64_encoded=false&fields=*`, {
        headers: authHeaders(),
    });
    if (!res.ok) {
        throw new Error(`Judge0 get failed: ${res.status} ${await res.text()}`);
    }
    return (await res.json()) as Judge0Result;
}

/** Health check — returns true if Judge0 is reachable. */
export async function ping(): Promise<boolean> {
    try {
        const res = await fetch(`${JUDGE0_URL}/system_info`, { headers: authHeaders() });
        return res.ok;
    } catch {
        return false;
    }
}
