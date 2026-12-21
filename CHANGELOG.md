# Decision log — Character Catalog (Task 2)

## 2026-12-20 — Router selection

- **Did:** Discussed task requirements, SPA architecture, Playwright E2E basics, and compared routing libraries.
- **Options considered:** React Router vs TanStack Router (criteria: API for nested layouts/search params, data loading, type safety, learning curve, ecosystem; reading: `docs/router.md`, TanStack Router docs).
- **Decision & justification:** TanStack Router — chosen by student because of built-in type safety ("у него идет типизация из коробки").
- **Concepts explained:** SPA vs MPA, client-side routing, History API, SPA fallback, Outlet, pagination, headless browser automation (Playwright).
- **TODO:** Install and configure TanStack Router, decide on URL schema.

## 2026-12-20 — URL schema selection

- **Did:** Discussed options for encoding pagination, search, and detail selection in the URL.
- **Options considered:** Query parameters vs Path segments (criteria: shareability, optionality of filters/detail, back/forward behavior, TanStack Router search params validation; reading: `docs/router.md` → Basic Routing / URL values, TanStack Router search params docs).
- **Decision & justification:** Query parameters (`/?page=2&search=rick&detail=5`) — chosen by student because search and detail are optional and easy to omit when empty without restructuring the route tree ("потому что search и detail необязательны — их легко опускать при пустом значении без перестройки дерева маршрутов").
- **Concepts explained:** Query parameters vs path parameters, optional URL state.
- **TODO:** Install and configure TanStack Router with search validation schema.

## 2026-12-20 — E2E test structure selection

- **Did:** Discussed structuring Playwright specs (inline selectors vs Page Object Model).
- **Options considered:** Inline selectors vs Page Object Model (criteria: test readability, maintainability, boilerplate; reading: Playwright PR guide).
- **Decision & justification:** Deferred by student — student wants to build the MVP first and revisit E2E structure later.
- **Concepts explained:** Page Object Model, E2E maintainability.
- **TODO:** Revisit E2E test structure when writing E2E tests.

## 2026-12-20 — API service structure

- **Did:** Discussed how to structure network requests to Rick & Morty API.
- **Options considered:** Separate service module (`src/services/api.ts`) vs inline fetch in components vs custom hook (criteria: separation of concerns, testability, reusability).
- **Decision & justification:** Separate service module (`src/services/api.ts`) — chosen by student because it eases testing and separates logic ("облегчает тестирование и отделяет логику").
- **Concepts explained:** Service layer architecture, API client separation.
- **TODO:** Implement API client methods and TypeScript types for characters.

## 2026-12-22 — Note

> **2026-12-22 — Note:** student asked the AI to fix the router/test issues directly ("исправь эти мелочи") — declined, continued coaching.

## 2026-12-22 — Detail URL: nested path route (updates URL schema)

- **Did:** Revisited the earlier URL schema for the selected character; chose to encode detail as a nested path route under the catalog, keeping page/search in query params on `/`.
- **Options considered:** A) keep `?detail=5` query param (must still satisfy "route with a param" + Outlet); B) nested child route `/detail/$id` rendered via `<Outlet />` inside the catalog page, with `?page=&search=` on parent `/`. Criteria: literal Feature 4 wording (route with param + nested Outlet), preserving list/pagination state on shared links and Back/Forward, rework volume. Reading: TanStack Router docs → Nested Routes / Route Trees; `docs/router.md` → Navigation and Outlet.
- **Decision & justification:** Variant B — page and search stay in query params on parent `/`, detail opens via nested child `/detail/$id` through `<Outlet />` inside the catalog page; student's reason: "буквально выполняет требование Feature 4 про маршрут с параметром пути и вложенный `<Outlet />`, сохраняя состояние списка и пагинации при шаринге ссылки и навигации Назад/Вперёд".
- **Concepts explained:** Path params vs search params, nested layouts and `Outlet` inside a parent route, parent/child route tree.
- **TODO:** Restructure `src/router.tsx` to match: `RootLayout` at root, list + `Outlet` at `/`, detail at `/detail/$id`, 404 handler, `validateSearch` for page/search. Unit-testing strategy and E2E scope/structure decisions still open.

## 2026-12-22 — Unit testing strategy & data loading

- **Did:** Decided unit test level, network mocking approach, and where data is fetched.
- **Options considered:** Test level: A) isolated pages/components + separate api client vs B) integration with the real TanStack Router on `createMemoryHistory` (criteria: coverage thresholds in `vite.config.ts`, catching URL↔UI/navigation bugs, fragility). Network: 1) mock `fetch` via `vi.stubGlobal`/`vi.spyOn(globalThis, 'fetch')` vs 2) `vi.mock` the api module vs 3) MSW extra dependency (criteria: dependencies, api-client coverage, stability). Data loading: route loaders vs `fetch` in components/hooks. Reading: Vitest → Mocking, RTL docs, TanStack Router docs → Testing, `docs/README.md` → Unit testing strategy.
- **Decision & justification:** B + 1, data loading in components via `useEffect` — student's reason: "тестируем приложение интеграционно с настоящим TanStack Router на createMemoryHistory ... сеть мокаем через `vi.spyOn(globalThis, 'fetch')`, чтобы не тянуть лишние зависимости и одновременно покрыть код нашего API-клиента".
- **Concepts explained:** Integration testing with memory history, fetch mocking, api-client coverage, loader-based vs effect-based fetching.
- **TODO:** Write integration tests once route tree/pages exist; E2E scope & structure decision still open.

## 2026-12-22 — E2E scope & structure

- **Did:** Decided Playwright spec organization and network handling. Also confirmed the four E2E journeys: pagination, open/close detail, search, 404.
- **Options considered:** Organization: A) inline locators in specs vs B) page-object helper; network: A) live Rick & Morty API vs B) deterministic fixtures via `page.route()`. Criteria: readability/reuse across 4 short scenarios, resistance to API rate limits/flakiness, speed, implementation effort. Reading: Playwright docs (Locators, `page.route`, POM), `docs/README.md` → E2E scope & structure.
- **Decision & justification:** A + B — inline locators (`getByRole`/`getByPlaceholder`) directly in specs without a Page Object layer for the four short journeys, and fixtures intercepted through `page.route()` for speed and independence from external API limits/failures. Student's reason: "при 4 коротких сценариях inline-локаторы ... проще и быстрее без лишнего слоя Page Object, а перехват сети через page.route() с фикстурами делает тесты быстрыми и защищёнными от лимитов и сбоев внешнего API".
- **Concepts explained:** Inline locators vs POM, network interception/fixtures in Playwright.
- **TODO:** Write E2E specs after the app builds and works; fix current route tree/entry consolidation issues first.
