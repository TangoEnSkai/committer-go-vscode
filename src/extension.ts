import * as vscode from 'vscode';
import { CommitterValidator } from './validator';
import { StatusBarManager } from './statusBar';

let validator: CommitterValidator;
let statusBar: StatusBarManager;

export function activate(context: vscode.ExtensionContext) {
    validator = new CommitterValidator();
    statusBar = new StatusBarManager();

    // Watch SCM input box changes
    const scmInputWatcher = vscode.scm.onDidChangeInputBox(inputBox => {
        scheduleValidation(inputBox);
    });

    context.subscriptions.push(scmInputWatcher, statusBar);
}

let debounceTimer: ReturnType<typeof setTimeout> | undefined;

function scheduleValidation(inputBox: vscode.SourceControlInputBox) {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
        validateMessage(inputBox.value);
    }, 300);
}

async function validateMessage(message: string) {
    if (!message.trim()) {
        statusBar.clear();
        return;
    }

    const config = vscode.workspace.getConfiguration('committer-go');
    if (!config.get<boolean>('enabled', true)) {
        statusBar.clear();
        return;
    }

    const result = await validator.validate(message);
    if (result.valid) {
        statusBar.showValid();
    } else {
        statusBar.showInvalid(result.error || 'Invalid commit message');
    }
}

export function deactivate() {
    statusBar?.dispose();
}
