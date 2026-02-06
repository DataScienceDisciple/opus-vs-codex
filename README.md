# AI Coding Agent Benchmark: Opus 4.6 vs GPT-5.3-Codex

A blind benchmark comparing Anthropic's Claude Opus 4.6 and OpenAI's GPT-5.3-Codex on a real coding task.

## The Result

Both models judged anonymized codebases A and B. Both picked A. **A was GPT-5.3-Codex.**

Claude rated its own code 8 points lower — and the reasoning was sound.

| Model | Build Time | Final Score |
|-------|-----------|-------------|
| GPT-5.3-Codex (OpenCode) | 27 min | 105/140 |
| Opus 4.6 (Claude Code) | 21 min | 84/140 |

## Methodology

1. **Build** — Both agents build the same spec in parallel, zero intervention
2. **Cross-Review** — Each reviews the other's code
3. **Blind Judgment** — Codebases anonymized as A/B, both judge both

## The Task

Build a Content Engine Dashboard:
- React + Convex + Tailwind
- Kanban board with drag-and-drop
- CRUD operations, real-time updates
- Full spec in [`content-engine-spec.md`](./content-engine-spec.md)

## Structure

```
├── v2/                          # V2 Experiment (primary)
│   ├── EXPERIMENT-LOG.md        # Full timeline and results
│   ├── content-engine-opus-v2/  # Opus's implementation
│   ├── content-engine-opencode-v2/ # Codex's implementation
│   ├── outputs/                 # Reviews and judgments
│   └── judgment/                # Anonymized A/B evaluation
├── content-engine-spec.md       # The task specification
└── EXPERIMENT-V2-INSTRUCTIONS.md # Methodology details
```

## Key Finding

Speed ≠ Quality. Opus was 22% faster but skipped patterns that matter:
- Type safety (pervasive `as any` casts)
- Query performance (fetch-all vs indexed queries)
- Input validation (trust vs verify)

Both judges — including Opus itself — identified these as the deciding factors.

## Orchestration

This experiment was orchestrated by an AI agent running on [OpenClaw](https://github.com/openclaw/openclaw).

## License

MIT
