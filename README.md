# Todo App

A full-stack todo app with drag-and-drop reordering and a light/dark theme,
built from a [Frontend Mentor](https://www.frontendmentor.io) design.

**Live demo:** <add link after deploying>
> The demo is shared: everyone sees the same list, and data may reset when the server restarts.
> The first load can be slow if the server was asleep.

<p>
  <img src="docs/screenshots/desktop-light.jpeg" alt="Desktop, light theme" width="49%">
  <img src="docs/screenshots/desktop-dark.jpeg" alt="Desktop, dark theme" width="49%">
</p>
<p>
  <img src="docs/screenshots/mobile-light.jpeg" alt="Mobile, light theme" width="24%">
  <img src="docs/screenshots/mobile-dark.jpeg" alt="Mobile, dark theme" width="24%">
</p>

## Features
- Add, complete, delete and filter todos
- Drag and drop reordering (mouse, touch and keyboard)
- Light/dark theme that remembers your choice and follows your OS by default
- Optimistic updates with error recovery
- Responsive layout matching the mobile and desktop designs

## Tech stack
React + Vite, dnd-kit, plain CSS with design tokens, Node + Express,
SQLite (better-sqlite3), Vitest + Supertest + Testing Library, GitHub Actions.


## Decisions log

### Phase 1: Design system
- **Filters rendered twice (desktop footer, mobile card).** Simple, with CSS hiding the unused copy. Trade-off: duplication. Alternative: a `useMediaQuery` hook.
- **`@media (hover: hover)` for the delete button** instead of a width breakpoint, because it targets the device's capability, not its screen size.
- **Hero images live in `src/assets`** so Vite reports missing files loudly. Files in `public/` fail silently.

### Phase 2: Todo state
- **Derived data over stored data.** `visibleTodos` and `itemsLeft` are calculated from `todos` and `filter`.
- **UUIDs as IDs, not array indexes**, so they stay stable through reordering and deletion.
- **New todos append to the bottom**, which matches how `position` will work with drag and drop.

### Phase 3: Theme
- **Priority: saved choice, then OS preference, then light.** An explicit user choice beats the OS setting.
- **Only persist on click**, so users who never chose keep following their OS.
- **Inline script in index.html** duplicates the hook's logic deliberately, to avoid a flash of the wrong theme before React loads.
- **Theme lives in a `data-theme` attribute + CSS variables**, so components contain no theme logic at all.

### Phase 4: Drag and drop
- **dnd-kit over HTML5 drag events**: it supports touch and keyboard, which the native API handles poorly.
- **Reordering only on the "All" filter.** Hidden items make "drop position" ambiguous. Because `reorderTodos` takes IDs not indexes, allowing it while filtered later is a one-line change.
- **Drag handle is the text, not the whole row**, so Space on the checkbox doesn't start a drag.
- **Three sensors**: mouse (5px distance), touch (200ms hold) and keyboard. Thresholds stop accidental drags.
- **Custom screen-reader announcements** because the defaults read out UUIDs.


### Phase 5: API
- **Layers: routes → controllers → repository.** Each has one job; SQL never appears outside `db/`.
- **better-sqlite3 + SQLite:** synchronous and zero-setup. SQL skills transfer to Postgres.
- **Prepared statements everywhere** to prevent SQL injection.
- **Validation in controllers** plus `CHECK` constraints in the schema (defence in depth).
- **Reorder sends the full id list, in a transaction.** Trade-off: O(n) writes per drag, and a stale list from another device returns 409 instead of silently corrupting order. Alternative: fractional indexing.
- **Positions may have gaps after deletes.** Only relative order matters; reorder renumbers.
- **`app.js` is separate from `index.js`** so tests can import the app without opening a port.
- **Specific routes (`/completed`, `/reorder`) are declared before `/:id`.**

## API
| Method | Route | Body | Success |
|---|---|---|---|
| GET | /api/todos | | 200 array |
| POST | /api/todos | `{text}` | 201 todo |
| PATCH | /api/todos/:id | `{text?, completed?}` | 200 todo |
| DELETE | /api/todos/:id | | 204 |
| DELETE | /api/todos/completed | | 200 `{deleted}` |
| PUT | /api/todos/reorder | `{ids: []}` | 200 array |


### Phase 6: Connecting
- **The server is the source of truth**; React state is a cache. Removed localStorage persistence to avoid two sources of truth.
- **Optimistic updates** for toggle, delete, clear and reorder; **wait for the server** for add (it assigns id and position).
- **On failure: show a notice and re-fetch** rather than restoring a snapshot, which can undo concurrent changes.
- **Idempotent requests:** toggle sends the target value, not "flip". A 404 on delete is treated as success.
- **A ticket counter on reorder** stops a slow response from overwriting a newer drag.
- **`fetch` doesn't reject on HTTP errors**, so the API wrapper checks `res.ok`.


### Phase 7: Quality and delivery
- **Server tests use an in-memory SQLite database** (DB_PATH=:memory:), so they are fast and never touch real data.
- **Client tests mock the API module**, so hook logic is tested without a server, including the rollback path.
- **Tests query by role and accessible name**, which keeps the UI honest for screen-reader users.
- **Contrast decision:** <what you decided about the muted greys and why>.
- **CI runs lint, tests and build on every PR**, and merging requires green checks.
- **Single deployment:** Express serves the built client, so there's no CORS and one thing to host.
- **SQLite needs a persistent disk.** If the host lacks one, the next step is Postgres. Only `db/` changes.

## Running locally
- `cd server && npm run seed && npm run dev`
- `cd client && npm run dev`
- Tests: `npm test` in either folder