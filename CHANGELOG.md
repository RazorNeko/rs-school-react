# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Planning: app flow, API & `useEffect` (no code yet)

- **Did:** Walked through the end-user flow of the app and decoded TASK.md Features 2–7 in plain English; explained Open-Meteo as a two-step API (geocode city → fetch forecast by lat/long); explained `useEffect` lifecycle and cleanup in detail. No implementation code written.
- **Options considered:** HTTP tool — native `fetch` vs `axios` vs `ky` (criteria: extra dependency cost, AbortController/abort support for cleanup, mocking ease, learning overhead). Request-code placement — inline in component/effect vs separate `services/` module vs custom hook (criteria: reuse vs duplication between search-fetch and per-item refetch, isolatability/ease of testing, component readability).
- **Decision & justification:** Deferred by student — revisit once the fetch layer is reached; student is new to frontend and still building the prerequisite background.
- **Concepts explained:** hooks hold in-memory state (lost on reload) vs `localStorage` (persists); React owns client state by design at this scale, `useEffect` for server-fetch side effects; TypeScript `strict` flag is a TS setting, not a JS standard (ES2022/ESNext is the JS baseline); `useEffect` signature, dependency-array behavior (none / `[]` / `[a,b]`), and cleanup/teardown; abort-vs-ignore for stale responses; no state updates after unmount; duplicate-request avoidance; StrictMode double-invoke in dev; npm "dependency" vs `useEffect` dependency array.
- **TODO:** Student to restate state-vs-`localStorage` in own words; choose HTTP tool (Q1) and request-code placement (Q2) before any fetch code is written.

## 2026-12-08 — Concept walkthrough: controlled input + button + `useState`

- **Did:** Explained how a controlled input and a button wire together through `useState`, using a non-task "running cart total" example. No implementation code written for the app.
- **Concepts explained:** controlled components (`value` + `onChange`), `[value, setter]` from `useState`, reading `e.target.value`, button `onClick` handlers, functional updates (`prev => prev + n`), and the common "value without onChange = read-only" mistake.
- **TODO:** Student to explain "controlled input" and the button handler back in their own words.
- **Skills used:** /explain

## 2026-12-12 — Architecture: single source of truth in `App`

- **Did:** Agreed the component structure: `App` owns all state; presentational children `SearchBar`, `WeatherResult`, `SavedLocations` (+ item), `ErrorBoundary` receive data via props and report changes via callbacks. Removed scratch code (`CityInput`, `src/playground/`).
- **Options considered:** All state in a common parent (lifted) vs `useContext` vs external store. Criteria: number of consumers, nesting depth, frequency of change, amount of prop-passing.
- **Decision & justification:** Student chose all state in `App` with presentational children — judges `useContext` unnecessary at this scale; a single source of truth with explicit data flow.
- **Concepts explained:** lifting state up; props down / callbacks up; sibling components communicating through a shared parent.
- **TODO:** Refetch lifecycle, persistence, Error Boundary and tests handled in later phases.

## 2026-12-12 — D1: state tool for the saved collection = `useReducer`

- **Did:** Decided the state tool for the saved-locations collection + per-item fetch lifecycle.
- **Options considered:** `useState` vs `useReducer`. Criteria: keeping add/remove/refetch consistent as the collection changes; expressing each item's `idle → loading → success/error`; testability of the update logic in isolation. Reading: `docs/hooks.md` → `useState`, `useReducer`.
- **Decision & justification:** Student chose `useReducer` — treats the collection as a state machine and manipulates it with less code than juggling multiple `useState` setters.
- **Concepts explained:** reducer as a state machine (`dispatch(action)` → pure transition function).
- **TODO:** Implement the reducer in Phase 4.

## 2026-12-12 — API approach: mock-first

- **Did:** Agreed to build the UI against a temporary local mock before wiring the real Open-Meteo API.
- **Options considered:** Mock-first vs real-API-first. Criteria: see the UI working fast/offline vs avoid doing the fetch work twice.
- **Decision & justification:** Student chose mock-first to get a working MVP quickly, swapping in the real API later (same data shape).
- **TODO:** Decide D2 (HTTP tool: `fetch`/`axios`/`ky`) and D3 (where request code lives) at the real-API swap (Phase 3b).

## 2026-12-12 — Revision: search input state local to `SearchBar` (option A)

- **Did:** Made `SearchBar` own the raw typing buffer (`userInput`) and the `units` selector locally; `App` holds only the **submitted** search (`{ city, units }`). Fixed spelling (`submitted`). Added the controlled `<select>` for metric/imperial.
- **Options considered:** A) keep raw input + units local to `SearchBar`, lift only the submitted search; B) lift all state to `App`. Criteria: component simplicity/reusability vs a fully centralized source of truth.
- **Decision & justification:** Student chose A — a simpler, reusable `SearchBar`; the transient typing buffer stays local while the committed search lives in `App`.
- **Concepts explained:** controlled `<select>` (`value` + `onChange`), narrowing `e.target.value` to the `Units` union via `as Units`, semantic `onSubmit` callback vs passing a raw setter, separate "submitted search" type.
- **TODO:** This refines the earlier "all state in `App`" note — input/units are now local by choice; fetch/result wiring comes in Phase 3.

