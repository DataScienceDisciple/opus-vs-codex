# Content Engine Dashboard Research

Date: 2026-02-06
Spec version: 1.0 (`SPEC.md`)

## 1) Executive Summary

The dashboard is a React + Convex real-time content pipeline app with three core domains:
- Ideas pipeline (`ideas`) with Kanban workflow
- Source tracking (`sources`) with CRUD table
- Published archive (`published`) for output history

The fastest path to a solid P0 is:
1. Stand up strict Convex schema + focused indexes.
2. Implement Ideas board with DnD status updates and CRUD.
3. Implement Sources CRUD table.
4. Add basic stats query and dark theme UI shell.
5. Wire real-time subscriptions everywhere via Convex `useQuery`.

## 2) P0 Requirements Deep Dive

This section expands each P0 item into concrete implementation requirements and acceptance checks.

### P0-A: Convex schema with all three tables

Required tables from spec:
- `ideas`
- `sources`
- `published`

Recommended schema pattern:
- Use strict enum-like unions with Convex validators for all constrained string fields.
- Keep optional relationships explicit (`v.optional(v.id("ideas"))` for `published.ideaId`).
- Validate all mutation args at runtime (Convex validators), not TypeScript only.

Recommended enums:
- `ideaStatus`: `"inbox" | "considering" | "writing" | "published" | "rejected"`
- `ideaSourceType`: `"x" | "youtube" | "hn" | "manual"`
- `ideaStream`: `"timely" | "evergreen"`
- `sourceType`: `"x" | "youtube" | "hn" | "podcast"`
- `sourcePriority`: `"high" | "medium" | "low"`
- `sourceCategory`: `"quick_scan" | "deep_dive"`
- `publishedPlatform`: `"medium" | "youtube" | "both"`

Recommended indexes for P0 and near-P1:
- `ideas.by_status_stream_score` on `["status", "stream", "score"]`
- `ideas.by_status_creation` on `["status", "_creationTime"]` (or status-only if creation sort is not needed yet)
- `sources.by_type` on `["type"]`
- `sources.by_priority` on `["priority"]`
- `sources.by_active` on `["active"]`
- `published.by_publishedAt` on `["publishedAt"]`

Why this matters:
- P0 filtering needs status + stream and board columns are status-driven.
- Score is default idea ordering in the full feature set.
- Convex index order constraints mean query shapes should be planned early.

Acceptance check:
- `convex/schema.ts` compiles.
- Convex deployment succeeds.
- Generated API types include all tables and fields.

### P0-B: Ideas Kanban board with drag-and-drop

Required behavior:
- Columns: Inbox, Considering, Writing, Published.
- Idea cards shown in status columns.
- Drag card from one column to another updates status.

Recommended implementation:
- Use `@dnd-kit/core` + `@dnd-kit/sortable`.
- Keep each column independently query-backed by status (+ optional stream filter).
- On drop, call a narrow mutation (`moveIdeaStatus`) that only patches `status`.
- Use optimistic update for immediate visual feedback.

Accessibility expectations:
- Keyboard drag support via `KeyboardSensor`.
- Non-drag fallback action in card menu or modal: "Move to...".
- Focus-visible styling and clear drop targets.

Acceptance check:
- Drag between any two columns updates data and persists after refresh.
- Moving an item in one tab updates another tab in real time.

### P0-C: Idea CRUD (create/read/update/delete)

Required behavior:
- Create idea via form (`Add Idea`).
- Read ideas in board cards.
- Update idea fields (minimum: title, summary, status, stream, score).
- Delete idea with confirmation.

Recommended P0 scope choice:
- Implement create and quick-edit in a modal or side panel.
- Full detail modal fields are P1 in spec, but base edit should still work for CRUD completeness.

Validation and UX:
- Required: `title`, `sourceType`, `status`, `stream`, `score`.
- Score constrained to 1..10.
- Disable submit while mutation pending.
- Show inline errors and mutation failure toast/alert.

Acceptance check:
- User can create, edit, delete ideas without console errors.
- Invalid input is blocked by both UI and mutation validator.

### P0-D: Idea filtering by status and stream

Required behavior:
- Filter board by stream (`timely`/`evergreen`).
- Filter by status is naturally represented by columns, but global status filter can still be offered for focus views.

Recommended state model:
- Persist filter state in URL query params for shareability.
- Keep filter UI local but synchronized to URL.

Convex query strategy:
- Query by status + stream using index prefix.
- Avoid broad `.collect()` + client filter for primary board data.

Acceptance check:
- Changing stream filter updates all columns correctly in real time.

### P0-E: Sources list with CRUD

Required behavior:
- Table/list of sources.
- Create, edit, delete source.
- Active toggle works.

Recommended implementation:
- Editable row or row modal for update.
- Single mutation per user action (`createSource`, `updateSource`, `deleteSource`, `toggleSourceActive`).
- Sort by name client-side initially (small datasets), move to indexed server sort later if needed.

