---
date: 2026-02-06T17:30:00-08:00
researcher: Claude
git_commit: 561bd4d2bd4c3c8c41a6bdeeab52136992a5a74b
branch: main
repository: content-engine-opus-v2
topic: "Content Engine Dashboard - Architecture & Implementation Research"
tags: [research, codebase, react, convex, tailwind, kanban, dnd-kit, dashboard]
status: complete
last_updated: 2026-02-06
last_updated_by: Claude
---

# Research: Content Engine Dashboard - Architecture & Implementation

**Date**: 2026-02-06T17:30:00-08:00
**Researcher**: Claude
**Git Commit**: 561bd4d
**Branch**: main
**Repository**: content-engine-opus-v2

## Research Question

How to build the Content Engine Dashboard? What are the P0 features, tech stack, component architecture, and data models needed?

## Summary

The Content Engine Dashboard is a real-time kanban-style web app for managing a content pipeline. The project is currently a **bare boilerplate** — only `package.json` with Convex v1.31.7 exists. Everything else (React, Vite, Tailwind, source code, Convex schema) must be built from scratch.

**Key decisions:**
- **Drag-and-drop**: Use `@dnd-kit/core` + `@dnd-kit/sortable` (react-beautiful-dnd is deprecated)
- **Styling**: Tailwind CSS v4 with CSS-first config via `@tailwindcss/vite` plugin (no tailwind.config.js needed)
- **State**: Convex real-time subscriptions handle all state — no Redux/Zustand needed
- **Modals**: Build a simple Modal component using native dialog or Radix-style patterns
- **Routing**: Simple client-side tab/page navigation (3 views: Ideas, Sources, Published)

## Detailed Findings

### 1. Current Project State

```
content-engine-opus-v2/
├── .git/                    (initialized, 1 commit)
├── node_modules/            (only convex v1.31.7 + deps)
├── package.json             (minimal — only convex dependency)
├── package-lock.json
└── SPEC.md                  (full specification)
```

**Missing (must create):**
- `src/` — all source code
- `convex/` — backend schema + queries/mutations
- `vite.config.ts`, `tsconfig.json`, `index.html`
- `src/index.css` — Tailwind imports
- `.env.local` — Convex URL (created by `npx convex dev`)

### 2. P0 Features Analysis

| Feature | Complexity | Key Challenges |
|---------|-----------|----------------|
| Convex schema (3 tables) | Low | Index design for filtered queries |
| Ideas kanban board | High | Drag-and-drop between columns, real-time sync |
| Idea CRUD | Medium | Form with multiple field types, validation |
| Idea filtering (status/stream) | Medium | Client-side filtering of Convex query results |
| Sources list with CRUD | Medium | Table with inline edit, toggle active status |
| Stats header | Low | Aggregate queries on ideas table |
| Dark theme styling | Medium | Consistent design system across all components |
| Real-time updates | Low | Convex handles this automatically via subscriptions |

### 3. Data Model Design

#### `ideas` table
```typescript
ideas: defineTable({
  title: v.string(),
  summary: v.string(),
  sourceType: v.union(v.literal("x"), v.literal("youtube"), v.literal("hn"), v.literal("manual")),
  sourceUrl: v.optional(v.string()),
  status: v.union(v.literal("inbox"), v.literal("considering"), v.literal("writing"), v.literal("published"), v.literal("rejected")),
  stream: v.union(v.literal("timely"), v.literal("evergreen")),
  score: v.number(),
  tags: v.array(v.string()),
  notes: v.optional(v.string()),
})
  .index("by_status", ["status"])
  .index("by_stream", ["stream"])
  .index("by_status_score", ["status", "score"])
```

#### `sources` table
```typescript
sources: defineTable({
  name: v.string(),
  type: v.union(v.literal("x"), v.literal("youtube"), v.literal("hn"), v.literal("podcast")),
  handle: v.string(),
  url: v.optional(v.string()),
  priority: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
  category: v.optional(v.union(v.literal("quick_scan"), v.literal("deep_dive"))),
  active: v.boolean(),
})
  .index("by_type", ["type"])
  .index("by_active", ["active"])
```

#### `published` table
```typescript
published: defineTable({
  title: v.string(),
  platform: v.union(v.literal("medium"), v.literal("youtube"), v.literal("both")),
  url: v.string(),
  publishedAt: v.number(),
  ideaId: v.optional(v.id("ideas")),
  metrics: v.optional(v.object({
    views: v.optional(v.number()),
    claps: v.optional(v.number()),
    comments: v.optional(v.number()),
  })),
})
  .index("by_platform", ["platform"])
  .index("by_publishedAt", ["publishedAt"])
```

### 4. Component Architecture

