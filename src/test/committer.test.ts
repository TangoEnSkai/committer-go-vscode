import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { test } from 'node:test';
import { validate } from '../committer';

const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'committer-')));

/** Creates an executable that runs body with node. */
function fakeBinary(name: string, body: string): string {
    const file = path.join(dir, name);
    fs.writeFileSync(file, `#!${process.execPath}\n${body}\n`, { mode: 0o755 });
    return file;
}

test('passes the message after "--" and runs in the repository', async () => {
    const bin = fakeBinary('echo', `
        const message = JSON.stringify([process.cwd(), ...process.argv.slice(2)]);
        console.log(JSON.stringify({ valid: false, errors: [{ message }] }));
        process.exit(1);`);
    const result = await validate(bin, '-x: message', dir);
    assert.equal(result.status, 'invalid');
    assert.deepEqual(JSON.parse((result as { error: string }).error), [dir, 'lint', '--format', 'json', '--', '-x: message']);
});

test('accepts a valid message', async () => {
    const bin = fakeBinary('ok', 'console.log(JSON.stringify({ valid: true, errors: [] }))');
    assert.deepEqual(await validate(bin, 'feat: add login', dir), { status: 'valid' });
});

test('fails open without a verdict', async () => {
    assert.deepEqual(await validate(path.join(dir, 'missing'), 'x', dir), { status: 'unavailable', missingBinary: true });
    const crash = fakeBinary('crash', 'console.error("boom"); process.exit(2)');
    assert.deepEqual(await validate(crash, 'x', dir), { status: 'unavailable', missingBinary: false });
});