## 2026-12-12 — Concept explained: typed function props (`onSubmit`)

- **Did:** Explained `type SearchBarProps = { onSubmit: (search: SubmittedSearch) => void }` — a named object shape whose `onSubmit` property is a function-valued prop (callback).
- **Concepts explained:** props as a typed object; destructuring with a type annotation; function-valued props; `void` return meaning "return value unused"; passing the function vs calling it in JSX; compile-time contract checking.
- **TODO:** Student to explain the contract back in their own words.
- **Skills used:** /explain

## 2026-12-12 — Effect trigger for search fetch = submitted-search object (option A)

- **Did:** Chose how the search `useEffect` re-runs: it will depend on the submitted-search object (`[submittedSearch]`), so every submit creates a new object reference and triggers a request.
- **Options considered:** A) depend on the submitted-search object (re-runs on every submit via new object identity); B) explicit request token/counter (re-runs on every submit; extra state); C) depend on `city`/`units` fields (re-runs only when the search actually changes). Criteria: fetch on every submit (Feature 3), avoid duplicate/unnecessary requests, `exhaustive-deps` consistency, simplicity.
- **Decision & justification:** Student chose A — leverages React's dependency-array mechanism by watching the submitted-search value; simplest way to fetch on every submit, including repeats. (Initially favored C, then changed mind to guarantee a request on each submit.)
- **Concepts explained:** effect re-run semantics; dependency arrays and `Object.is` reference equality; duplicate requests vs missing deps (stale closure); StrictMode double-invoke in dev; cleanup via abort/ignore; `exhaustive-deps` lint.
- **TODO:** Student writes Step 1 (temporary mock + `status`/`data`/`error` state + `useEffect` on `[submittedSearch]`); then `WeatherResult` (props). Abort/cleanup deferred to Phase 3b (real API).
- **Skills used:** /explain

## 2026-12-14 — Fetch lives in `WeatherResult` (variant A) + mock service

- **Did:** Added a temporary `mockFetchWeather` service in `src/services/`, consolidated shared types into `src/types.ts` (`Units`, `Status`, `CurrentWeather`, `SubmittedSearch`, `SavedLocation`), and fixed an inverted guard in `SearchBar.handleSubmit` (`!== ''` → `=== ''`). Chose to make `WeatherResult` the **container** that runs the search fetch effect and owns its `status`/`weather`/`error`; it will report "add favourite" upward via an `onAddFavourite` callback for `App` to store.
- **Options considered:** A) fetch inside `WeatherResult` (container) / B) fetch in `App` with a presentational `WeatherResult` / C) `useWeather` custom hook / D) start in `App`, extract to a hook later. Criteria: presentational purity vs container duties; consistency with the "all state in `App`, presentational children" architecture; reuse for the Phase-5 per-item refetch; testability; cost of extracting later. Reading: `docs/hooks.md` → Custom Hooks / `useEffect`; `docs/README.md` custom-hook boundary.
- **Decision & justification:** A — student: the fetched result doesn't need to stick out of the result component; only the favourites collection needs `useReducer` state.
- **Concepts explained:** components communicate through the shared parent (props down / callbacks up); a click is an event, not state; the favourite button's enabled state is _derived_ from `status`; state vs event; the effect must sit at the top level of the component (Rules of Hooks).
- **TODO:** This **revises** the 2026-12-12 architecture note — `WeatherResult` is now a container, not presentational. Favourite button + `useReducer` wiring deferred to Phase 4. Earlier custom-hook intent is not used for now; revisit if Phase-5 per-item refetch needs shared logic. Abort/cleanup deferred to Phase 3b.
- **Skills used:** /explain

## 2026-12-14 — Scope/plan: variant C (core + tests)

- **Did:** Replanned the remaining ~5 hours to maximize score.
- **Options considered:** A) max score on mock (F3+F4+F5+F6+F7+F8) / B) working features, minimal tests / C) core F3/F4/F6 + F8 tests, skip F5/F7. Criteria: point value, time, coverage-penalty risk, learning goal. (Mock kept — real Open-Meteo not required by spec.)
- **Decision & justification:** C — student: "could do B, but chose C to learn tests."
- **Concepts explained:** score/penalty trade-offs.
- **TODO:** Fix F3/F6 `WeatherResult` (effect+cleanup+render); F4 `useReducer` saved list + add/remove/refetch; F8 tests (≥80% statements). F5/F7 skipped; deploy if time remains.

## 2026-12-14 — Saved-locations deduplication

