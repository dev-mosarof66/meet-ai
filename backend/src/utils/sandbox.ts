import * as vm from "vm";

export interface ExecutionResult {
    passed: boolean;
    status: "Accepted" | "Wrong Answer" | "Runtime Error" | "Time Limit Exceeded" | "Compile Error";
    runtime: string;
    memory: string;
    stdout: string;
    actualOutput?: string;
    expectedOutput?: string;
    errorDetails?: string;
}

/**
 * Extracts or derives the entry function name for execution
 */
export const getFunctionName = (title: string, userCode: string): string => {
    // Custom overrides
    if (title === "Two Sum") return "twoSum";
    if (title === "Valid Parentheses") return "isValid";
    if (title === "URL Shortener") return "Codec";

    // Regex declaration search
    const funcMatch = userCode.match(/function\s+([a-zA-Z0-9_]+)\s*\(/);
    if (funcMatch && funcMatch[1]) {
        return funcMatch[1];
    }

    const classMatch = userCode.match(/class\s+([a-zA-Z0-9_]+)/);
    if (classMatch && classMatch[1]) {
        return classMatch[1];
    }

    // Default camelCase derivation
    return title
        .toLowerCase()
        .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
        .replace(/[^a-zA-Z0-9]/g, '')
        .replace(/^[0-9]+/, '');
};

/**
 * Executes a Javascript solution sandbox against test cases
 */
export const runJavaScriptSandbox = (
    problemTitle: string,
    userCode: string,
    testCases: Array<{ input: string; output: string }>
): ExecutionResult[] => {
    const results: ExecutionResult[] = [];
    const funcName = getFunctionName(problemTitle, userCode);

    for (let i = 0; i < testCases.length; i++) {
        const rawInput = testCases[i].input;
        const expected = testCases[i].output.trim();

        // Parse stdin lines as arguments
        const args: any[] = [];
        const lines = rawInput.split("\n").map(l => l.trim()).filter(Boolean);
        for (const line of lines) {
            try {
                args.push(JSON.parse(line));
            } catch {
                args.push(line);
            }
        }

        const startTime = process.hrtime();

        try {
            // Isolated sandbox sandbox context
            const sandbox = {
                console: {
                    log: (...logArgs: any[]) => {
                        sandbox.logs.push(
                            logArgs
                                .map(a => typeof a === 'object' ? JSON.stringify(a) : a)
                                .join(" ")
                        );
                    }
                },
                logs: [] as string[]
            };
            const context = vm.createContext(sandbox);

            // 1. Run User Code in context
            vm.runInContext(userCode, context, { timeout: 1500 }); // 1.5s execution limit

            let actualOutput: any;

            // 2. Determine if class or function
            const target = vm.runInContext(funcName, context);
            if (typeof target === "function") {
                // If it's a class structure (like Codec in URL Shortener)
                if (target.toString().startsWith("class")) {
                    if (problemTitle === "URL Shortener") {
                        // Custom simulation suite for URL Shortener
                        vm.runInContext(`
                            const codec = new ${funcName}();
                            const encoded = codec.encode(${JSON.stringify(args[0])});
                            const decoded = codec.decode(encoded);
                            actualOutput = decoded;
                        `, context);
                        actualOutput = context.actualOutput;
                    } else {
                        // Standard class instantiation fallback
                        vm.runInContext(`
                            const instance = new ${funcName}();
                            actualOutput = instance.call ? instance.call(${JSON.stringify(args[0])}) : "null";
                        `, context);
                        actualOutput = context.actualOutput;
                    }
                } else {
                    // Standard function execution
                    actualOutput = target(...args);
                }
            } else {
                throw new Error(`Target entry '${funcName}' is not defined as a function or class.`);
            }

            const endTime = process.hrtime(startTime);
            const durationMs = (endTime[0] * 1000 + endTime[1] / 1000000).toFixed(1);

            const actualStr = typeof actualOutput === "object"
                ? JSON.stringify(actualOutput)
                : String(actualOutput);

            // Compare outputs robustly using normalizer
            const isMatch = normalizeOutput(actualOutput) === normalizeOutput(expected);

            results.push({
                passed: isMatch,
                status: isMatch ? "Accepted" : "Wrong Answer",
                runtime: `${durationMs} ms`,
                memory: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`,
                stdout: sandbox.logs.join("\n"),
                actualOutput: actualStr,
                expectedOutput: expected
            });

        } catch (error: any) {
            const endTime = process.hrtime(startTime);
            const durationMs = (endTime[0] * 1000 + endTime[1] / 1000000).toFixed(1);

            const isTimeout = error.code === "ERR_SCRIPT_EXECUTION_TIMEOUT" || error.message?.includes("timeout");

            results.push({
                passed: false,
                status: isTimeout ? "Time Limit Exceeded" : "Runtime Error",
                runtime: `${durationMs} ms`,
                memory: "N/A",
                stdout: "",
                errorDetails: error.message || "Execution exception error"
            });
        }
    }

    return results;
};

/**
 * Normalizes values/JSON strings for reliable output comparison
 */
export const normalizeOutput = (val: any): string => {
    if (val === undefined || val === null) return "";

    if (typeof val === "string") {
        const trimmed = val.trim();
        try {
            // Try parsing as JSON to strip outer quotes
            const parsed = JSON.parse(trimmed);
            return normalizeOutput(parsed);
        } catch {
            // Strip outer quotes if manual, and unescape literal \n sequences
            let clean = trimmed.replace(/\\n/g, "\n");
            if (clean.startsWith('"') && clean.endsWith('"')) {
                clean = clean.slice(1, -1);
            }
            if (clean.startsWith("'") && clean.endsWith("'")) {
                clean = clean.slice(1, -1);
            }
            return clean.replace(/\s+/g, "").toLowerCase();
        }
    }

    if (typeof val === "object") {
        try {
            return JSON.stringify(val).replace(/\s+/g, "").replace(/'/g, '"').toLowerCase();
        } catch {
            return String(val).replace(/\s+/g, "").toLowerCase();
        }
    }

    return String(val).replace(/\s+/g, "").toLowerCase();
};

// `executeSandbox` (legacy hybrid VM/Judge0 router) was removed in Phase 1.
// All multi-test grading now flows through BullMQ + orchestrator (see
// src/orchestrator and src/queue). The local VM path is kept only for the
// synchronous "Run sample" endpoint in problem.controller.runProblemCode.
