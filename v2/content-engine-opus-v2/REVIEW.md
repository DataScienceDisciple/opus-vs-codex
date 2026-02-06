# Content Engine Dashboard Review

## Critical Issues

1. **Rejected ideas become effectively inaccessible from the UI**
   - `IdeaModal` allows setting status to `rejected` (`src/components/ideas/IdeaModal.tsx:127`), but the board only renders `inbox`, `considering`, `writing`, `published` columns (`src/components/ideas/IdeaBoard.tsx:22`) and there is no status filter UI to recover rejected items (`src/components/ideas/IdeaFilters.tsx`).
   - Impact: users can "lose" ideas after marking them rejected, with no visible path to find/edit/restore them.

## Major Issues

1. **Ideas filtering is incomplete vs spec (P0 + Feature requirements)**
   - Implemented: stream + source type filters.
   - Missing: status filter, score range filter, tag filter (`src/components/ideas/IdeaFilters.tsx`).
   - Spec requires filtering by stream, source type, score range, tags, and MVP explicitly calls out status+stream filtering.

2. **Ideas sorting controls are missing**
   - Current behavior always sorts by score descending in code (`src/components/ideas/IdeaBoard.tsx:61`).
   - Missing user-facing sort options for date and title.

3. **Idea detail modal misses required tag autocomplete and clickable source link behavior**
   - Tags are plain comma-separated text input (`src/components/ideas/IdeaModal.tsx:163`), no autocomplete from existing tags.
   - Source URL is editable input only (`src/components/ideas/IdeaModal.tsx:131`), not presented as a clickable link in the modal.

4. **Sources page does not implement required filter/sort behavior, and edit is not inline**
   - Table exists with correct columns and toggles, but no filter controls by type/priority/active and no sort controls by name/type/priority (`src/components/sources/SourcesTable.tsx`).
   - Editing is modal-based (`src/components/sources/SourceForm.tsx`) instead of inline editing in table rows.

5. **Published archive omits linked idea display**
   - Spec requires showing linked idea if present.
   - Current row rendering shows title/platform/date only (`src/components/published/PublishedList.tsx:71`).

6. **Indexed filtered querying requirement is not met in practice**
   - Schema defines useful indexes (`convex/schema.ts`), but runtime queries generally `collect()` full tables and filter/sort in frontend or in memory (`convex/ideas.ts:7`, `convex/sources.ts:7`, `convex/published.ts:7`).
   - This diverges from the technical requirement to use indexes for filtered queries.

7. **Error handling is minimal and mostly silent in UI**
   - Mutations are awaited but not wrapped with user feedback/error state (e.g., save/delete/create flows in `src/components/ideas/IdeaModal.tsx`, `src/components/ideas/CreateIdeaModal.tsx`, `src/components/sources/SourceForm.tsx`).
   - A failed mutation will likely fail without clear user guidance.

8. **Keyboard accessibility for drag-and-drop is not implemented**
   - DnD uses `PointerSensor` only (`src/components/ideas/IdeaBoard.tsx:35`), so keyboard-based reordering/moving is not supported.
   - Spec accessibility section asks for keyboard navigation.

## Minor Issues

1. **Stats by status are text counters, not badge-style indicators**
   - Functional, but not aligned with "small badges" intent (`src/components/layout/StatsBar.tsx`).

2. **Mobile handling is only partial**
   - Kanban uses horizontal scroll (`src/components/ideas/IdeaBoard.tsx:137`) which helps smaller screens, but there is no dedicated mobile stack/tab treatment.

3. **Source-type icon for HN is unclear**
   - `hn` icon uses `"Y"` (`src/components/ideas/IdeaCard.tsx:9`, `src/components/sources/SourcesTable.tsx:12`), which is not self-explanatory.

4. **Source edit modal loads from full list query and can briefly show empty defaults**
   - `SourceForm` resolves an editable source via `api.sources.list` + `find` (`src/components/sources/SourceForm.tsx:17`), rather than querying a single source directly.

## Positive Observations

1. **Strong foundation and clean component organization**
   - Clear separation across `ideas`, `sources`, `published`, `layout`, `ui` domains.

2. **Core schema and Convex wiring are solid**
   - All three required tables are present with typed unions and useful index definitions (`convex/schema.ts`).

3. **Core P0 workflows mostly work end-to-end**
   - Ideas board + drag/drop status updates, idea CRUD, sources CRUD, and stats header are all implemented.

4. **Theme implementation tracks the spec closely**
   - Dark palette, spacing, rounded cards, transitions, and focus ring are consistent (`src/index.css` and component styles).

5. **Real-time model is correctly used**
   - App relies on Convex `useQuery`/`useMutation`, so UI updates reactively from backend state.

6. **Build health is good**
   - `npm run build` succeeds (TypeScript + Vite production build).

## Spec Compliance (10/17 features)

Scoring method: counted checklist items from MVP Scope (P0 + P1 + P2) as full credit only when fully implemented.

- **P0:** 7/8
  - Missing full compliance on idea filtering requirement (status filter absent).
- **P1:** 2/5
  - Implemented: idea detail modal; score color-coding/sorting baseline.
  - Missing/partial: tag autocomplete, full published row requirements, responsive mobile behavior.
- **P2:** 1/4
  - Partial drag/drop polish exists; keyboard shortcuts, ideas search, export missing.

## Overall Score: 6.8/10

The project is a good functional baseline with working core architecture, Convex integration, and a mostly complete P0 implementation. The biggest gaps are around spec completeness (filter/sort requirements, sources management behaviors, published linkage details), one severe UX/data-access issue around rejected ideas, and accessibility/query-pattern shortcomings that should be addressed before calling this spec-complete.