- **Did:** Added a duplicate guard in `savedLocationsReducer`: `add` returns the unchanged state when the city name already exists (case-insensitive).
- **Options considered:** prevent duplicates in the reducer vs prevent them in `App.addLocation` vs allow duplicates. Criteria: keeping the transition pure/testable, single source of truth, user-visible behavior.
- **Decision & justification:** Student requested duplicate prevention; reducer guard chosen because the collection update logic belongs in the pure reducer.
- **Concepts explained:** purity of reducer transitions; early return of the same state reference; case-insensitive normalization with `toLowerCase()`.
- **TODO:** Test deduplication as reducer behavior; choose testing strategy (still open).

## 2026-12-14 — Test strategy: B (pure reducer/service unit tests first)

- **Did:** Chose the testing scope for the remaining time.
- **Options considered:** A) reducer/service unit tests + RTL behavior tests / B) only pure reducer/service unit tests / C) only RTL App behavior tests. Criteria: speed, coverage bar (≥80% statements), user-visible behavior vs implementation detail, mocking network.
- **Decision & justification:** B — student: "fastest; if we have time, extend later."
- **Concepts explained:** test speed vs coverage/behavior coverage trade-off.
- **TODO:** Extract/export the pure reducer, test add/dedupe/remove/loading/success/error and mock service success/error; then measure coverage and decide whether to extend.

## 2026-12-14 — Test strategy extension: B → A

- **Did:** Extended testing scope after B left coverage below thresholds (statements 37%).
- **Options considered:** stay on B (accept coverage penalty) vs extend to A (add RTL behavior tests). Criteria: coverage thresholds (80/50/50/80), time left, score impact.
- **Decision & justification:** Extend to A — student: "because we can."
- **Concepts explained:** coverage gap; behavior tests vs pure unit tests.
- **TODO:** Add RTL tests for search loading/success/error, add-to-saved, dedupe, remove, refetch. Keep network mocked.

## 2026-12-14 — D4: persistence via `useLocalStorage` (variant C)

- **Did:** Chose how to implement Feature 5 persistence.
- **Options considered:** A) `useLocalStorage` as `[value, setValue]` replacing reducer / B) `useLocalStorage` + reducer with lazy init + effect write / C) reusable `useLocalStorage` + a separate wrapper hook that combines reducer and persistence. Criteria: reusable hook (not inline), single source of truth, compatibility with `useReducer` (D1), testability, broken-JSON handling. Reading: `docs/hooks.md` → Custom Hooks; `docs/README.md` custom-hook boundary.
- **Decision & justification:** C — student: "looks the cleanest and most testable."
- **Concepts explained:** custom hook boundary; separating storage concern from reducer state transitions.
- **TODO:** Implement `useLocalStorage` hook + wrapper, wire into `App`, add tests.

## 2026-12-14 — D5: Error Boundary scope/fallback/logging

- **Did:** Chose Error Boundary design for Feature 7.
- **Options considered:** wrap whole app vs a section vs a small demo block (e.g. the trigger button). Criteria: isolation vs simplicity, what stays usable when one part fails, where the required test button throws during render. Fallback/recovery: message only vs message + reset button vs reload. Logging: `console.error` (and shown in fallback). Reading: `docs/README.md` → Error Boundary.
- **Decision & justification:** Wrap only the test trigger button (small concrete example) — student: "I don't fully understand yet, so start with one concrete example." Fallback shows an error message + reset button; boundary logs via `componentDidCatch` (`console.error`).
- **Concepts explained:** boundary catches render errors (not event handlers); one boundary protects its children subtree; TS does not prevent runtime render throws.
- **TODO:** Implement class `ErrorBoundary`, a render-throwing test button, fallback+reset, and a test.

## 2026-12-14 — F7 implemented: ErrorBoundary + trigger + tests

- **Did:** Implemented class `ErrorBoundary` (fallback + reset + `componentDidCatch` logging), added `ErrorTriggerButton` that throws during render, wrapped the trigger in the boundary, and added unit tests for fallback/reset/non-Error throw.
- **Options considered:** n/a (implementation of logged D5).
- **Decision & justification:** Followed D5 — small concrete example around the trigger button.
- **Concepts explained:** `getDerivedStateFromError` vs `componentDidCatch`; render throw (not `onClick`) so boundary catches it.
- **TODO:** Add deployed live URL to PR description.

## 2026-12-14 — Deploy

- **Did:** Deployed the app to Vercel.
- **Options considered:** Vercel vs Netlify vs GitHub Pages. Criteria: speed, no extra config (GH Pages needs `base`), Vite auto-detection.
- **Decision & justification:** Vercel — student chose the simplest option; no `vite.config.ts` base change needed.
- **Live URL:** https://rs-school-react-deploy.vercel.app/
- **TODO:** Add live URL to PR description and open PR to `functional-components` (not `main`).
