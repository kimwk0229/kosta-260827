/** 검색 결과의 점수를 계산하고 순위를 정한다. */

/**
 * 검색어 배열의 각 토큰에 대해, 문서 내 등장 횟수를 문서의 전체 토큰 수로
 * 나눈 값을 합산한다. 문서 길이로 정규화하므로 짧은 문서가 유리한 단순한 방식이다.
 *
 * @param {import('../indexer/build.js').IndexEntry} entry
 * @param {string[]} terms
 * @returns {number}
 */
export function score(entry, terms) {
  let total = 0;
  for (const term of terms) {
    const hits = entry.terms[term];
    if (hits) total += hits / entry.length;
  }
  return total;
}

/**
 * 점수 내림차순으로 정렬하고, 점수가 같으면 `localeCompare` 결과에 따른
 * 경로 오름차순으로 정렬한다. 입력 배열은 변경하지 않는다.
 *
 * @param {{path: string, score: number, preview: string}[]} results
 * @returns {{path: string, score: number, preview: string}[]}
 */
export function rank(results) {
  return [...results].sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
}
