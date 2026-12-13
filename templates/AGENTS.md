# AGENTS.md

<PROJECT_NAME> — <one-line description>. <Runtime version>, <package manager>, <language>.

## Working agreement

- Verify, then claim. "Done" means the gate passed and the change was exercised;
  otherwise state what remains unverified.
- No fabrication. Read the file or run the command; if it cannot be checked, say so.
- Make the smallest correct change: fix the root cause, no unrelated refactors.
  Prefer editing existing files over creating new ones.
- Ask only when blocked. Otherwise pick the best assumption, state it, and proceed.
- If a rule or doc is stale, contradictory, harmful, or low-value — for agents or
  humans — say so in the same turn, with evidence (`path:line`) and a proposed
  replacement; wait for approval before editing outside the task.

## Boundaries

- Do not commit, push, rewrite history, or change dependencies unless asked.
- Do not hand-edit generated output or lockfiles; regenerate them with the tool.
- Do not change build or CI config as a side effect of a feature change.
- Keep temporary files, debug logs, and local artifacts out of the repository.

## Structure

- `<path>` — <what lives here and the convention it must follow>.
- `<path>` — <generated output; never edit, stage, or commit>.

## Rules

- <constraint that breaks something when violated>.
- <dependency or import convention>.
- Formatting is `<format command>`; don't hand-format.
- `<lockfile>` is committed but never hand-edited; regenerate it with the package manager.

## Gate

```sh
<command that runs typecheck, lint, and tests>
```

Then <manual verification step, e.g. run the binary or open the app>.

## Context and data

- Load only the docs, skills, and records the task needs; follow indexes instead of
  reading whole trees. Load a skill only when its scope matches the task.
- Batch independent tool calls. After several silent calls, post a short progress note.
- Cite external facts with source, data time, and fetch time. Mark missing values as
  unknown; separate facts, estimates, and advice.
- Do not send sensitive or personal data to external services or cross-session memory.

## Docs

- This file and the README are written for agents: structured, minimal, declarative.
  State constraints and non-obvious knowledge; omit rationale, decision history, and
  restated config.
- Keep docs tree-shaped: a small entry that names the scope and links precisely to the
  module or file that owns each detail. One purpose per file; add detail in its owning
  file and update the index instead of inlining it.
- Encode constraints in the toolchain first — lint, typecheck, tests, scripts, hooks, CI.
  Write a doc rule only when it cannot be enforced, and link to the enforcing mechanism
  instead of restating it.
- Component-specific constraints live next to the component; read them before
  changing behavior.
- Update the README tables when commands, scripts, or layout change. Report stale
  docs instead of silently patching them.

## Communication

For unclear input — pure Chinese, mixed Chinese/English, or broken English — restate
it in polished English first, then answer entirely in English:

```
🎯 <polished English restatement>
📚 <中文 1> -> <english 1> · <中文 2> -> <english 2>
```
