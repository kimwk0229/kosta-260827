import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildIndex } from '../src/indexer/build.js';
import { search } from '../src/query/search.js';
import { QueryError } from '../src/shared/errors.js';

const temporaryRoots = [];

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

async function makeRoot(files) {
  const root = await mkdtemp(join(tmpdir(), 'doc-search-query-'));
  temporaryRoots.push(root);
  await Promise.all(Object.entries(files).map(([name, content]) => writeFile(join(root, name), content)));
  return root;
}

test('검색 결과에 색인의 preview를 전달한다', async () => {
  const root = await makeRoot({ 'guide.txt': '배포 안내\n본문' });
  await buildIndex(root);

  const results = await search(root, '배포');

  assert.deepEqual(results, [{
    path: 'guide.txt',
    score: 1 / 3,
    preview: '배포 안내',
  }]);
});

test('preview가 없는 구버전 색인은 빈 preview로 호환한다', async () => {
  const root = await makeRoot({});
  await writeFile(join(root, '.index.json'), JSON.stringify([
    { path: 'old.txt', length: 1, terms: { 배포: 1 } },
  ]));

  const results = await search(root, '배포');

  assert.deepEqual(results, [{ path: 'old.txt', score: 1, preview: '' }]);
});

test('불용어와 한 글자뿐인 검색어는 예외가 된다', async () => {
  const root = await makeRoot({ 'guide.txt': '배포 안내' });
  await buildIndex(root);

  await assert.rejects(search(root, '그리고 a'), (error) => {
    assert.ok(error instanceof QueryError);
    assert.equal(error.message, '검색어가 비어 있습니다.');
    return true;
  });
});

test('limit 경계값에 따라 검색 결과를 자른다', async () => {
  const root = await makeRoot({
    'a.txt': '배포 안내',
    'b.txt': '배포 절차',
  });
  await buildIndex(root);

  assert.deepEqual(await search(root, '배포', 0), []);
  assert.equal((await search(root, '배포', 1)).length, 1);
});
