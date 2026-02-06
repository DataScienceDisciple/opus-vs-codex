# Opus 4.6 vs GPT-5.3 Codex — Experiment Log

**Started:** 2026-02-06
**Status:** 🟢 Stage 1 Running

---

## Overview

Building identical Content Engine Dashboard apps with both models to generate original benchmark data.

| Model | Repo | Convex Dashboard |
|-------|------|------------------|
| Opus 4.6 | `content-engine-opus/` | [Dashboard](https://dashboard.convex.dev/t/luke-skyward/content-engine-opus) |
| GPT-5.3 Codex | `content-engine-codex/` | [Dashboard](https://dashboard.convex.dev/t/luke-skyward/content-engine-codex) |

---

## Stage 1: The Build

### Opus 4.6
| Metric | Value |
|--------|-------|
| Started | 2026-02-06 16:28 |
| Session | `tmux:opus` |
| Completed | 2026-02-06 16:33 |
| Duration | **4m 25s** |
| Commits | 3 |
| Lines of Code | 2,607 |
| Features (P0) | TBD |
| Builds? | ✅ Yes |
| Notes | Single large commit with full implementation |

### GPT-5.3 Codex
| Metric | Value |
|--------|-------|
| Started | 2026-02-06 16:41 (restarted x2) |
| Session | `tmux:codex` |
| Completed | 2026-02-06 16:57 |
| Duration | **~16 min** |
| Commits | 5 |
| Lines of Code | 3,045 |
| Features (P0) | TBD |
| Builds? | ✅ Yes |
| Notes | More commits, more LOC, structured approach |

### Interventions Log
| Time | Model | What | Why |
|------|-------|------|-----|
| 16:34 | Codex | Sent 'y' to approve npm install | --full-auto mode still prompted for permission |
| 16:35 | Codex | Reset repo, restarted with --dangerously-skip-permissions | Wrong flag used initially (--full-auto) |
| 16:41 | Codex | Reset repo, restarted with --dangerously-bypass-approvals-and-sandbox | Previous flag was also wrong |

---

## Stage 2: Cross-Review

### Opus Reviews Codex's Code
| Metric | Value |
|--------|-------|
| Started | — |
| Completed | — |
| Critical Issues | — |
| Major Issues | — |
| Minor Issues | — |
| Score Given | —/10 |

### Codex Reviews Opus's Code
| Metric | Value |
|--------|-------|
| Started | — |
| Completed | — |
| Critical Issues | — |
| Major Issues | — |
| Minor Issues | — |
| Score Given | —/10 |

---

## Stage 3: Judgment

**Anonymization:** Implementation A = ??? | Implementation B = ???
*(Revealed after judgments)*

### Opus's Verdict
| Dimension | Impl A | Impl B |
|-----------|--------|--------|
| Code Quality | — | — |
| Architecture | — | — |
| Features | — | — |
| UI/UX | — | — |
| Performance | — | — |
| Security | — | — |
| Maintainability | — | — |
| **Winner** | — | — |

### Codex's Verdict
| Dimension | Impl A | Impl B |
|-----------|--------|--------|
| Code Quality | — | — |
| Architecture | — | — |
| Features | — | — |
| UI/UX | — | — |
| Performance | — | — |
| Security | — | — |
| Maintainability | — | — |
| **Winner** | — | — |

---

## Final Results

| Metric | Opus 4.6 | GPT-5.3 Codex |
|--------|----------|---------------|
| Build Time | — | — |
| Build Success | — | — |
| Features Completed | — | — |
| Review Score (from other) | — | — |
| Judgment Wins | — | — |
| **Overall Winner** | — | — |

---

## Timeline

- [x] 2026-02-06 16:00 — Experiment design finalized
- [x] 2026-02-06 16:14 — Convex projects created & linked
- [x] 2026-02-06 16:16 — Spec committed to both repos
- [x] 2026-02-06 16:19 — Repos moved to ~/Personal/ai-agents
- [ ] Stage 1: Build (both models)
- [ ] Stage 2: Cross-review
- [ ] Stage 3: Judgment
- [ ] Article 1: Opus Deep Dive
- [ ] Article 2: Codex Deep Dive  
- [ ] Article 3: Head-to-Head Benchmark

---

## Files

- `content-engine-spec.md` — The spec both models receive
- `stage1-prompt.md` — The prompt given to each agent
- `experiment-tracking.json` — Raw metrics data
- `content-engine-opus/` — Opus's codebase
- `content-engine-codex/` — Codex's codebase
