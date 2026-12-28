# Decision log — Mini-shop (Task 3)

## 2026-12-28 — State library selection

- **Did:** Chose Zustand as the state management library for the cart feature.
- **Options considered:** Redux Toolkit vs Zustand (analyzed structure, boilerplate, selective subscriptions, immutability model, and future pairing with TanStack Query in Task 4).
- **Decision & justification:** Zustand chosen because it is lightweight and minimalist, whereas Redux is designed for complex applications where an event-driven architecture is more justified.
- **Concepts explained:** Global state, immutability, structural sharing, state management models, TypeScript generics, function overloading, and Dispatch types.
- **TODO:** Implement the cart store using Zustand, define store slices, and connect persistence.

## 2026-12-28 — Product fetch state location

- **Did:** Added `fetchProducts` client returning `Promise<Product[]>`, a `useProducts` hook in `src/hooks/useProducts.ts` (local `useState`: `products`, `isLoading`, `error`), and a `ProductList` component in `src/components/ProductList.tsx` that consumes it; wired into `src/App.tsx`.
- **Options considered:** Keep fetch state local to the component/hook vs. store products in the Zustand store alongside the cart. Criteria: server data vs client state, consumers of the list, testing and reset behavior.
- **Decision & justification:** Local component state — chosen by student; justification still owed.
- **Concepts explained:** `useEffect` with `[]`, `useState` for data/loading/error, `Response.json()` one-time body read, `[[Prototype]]` prototype chain, `.ts` vs `.tsx` JSX parsing.
- **TODO:** Add cart store, persistence, and styling.

## 2026-12-28 — Cart item shape

- **Did:** Decided the cart stores only `{ id, quantity }` per item; product titles/prices are resolved from the loaded catalog rather than copied into the cart.
- **Options considered:** Store id + quantity (reference to catalog) vs. store a full copy of the product alongside quantity. Criteria: consistency of price/title, data duplication, how the cart UI gets display data.
- **Decision & justification:** Only `id` and `quantity` — corresponds to normalization in SQL (cart holds a reference to the product row, not a duplicated copy).
- **Concepts explained:** Normalization / foreign-key analogy, derived display data vs. stored state.
- **TODO:** Decide how cart items are joined with loaded products for rendering, and define selectors.

## 2026-12-28 — Joining cart with catalog

- **Did:** Decided to keep the Zustand store limited to `id` + `quantity` and pass the loaded product list to the cart component via props / common parent state, instead of putting catalog data in the store.
- **Options considered:** Pass products down from a common parent vs. store products in Zustand alongside the cart. Criteria: ownership of server data, duplication, what actually needs to persist.
- **Decision & justification:** Pass products via props / parent state — the store should hold only product ids and quantities; storing the catalog itself is redundant because it is not persistent data.
- **Concepts explained:** Server-owned vs client-owned state, single fetch in a common parent, normalization.
- **TODO:** Lift `useProducts()` to the common parent so both catalog and cart share one product list; define cart selectors.

## 2026-12-28 — Theme: Context vs store

- **Did:** Decided to keep theme state separate from the cart store: a dedicated hook/provider reads the initial theme from `localStorage`, and the theme is distributed via React Context, with the attribute applied to `<html>` in a `useEffect`.
- **Options considered:** Theme in React Context vs. theme in the Zustand store (with or without mirroring into Context). Criteria: update frequency, number of consumers, absence of selective subscription in Context, persistence across reloads as a separate concern.
- **Decision & justification:** Context for theme, persisted separately in `localStorage` via a hook — the theme changes rarely and must be applied globally to every visual component, whereas the cart changes frequently and affects only part of the UI.
- **Concepts explained:** Three separate roles (owner of state, distribution mechanism, persistence), Context re-rendering all consumers, CSS variables on `<html>`.
- **TODO:** Implement the theme hook/provider and toggle; write the short written rationale for Feature 6.

## 2026-12-28 — Cart persistence

