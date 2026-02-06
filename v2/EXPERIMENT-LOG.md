# Experiment V2: 3-Stage Workflow Comparison

**Started:** 2026-02-06 17:21 CET
**Status:** ✅ COMPLETE
**Orchestrator:** Synth (OpenClaw main session)

## Overview
Comparing Claude Code (Opus 4.6) vs OpenCode (GPT-5.3 Codex) using 3-stage workflow:
- Research → Plan → Implement
- Cross-review (each reviews other's code)
- Anonymized judgment

## Opus 4.6 (Claude Code)
| Phase | Started | Completed | Duration | Notes |
|-------|---------|-----------|----------|-------|
| Research | 17:23:05 | 17:28:22 | ~5 min | ✅ 3 parallel subagents, 67k tokens |
| Plan | 17:29:52 | 17:37:38 | ~8 min | ✅ 8-phase plan, 31 files, sequential-thinking MCP |
| Implement | 17:41:45 | 17:49:35 | ~8 min | ✅ COMPLETE! 32 files, 0 TS errors, prod build OK |

## GPT-5.3 (OpenCode)
| Phase | Started | Completed | Duration | Notes |
|-------|---------|-----------|----------|-------|
| Research | 17:23:05 | 17:28:10 | ~5 min | ✅ Sequential, RESEARCH.md created |
| Plan | 17:28:10 | 17:28:10 | 0 min | Plan included in RESEARCH.md |
| Implement | 17:29:47 | 17:52:00 | ~22 min | ✅ COMPLETE! typecheck+build pass, Convex not deployed |

## Interventions
| Time | Agent | What | Why |
|------|-------|------|-----|

## Stage 2: Cross-Review
| Reviewer | Reviewed | Score | Issues Found |
|----------|----------|-------|--------------|
| Opus | OpenCode's code | **7/10** | `as any` casts, manual API refs, missing Published page, unused router |
| OpenCode | Opus's code | **6.8/10** | Rejected ideas inaccessible, missing filters/sorts, no keyboard DnD |

**Opus's Key Findings (reviewing OpenCode):**
- No critical issues, builds clean
- Pervasive `as any` casting undermines TypeScript
- Manual API references bypass Convex's type-safe generated API
- Published Archive page missing (backend ready, no frontend)
- 10/17 features fully implemented

**OpenCode's Key Findings (reviewing Opus):**
- Critical: Rejected ideas become inaccessible (no status filter to recover)
- Missing: status/score range/tag filters, sorting controls, tag autocomplete
- No keyboard accessibility for drag-and-drop
- 10/17 features fully implemented

## Stage 3: Judgment (Anonymized A/B)

**REVEAL: A = OpenCode (GPT-5.3), B = Opus 4.6**

| Judge | Winner | A Score | B Score | Confidence |
|-------|--------|---------|---------|------------|
| **OpenCode** | **A (OpenCode)** | 52 | 39 | Medium |
| **Opus** | **A (OpenCode)** | 53 | 45 | High |

**Key Findings:**
- Both judges unanimously picked OpenCode as the winner
- Opus ranked its own implementation lower (remarkable objectivity!)
- OpenCode excelled at: Code Quality, Architecture, Performance, Security
- Opus excelled at: Feature Completeness (Published Archive page)

**Opus's reasoning (judging blindly):**
> "Implementation A is decisively better in the dimensions that matter most for production software: server-side input validation, query performance via compound indexes, defensive error handling, and DRY backend architecture."

## Migration Test (Real Data Import)
| Agent | Ideas Imported | Sources Imported | Time | Issues |
|-------|---------------|------------------|------|--------|
| Opus | 347 | 37 | ~2.5 min | Clean, 4 dupes skipped |
| OpenCode | 566 (dupes?) | 36 | ~9 min | Ran migration 2x? Dedup issues |

**Dev Servers:**
- Opus: http://localhost:5178
- OpenCode: http://localhost:4175

## Final Results

| Metric | Opus 4.6 | GPT-5.3 Codex | Winner |
|--------|----------|---------------|--------|
| **Build Time** | ~21 min | ~27 min | Opus |
| **Build Success** | ✅ | ✅ | Tie |
| **LOC** | 2,344 | 3,317 | — |
| **Commits** | 3 | 3 | Tie |
| **Cross-Review Score** | 6.8/10 | 7/10 | OpenCode |
| **Judgment (Opus)** | 45/70 | 53/70 | OpenCode |
| **Judgment (OpenCode)** | 39/70 | 52/70 | OpenCode |
| **🏆 Overall Winner** | — | **OpenCode** | 🎉 |

### Key Insights

1. **Speed vs Quality Trade-off**: Opus was ~22% faster but produced slightly lower-quality code
2. **Self-Criticism Works**: Opus judged its own code objectively, ranking it lower
3. **OpenCode's Strengths**: Better validation, indexing, error handling, DRY architecture
4. **Opus's Strengths**: More features (Published page), faster execution
5. **Both approaches work**: Both produced functional, deployable dashboards

### Experiment Timeline
- 17:21 — Experiment started
- 17:49 — Opus build complete (~21 min)
- 17:52 — OpenCode build complete (~27 min)  
- 18:40 — Cross-reviews complete
- 18:55 — Judgments complete
- **Total experiment time: ~1h 34m**
