import type { CheckerResult, CheckerConfig } from "./index";

const tokens = (s: string): string[] => s.split(/\s+/).filter(Boolean);

/**
 * Token-wise comparison ignoring all whitespace differences. The default
 * checker for most stdio problems — forgiving about trailing newlines and
 * extra spaces but strict about token order.
 */
export function tokenCheck(actual: string, expected: string, cfg: CheckerConfig = {}): CheckerResult {
    const a = tokens(actual);
    const e = tokens(expected);
    if (a.length !== e.length) {
        return { ok: false, reason: `token count differs (got ${a.length}, expected ${e.length})` };
    }
    const ci = cfg.caseInsensitive === true;
    for (let i = 0; i < a.length; i++) {
        const lhs = ci ? a[i].toLowerCase() : a[i];
        const rhs = ci ? e[i].toLowerCase() : e[i];
        if (lhs !== rhs) {
            return { ok: false, reason: `token ${i} differs: "${a[i]}" vs "${e[i]}"` };
        }
    }
    return { ok: true };
}
