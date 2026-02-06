# Content Database Migration Spec

## Overview
Import existing content data into your Content Engine Dashboard via Convex.

## Source Data Location
**DO NOT MODIFY ORIGINALS** - Read only from these paths:
- Sources: `/Users/lukeskyward/Personal/openclaw/content/sources.json`
- Ideas: `/Users/lukeskyward/Personal/openclaw/content/ideas/inbox.jsonl`

## Data Schemas

### sources.json Structure
```json
{
  "x_accounts": [
    { "handle": "karpathy", "focus": "LLMs, neural nets", "priority": "high|medium|low" }
  ],
  "youtube": {
    "quick_scan": [
      { "name": "Fireship", "handle": "Fireship", "url": "...", "channel_id": "..." }
    ],
    "deep_dive": [...]
  },
  "hacker_news": { "feeds": [...] }
}
```

### inbox.jsonl Structure (one JSON per line)
```json
{
  "id": "uuid",
  "title": "Article title",
  "source": { "type": "x|youtube|hn", "handle": "@...", "url": "..." },
  "captured_at": "ISO timestamp",
  "summary": "Brief summary",
  "angle": "Content angle",
  "content_type": "perspective|discovery|enablement",
  "score": 1-10,
  "tags": ["tag1", "tag2"],
  "status": "new|considered|writing|published|rejected",
  "stream": "timely|evergreen"
}
```

## Migration Tasks

### Task 1: Import Sources
Create a migration script that:
1. Reads `/Users/lukeskyward/Personal/openclaw/content/sources.json`
2. Transforms data to match your Convex schema:
   - X accounts → type: "x", handle: "@{handle}", name: handle, priority, active: true
   - YouTube channels → type: "youtube", handle: channel_id, name, url, category: quick_scan/deep_dive, active: true
3. Inserts into Convex sources table (use a Convex mutation or script)
4. Reports: total sources imported, any skipped/errors

### Task 2: Import Ideas
Create a migration script that:
1. Reads `/Users/lukeskyward/Personal/openclaw/content/ideas/inbox.jsonl`
2. Transforms JSONL to match your Convex schema:
   - Map status values appropriately
   - Map stream to your schema (timely/evergreen)
   - Handle score, tags, content_type
3. Inserts into Convex ideas table
4. Reports: total ideas imported, breakdown by status, any skipped/errors

## Requirements
- Scripts should be idempotent (check for duplicates by title or source URL)
- Log progress to console
- Don't modify original files
- Create scripts in your project directory (e.g., `scripts/migrate-sources.ts`, `scripts/migrate-ideas.ts`)
- Can use Node.js with Convex client, or Convex internal functions

## Success Criteria
- All sources appear in the Sources tab of the dashboard
- All 350 ideas appear in the Ideas kanban board
- Stats bar shows correct counts
- No data loss or corruption of originals

## Deliverables
1. Migration scripts in your repo
2. Console output showing import results
3. Screenshot or confirmation that data appears in the UI