- **Did:** Chose Zustand's `persist` middleware for saving the cart to `localStorage` (`partialize` to persist only `items`, i.e. `id` + `quantity`).
- **Options considered:** Built-in `persist` middleware vs. a custom hook/store subscription syncing to `localStorage`. Criteria: where sync logic lives, rehydration timing, serializing only data, robustness (bad JSON, versioning), testability and reset, consistency with theme persistence.
- **Decision & justification:** `persist` middleware — because the synchronization lives right next to the store.
- **Concepts explained:** Rehydration, `partialize`, middleware options (`name`, `version`/`migrate`, `clearStorage`), server-owned vs client-owned state.
- **TODO:** Implement the cart store with `persist`, then unit tests.

## 2026-12-29 — Cart store implementation

- **Did:** Created `src/store/cartStore.ts` with a Zustand store persisted via `persist` (`name: 'cart-storage'`, `partialize` keeps only `items`), actions `addItem`, `removeItem`, `updateQuantity`, `clearCart`, and selector `selectCartCount`. `CartItem` is `{ id, quantity }`.
- **Options considered:** Already decided (Zustand + `persist` middleware, normalized items).
- **Decision & justification:** Follows the logged decisions on store shape and persistence.
- **Concepts explained:** Structural sharing via `set`, immutable updates, `partialize` excluding actions from JSON, derived count as a selector.
- **TODO:** Wire the store into routes/UI; revisit unit tests (deferred).

## 2026-12-29 — Theme via Context

- **Did:** Created `src/hooks/useTheme.ts` (initial theme from `localStorage`, `useEffect` setting `document.documentElement.dataset.theme`, `toggleTheme`), `src/context/ThemeContext.tsx` (`ThemeProvider` + `useThemeContext`), `src/components/ThemeToggle.tsx`, and `src/styles.css` with theme CSS variables; wrapped `<App />` in `ThemeProvider` in `src/main.tsx`.
- **Options considered:** Already decided (Context for theme + `localStorage` via a hook, no Zustand).
- **Decision & justification:** Follows the logged decision on Context vs store.
- **Concepts explained:** Lazy initializer for `useState`, Context as distribution mechanism without selective subscriptions, DOM attribute toggling as the only allowed direct DOM access, CSS variables for global theming.
- **TODO:** Move `ThemeToggle` into the shared router layout (step 4); revisit unit tests (deferred).

## 2026-12-29 — Router setup

- **Did:** Installed `@tanstack/react-router`; created `src/router.tsx` with `createRootRoute` (component `App`), child routes `/` (`ProductList`) and `/cart` (`CartPage` placeholder), and typed `Register`; turned `src/App.tsx` into the shared layout with header (`Link` to `/`, `ThemeToggle`, `Link` to `/cart` with `selectCartCount`) and `<Outlet />`; switched `src/main.tsx` to `<RouterProvider router={router} />` inside `ThemeProvider`.
- **Options considered:** Already decided (TanStack Router, `/` and `/cart`, shared `<Outlet />` layout).
- **Decision & justification:** Follows the logged router decision.
- **Concepts explained:** Route tree, layout route staying mounted while child routes mount/unmount, store lifetime outside React tree.
- **TODO:** Step 5 — lift `useProducts()` to a common parent; step 6 — cart UI with catalog join; revisit tests (deferred).

## 2026-12-29 — Single product fetch and catalog join

- **Did:** Moved `useProducts()` up into the root layout `src/App.tsx` (one request for the whole app); added `src/context/ProductsContext.tsx` purely as an `<Outlet />` transport bridge; `src/router.tsx` route wrappers read it and pass `products` as props to `ProductList` and `CartPage`; `CartPage` joins `CartItem.id` → `Product` via a `Map` to show title and price.
- **Options considered:** Pass products as props from a common parent vs. store products in Zustand. Criteria already logged (server-owned data, no duplication).
- **Decision & justification:** Follows the logged decision to pass products via props from the common parent; `ProductsContext` carries the value across the router's `<Outlet />` boundary without becoming a state owner.
- **Concepts explained:** Lifting state up, `<Outlet />` cannot take props directly, `Map` lookup for the id → product join.
- **TODO:** Step 6 — full cart UI (add/remove/quantity/totals); revisit tests (deferred).

## 2026-12-29 — Screens and cart summary

