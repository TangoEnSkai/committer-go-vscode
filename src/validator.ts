import * as cp from 'child_process';
import * as vscode from 'vscode';

export interface ValidationResult {
    valid: boolean;
    error?: string;
    suggestions?: string[];
}

export class CommitterValidator {
    async validate(message: string): Promise<ValidationResult> {
        const config = vscode.workspace.getConfiguration('committer-go');
        const binaryPath = config.get<string>('binaryPath', 'committer');

        return new Promise(resolve => {
            const proc = cp.spawn(binaryPath, ['lint', '--format', 'json', message], {
                timeout: 5000,
            });

            let stdout = '';
            let stderr = '';

            proc.stdout.on('data', (data: Buffer) => { stdout += data.toString(); });
            proc.stderr.on('data', (data: Buffer) => { stderr += data.toString(); });

            proc.on('close', (code: number | null) => {
                if (code === null) {
                    // Timeout or killed
                    resolve({ valid: true }); // fail open
                    return;
                }

                if (proc.killed) {
                    resolve({ valid: true }); // fail open
                    return;
                }

                try {
                    const result = JSON.parse(stdout);
                    resolve({
                        valid: result.valid === true,
                        error: result.errors?.[0]?.message || result.error,
                    });
                } catch {
                    if (code === 0) {
                        resolve({ valid: true });
                    } else {
                        // Binary not found or other error
                        if (stderr.includes('not found') || stderr.includes('ENOENT')) {
                            resolve({ valid: true }); // fail open — don't block if binary missing
                        } else {
                            resolve({ valid: false, error: stderr.trim() || 'Validation failed' });
                        }
                    }
                }
            });

            proc.on('error', (err: NodeJS.ErrnoException) => {
                if (err.code === 'ENOENT') {
                    // Binary not found — show hint once, fail open
                    showInstallHint(binaryPath);
                }
                resolve({ valid: true }); // fail open
            });
        });
    }
}

let installHintShown = false;

function showInstallHint(binaryPath: string) {
    if (installHintShown) return;
    installHintShown = true;

    vscode.window.showWarningMessage(
        `committer-go: binary "${binaryPath}" not found. Install it to enable validation.`,
        'How to install'
    ).then(choice => {
        if (choice === 'How to install') {
            vscode.env.openExternal(
                vscode.Uri.parse('https://github.com/TangoEnSkai/committer-go#installation')
            );
        }
    });
}
