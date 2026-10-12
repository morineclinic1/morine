# Graph Report - morine  (2026-10-12)

## Corpus Check
- 21 files · ~1,500,235 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .css 2, .example 1)

## Summary
- 143 nodes · 169 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `89319d7c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- 3. 섹션별 상세 명세 (실제 카피 포함)
- 모린의원 메인 랜딩페이지 기획안 (실제 작업용)
- App.jsx
- package.json
- devDependencies
- vite.config.js
- 문의폼 → 구글 스프레드시트 연동 설정
- scripts
- S2. Defined by Detail — 5가지 모린 가치
- React + Vite
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `모린의원 메인 랜딩페이지 기획안 (실제 작업용)` - 12 edges
2. `3. 섹션별 상세 명세 (실제 카피 포함)` - 9 edges
3. `App()` - 7 edges
4. `NaverMap()` - 7 edges
5. `문의폼 → 구글 스프레드시트 연동 설정` - 7 edges
6. `geocodeAddress()` - 5 edges
7. `scripts` - 5 edges
8. `S6. MORINE EVENT — 프로모션 + 가격표 + 다채널 CTA (★ 전환)` - 5 edges
9. `react` - 4 edges
10. `initMap()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `handler()` --calls--> `geocodeAddress()`  [EXTRACTED]
  api/geocode.js → lib/geocode.js
- `geocodeApiPlugin()` --calls--> `geocodeAddress()`  [EXTRACTED]
  vite.config.js → lib/geocode.js
- `App()` --calls--> `NaverMap()`  [EXTRACTED]
  src/App.jsx → src/components/NaverMap.jsx

## Import Cycles
- None detected.

## Communities (13 total, 3 thin omitted)

### Community 0 - "3. 섹션별 상세 명세 (실제 카피 포함)"
Cohesion: 0.07
Nodes (27): 1-1. 위젯 패턴, 1-2. 슬롯 명세 — 모린 실제 카피 그대로 박아넣음, 1-3. 인터랙션, 3-1. 레이아웃, 3-2. 카드 3종, 3-3. 클로징 한 줄, 3. 섹션별 상세 명세 (실제 카피 포함), 4-1. 레이아웃 (+19 more)

### Community 1 - "모린의원 메인 랜딩페이지 기획안 (실제 작업용)"
Cohesion: 0.09
Nodes (22): 1-1. CTA 외부 링크 (지금 사이트에서 사용 중), 1-2. 모린이 기존 사이트에서 사용 중인 핵심 비주얼 자산, 1. 모린의원 브랜드 자산 (고정값 — 절대 변경 X), 2. 페이지 큰 흐름, 4-1. 모바일 전용 BG 자산 필요한 곳, 4. PC ↔ 모바일 전략, 5-1. 색상, 5-2. 폰트 (+14 more)

### Community 2 - "App.jsx"
Cohesion: 0.18
Nodes (15): react, App(), CLINIC, EVENT_END, sendLead(), track(), useCountdown(), useScrollReveal() (+7 more)

### Community 3 - "package.json"
Cohesion: 0.15
Nodes (15): dependencies, react, react-dom, name, private, type, version, eslint (+7 more)

### Community 5 - "devDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, @types/react, @types/react-dom (+2 more)

### Community 6 - "vite.config.js"
Cohesion: 0.33
Nodes (5): handler(), geocodeAddress(), vite, @vitejs/plugin-react, geocodeApiPlugin()

### Community 7 - "문의폼 → 구글 스프레드시트 연동 설정"
Cohesion: 0.22
Nodes (8): 1단계 · 구글 시트 + Apps Script 만들기, 2단계 · 웹앱으로 배포, 3단계 · Vercel 환경변수에 등록, 4단계 · 동작 확인, 로컬 개발에서 테스트하려면, 문의폼 → 구글 스프레드시트 연동 설정, 시트 열 구성, 이미 고장난 시트 고치기

### Community 8 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

### Community 9 - "S2. Defined by Detail — 5가지 모린 가치"
Cohesion: 0.50
Nodes (4): 2-1. 레이아웃, 2-2. 카드 5종 — 실제 카피, 2-3. 헤더 슬롯, S2. Defined by Detail — 5가지 모린 가치

### Community 10 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

## Knowledge Gaps
- **2 isolated node(s):** `@types/react`, `@types/react-dom`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 82 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `3. 섹션별 상세 명세 (실제 카피 포함)` connect `3. 섹션별 상세 명세 (실제 카피 포함)` to `S2. Defined by Detail — 5가지 모린 가치`, `모린의원 메인 랜딩페이지 기획안 (실제 작업용)`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **What connects `@types/react`, `@types/react-dom` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `3. 섹션별 상세 명세 (실제 카피 포함)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `모린의원 메인 랜딩페이지 기획안 (실제 작업용)` connect `모린의원 메인 랜딩페이지 기획안 (실제 작업용)` to `3. 섹션별 상세 명세 (실제 카피 포함)`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `모린의원 메인 랜딩페이지 기획안 (실제 작업용)` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.jsx` to `package.json`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.14705882352941177 - nodes in this community are weakly interconnected._