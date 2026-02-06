# Content Engine Dashboard — Specification

**Version:** 1.0  
**Date:** 2026-02-06

---

## Overview

Build a **Content Engine Dashboard** — a real-time web application for managing a content pipeline. The app tracks content ideas from discovery through publication, with source management and progress tracking.

**Tech Stack:**
- **Frontend:** React 18+ with TypeScript
- **Backend:** Convex (already configured in project)
- **Styling:** Tailwind CSS
- **Build:** Vite

---

## Data Model

### Tables

#### `ideas`
Content ideas captured from various sources.

| Field | Type | Description |
|-------|------|-------------|
| `_id` | Id | Auto-generated |
| `_creationTime` | number | Auto-generated |
| `title` | string | Idea headline |
| `summary` | string | Brief description |
| `sourceType` | string | "x" \| "youtube" \| "hn" \| "manual" |
| `sourceUrl` | string? | Link to original source |
| `status` | string | "inbox" \| "considering" \| "writing" \| "published" \| "rejected" |
| `stream` | string | "timely" \| "evergreen" |
| `score` | number | 1-10 priority score |
| `tags` | string[] | Topic tags |
| `notes` | string? | Additional context |

#### `sources`
Tracked content sources (X accounts, YouTube channels, etc.).

| Field | Type | Description |
|-------|------|-------------|
| `_id` | Id | Auto-generated |
| `_creationTime` | number | Auto-generated |
| `name` | string | Display name |
| `type` | string | "x" \| "youtube" \| "hn" \| "podcast" |
| `handle` | string | @handle or channel ID |
| `url` | string? | Profile/channel URL |
| `priority` | string | "high" \| "medium" \| "low" |
| `category` | string? | "quick_scan" \| "deep_dive" |
| `active` | boolean | Whether actively monitored |

#### `published`
Archive of published content.

| Field | Type | Description |
|-------|------|-------------|
| `_id` | Id | Auto-generated |
| `_creationTime` | number | Auto-generated |
| `title` | string | Article title |
| `platform` | string | "medium" \| "youtube" \| "both" |
| `url` | string | Published URL |
| `publishedAt` | number | Timestamp |
| `ideaId` | Id? | Link to original idea |
| `metrics` | object? | { views, claps, comments } |

---

## Features

### 1. Ideas Dashboard (Main View)

**Layout:** Kanban-style board with columns by status.

**Columns:**
- Inbox (new ideas)
- Considering (under review)
- Writing (in progress)
- Published (done)

**Each idea card shows:**
- Title
- Source type icon
- Score badge (color-coded: 8+ green, 5-7 yellow, <5 gray)
- Stream badge ("timely" in orange, "evergreen" in blue)
- Tags (max 3 visible)

**Interactions:**
- Drag-and-drop between columns to change status
- Click card to open detail modal
- "Add Idea" button opens create form
- Filter by: stream, source type, score range, tags
- Sort by: score (default), date, title

### 2. Idea Detail Modal

**Shows all idea fields**, editable:
- Title (text input)
- Summary (textarea)
- Source type (dropdown)
- Source URL (text input, clickable link)
- Status (dropdown)
- Stream (radio: timely/evergreen)
- Score (slider 1-10)
- Tags (tag input with autocomplete from existing tags)
- Notes (textarea)

**Actions:**
- Save changes
- Delete idea (with confirmation)
- Move to next status (quick action button)

### 3. Sources Management Page

**Table view of all sources** with columns:
- Name
- Type (with icon)
- Handle
- Priority
- Category
- Active (toggle)

**Features:**
- Add new source form
- Edit inline
- Delete with confirmation
- Filter by type, priority, active status
- Sort by name, type, priority

### 4. Published Archive Page

**List view of published content:**
- Title (links to URL)
- Platform badge
- Published date
- Linked idea (if any)

**Features:**
- Search by title
- Filter by platform
- Sort by date

### 5. Stats Header

**Always visible header showing:**
- Total ideas count
- Ideas by status (small badges)
- Ideas added this week
- Published this month