Acceptance check:
- Source rows reflect edits instantly and stay consistent after refresh.

### P0-F: Basic stats header

Required metrics:
- Total ideas
- Ideas by status
- Ideas added this week
- Published this month

Recommended query design:
- One server query `getDashboardStats` returning all metrics in one payload.
- Start with direct counts from indexed reads for MVP.
- Add aggregate/denormalized counters later if data size grows.

Acceptance check:
- Stats render without blocking page interactions.
- Stats update automatically when ideas are added or statuses change.

### P0-G: Dark theme styling

Required visual direction from spec:
- Slate dark background and card surfaces
- Sky primary accent
- Success/warning/danger semantic colors

Recommended implementation:
- Define tokens in CSS variables, map Tailwind utility usage to tokens.
- Build a small UI primitive layer (`Button`, `Badge`, `Card`, `Input`, `Modal`).

Acceptance check:
- Core pages meet color and spacing consistency.
- Hover/focus states are visible in dark theme.

### P0-H: Real-time updates

Required behavior:
- Data should live update across components/sessions.

Implementation approach:
- Use Convex React hooks (`useQuery`, `useMutation`) only.
- Avoid client-side shadow caches that can drift from query subscriptions.
- Keep query scopes narrow so updates are performant and predictable.

Acceptance check:
- Two browser windows show synchronized board and source changes.

## 3) Recommended Tech Stack and Libraries

## Core stack (required by spec)
- React 18+ with TypeScript (strict mode)
- Convex backend and React client
- Tailwind CSS
- Vite build tooling

## Recommended supporting libraries
- `react-router-dom`: page routing (`/ideas`, `/sources`, `/published`)
- `@dnd-kit/core` and `@dnd-kit/sortable`: Kanban DnD with keyboard support
- `clsx` + `tailwind-merge`: class composition for reusable UI components
- `lucide-react` or Heroicons: source/status icons

## Why this stack works well
- Convex gives built-in real-time subscriptions and typed API generation.
- Vite keeps local iteration fast.
- Tailwind enables rapid implementation of the required design system.
- dnd-kit is the strongest React-native option for accessible board interactions.

## External research highlights
- Convex docs emphasize index-first queries and runtime validation.
- Convex best practices warn against large `.collect()` reads for core list pages.
- WCAG 2.2 requires non-drag alternatives for drag interactions.
- `react-beautiful-dnd` is archived; dnd-kit (or Atlassian Pragmatic DnD) is preferred for new builds.

## 4) Proposed Component Architecture

Recommended structure (aligns with spec while keeping feature boundaries clear):

```text
src/
  app/
    AppShell.tsx
    routes.tsx
    providers.tsx
  components/
    layout/
      Header.tsx
      Navigation.tsx
      StatsBar.tsx
    ideas/
      IdeaBoard.tsx
      IdeaColumn.tsx
      IdeaCard.tsx
      IdeaFilters.tsx
      IdeaFormModal.tsx
    sources/
      SourcesTable.tsx
      SourceFormModal.tsx
    published/
      PublishedList.tsx
    ui/
      Button.tsx
      Badge.tsx
      Card.tsx
      Input.tsx
      Select.tsx
      Modal.tsx
      ConfirmDialog.tsx
  hooks/
    useIdeaFilters.ts
    useIdeaMutations.ts
    useSourceMutations.ts
  lib/
    constants.ts
    format.ts
    cn.ts
  pages/
    IdeasPage.tsx
    SourcesPage.tsx
    PublishedPage.tsx
  main.tsx
  index.css

convex/
  schema.ts
  ideas.ts
  sources.ts
  published.ts
  stats.ts
```

Key architecture decisions:
- Keep domain behavior in feature components + hooks, not in `App.tsx`.
- Keep Convex function files domain-scoped (`ideas.ts`, `sources.ts`, etc.).
- Use shared UI primitives to guarantee visual consistency and accessibility.
- Keep filters/sort state close to Ideas page and route params.

## 5) Data Model and API Planning

## Table design notes

### `ideas`
Purpose: central workflow entity.

Validation notes:
- `title`: required non-empty string
- `summary`: required string (can be empty if needed)
- `sourceUrl`: optional string
- `score`: number constrained to 1..10
- `tags`: array of strings, default `[]`
- `notes`: optional string

Operational notes:
- `status` is the lane key for Kanban.
- `stream` is the primary global filter.

### `sources`
Purpose: tracked discovery channels.

Validation notes:
- `name`, `type`, `handle`, `priority`, `active` required
- `url`, `category` optional

Operational notes:
- Active toggle should be cheap and immediate.

### `published`
Purpose: archive of shipped content.

Validation notes:
- `title`, `platform`, `url`, `publishedAt` required
- `ideaId` optional relationship to `ideas`
- `metrics` optional object (views/claps/comments all optional numbers)

Operational notes:
- P0 only needs this table to support monthly published stats.

## Query and mutation map

