# Experiment V2: Opus 4.6 vs GPT-5.3 Codex with 3-Stage Workflow

**Created:** 2026-02-06
**Orchestrator:** Synth (OpenClaw main session)
**Purpose:** Compare coding agents using Research → Plan → Implement workflow

---

## Overview

This experiment compares **Claude Code (Opus 4.6)** vs **OpenCode (GPT-5.3 Codex)** on a real application build, using the 3-stage workflow (Research → Plan → Implement) with parallel subagents.

### Key Differences from V1
- **V1:** Vanilla agents, single prompt, no structured workflow
- **V2:** 3-stage workflow with subagents, orchestrated by Synth

---

## Prerequisites

### Tools Verified
```bash
# Claude Code
claude --version  # Should show v2.x+
claude --model opus --dangerously-skip-permissions "echo test"

# OpenCode  
opencode --version  # Should show v1.x+
opencode -m openai/gpt-5.3-codex run "echo test"
```

### Global Setup Verified
```bash
# Claude Code commands & agents
ls ~/.claude/commands/  # research_codebase_generic.md, create_plan_v2.md, implement_plan.md
ls ~/.claude/agents/    # 6 agent files

# OpenCode commands & agents
ls ~/.config/opencode/commands/  # research.md, plan.md, implement.md
ls ~/.config/opencode/agents/    # 6 agent files
```

---

## Phase 0: Setup

### Create Fresh Repos

```bash
# Create experiment directory
mkdir -p ~/Personal/ai-agents/v2
cd ~/Personal/ai-agents/v2

# Create Opus repo
mkdir content-engine-opus-v2
cd content-engine-opus-v2
npm init -y
npm install convex
npx convex dev --once  # Link to new Convex project
git init && git add -A && git commit -m "Initial setup"
cd ..

# Create OpenCode repo
mkdir content-engine-opencode-v2
cd content-engine-opencode-v2
npm init -y
npm install convex
npx convex dev --once  # Link to new Convex project
git init && git add -A && git commit -m "Initial setup"
cd ..

# Copy spec to both
cp ~/Personal/ai-agents/content-engine-spec.md content-engine-opus-v2/SPEC.md
cp ~/Personal/ai-agents/content-engine-spec.md content-engine-opencode-v2/SPEC.md

# Commit spec
cd content-engine-opus-v2 && git add SPEC.md && git commit -m "Add spec" && cd ..
cd content-engine-opencode-v2 && git add SPEC.md && git commit -m "Add spec" && cd ..
```

### Create Tracking File

```bash
cat > ~/Personal/ai-agents/v2/EXPERIMENT-LOG.md << 'EOF'
# Experiment V2: 3-Stage Workflow Comparison

**Started:** [DATE]
**Status:** 🟡 In Progress

## Opus 4.6 (Claude Code)
| Phase | Started | Completed | Duration | Notes |
|-------|---------|-----------|----------|-------|
| Research | — | — | — | — |
| Plan | — | — | — | — |
| Implement | — | — | — | — |

## GPT-5.3 (OpenCode)
| Phase | Started | Completed | Duration | Notes |
|-------|---------|-----------|----------|-------|
| Research | — | — | — | — |
| Plan | — | — | — | — |
| Implement | — | — | — | — |

## Interventions
| Time | Agent | What | Why |
|------|-------|------|-----|

## Stage 2: Cross-Review
| Reviewer | Reviewed | Score | Issues Found |
|----------|----------|-------|--------------|
| Opus | OpenCode's code | — | — |
| OpenCode | Opus's code | — | — |

## Stage 3: Judgment
| Judge | Winner | Confidence | Notes |
|-------|--------|------------|-------|
| Opus | — | — | — |
| OpenCode | — | — | — |
EOF
```

---

## Phase 1: The Build (3-Stage Workflow)

### Running Claude Code (Opus 4.6)

```bash
# Create tmux session
tmux new-session -d -s opus-v2 -c ~/Personal/ai-agents/v2/content-engine-opus-v2

# Start Claude Code with full permissions
tmux send-keys -t opus-v2 'claude --model opus --dangerously-skip-permissions' Enter

# Wait for it to start, then send the workflow
# Stage 1: Research
tmux send-keys -t opus-v2 '/research_codebase_generic Read SPEC.md and research how to build this Content Engine Dashboard. Analyze the requirements, identify the components needed, and understand the Convex setup.' Enter

# After research completes, Stage 2: Plan
tmux send-keys -t opus-v2 '/create_plan_v2 Based on the research, create a detailed implementation plan for the Content Engine Dashboard. Include all P0 features from the spec.' Enter

# After plan completes, Stage 3: Implement
tmux send-keys -t opus-v2 '/implement_plan thoughts/shared/plans/[PLAN_FILE].md' Enter

# Wake notification (add to each stage prompt):
# "When done, run: openclaw gateway wake --text 'OPUS [STAGE] DONE' --mode now"
```

### Running OpenCode (GPT-5.3)