---

## UI Requirements

### Design System

**Colors:**
- Background: `#0f172a` (slate-900)
- Card background: `#1e293b` (slate-800)
- Primary accent: `#0ea5e9` (sky-500)
- Success: `#22c55e` (green-500)
- Warning: `#eab308` (yellow-500)
- Danger: `#ef4444` (red-500)
- Text primary: `#f8fafc` (slate-50)
- Text secondary: `#94a3b8` (slate-400)

**Typography:**
- Font: System font stack (no external fonts)
- Headings: Bold, appropriate sizing
- Body: Regular weight

**Components:**
- Rounded corners (8px default)
- Subtle shadows
- Smooth transitions (200ms)
- Clear hover/focus states

### Responsive

- **Desktop first** (primary use case)
- Kanban columns should scroll horizontally on smaller screens
- Mobile: stack columns vertically or use tabs

### Accessibility

- Keyboard navigation
- Focus indicators
- ARIA labels on interactive elements
- Sufficient color contrast

---

## Technical Requirements

### Convex Usage

- All data operations through Convex queries and mutations
- Real-time subscriptions for live updates
- Use indexes for filtered queries
- Input validation in mutations

### Code Quality

- TypeScript strict mode
- Proper error handling
- Loading states
- Empty states
- Component organization (features/shared structure)

### File Structure

```
src/
├── components/
│   ├── ideas/
│   │   ├── IdeaBoard.tsx
│   │   ├── IdeaCard.tsx
│   │   ├── IdeaModal.tsx
│   │   └── IdeaFilters.tsx
│   ├── sources/
│   │   ├── SourcesTable.tsx
│   │   └── SourceForm.tsx
│   ├── published/
│   │   └── PublishedList.tsx
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Navigation.tsx
│   │   └── StatsBar.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Modal.tsx
│       ├── Badge.tsx
│       └── ...
├── convex/
│   ├── schema.ts
│   ├── ideas.ts
│   ├── sources.ts
│   └── published.ts
├── App.tsx
├── main.tsx
└── index.css
```

---

## MVP Scope

**Must have (P0):**
- [ ] Convex schema with all three tables
- [ ] Ideas kanban board with drag-and-drop
- [ ] Idea CRUD (create, read, update, delete)
- [ ] Idea filtering by status and stream
- [ ] Sources list with CRUD
- [ ] Basic stats header
- [ ] Dark theme styling
- [ ] Real-time updates

**Should have (P1):**
- [ ] Idea detail modal
- [ ] Tag management
- [ ] Score-based sorting and color coding
- [ ] Published archive page
- [ ] Responsive mobile layout

**Nice to have (P2):**
- [ ] Drag-and-drop polish (animations, preview)
- [ ] Keyboard shortcuts
- [ ] Search across ideas
- [ ] Export data functionality

---

## Setup Instructions

The project is pre-configured with:
- Convex connected (`.env.local` has deployment URL)
- `package.json` with convex dependency

**To complete setup:**

1. Install additional dependencies:
```bash
npm install react react-dom vite @vitejs/plugin-react tailwindcss postcss autoprefixer
npm install -D typescript @types/react @types/react-dom
```

2. Initialize Tailwind:
```bash
npx tailwindcss init -p
```

3. Configure `vite.config.ts`, `tailwind.config.js`, `tsconfig.json`

4. Create Convex schema and deploy:
```bash
npx convex dev
```

5. Build and run:
```bash
npm run dev
```

---

## Completion Criteria

The application is complete when:

1. **It runs** — `npm run dev` starts without errors
2. **It connects** — Real-time data flows from Convex
3. **Ideas work** — Can create, view, edit, delete, move between statuses
4. **Sources work** — Can view and manage sources
5. **It looks good** — Dark theme, proper spacing, consistent styling
6. **It's usable** — A human could actually use this to track content ideas

---

## Notes

- Focus on **working software** over perfection
- Make pragmatic decisions when spec is ambiguous
- Commit frequently with meaningful messages
- If stuck, try a different approach rather than stopping