- **Did:** Added `src/utils/cartTotals.ts` (`buildProductMap`, `computeCartTotal`), catalog cards with an «В корзину» button calling `addItem(product.id)`, `/cart` with `CartRow` (`+`, `−`, «Удалить») and derived total, and `CartSummary` in the header showing `selectCartCount` and derived total; added layout/card styles to `src/styles.css`.
- **Options considered:** Derived totals computed from products vs. stored in the store. Criteria already logged (normalization, no duplicated server data).
- **Decision & justification:** Follows the logged decisions: store holds only `{ id, quantity }`, totals are derived from the catalog passed via props.
- **Concepts explained:** Selective subscriptions to actions (`useCartStore((s) => s.addItem)`), derived values vs stored state, component splitting for maintainability/lint.
- **TODO:** Step 7 — cleanup of starter files; revisit unit tests and E2E (deferred).

## 2026-12-29 — Cleanup

- **Did:** Removed the obsolete starter smoke test `src/App.test.tsx` (it rendered `<App />` outside `RouterProvider`, which now fails); `src/playground.tsx` was already gone; `src/App.tsx` and `src/main.tsx` contain no starter placeholders (AI-COACH-RULES block preserved). Applied `pnpm format:fix`.
- **Options considered:** Fix the starter smoke test by wrapping it in `RouterProvider` vs. removing it as a placeholder. Chose removal to avoid deciding the test strategy before the deferred decision point.
- **Decision & justification:** Part of the cleanup step; testing strategy remains deferred by student.
- **Concepts explained:** Router-dependent components require `RouterProvider` in tests.
- **TODO:** Revisit decision questions 7 (unit tests: Vitest/RTL) and 8 (E2E: Playwright) once the student is ready.

## 2026-12-29 — Unit testing strategy

- **Did:** Chose the hybrid strategy for Vitest + RTL tests.
- **Options considered:** Store-centric tests, UI/behavior-driven tests, hybrid. Criteria: unit = pure state transition vs user-visible behavior, store isolation between tests, deterministic API mocking, theme context verification, coverage thresholds.
- **Decision & justification:** Hybrid — actions/selectors of `useCartStore` tested in isolation via `getState()`/`setState()` (math and edge cases without DOM), while `ThemeProvider` (`data-theme` on `<html>` and `localStorage`) and the user flow «catalog → cart → total» are tested via RTL with `vi.stubGlobal('fetch', ...)` and store reset in `beforeEach` via `.persist.clearStorage()` and `setState({ items: [] })`.
- **Concepts explained:** Isolating pure store logic vs component behavior, deterministic fetch stubbing, store reset/hydration in tests.
- **TODO:** Implement unit tests; then decide E2E scope (question 8).

## 2026-12-29 — Unit tests implemented

- **Did:** Exported `routeTree` from `src/router.tsx`; added `src/store/cartStore.test.ts` (8 tests for actions, selector, and `partialize` persistence), `src/context/ThemeContext.test.tsx` (6 tests for `data-theme`, `localStorage`, restoration, invalid value, provider boundary), and `src/App.integration.test.tsx` (1 full RTL flow with `vi.stubGlobal('fetch', ...)`, memory-history router, and store reset in `beforeEach`).
- **Options considered:** Already decided (hybrid strategy).
- **Decision & justification:** Follows the logged hybrid unit-testing decision.
- **Concepts explained:** `persist.clearStorage()` + `setState({ items: [] })` isolation, `createMemoryHistory` for router tests, `vi.stubGlobal('fetch')`, role-based RTL queries.
- **TODO:** Decide E2E scope & structure (question 8).

## 2026-12-29 — Small cleanup and type alignment

- **Did:** Removed the stray root file `2` (stale copy of `ProductList` from a shell redirect); narrowed `CartItem.id` from `number | string` to `number` in `src/store/cartStore.ts` to match `Product.id`, and simplified `buildProductMap` to `Map<number, Product>` in `src/utils/cartTotals.ts`.
- **Options considered:** Already discussed cleanup candidates.
- **Decision & justification:** Student asked for both cleanups.
- **Concepts explained:** Type alignment between normalized cart references and catalog ids.
- **TODO:** Decide E2E scope & structure (question 8).

