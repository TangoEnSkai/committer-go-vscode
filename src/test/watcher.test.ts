import * as assert from 'node:assert/strict';
import { test } from 'node:test';
import { InputWatcher } from '../watcher';

function repository(path: string, selected = false) {
    return { rootUri: { fsPath: path }, inputBox: { value: '' }, ui: { selected } };
}

function watch(...repositories: ReturnType<typeof repository>[]) {
    const seen: string[] = [];
    const watcher = new InputWatcher({ repositories }, (m, r) => seen.push(`${r.rootUri.fsPath}:${m}`));
    return { seen, watcher };
}

test('reports a message once it stops changing', () => {
    const a = repository('/a');
    const { seen, watcher } = watch(a);

    a.inputBox.value = 'feat';
    watcher.sample();
    a.inputBox.value = 'feat: add login';
    watcher.sample();
    assert.deepEqual(seen, []);

    watcher.sample();
    watcher.sample();
    assert.deepEqual(seen, ['/a:feat: add login']);
});

test('follows the selected repository', () => {
    const a = repository('/a');
    const b = repository('/b', true);
    b.inputBox.value = 'fix: crash';
    const { seen, watcher } = watch(a, b);

    watcher.sample();
    watcher.sample();
    assert.deepEqual(seen, ['/b:fix: crash']);
});

test('reports again after a reset, and copes without repositories', () => {
    const a = repository('/a');
    const { seen, watcher } = watch(a);
    watcher.sample();
    watcher.sample();
    watcher.reset();
    watcher.sample();
    assert.equal(seen.length, 2);

    const empty = watch();
    empty.watcher.sample();
    assert.deepEqual(empty.seen, []);
});
