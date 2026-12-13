## Decisions log

### Phase 1: Design system
- **Filters rendered twice (desktop footer, mobile card).** Simple, with CSS hiding the unused copy. Trade-off: duplication. Alternative: a `useMediaQuery` hook.
- **`@media (hover: hover)` for the delete button** instead of a width breakpoint, because it targets the device's capability, not its screen size.
- **Hero images live in `src/assets`** so Vite reports missing files loudly. Files in `public/` fail silently.

### Phase 2: Todo state
- **Derived data over stored data.** `visibleTodos` and `itemsLeft` are calculated from `todos` and `filter`.
- **UUIDs as IDs, not array indexes**, so they stay stable through reordering and deletion.
- **New todos append to the bottom**, which matches how `position` will work with drag and drop.