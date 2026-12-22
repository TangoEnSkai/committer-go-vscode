import * as vscode from 'vscode';
import { validate, ValidationResult } from './committer';
import { GitExtension, Repository } from './git';
import { StatusBarManager } from './statusBar';
import { InputWatcher } from './watcher';

const SAMPLE_INTERVAL_MS = 300;

/** Returned from activate so that the integration test can observe the result. */
export interface ExtensionState {
    status: ValidationResult['status'] | 'idle';
}

export async function activate(context: vscode.ExtensionContext): Promise<ExtensionState> {
    const state: ExtensionState = { status: 'idle' };

    const extension = vscode.extensions.getExtension<GitExtension>('vscode.git');
    if (!extension) {
        return state;
    }
    const git = (await extension.activate()).getAPI(1);

    const statusBar = new StatusBarManager();
    let latest = 0;

    const onMessage = async (message: string, repository: Repository) => {
        const run = ++latest;
        const config = vscode.workspace.getConfiguration('committer-go');
        if (!message.trim() || !config.get<boolean>('enabled', true)) {
            state.status = 'idle';
            statusBar.clear();
            return;
        }

        const binaryPath = config.get<string>('binaryPath', 'committer');
        const result = await validate(binaryPath, message, repository.rootUri.fsPath);
        if (run !== latest) {
            return; // a newer message is already being validated
        }

        state.status = result.status;
        switch (result.status) {
            case 'valid':
                statusBar.showValid();
                break;
            case 'invalid':
                statusBar.showInvalid(result.error);
                break;
            case 'unavailable':
                // Fail open: never report a message as invalid without a verdict.
                statusBar.clear();
                if (result.missingBinary) {
                    showInstallHint(binaryPath);
                }
        }
    };

    const watcher = new InputWatcher(git, onMessage);
    const timer = setInterval(() => watcher.sample(), SAMPLE_INTERVAL_MS);

    context.subscriptions.push(
        statusBar,
        { dispose: () => clearInterval(timer) },
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('committer-go')) {
                watcher.reset();
            }
        })
    );
    return state;
}

let installHintShown = false;

async function showInstallHint(binaryPath: string) {
    if (installHintShown) {
        return;
    }
    installHintShown = true;

    const howTo = 'How to install';
    const choice = await vscode.window.showWarningMessage(
        `committer-go: binary "${binaryPath}" not found. Install it to enable validation.`,
        howTo
    );
    if (choice === howTo) {
        vscode.env.openExternal(vscode.Uri.parse('https://github.com/TangoEnSkai/committer-go#installation'));
    }
}