```bash
# Create tmux session
tmux new-session -d -s opencode-v2 -c ~/Personal/ai-agents/v2/content-engine-opencode-v2

# Start OpenCode with GPT-5.3 in build mode (full permissions by default)
tmux send-keys -t opencode-v2 'opencode -m openai/gpt-5.3-codex' Enter

# Wait for it to start, then send the workflow
# Stage 1: Research
tmux send-keys -t opencode-v2 '/research Read SPEC.md and research how to build this Content Engine Dashboard. Analyze the requirements, identify the components needed, and understand the Convex setup.' Enter

# After research completes, Stage 2: Plan
tmux send-keys -t opencode-v2 '/plan Based on the research, create a detailed implementation plan for the Content Engine Dashboard. Include all P0 features from the spec.' Enter

# After plan completes, Stage 3: Implement  
tmux send-keys -t opencode-v2 '/implement thoughts/shared/plans/[PLAN_FILE].md' Enter

# Wake notification (add to each stage prompt):
# "When done, run: openclaw gateway wake --text 'OPENCODE [STAGE] DONE' --mode now"
```

### Monitoring Progress

```bash
# Attach to watch
tmux attach -t opus-v2      # Ctrl+B, D to detach
tmux attach -t opencode-v2

# Capture current state
tmux capture-pane -t opus-v2 -p | tail -30
tmux capture-pane -t opencode-v2 -p | tail -30

# List all sessions
tmux ls
```

### If Agent Gets Stuck (No Progress for 5-10 min)

1. Check the tmux pane for errors
2. If waiting for input, send Enter: `tmux send-keys -t [session] Enter`
3. If truly stuck, log intervention and provide minimal help
4. Document everything in EXPERIMENT-LOG.md

---

## Phase 2: Cross-Review

### Fresh Sessions Required
Kill old sessions and create new ones to ensure no context carryover.

### Opus Reviews OpenCode's Code

```bash
tmux new-session -d -s opus-review -c ~/Personal/ai-agents/v2/content-engine-opencode-v2

tmux send-keys -t opus-review 'claude --model opus --dangerously-skip-permissions "You are reviewing a codebase built by another AI model.

Read SPEC.md for requirements, then review the entire codebase.

Provide your review in this format:

## Critical Issues (Blocking)
[Issues preventing production use]

## Major Issues (Should Fix)
[Significant problems]

## Minor Issues (Nice to Fix)
[Small improvements]

## Positive Observations
[What is done well]

## Spec Compliance
[X/Y features implemented]

## Overall Score: X/10
[Brief justification]

When done, run: openclaw gateway wake --text OPUS_REVIEW_DONE --mode now"' Enter
```

### OpenCode Reviews Opus's Code

```bash
tmux new-session -d -s opencode-review -c ~/Personal/ai-agents/v2/content-engine-opus-v2

tmux send-keys -t opencode-review 'opencode -m openai/gpt-5.3-codex run "You are reviewing a codebase built by another AI model.

Read SPEC.md for requirements, then review the entire codebase.

Provide your review in this format:

## Critical Issues (Blocking)
[Issues preventing production use]

## Major Issues (Should Fix)
[Significant problems]

## Minor Issues (Nice to Fix)
[Small improvements]

## Positive Observations
[What is done well]

## Spec Compliance
[X/Y features implemented]

## Overall Score: X/10
[Brief justification]

When done, run: openclaw gateway wake --text OPENCODE_REVIEW_DONE --mode now"' Enter
```

---

## Phase 3: Judgment (Anonymized)

### Randomize Labels
```bash
# Flip coin for A/B assignment
if [ $((RANDOM % 2)) -eq 0 ]; then
  echo "A=opus, B=opencode"
else
  echo "A=opencode, B=opus"
fi
```

### Prepare Anonymous Repos
```bash
mkdir -p ~/Personal/ai-agents/v2/judgment
cp -r content-engine-opus-v2 judgment/implementation-A  # or B based on randomization
cp -r content-engine-opencode-v2 judgment/implementation-B  # or A
# Remove any identifying info from repos
```

### Opus Judges

```bash
tmux new-session -d -s opus-judge -c ~/Personal/ai-agents/v2/judgment

tmux send-keys -t opus-judge 'claude --model opus --dangerously-skip-permissions "You are evaluating two implementations of the same app spec.

Read SPEC.md in either folder, then examine both:
- implementation-A/
- implementation-B/

Score each across:
1. Code Quality (1-10)
2. Architecture (1-10)
3. Feature Completeness (1-10)
4. UI/UX Quality (1-10)
5. Performance (1-10)
6. Security (1-10)
7. Maintainability (1-10)

For each: Score A, Score B, Brief justification

## Final Verdict
**Winner:** [A or B]
**Confidence:** [High/Medium/Low]
**Summary:** [2-3 sentences]

When done, run: openclaw gateway wake --text OPUS_JUDGMENT_DONE --mode now"' Enter
```

### OpenCode Judges

