import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildIndex } from '../src/indexer/build.js';

const temporaryRoots = [];

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

async function makeRoot(files) {
  const root = await mkdtemp(join(tmpdir(), 'doc-search-index-'));
  temporaryRoots.push(root);
  await Promise.all(Object.entries(files).map(([name, content]) => writeFile(join(root, name), content)));
  return root;
}

test('일반 문서의 첫 줄을 preview로 저장한다', async () => {
  const root = await makeRoot({ 'guide.txt': '배포 안내\n두 번째 줄' });

  const entries = await buildIndex(root);
  const saved = JSON.parse(await readFile(join(root, '.index.json'), 'utf8'));

  assert.equal(entries[0].preview, '배포 안내');
  assert.equal(saved[0].preview, '배포 안내');
});

test('Markdown 첫 줄의 표기와 공백을 그대로 preview로 보존한다', async () => {
  const root = await makeRoot({ 'guide.md': '  # **배포** 안내  \r\n본문' });

  const [entry] = await buildIndex(root);

  assert.equal(entry.preview, '  # **배포** 안내  ');
});

test('빈 문서와 빈 첫 줄의 preview는 빈 문자열이다', async () => {
  const root = await makeRoot({
    'empty.txt': '',
    'blank.md': '\n배포 안내',
  });

  const entries = await buildIndex(root);
  const previews = Object.fromEntries(entries.map((entry) => [entry.path, entry.preview]));

  assert.deepEqual(previews, { 'blank.md': '', 'empty.txt': '' });
});
