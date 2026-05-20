import type { CheckerResult, CheckerConfig } from "./index";

const DEFAULT_EPS = 1e-6;

/**
 * Per-token numeric comparison with combined absolute/relative epsilon.
 * Non-numeric tokens are compared exactly.
 */
export function floatCheck(actual: string, expected: string, cfg: CheckerConfig = {}): CheckerResult {
    const eps = cfg.epsilon ?? DEFAULT_EPS;
    const a = actual.split(/\s+/).filter(Boolean);
    const e = expected.split(/\s+/).filter(Boolean);
    if (a.length !== e.length) {
        return { ok: false, reason: `token count differs (got ${a.length}, expected ${e.length})` };
    }
    for (let i = 0; i < a.length; i++) {
        const x = Number(a[i]);
        const y = Number(e[i]);
        if (Number.isNaN(x) || Number.isNaN(y)) {
            if (a[i] !== e[i]) return { ok: false, reason: `token ${i}: "${a[i]}" vs "${e[i]}"` };
            continue;
        }
        const diff = Math.abs(x - y);
        // absolute OR relative — passes if either is within epsilon
        if (diff > eps && diff > eps * Math.max(Math.abs(x), Math.abs(y))) {
            return { ok: false, reason: `token ${i}: ${a[i]} vs ${e[i]} (diff ${diff})` };
        }
    }
    return { ok: true };
}
