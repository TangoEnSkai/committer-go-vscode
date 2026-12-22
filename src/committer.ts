import * as cp from 'child_process';

export type ValidationResult =
    | { status: 'valid' }
    | { status: 'invalid'; error: string }
    /** The binary is missing, timed out or printed something unexpected. */
    | { status: 'unavailable'; missingBinary: boolean };

const TIMEOUT_MS = 5000;

/**
 * Validates message with the committer binary. It runs in cwd, because
 * committer reads .committer.yaml from its working directory.
 */
export function validate(binaryPath: string, message: string, cwd: string): Promise<ValidationResult> {
    return new Promise(resolve => {
        // "--" keeps a message that starts with a dash from being read as a flag.
        const args = ['lint', '--format', 'json', '--', message];
        cp.execFile(binaryPath, args, { cwd, timeout: TIMEOUT_MS }, (err, stdout) => {
            const missingBinary = (err as NodeJS.ErrnoException | null)?.code === 'ENOENT';
            resolve(missingBinary ? { status: 'unavailable', missingBinary } : parse(stdout));
        });
    });
}

function parse(stdout: string): ValidationResult {
    try {
        const result = JSON.parse(stdout);
        if (result.valid === true) {
            return { status: 'valid' };
        }
        if (result.valid === false) {
            return { status: 'invalid', error: result.errors?.[0]?.message ?? 'Invalid commit message' };
        }
    } catch {
        // Not JSON: fall through.
    }
    return { status: 'unavailable', missingBinary: false };
}