```
src/
├── components/
│   ├── ideas/
│   │   ├── IdeaBoard.tsx          # DndContext + columns layout
│   │   ├── IdeaColumn.tsx         # SortableContext + droppable zone
│   │   ├── IdeaCard.tsx           # Draggable card with useSortable
│   │   ├── IdeaModal.tsx          # Detail/edit modal
│   │   ├── IdeaForm.tsx           # Create/edit form
│   │   └── IdeaFilters.tsx        # Filter bar (stream, source, score)
│   ├── sources/
│   │   ├── SourcesTable.tsx       # Table with inline edit
│   │   └── SourceForm.tsx         # Add/edit source form
│   ├── published/
│   │   └── PublishedList.tsx       # List view with search/filter
│   ├── layout/
│   │   ├── Header.tsx             # App header
│   │   ├── Navigation.tsx         # Tab navigation (Ideas/Sources/Published)
│   │   └── StatsBar.tsx           # Stats badges
│   └── ui/
│       ├── Button.tsx             # Reusable button
│       ├── Modal.tsx              # Dialog wrapper
│       ├── Badge.tsx              # Status/tag badges
│       ├── Input.tsx              # Form input
│       ├── Select.tsx             # Dropdown select
│       └── Toggle.tsx             # Boolean toggle
├── App.tsx                        # Router + main layout
├── main.tsx                       # Entry point + ConvexProvider
└── index.css                      # Tailwind imports + theme
```

### 5. Tech Stack & Dependencies

**Required packages:**
```bash
# Core
npm install react react-dom

# Build
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom

# Styling (Tailwind v4 — CSS-first, no config file needed)
npm install -D tailwindcss @tailwindcss/vite

# Drag-and-drop
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**Note on Tailwind v4:** No `tailwind.config.js` or `postcss.config.js` needed. Configuration is done in CSS:
```css
@import "tailwindcss";
```

The `@tailwindcss/vite` plugin handles everything.

### 6. Convex Backend Architecture

**Queries needed:**
- `ideas.list` — Get all ideas (optionally filtered by status/stream)
- `ideas.get` — Get single idea by ID
- `ideas.getStats` — Aggregate counts for stats bar
- `sources.list` — Get all sources (filterable)
- `published.list` — Get all published items

**Mutations needed:**
- `ideas.create` — Create new idea
- `ideas.update` — Update idea fields
- `ideas.updateStatus` — Quick status change (for drag-and-drop)
- `ideas.remove` — Delete idea
- `sources.create` — Add source
- `sources.update` — Edit source
- `sources.toggleActive` — Toggle active flag
- `sources.remove` — Delete source
- `published.create` — Add published item

### 7. Design System (from spec)

| Token | Value | Tailwind Class |
|-------|-------|---------------|
| Background | `#0f172a` | `bg-slate-900` |
| Card BG | `#1e293b` | `bg-slate-800` |
| Primary | `#0ea5e9` | `text-sky-500` |
| Success | `#22c55e` | `text-green-500` |
| Warning | `#eab308` | `text-yellow-500` |
| Danger | `#ef4444` | `text-red-500` |
| Text Primary | `#f8fafc` | `text-slate-50` |
| Text Secondary | `#94a3b8` | `text-slate-400` |

Dark theme only (no light mode needed). Rounded corners 8px (`rounded-lg`), subtle shadows, 200ms transitions.

### 8. Key Implementation Patterns

**Drag-and-drop with Convex:**
- Use `@dnd-kit/core` DndContext wrapping the board
- Each column is a SortableContext with `verticalListSortingStrategy`
- On `onDragEnd`, call `ideas.updateStatus` mutation
- Convex subscription auto-updates all clients

**Filtering approach:**
- Fetch all ideas via `useQuery(api.ideas.list)`
- Client-side filtering with `useMemo` (dataset is small enough)
- Alternative: parameterized Convex queries with indexes for larger datasets

**Navigation:**
- Simple `useState` for active page (no router library needed for 3 tabs)
- Or use URL hash for bookmarkable pages

## Architecture Insights

1. **Convex eliminates boilerplate**: No REST API, no caching layer, no manual refetching. Subscriptions handle everything.
2. **dnd-kit is the modern choice**: react-beautiful-dnd was deprecated in April 2025. dnd-kit is actively maintained with better flexibility.
3. **Tailwind v4 simplification**: CSS-first config means no JS config files. The Vite plugin handles content detection automatically.
4. **Keep it simple**: For 3 pages with small datasets, client-side filtering and simple useState navigation is perfectly adequate. No need for React Router, Redux, or Zustand.

## Open Questions

1. Should we use Tailwind v3 (stable) or v4 (newer, CSS-first)? **Recommendation: v4** — it's simpler and the project is greenfield.
2. Does the user have a Convex deployment already, or do we need to create one? The spec says "already configured" but no `.env.local` exists.
3. For drag-and-drop ordering within a column, should we add an `order` field to the `ideas` table? The spec doesn't mention it but it's needed for stable sort within columns.
