# Product Catalog — Execution Tasks

- Source: [spec.md](./spec.md), [plan.md](./plan.md), [Issue #3](https://github.com/VolodymyrHlyvka/eshop-ai/issues/3)
- Branch: feature/003-product-catalog
- Reviewed inputs: spec blob 5ef90612c8378a9b58e1f97da3cc809525ec87ce; plan blob 17ad3b3dbde466435f008350be7bcfbaa02dd8d4
- Approval: developer approved the technical review checklist and requested task decomposition.
- Status: T01 configuration committed; cloud verification in progress. Remaining tasks pending.

## 1. Execution rules

Read spec.md and plan.md before implementation. Respect dependency gates and task ownership. Use test-first development for behavior where practical: write a failing test, implement the minimum behavior, then refactor with passing tests. Record actual command results and evidence. Never check off a task solely because code was generated. Keep incomplete or blocked tasks unchecked and report why. Do not silently alter requirements, approved dependencies or architecture; document proposed deviations and request approval. Do not merge or close Issue #3 during implementation.

Independent tasks may run in parallel if their file ownership does not overlap and a common prerequisite is complete. For multiple agents, use isolated workspaces/branches and a controlled integration step. A single agent may execute all tasks sequentially. The graph is a proposed schedule, not an automated orchestrator.

## 2. Task index

| ID | Task | Dependencies | FR / AC coverage |
| --- | --- | --- | --- |
| T01 | Install dependencies and configure testing | None | FR-01; cross-cutting verification |
| T02 | Define product and request-state types | None | FR-04–FR-08 |
| T03 | Create mock product inventory | T01, T02 | FR-01, FR-02; AC-01 |
| T04 | Create local product illustrations | None | FR-04; AC-02 |
| T05 | Configure Vite API proxies | T01 | FR-01; AC-01 |
| T06 | Implement and test API client | T01, T02 | FR-01, FR-02, FR-08; AC-01, AC-04, AC-06 |
| T07 | Implement request lifecycle hook | T06 | FR-05–FR-08; AC-03–AC-06 |
| T08 | Implement and test product card | T01, T02, T04 | FR-04, FR-09; AC-02, AC-08 |
| T09 | Implement catalog and integration tests | T07, T08 | FR-02–FR-09; AC-01–AC-06, AC-08 |
| T10 | Implement responsive styles | T08, T09 | FR-03; AC-07 |
| T11 | Integrate catalog into home page | T09, T10 | FR-03, FR-09; AC-01, AC-07, AC-08 |
| T12 | Update setup documentation | T03, T05, T11 | FR-01; local runtime |
| T13 | Run verification and record evidence | T01–T12 | FR-01–FR-09; AC-01–AC-08 |
| T14 | Final review and open PR | T13 | All requirements; review gate |

## 3. Detailed tasks

### T01 — Dependencies and test infrastructure
- [ ] Complete T01
- Execution status: IN PROGRESS — configuration committed; GitHub Actions verification pending.
- Evidence: Node v22.16.0 and npm 10.9.2 satisfy the runtime baseline. `npm view json-server@1.0.0-beta.15 version --fetch-retries=0 --fetch-timeout=5000` failed with EAI_AGAIN (getaddrinfo registry.npmjs.org). Package availability, installation, CLI, lockfile, typecheck and test runner remain unverified. Stopped before modifying application/tooling files, in accordance with T01's blocker rule.
- Recovery: developer requested no local setup. Rechecked npm registry from the chat execution environment; EAI_AGAIN persists. Use GitHub-hosted Actions runner instead. Added .github/workflows/catalog-checks.yml (read-only repository token) as an execution-environment adjustment; no approved product architecture or dependency major versions changed.
- Implementation: package.json scripts and dependencies, vitest.config.ts, src/test/setup.ts, src/test/tooling.test.tsx and tsconfig.json committed. Smoke test is temporary until feature coverage replaces it.
- Cloud evidence: [Actions run 47935456767](https://github.com/VolodymyrHlyvka/eshop-ai/actions/runs/47935456767) for commit 49dd5889a462e94eea97427db1ce933314393645. Latest observed status: checkout and Node setup passed; npm installation in progress; CLI, typecheck, tests, build and lockfile artifact pending. Lockfile not yet committed. Inspect completed run, retrieve generated lockfile if available, commit it, and verify npm ci against the committed lockfile. Keep T01 unchecked until all completion criteria pass.
- Dependencies: none.
- Files: package.json, package-lock.json, vitest.config.ts, src/test/setup.ts, tsconfig.json (if needed).
- Add exact JSON Server 1.0.0-beta.15; add test dependencies from plan.md. Preserve existing framework major versions. Add dev:api, test and test:watch scripts. Configure React plugin, jsdom, jest-dom and cleanup.
- Done: actual dependency installation succeeds, lockfile generated, npm ci succeeds, CLI options for pinned mock server are confirmed, npm run typecheck succeeds, and test runner is demonstrated with a minimal smoke test (remove temporary test if replaced by permanent coverage). If version or registry fails, stop and report blocker.

### T02 — Shared data types
- [ ] Complete T02
- Dependencies: none.
- Files: src/features/products/types.ts.
- Define Product with six fields and string ID, numeric USD price; define discriminated request-state union.
- Done: types match plan.md, all four UI states represented, no unrelated global state or runtime dependencies, typecheck passes when toolchain is available.

### T03 — Mock backend data
- [ ] Complete T03
- Dependencies: T01, T02.
- Files: db.json.
- Seed exact ten named products and prices from plan.md, IDs 1–10 as strings, categories, descriptions and corresponding local image paths. Agree filenames with T04 before independent work.
- Done: JSON valid, ten records match contract and IDs unique; actual local GET /products on port 3001 returns HTTP 200 and ten records. Preserve seed data after tests.

### T04 — Local image assets
- [ ] Complete T04
- Dependencies: none.
- Files: public/images/products/*.svg.
- Create ten original SVG illustrations corresponding to planned inventory plus fallback.svg. Use kebab-case product names; coordinate paths with T03.
- Done: eleven valid SVG assets, no external requests or third-party assets, paths match agreed naming contract; T13 confirms every seed image resolves.

### T05 — Vite proxy
- [ ] Complete T05
- Dependencies: T01.
- Files: vite.config.ts.
- Configure dev and preview proxy for /api/products to http://127.0.0.1:3001/products (strip /api). Preserve React plugin.
- Done: config typechecks, both proxy modes configured; actual end-to-end proxy smoke check is a T13 integration gate after T03 and build. No production backend assumption.

### T06 — API client and tests
- [ ] Complete T06
- Dependencies: T01, T02.
- Files: src/features/products/api/products.ts, products.test.ts.
- Implement fetch of /api/products with AbortSignal and HTTP status checks. Parse unknown JSON and validate entire collection per plan.md.
- Done: passing tests for valid records, empty array, non-2xx, network failure, invalid JSON, malformed fields, duplicate IDs and signal forwarding. No hardcoded frontend fallback inventory.

### T07 — Request lifecycle hook
- [ ] Complete T07
- Dependencies: T06.
- Files: src/features/products/hooks/useProducts.ts, src/features/products/hooks/useProducts.test.tsx (dedicated test file proposed to isolate hook coverage).
- Implement initial loading, success/empty/error state, retry trigger, AbortController cleanup and active-request guard. Preserve StrictMode.
- Done: passing hook tests for state transitions, retry after failure, cancellation on unmount, stale result suppression and StrictMode replay. Do not assert exactly one initial HTTP call under StrictMode.

### T08 — Product card
- [ ] Complete T08
- Dependencies: T01, T02, T04.
- Files: src/features/products/components/ProductCard.tsx, ProductCard.test.tsx.
- Render image, meaningful alt text, name, formatted USD price, description and category. Use fallback image once on failure. No purchase/edit/details actions.
- Done: passing component tests for displayed fields, USD formatting, fallback without error loop and browse-only controls. Responsive styling is T10.

### T09 — Catalog composition and integration tests
- [ ] Complete T09
- Dependencies: T07, T08.
- Files: src/features/products/components/ProductCatalog.tsx, ProductCatalog.test.tsx.
- Render semantic catalog heading/list with stable IDs and mutually exclusive loading, success, empty and error states. Wire native Retry button, status/alert semantics.
- Done: passing integration tests with mocked fetch covering ten cards, displayed fields, pending request, non-2xx and network failure, empty result, retry leading to success/empty/error, and no out-of-scope controls. Use controlled promises, not sleeps.

### T10 — Responsive styling
- [ ] Complete T10
- Dependencies: T08, T09.
- Files: src/features/products/products.css, src/index.css; T10 owns any CSS imports needed in ProductCatalog.tsx after T09.
- Implement planned CSS Grid, 16px gap, max-width 1200px page container, responsive padding, image aspect ratio/object-fit and wrapping long text.
- Done: styles integrated and build/typecheck pass; actual browser layout at 320px, 768px and 1440px is mandatory T13 gate. jsdom is not evidence of layout correctness.

### T11 — Home page integration
- [ ] Complete T11
- Dependencies: T09, T10.
- Files: src/App.tsx.
- Mount ProductCatalog within main and retain project heading. Remove obsolete placeholder copy if appropriate; preserve main.tsx.
- Done: App composes catalog without duplicate landmarks, typecheck and build pass; real-server display verified at T13.

### T12 — Documentation
- [ ] Complete T12
- Dependencies: T03, T05, T11.
- Files: README.md.
- Explain Node >=22.12, npm ci, separate dev:api and dev terminals, test/typecheck/build commands, preview with mock backend running, local-only constraints.
- Done: documented commands correspond to actual scripts and CLI; no claims of production deployment.

### T13 — Verification and evidence
- [ ] Complete T13
- Dependencies: T01–T12.
- Files: specs/003-product-catalog/verification.md; fixes only in files owned by earlier tasks after reopening their status.
- Run npm ci, npm run typecheck, npm test, npm run build. Run real JSON Server and check direct endpoint, dev proxy, preview proxy and all image URLs. Exercise browser success, loading, empty, server failure and Retry (restore seed data). Check no horizontal overflow and adaptive grid at 320/768/1440px, keyboard Retry, long text and fallback.
- Done: record actual commands, outcomes, test counts and AC-01–AC-08 evidence with PASS/FAIL/NOT VERIFIED. All required checks pass for completion; any unavailable check remains NOT VERIFIED and task remains incomplete, with blocker and manual verification instructions. Re-run affected checks after fixes.

### T14 — Final review and pull request
- [ ] Complete T14
- Dependencies: T13.
- Files: task status and PR description; no unrelated application changes.
- Review diff against spec/plan, verify scope and traceability, confirm clean commit history and evidence. Open PR against main referencing Closes #3, with setup and verification summary.
- Done: PR exists, reviewed changes linked to Issue #3 and verification report; no unreported failures. Leave merge and Issue closure to developer. If T13 is blocked, only an explicitly authorized draft PR may be opened with limitations disclosed.

## 4. Dependency graph

```mermaid
flowchart TD
    T01[T01 Tooling] --> T03[T03 Mock data]
    T02[T02 Types] --> T03
    T01 --> T05[T05 Proxy]
    T01 --> T06[T06 API client]
    T02 --> T06
    T06 --> T07[T07 Hook]
    T01 --> T08[T08 Card]
    T02 --> T08
    T04[T04 Images] --> T08
    T07 --> T09[T09 Catalog]
    T08 --> T09
    T08 --> T10[T10 Styles]
    T09 --> T10
    T09 --> T11[T11 Home page]
    T10 --> T11
    T03 --> T12[T12 Docs]
    T05 --> T12
    T11 --> T12
    T12 --> T13[T13 Verification]
    T13 --> T14[T14 PR]
```

T13 has an explicit barrier on every implementation task (T01–T12), including checks deferred by earlier tasks.

## 5. Suggested execution waves

| Wave | Tasks eligible in parallel after previous wave |
| --- | --- |
| 1 | T01, T02, T04 |
| 2 | T03, T05, T06, T08 |
| 3 | T07 |
| 4 | T09 |
| 5 | T10 |
| 6 | T11 |
| 7 | T12 |
| 8 | T13 |
| 9 | T14 |

Waves are conservative scheduling guidance, not mandatory global barriers; the dependency graph determines eligibility. Where a task needs typecheck tooling, that verification can only finish after T01; T02 may draft independently but waits for T01 before marking complete.

## 6. Acceptance traceability

| Criterion | Implementation tasks | Evidence gate |
| --- | --- | --- |
| AC-01 | T03, T05, T06, T09, T11 | T13 direct API, proxy and ten rendered cards |
| AC-02 | T02, T04, T08, T09 | T13 card tests and images |
| AC-03 | T07, T09 | T13 deferred request tests |
| AC-04 | T06, T07, T09 | T13 failure tests and browser |
| AC-05 | T07, T09 | T13 retry and cancellation tests |
| AC-06 | T06, T07, T09 | T13 empty-state tests |
| AC-07 | T10, T11 | T13 actual browser viewport checks |
| AC-08 | T08, T09, T11 | T13 browse-only review and tests |

## 7. Definition of done

All required tasks completed with evidence, all nine FRs and eight ACs accounted for, no unapproved scope changes, documented local setup, reproducible dependency installation, successful checks and a reviewable PR. No merge until developer review. Current progress: 0/14. Task completion boxes, not this initial progress statement, are the source of subsequent status updates.
