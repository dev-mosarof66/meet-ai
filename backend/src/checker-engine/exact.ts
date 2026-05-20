import type { CheckerResult } from "./index";

/** Byte-for-byte match, after normalising line endings to \n and stripping trailing \n. */
export function exactCheck(actual: string, expected: string): CheckerResult {
    const a = actual.replace(/\r\n/g, "\n").replace(/\n+$/, "");
    const e = expected.replace(/\r\n/g, "\n").replace(/\n+$/, "");
    return a === e ? { ok: true } : { ok: false, reason: "exact mismatch" };
}
