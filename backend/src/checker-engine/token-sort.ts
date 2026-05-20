import type { CheckerResult, CheckerConfig } from "./index";

/**
 * Tokens, sorted — for problems where any permutation is acceptable.
 */
export function tokenSortCheck(actual: string, expected: string, cfg: CheckerConfig = {}): CheckerResult {
    const norm = (s: string) => {
        const t = s.split(/\s+/).filter(Boolean);
        if (cfg.caseInsensitive) return t.map(x => x.toLowerCase()).sort();
        return t.sort();
    };
    const a = norm(actual);
    const e = norm(expected);
    if (a.length !== e.length) {
        return { ok: false, reason: `token count differs (got ${a.length}, expected ${e.length})` };
    }
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== e[i]) return { ok: false, reason: `multiset differs at sorted idx ${i}` };
    }
    return { ok: true };
}