Ideas (`convex/ideas.ts`):
- Query: `listIdeasByStatus({ status, stream? })`
- Query: `getIdeaById({ ideaId })`
- Mutation: `createIdea(args)`
- Mutation: `updateIdea({ ideaId, patch })`
- Mutation: `moveIdeaStatus({ ideaId, status })`
- Mutation: `deleteIdea({ ideaId })`

Sources (`convex/sources.ts`):
- Query: `listSources({ type?, priority?, active? })`
- Mutation: `createSource(args)`
- Mutation: `updateSource({ sourceId, patch })`
- Mutation: `toggleSourceActive({ sourceId, active })`
- Mutation: `deleteSource({ sourceId })`

Published (`convex/published.ts`):
- Query: `listPublished({ platform?, search?, sort? })` (P1)

Stats (`convex/stats.ts`):
- Query: `getDashboardStats()` returning:
  - `totalIdeas`
  - `ideasByStatus`
  - `ideasAddedThisWeek`
  - `publishedThisMonth`

## 6) Risks and Mitigations

- DnD complexity and a11y can delay P0.
  - Mitigation: implement minimal cross-column DnD first, then polish.
- Query inefficiency if using broad collects.
  - Mitigation: lock query shapes to indexes and keep payloads focused.
- Modal/form state complexity.
  - Mitigation: one reusable form component for create/edit with typed defaults.
- Scope creep from P1 features.
  - Mitigation: strict P0 milestone gates before adding detail modal/search/archive work.

## 7) Detailed Implementation Plan

This plan is sequenced for fastest path to a working P0 while keeping P1 extension easy.

### Phase 0 - Project bootstrap
1. Install core frontend dependencies (React, Vite, TypeScript, Tailwind, router, dnd-kit).
2. Initialize Tailwind and configure Vite + TS strict settings.
3. Set up base app entry (`main.tsx`, `AppShell`, route skeleton).

Deliverable:
- App boots with `npm run dev` and renders placeholder pages.

### Phase 1 - Convex foundation
1. Implement `convex/schema.ts` with all three tables and validators.
2. Add indexes for P0 query patterns.
3. Implement typed query/mutation stubs per domain file.
4. Run `npx convex dev` to generate API types.

Deliverable:
- Convex functions deploy and can be called from frontend.

### Phase 2 - Shared UI and layout shell
1. Build design tokens in `index.css` (dark theme color variables).
2. Implement UI primitives (`Button`, `Badge`, `Card`, `Input`, `Select`, `Modal`, `ConfirmDialog`).
3. Implement `Header`, `Navigation`, and `StatsBar` placeholders.

Deliverable:
- Reusable UI system with consistent dark theme and focus states.

### Phase 3 - Ideas board (core P0)
1. Build `IdeaBoard` with four status columns.
2. Wire each column to Convex query by status (+ stream filter).
3. Build `IdeaCard` surface and badge rendering.
4. Add `Add Idea` flow with create mutation.
5. Add edit and delete actions (minimal modal/sheet).

Deliverable:
- Full Idea CRUD from board UI.

### Phase 4 - Drag and drop
1. Integrate dnd-kit sensors and sortable contexts.
2. Enable cross-column drop with `moveIdeaStatus` mutation.
3. Add optimistic update and failure rollback messaging.
4. Add keyboard and non-drag move action fallback.

Deliverable:
- Accessible lane-to-lane movement with persistence.

### Phase 5 - Filtering and stats
1. Implement stream filter control and URL param sync.
2. Ensure column queries react to filter changes.
3. Implement `getDashboardStats` Convex query.
4. Wire `StatsBar` with loading and empty states.

Deliverable:
- Filtered board and live stats header.

### Phase 6 - Sources CRUD page
1. Build `SourcesTable` with list query.
2. Add create/edit/delete controls and active toggle.
3. Add basic filter controls (type/priority/active).
4. Add empty/loading/error states.

Deliverable:
- Sources management fully operational.

### Phase 7 - Hardening and QA
1. Add mutation error handling and user feedback patterns.
2. Validate keyboard navigation and focus visibility.
3. Test responsive behavior for board horizontal scroll.
4. Smoke test real-time behavior across two browser windows.

Deliverable:
- P0 completion criteria satisfied.

## 8) P0 Definition of Done Checklist

- [ ] Convex schema has `ideas`, `sources`, `published` with validators and indexes
- [ ] Ideas board has all required lanes and displays data from Convex
- [ ] Idea create, update, delete, and status move all work
- [ ] Stream/status filtering works
- [ ] Sources CRUD and active toggle work
- [ ] Stats header returns and renders required four metrics
- [ ] Dark theme matches spec tokens and usability expectations
- [ ] Real-time updates verified across multiple clients
- [ ] `npm run dev` starts cleanly

## 9) Suggested First Build Slice

If implementation starts immediately, the best first slice is:
1. Schema + one idea query + one idea create mutation
2. Single-column idea list UI
3. Expand to full board columns
4. Add DnD status mutation

This sequence gets real data visible quickly, then adds interactions incrementally.
