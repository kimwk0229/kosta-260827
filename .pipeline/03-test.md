# 검색 결과 첫 줄 미리보기 테스트 보고서

## 추가 테스트
- `tests/indexer-preview.test.js`: 색인 `preview` 저장, Markdown·공백·유니코드 보존, 빈 문서와 빈 첫 줄
- `tests/search-preview.test.js`: 검색 결과 전달, 구버전 색인 호환, limit과 오류 동작
- `tests/cli.test.js`: 점수·경로·미리보기 출력, 결과 없음·빈 검색어, 제어문자 안전 출력

## 결과
`npm test`에서 총 20개 테스트가 통과했다(실패 0개). CLI 테스트는 `import.meta.url` 기준으로 실행 파일 경로를 계산해 작업 트리와 CI에서 이식 가능하도록 했다.
