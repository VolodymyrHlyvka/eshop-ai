# Product Catalog — Implementation Plan

- Source: [spec.md](./spec.md), [Issue #3](https://github.com/VolodymyrHlyvka/eshop-ai/issues/3)
- Branch: feature/003-product-catalog
- Status: Proposed — awaiting technical review
- Scope: Technical design only; implementation is not authorized by this plan alone.

## 1. Baseline and constraints

Reviewed the existing package.json, App.tsx, main.tsx, index.css, vite.config.ts, tsconfig.json, README.md and .gitignore on the feature branch. Retain React 19, TypeScript 5.8, Vite 6, npm and Node >=22.12. The current App is static, StrictMode is enabled, and main is limited to 720px. There is no API layer or test setup. No router, state library or UI framework is needed for this feature.

## 2. Technical decisions

- Mock backend: pin JSON Server 1.0.0-beta.15 as a development dependency. Its v1 interface uses string IDs. This is a prerelease; verify installation and CLI behavior before proceeding. Do not silently switch versions if incompatible.
- Native fetch, a small useProducts hook and a discriminated union for request state. No Axios, TanStack Query or global store: a single read-only endpoint does not justify those dependencies yet.
- Vite development and preview proxies: /api/products maps to http://127.0.0.1:3001/products. This is a local learning environment, not a production backend or deployment architecture.
- Native CSS Grid, locally stored original SVG product illustrations, and no external image service.
- Vitest 3 (Vite 6-compatible line), jsdom 26, React Testing Library 16, @testing-library/dom 10, @testing-library/jest-dom 6 and @testing-library/user-event 14 as dev dependencies. Verify peer dependencies and lock resolved versions in package-lock.json. Do not upgrade existing framework major versions as part of this feature.

References: [JSON Server v1 documentation](https://github.com/typicode/json-server/blob/main/README.md), [Vitest 3 configuration](https://v3.vitest.dev/config/).

## 3. Architecture and responsibility

```mermaid
flowchart TD
    A[App / home page] --> B[ProductCatalog]
    B --> C[useProducts]
    C --> D[products API client]
    D --> E[Vite proxy]
    E --> F[JSON Server]
    F --> G[db.json]
    B --> H[ProductCard]
    H --> I[Local product images]
```

App retains the main landmark and project heading; ProductCatalog owns the catalog section and chooses a view based on hook state. ProductCard is presentational and receives a Product. The hook manages request lifecycle and retry; the API module handles HTTP and runtime validation, independent of React.

## 4. API contract and mock data (FR-01, FR-02, FR-04)

Frontend: GET /api/products. Mock server: GET /products, port 3001. Success: HTTP 200 with a JSON array (not an envelope). Empty: HTTP 200 with []. Non-2xx, network failure, invalid JSON or malformed data: error state. No write endpoints are called by the frontend. JSON Server itself may expose mutation routes; it is a development mock and must not be treated as an authorization boundary.

Proposed TypeScript model:

```ts
interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
}
```

Example db.json shape (illustrative single item; implementation must seed all ten):

```json
{
  "products": [
    {
      "id": "1",
      "name": "Wireless Mouse",
      "price": 24.99,
      "image": "/images/products/wireless-mouse.svg",
      "description": "Compact wireless mouse.",
      "category": "Electronics"
    }
  ]
}
```

Proposed deterministic seed inventory (USD): Wireless Mouse 24.99; Mechanical Keyboard 79.99; USB-C Hub 39.99; Desk Lamp 34.99; Notebook 9.99; Travel Mug 19.99; Backpack 49.99; Water Bottle 14.99; Headphones 59.99; Desk Organizer 12.99. Use IDs "1" through "10", appropriate categories, short original descriptions and one matching local SVG each. Include a fallback SVG.

Validate the response as unknown: array, unique nonempty string IDs, nonempty string name/image/description/category, finite non-negative numeric prices. Reject malformed collections as a whole rather than silently dropping cards. This is a proposed edge-case policy, not a previously approved business requirement. Empty array is valid. Use Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }) for display.

## 5. Request lifecycle (FR-05–FR-08)

Use a discriminated union: loading, success with nonempty products, empty, error. The hook exposes state and retry(). Initial state is loading. useEffect starts a fetch with an AbortController and a request-generation/active guard; cleanup aborts and invalidates old requests. Ignore aborted/stale results, including during React StrictMode effect replay. Do not promise exactly one HTTP request on mount in development StrictMode. Retry increments a request trigger; the next request replaces the error view with loading. Only the current request can commit state. No automatic retries, caching or background refresh. Error UI uses a user-friendly message; technical details need not be exposed. A failed retry remains recoverable.

## 6. UI design (FR-03, FR-04, FR-09)

