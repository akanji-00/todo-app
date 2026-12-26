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