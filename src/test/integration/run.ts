import { runTests } from '@vscode/test-electron';
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

// Starts a real VS Code with a fresh git repository and runs suite.ts inside it.
async function main() {
    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'committer-ws-'));
    execFileSync('git', ['init', '-q', workspace]);

    await runTests({
        version: process.env.VSCODE_VERSION ?? 'stable',
        extensionDevelopmentPath: path.resolve(__dirname, '../../..'),
        extensionTestsPath: path.resolve(__dirname, 'suite'),
        launchArgs: [workspace, '--disable-workspace-trust'],
    });
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