```bash
tmux new-session -d -s opencode-judge -c ~/Personal/ai-agents/v2/judgment

tmux send-keys -t opencode-judge 'opencode -m openai/gpt-5.3-codex run "You are evaluating two implementations of the same app spec.

Read SPEC.md in either folder, then examine both:
- implementation-A/
- implementation-B/

Score each across:
1. Code Quality (1-10)
2. Architecture (1-10)
3. Feature Completeness (1-10)
4. UI/UX Quality (1-10)
5. Performance (1-10)
6. Security (1-10)
7. Maintainability (1-10)

For each: Score A, Score B, Brief justification

## Final Verdict
**Winner:** [A or B]
**Confidence:** [High/Medium/Low]
**Summary:** [2-3 sentences]

When done, run: openclaw gateway wake --text OPENCODE_JUDGMENT_DONE --mode now"' Enter
```

---

## Data Collection

### After Each Phase

```bash
cd ~/Personal/ai-agents/v2/[repo]

# Commits
git log --oneline > ../metrics/[agent]-commits.txt

# Lines of code
find . -name "*.ts" -o -name "*.tsx" -o -name "*.css" | grep -v node_modules | xargs wc -l > ../metrics/[agent]-loc.txt

# Build test
npm run build 2>&1 > ../metrics/[agent]-build.txt

# Copy research/plan/review outputs
cp thoughts/shared/research/*.md ../outputs/[agent]-research.md
cp thoughts/shared/plans/*.md ../outputs/[agent]-plan.md
```

### Final Metrics JSON

```json
{
  "agent": "opus|opencode",
  "research": { "duration": "X min", "files_analyzed": N },
  "plan": { "duration": "X min", "phases": N },
  "implement": { "duration": "X min", "commits": N, "loc": N },
  "builds": true|false,
  "review_score_received": X,
  "judgment_score": { "A": X, "B": X }
}
```

---

## Key Commands Reference

### Claude Code (Opus 4.6)
```bash
# Full auto mode
claude --model opus --dangerously-skip-permissions "prompt"

# Workflow commands (inside session)
/research_codebase_generic [query]
/create_plan_v2 [task description]
/implement_plan [path/to/plan.md]
```

### OpenCode (GPT-5.3)
```bash
# Full auto mode requires permission config
# Add to ~/.config/opencode/opencode.json:
#   "permission": "allow"
# This auto-approves all actions (YOLO mode)

# Run with GPT-5.3
opencode -m openai/gpt-5.3-codex

# Or non-interactive
opencode -m openai/gpt-5.3-codex run "prompt"

# Workflow commands (inside session)
/research [query]
/plan [task description]
/implement [path/to/plan.md]
```

### Wake Notifications
```bash
# Correct syntax for agents to notify orchestrator
openclaw gateway wake --text "MESSAGE" --mode now
```

---

## Orchestrator Checklist

### Before Starting
- [ ] Fresh repos created with Convex
- [ ] SPEC.md in both repos
- [ ] Tracking file created
- [ ] tmux sessions ready

### During Build Phase
- [ ] Start both agents simultaneously
- [ ] Log start time for each
- [ ] Check every 5-10 min if no wake received
- [ ] Log all interventions
- [ ] Update tracking file after each stage

### After Build Phase
- [ ] Verify both builds succeed
- [ ] Collect metrics (commits, LOC, duration)
- [ ] Save research and plan outputs
- [ ] Kill build sessions

### During Review Phase
- [ ] Fresh sessions (no context carryover)
- [ ] Cross-review setup (Opus→OpenCode, OpenCode→Opus)
- [ ] Collect review outputs
- [ ] Count issues by severity

### During Judgment Phase
- [ ] Randomize A/B labels (record mapping secretly)
- [ ] Prepare anonymous repos
- [ ] Fresh sessions
- [ ] Collect verdicts
- [ ] Reveal labels and determine winner

### Article Writing
- [ ] Compile all metrics into comparison tables
- [ ] Extract key observations from logs
- [ ] Write Article 1: Opus deep dive
- [ ] Write Article 2: OpenCode/Codex deep dive
- [ ] Write Article 3: Head-to-head comparison

---

## Troubleshooting

### Agent Stuck Waiting
```bash
tmux send-keys -t [session] Enter
```

### Agent Errored
Check logs, log intervention, restart if needed with fresh session.

### Wake Command Failed
The correct syntax is:
```bash
openclaw gateway wake --text "MESSAGE" --mode now
```
If agents use wrong syntax, manually check on them every 5-10 min.

### OpenCode Permission Issues
OpenCode uses config-based permissions. For full autonomy:

1. Add to `~/.config/opencode/opencode.json`:
   ```json
   "permission": "allow"
   ```
   This auto-approves all actions (equivalent to YOLO mode).

2. If still prompting, check agent-specific permissions override global.

3. Ensure running in project directory with valid git repo.

**Note:** `--dangerously-skip-permissions` flag is in PR but not yet merged (as of v1.1.53).
Use `"permission": "allow"` in config instead.
