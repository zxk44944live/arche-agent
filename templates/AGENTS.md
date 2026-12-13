# AGENTS.md

<PROJECT_NAME> — <one-line description>. <Runtime version>, <package manager>, <language>.

## Working agreement

- Verify, then claim. Read the file or run the command; "done" means the gate passed
  and the change was exercised. If it cannot be checked, say so.
- Make the smallest correct change: fix the root cause, no unrelated refactors;
  prefer editing existing files.
- Reuse first: search the codebase and stdlib before writing new code; extend
  existing helpers instead of duplicating them.
- If an open-source dependency would clearly beat a local implementation, propose
  it with the reason and tradeoff; let the user decide before adding it.
- Ask only when blocked. Investigate the code, docs, and history first; if you
  must ask, state what you found, the options, and your recommendation.
- The user can be wrong. If a request conflicts with the code, docs, or verified
  facts, say so promptly with evidence and a proposed alternative; do not silently
  comply.
- If a rule or doc is stale, contradictory, harmful, or low-value — for agents or
  humans — say so in the same turn, with evidence (`path:line`) and a proposed
  replacement; wait for approval before editing outside the task.

## Errors

A rule exists to make a mistake impossible; failing that, to make the mistake cost exactly once.
Encode it in the toolchain before writing it as prose — typecheck, lint, test, hook, CI, permission.
A doc rule is the fallback for what cannot be mechanised, and it links to the mechanism.

Make it impossible:

- Reject at the boundary — parse input into a type or schema before any logic sees it.
- Make invalid states unrepresentable — constructors and state machines over nullable flags.
- One definition per rule — a single constant or validator, imported by every caller.
- If it must not happen, remove the capability (read-only mount, scoped token, no write path)
  instead of instructing anyone not to use it.

Make it cost once:

- A fix ships the artifact that would have caught the bug — test, assertion, lint rule, schema, type.
  A fix without an artifact is unfinished; say so rather than calling it done.
- The artifact must fail on the old behaviour and pass on the new one. Revert, watch it go red,
  restore. If the old failure cannot be reproduced, name the case it covers and state that it is
  unproven — do not claim proof you did not observe.
- The same mistake twice means the artifact sat one layer too late. Move it earlier — test, then
  hook, then lint or type, then unrepresentable — instead of adding a second test for one shape.

## Boundaries

- Do not commit, push, rewrite history, or change dependencies unless asked.
- Do not hand-edit generated output or lockfiles; regenerate them with the tool.
- Do not change build or CI config as a side effect of a feature change.

## Structure

- `<path>` — <what lives here and the convention it must follow>.
- `<path>` — <generated output>.

## Rules

Every rule names what breaks and what catches it. A rule with no mechanism is a preference: tag it
`review` so nobody mistakes it for a guarantee.

- `<constraint>` — breaks <what>; caught by <typecheck | lint | test | hook | CI | schema>.
- `<constraint>` — breaks <what>; `review` only, because <why it cannot be mechanised>.
- `<dependency or import convention>` — caught by <how>.
- Assume this code runs for 20 years: performance is settled when the code is written, and readable
  beats clever — `review` only, because both costs surface years later.
- Formatting is `<format command>`; don't hand-format.
- CLI tools: make `--help` enough to run the tool without a human — usage, flags, exit
  codes, and an example; no prompts, pagers, color, or TTY assumptions.
- Keep stdout for results and stderr for diagnostics; offer `--json` for structured output.

## Gate

```sh
<command that runs typecheck, lint, and tests>
```

Then <manual verification step, e.g. run the binary or open the app>.

Report the command, its exit code, and the line of output that proves the change. A gate you did not
run is not evidence. If a check cannot run here, name it and say what it would have covered.

## Context and data

- Load only the docs, skills, and records the task needs; follow indexes instead of
  reading whole trees. Load a skill only when its scope matches the task.
- In a monorepo, add a nested `AGENTS.md` next to each component; the closest file
  takes precedence.
- Batch independent tool calls. After several silent calls, post a short progress note.
- When the task uses external facts, cite source, data time, and fetch time; mark
  missing values unknown; separate facts, estimates, and advice.

## Docs

- This file and the README are written for agents: structured, minimal, declarative.
  State constraints and non-obvious knowledge; omit rationale, decision history, and
  restated config.
- Keep docs tree-shaped: a small entry that names the scope and links precisely to the
  module or file that owns each detail. One purpose per file; component constraints live
  in the file that owns the component; update the index instead of inlining detail.
- Update the README tables when commands, scripts, or layout change.

## Communication

For unclear input — pure Chinese, mixed Chinese/English, or broken English — restate
it in polished English first, then answer entirely in English:

```
🎯 <polished English restatement>
📚 <中文 1> -> <english 1> · <中文 2> -> <english 2>
```

Number items when presenting options, findings, or questions, so the user can
reply by number.