- Catalog heading and semantic list/grid of cards; stable product ID as React key.
- Grid: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); 16px gap; widen main to a maximum of 1200px with responsive horizontal padding and border-box sizing.
- Each card shows image, name, category, formatted price and description. No product details link, cart or other product actions.
- Images have meaningful alt text; on image load failure use the local fallback once, avoiding a recursive error loop. Use a consistent aspect ratio and object-fit. Long names/descriptions wrap instead of causing horizontal overflow.
- Loading and empty messages use an appropriate status region; errors use an alert and a native keyboard-accessible Retry button. States are mutually exclusive.
- Proposed defaults above implement the specification's deferred accessibility and edge-case decisions; review before implementation.

## 7. File impact

| Action | Path | Responsibility |
| --- | --- | --- |
| Modify | package.json | Mock/test dependencies and scripts |
| Generate | package-lock.json | Reproducible dependency resolution |
| Create | db.json | Ten mock products |
| Create | public/images/products/*.svg | Ten local illustrations and fallback |
| Create | src/features/products/types.ts | Product and request-state types |
| Create | src/features/products/api/products.ts | Fetch and response validation |
| Create | src/features/products/hooks/useProducts.ts | Lifecycle, cancellation and retry |
| Create | src/features/products/components/ProductCard.tsx | Presentational product card |
| Create | src/features/products/components/ProductCatalog.tsx | State views and product list |
| Create | src/features/products/products.css | Catalog and card styles |
| Modify | src/App.tsx | Mount catalog on home page |
| Modify | src/index.css | Responsive page container |
| Modify | vite.config.ts | Development and preview proxy |
| Create | vitest.config.ts | React plugin, jsdom, setup file |
| Create | src/test/setup.ts | jest-dom and cleanup |
| Create | src/features/products/api/products.test.ts | HTTP and validation tests |
| Create | src/features/products/components/ProductCatalog.test.tsx | State, retry and rendering tests |
| Create | src/features/products/components/ProductCard.test.tsx | Price and image fallback tests |
| Modify | tsconfig.json | Include test config in typecheck if needed |
| Modify | README.md | Setup, two terminal commands and verification |

Keep main.tsx and .gitignore unchanged unless an evidenced issue requires a plan revision.

## 8. Local runtime

Proposed npm scripts: preserve dev/build/typecheck/preview; add "dev:api": "json-server db.json --port 3001 --host 127.0.0.1", "test": "vitest run", "test:watch": "vitest". Confirm CLI options against the pinned release during implementation. Use two terminals: npm run dev:api and npm run dev. For production-build preview, run the same mock server and npm run preview. npm run build creates static assets only; a real deployment is outside scope.

## 9. Testing and acceptance traceability

Use Vitest + RTL with mocked fetch at the network boundary, controlled pending promises, cleanup/reset of mocks and no timing-dependent sleeps. Add a real-server smoke check and manual browser checks; jsdom does not verify layout.

| AC | Verification method |
| --- | --- |
| AC-01 | API smoke: actual GET /products returns ten valid records; component integration: ten cards from mock response; browser smoke: ten cards through proxy |
| AC-02 | Card and catalog tests assert name, formatted USD price, image alt/src, description, category |
| AC-03 | Deferred fetch test asserts visible loading before resolution |
| AC-04 | Rejected fetch and non-2xx tests assert error and Retry |
| AC-05 | Retry tests: error → loading → success/empty/error; verify new fetch and stale/abort protection |
| AC-06 | Successful [] renders empty message without cards or error |
| AC-07 | Real browser at 320px, 768px and 1440px: no horizontal overflow and adaptive grid |
| AC-08 | Rendered catalog exposes no product mutation, cart or details controls |

Additional tests: invalid JSON, invalid product fields, duplicate IDs, broken-image fallback and request cancellation on unmount/StrictMode. Manual keyboard check for Retry. Record actual commands/results later in verification.md; do not mark unrun checks as passing.

## 10. Risks and mitigations

- JSON Server prerelease: exact pin, CLI/API smoke check, stop for review if incompatible.
- StrictMode and races: cancellation plus active-request guard.
- Mock-only API: local dev/preview proxies, no implication of production availability.
- Dependency conflicts or unavailable registry: verify install and commit lockfile; report blockers.
- Images and layout: local assets, fallback and real-browser verification.
- Scope creep: no router, filters, cart, pagination or new business features.

## 11. Completion gates and next step

After plan approval, create tasks.md with atomic tasks, dependencies, requirement references and completion criteria. Implementation must later pass npm ci (after lockfile generation), npm run typecheck, npm test, npm run build, real-server smoke and browser checks, or document any unverified item. Keep Issue #3 open until the implementation is reviewed. No application code, dependencies, tests or tasks are changed during this planning step.
