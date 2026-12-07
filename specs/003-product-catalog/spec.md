# Product Catalog — Functional Specification

- Source: [GitHub Issue #3](https://github.com/VolodymyrHlyvka/eshop-ai/issues/3)
- Status: Requirements agreed; specification ready for review
- Scope: Home page product catalog

## 1. Goal

As a customer, I want to browse products on the home page so that I can explore the catalog.

## 2. Current state

The main branch contains a minimal React + TypeScript application using Vite. The home page is static; package.json does not include JSON Server or a data-fetching library.

## 3. Functional requirements

| ID | Requirement |
| --- | --- |
| FR-01 | Provide a read-only product catalog to the frontend via a REST API backed by JSON Server. |
| FR-02 | Seed the mock backend with 10 products. Display the products returned by the API rather than a hardcoded frontend list. |
| FR-03 | Display products on the home page as individual product cards in a responsive grid. |
| FR-04 | Each card displays the product name, price in USD ($), image, description and category. Each product has an ID; displaying the ID is not required. |
| FR-05 | Display a loading state while the initial or retry request is pending. |
| FR-06 | Display an error state if retrieving products fails, and provide a retry action. |
| FR-07 | Selecting retry initiates another request and displays the resulting state. |
| FR-08 | Display an empty state if a successful response contains no products. |
| FR-09 | Customers can browse products only; no product mutation or navigation to product details is required. |

## 4. Product data model (logical)

| Field | Meaning |
| --- | --- |
| id | Unique product identifier |
| name | Product name |
| price | Product price in USD |
| image | Product image reference |
| description | Product description |
| category | Product category |

Concrete field types, API contract, image source and exact seed values will be determined in technical planning. Prices are proposed to be non-negative numeric values; IDs must distinguish products.

## 5. User flows

- Success: open home page → loading → API returns products → product grid.
- Empty: open home page → loading → API returns an empty collection → empty state.
- Failure: open home page → loading → request fails → error state with retry.
- Retry: select retry → loading → success, empty or error according to the new response.

## 6. Acceptance criteria

| ID | Given / When / Then | Requirements |
| --- | --- | --- |
| AC-01 | Given the mock backend contains the initial 10 products, when the home page successfully retrieves them, then 10 product cards are displayed. | FR-01, FR-02, FR-03 |
| AC-02 | Given a successful response, when a product card renders, then its name, USD price with $ symbol, image, description and category are displayed. | FR-04 |
| AC-03 | Given a pending product request, when the home page renders, then a loading indicator is visible. | FR-05 |
| AC-04 | Given a failed product request, when the failure is received, then an error message and retry action are visible. | FR-06 |
| AC-05 | Given an error state, when the customer selects retry, then a new request is initiated and its outcome determines the displayed state. | FR-05, FR-07 |
| AC-06 | Given a successful empty response, when the request completes, then an empty-state message is displayed instead of product cards. | FR-08 |
| AC-07 | Given a narrow or wide viewport, when the catalog renders, then the grid adapts to the available width without requiring horizontal page scrolling. | FR-03 |
| AC-08 | Given the catalog is visible, when the customer browses it, then no purchase, edit, delete or product-details action is required or provided by this feature. | FR-09 |

## 7. Non-functional requirements

- Responsive layout suitable for mobile and desktop viewport widths.
- Loading, error and empty states must be distinguishable.
- Preserve the existing React + TypeScript application foundation.

Proposed quality defaults for review: product images have meaningful alternative text; retry is keyboard accessible. Exact breakpoints and styling are deferred to planning.

## 8. Edge cases

- JSON Server is unavailable or returns an unsuccessful response: show the error state and retry.
- Successful response with zero products: show the empty state, not the error state.
- Retry fails again: retain a recoverable error state.
- Broken image references, malformed payloads and unusually long descriptions: handling to be decided in planning; no new business requirements assumed.

## 9. Technical constraints

- Use JSON Server as the mock backend and a REST API for product retrieval.
- Retain React, TypeScript and Vite.
- No real backend or external service is required.

## 10. Non-goals

Product details, cart, checkout, authentication, product search, filtering, sorting, pagination, and product creation or editing.

## 11. Open questions and deferred decisions

No blocking functional questions remain from the clarification round. Exact product seed content, image sources, card styling, responsive breakpoints, API endpoint/port, fetching strategy, file structure and test tooling are deferred to planning. Accessibility defaults and additional edge-case behavior above are proposals, not separately approved requirements.

## 12. Approval and next step

The product model, responsive grid, browse-only interactions, UI states including retry, USD currency and 10 mock products were agreed during clarification. Review this specification before starting plan.md. No implementation is authorized by this document alone.
