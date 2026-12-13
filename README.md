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