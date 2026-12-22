import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';
import { ExtensionState } from '../../extension';
import { GitExtension } from '../../git';

async function waitFor(what: string, condition: () => boolean) {
    for (let i = 0; i < 100; i++) {
        if (condition()) {
            return;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.fail(`timed out waiting for ${what}`);
}

export async function run() {
    const git = (await vscode.extensions.getExtension<GitExtension>('vscode.git')!.activate()).getAPI(1);
    await waitFor('the repository', () => git.repositories.length === 1);
    const state: ExtensionState = await vscode.extensions.getExtension('TangoEnSkai.committer-go')!.activate();

    const box = git.repositories[0].inputBox;
    box.value = 'feat: add the login page';
    await waitFor('a valid message', () => state.status === 'valid');
    box.value = 'not a conventional commit';
    await waitFor('an invalid message', () => state.status === 'invalid');
    box.value = '';
    await waitFor('an empty message', () => state.status === 'idle');
}