## 2026-12-28 — Router

- **Did:** Chose TanStack Router with `/` for the catalog, `/cart` for the cart, and a shared layout via `<Outlet />`.
- **Options considered:** React Router, TanStack Router, or no router (conditional view switching). Criteria: what "persists across navigation" in `docs/TASK.md` requires, setup cost vs previous routing module, fit with the rest of the stack, and how E2E navigates.
- **Decision & justification:** TanStack Router with real URL routes `/` and `/cart` plus a shared `<Outlet />` layout — because real URL navigation honestly mounts/unmounts pages, making it visible that Zustand state survives navigation, and it reinforces the stack chosen in Task 2.
- **Concepts explained:** Store lifetime outside the component tree vs route-level mount/unmount, navigation persistence vs reload persistence (separate axes).
- **TODO:** Set up routes and shared layout; then move on to testing decisions.

## 2026-12-28 — Testing decisions deferred

- **Did:** Postponed the unit-testing strategy (Vitest/RTL) and E2E scope/structure (Playwright) decision points until the application features are in place.
- **Options considered:** Decide testing strategy up front vs. after the app is built.
- **Decision & justification:** Deferred by student — revisit once the app is implemented.
- **Concepts explained:** —
- **TODO:** Return to questions 7 (unit tests) and 8 (E2E) after the cart, theme, routes, and persistence are working.

## 2026-12-29 — E2E scope & structure

- **Did:** Chose to cover all four Feature 9 journeys (add to cart, change quantity/remove, cart persistence across `/` ↔ `/cart` and reload, theme toggle and persistence), stub the API with `page.route('**/products*', ...)` and a local fixture, and keep a single `e2e/shop.spec.ts` with inline role-based locators.
- **Options considered:** Which journeys to cover, `page.route` stubbing vs real API, page-object helper vs inline selectors, spec file organization. Criteria: CI reliability, independence from external API rate limits, what the spec proves, maintenance cost, per-test context isolation.
- **Decision & justification:** All 4 scenarios via `page.route('**/products*', ...)` with a local fixture for CI stability without external API dependency, in one `e2e/shop.spec.ts` with inline `getByRole` locators because 4 short scenarios don't justify a Page Object and each Playwright test starts in an isolated context.
- **Concepts explained:** Network stubbing with `page.route`, isolated browser contexts per test, role-based locators.
- **TODO:** Implement `e2e/shop.spec.ts` and run headlessly against the built app.

## 2026-12-29 — E2E tests implemented

- **Did:** Replaced starter `e2e/example.spec.ts` with `e2e/shop.spec.ts` containing 4 Playwright tests covering all Feature 9 journeys (add to cart, change quantity/remove, cart persistence across `/` ↔ `/cart` and reload, theme toggle and persistence); stubbed `**/products*` with a local 2-product fixture in `beforeEach` and used inline `getByRole` / `getByText` locators.
- **Options considered:** Already decided (all 4 scenarios, `page.route` stubbing, single spec with inline role-based locators).
- **Decision & justification:** Follows the logged E2E decision.
- **Concepts explained:** `page.route` fulfillment, strict-mode locator disambiguation (`{ exact: true }` when header summary and cart total share text), isolated browser context per test.
- **TODO:** Deploy app and add live link to PR description (if pursuing full task submission); add the owed one-line justification for local product fetch state if desired.

## 2026-12-29 — Vercel SPA fallback

- **Did:** Added `vercel.json` with `rewrites: [{ "source": "/(.*)", "destination": "/index.html" }]` so that direct navigation / F5 reload on `/cart` is handled by the SPA router instead of returning 404.
- **Options considered:** SPA rewrite rule vs no config. Criteria: TanStack Router client-side routes under Vercel static hosting.
- **Decision & justification:** Student pointed out the `/cart` F5 404 issue and asked for the rewrite config.
- **Concepts explained:** Static host fallback to `index.html` for client-side routing.
- **TODO:** Commit and push `vercel.json`, then deploy on Vercel and add the live URL to the PR.
