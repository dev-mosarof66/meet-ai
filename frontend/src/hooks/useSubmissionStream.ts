import { useEffect, useReducer } from "react";
import type { SubmissionRunStatus, SubmissionTestRow, SubmissionVerdict } from "../store/submissionsApi";

/**
 * SSE consumer for `/api/submissions/:id/stream`.
 *
 * Server events:
 *   snapshot — initial state on connect: { runStatus, verdict, tests[] }
 *   status   — { type:"status", status: SubmissionRunStatus }
 *   test     — { type:"test", testIdx, verdict, timeMs, memoryKb }
 *   final    — { type:"final", verdict, score, maxTimeMs, maxMemoryKb }
 *   error    — { type:"error", message }
 */

export interface SubmissionStreamState {
    runStatus: SubmissionRunStatus;
    verdict: SubmissionVerdict | null;
    tests: Record<number, SubmissionTestRow>;
    finalScore: number | null;
    maxTimeMs: number | null;
    maxMemoryKb: number | null;
    error: string | null;
    done: boolean;
}

type Action =
    | { type: "snapshot"; payload: { runStatus: SubmissionRunStatus; verdict: SubmissionVerdict | null; tests: SubmissionTestRow[] } }
    | { type: "status"; status: SubmissionRunStatus }
    | { type: "test"; row: SubmissionTestRow }
    | { type: "final"; verdict: SubmissionVerdict; score: number; maxTimeMs: number | null; maxMemoryKb: number | null }
    | { type: "error"; message: string };

const initial: SubmissionStreamState = {
    runStatus: "QUEUED",
    verdict: null,
    tests: {},
    finalScore: null,
    maxTimeMs: null,
    maxMemoryKb: null,
    error: null,
    done: false,
};

function reducer(state: SubmissionStreamState, action: Action): SubmissionStreamState {
    switch (action.type) {
        case "snapshot": {
            const map: Record<number, SubmissionTestRow> = {};
            action.payload.tests.forEach(t => { map[t.testIdx] = t; });
            return {
                ...state,
                runStatus: action.payload.runStatus,
                verdict: action.payload.verdict,
                tests: map,
            };
        }
        case "status":
            return { ...state, runStatus: action.status };
        case "test":
            return { ...state, tests: { ...state.tests, [action.row.testIdx]: action.row } };
        case "final":
            return {
                ...state,
                runStatus: "DONE",
                verdict: action.verdict,
                finalScore: action.score,
                maxTimeMs: action.maxTimeMs,
                maxMemoryKb: action.maxMemoryKb,
                done: true,
            };
        case "error":
            return { ...state, error: action.message, done: true };
        default:
            return state;
    }
}

export function useSubmissionStream(submissionId: string | null): SubmissionStreamState {
    const [state, dispatch] = useReducer(reducer, initial);

    useEffect(() => {
        if (!submissionId) return;

        const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
        const base = rawApiUrl.replace(/\/$/, "").replace(/\/api$/, "");
        const url = `${base}/api/submissions/${submissionId}/stream`;

        const es = new EventSource(url, { withCredentials: true });

        es.addEventListener("snapshot", (e) => {
            const data = JSON.parse((e as MessageEvent).data);
            dispatch({ type: "snapshot", payload: data });
        });
        es.addEventListener("status", (e) => {
            const data = JSON.parse((e as MessageEvent).data);
            dispatch({ type: "status", status: data.status });
        });
        es.addEventListener("test", (e) => {
            const data = JSON.parse((e as MessageEvent).data);
            dispatch({
                type: "test",
                row: {
                    testIdx: data.testIdx,
                    verdict: data.verdict,
                    timeMs: data.timeMs,
                    memoryKb: data.memoryKb,
                },
            });
        });
        es.addEventListener("final", (e) => {
            const data = JSON.parse((e as MessageEvent).data);
            dispatch({
                type: "final",
                verdict: data.verdict,
                score: data.score,
                maxTimeMs: data.maxTimeMs,
                maxMemoryKb: data.maxMemoryKb,
            });
            es.close();
        });
        es.addEventListener("error", (e) => {
            // Native EventSource also fires "error" on disconnect — only treat
            // our explicit payload events as terminal errors.
            const ev = e as MessageEvent;
            if (typeof ev.data === "string") {
                try {
                    const data = JSON.parse(ev.data);
                    dispatch({ type: "error", message: data.message || "stream error" });
                    es.close();
                } catch { /* network blip; let it reconnect */ }
            }
        });

        return () => { es.close(); };
    }, [submissionId]);

    return state;
}
