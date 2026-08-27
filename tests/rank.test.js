import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score, rank } from '../src/query/rank.js';

const entry = { path: 'a.md', length: 10, terms: { 배포: 2, 롤백: 1 } };

test('일치한 토큰이 없으면 0점', () => {
  assert.equal(score(entry, ['없는말']), 0);
});

test('등장 횟수를 문서 길이로 나눈다', () => {
  assert.equal(score(entry, ['배포']), 0.2);
});

test('여러 토큰의 점수를 더한다', () => {
  // 부동소수점이라 정확 일치로 비교하지 않는다 — 0.2 + 0.1 은 0.30000000000000004
  assert.ok(Math.abs(score(entry, ['배포', '롤백']) - 0.3) < 1e-9);
});

test('점수가 높은 결과를 먼저 정렬한다', () => {
  const ranked = rank([
    { path: '낮은.md', score: 0.2 },
    { path: '높은.md', score: 0.8 },
    { path: '중간.md', score: 0.5 },
  ]);

  assert.deepEqual(ranked.map((result) => result.path), ['높은.md', '중간.md', '낮은.md']);
});

test('점수가 같으면 경로 순으로 정렬한다', () => {
  const ranked = rank([
    { path: 'b.md', score: 1 },
    { path: 'a.md', score: 1 },
  ]);
  assert.deepEqual(ranked.map((r) => r.path), ['a.md', 'b.md']);
});

test('순위를 정해도 입력 배열은 바꾸지 않는다', () => {
  const results = [
    { path: 'b.md', score: 0.2 },
    { path: 'a.md', score: 0.9 },
  ];
  const original = [...results];

  const ranked = rank(results);

  assert.deepEqual(results, original);
  assert.notStrictEqual(ranked, results);
});

test('검색어가 비어 있으면 점수는 0점이다', () => {
  assert.equal(score(entry, []), 0);
});

test('등장 횟수가 0인 토큰은 점수에 포함하지 않는다', () => {
  const zeroHitEntry = { path: 'zero.md', length: 4, terms: { 배포: 0 } };

  assert.equal(score(zeroHitEntry, ['배포']), 0);
});

test('토큰 하나뿐인 문서는 일치 토큰의 점수가 1점이다', () => {
  const oneTokenEntry = { path: 'one.md', length: 1, terms: { 배포: 1 } };

  assert.equal(score(oneTokenEntry, ['배포']), 1);
});

test('결과가 없으면 빈 배열을 반환한다', () => {
  assert.deepEqual(rank([]), []);
});
