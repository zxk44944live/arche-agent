# AGENTS.md

`@amgi/agent` — a published CLI (`npx @amgi/agent`) that prints ready-to-use assets for AI agents
to stdout: AGENTS.md templates, skills, subagents, commands, hooks, and MCP servers. Node >= 22,
pnpm, TypeScript ESM, tsup build.

## Structure

- `src/cli.ts` — bin entry (`arche-agent`, shebang line 1); command dispatch only.
- `src/assets.ts` — asset manifest: every shipped asset registered with type, name, path, token.
- `src/names.ts` — shared kebab-case name rules; also used by the dev validator.
- `skills/`, `agents/`, `commands/`, `hooks/`, `mcp/`, `templates/` — shipped assets and the CLI's
  data source; paths are resolved from the package root at runtime.
- `scripts/validate-assets.ts` — dev validator for frontmatter, naming, and MCP config shape.
- `scripts/check-doc-pointers.ts` — dev check for markdown links and paths that do not resolve.
- `tests/assets.test.ts` — manifest integrity and render substitution.
- `tests/validation.test.ts` — validation rules.
- `tests/doc-pointers.test.ts` — doc pointer extraction and resolution.
- `tests/package.test.ts` — runtime dependency guard.
- `dist/cli.js` — tsup output; published and never committed.
- `.githooks/pre-commit` — runs `pnpm check`; enable with `pnpm hooks:install`.
- `.github/workflows/ci.yml` — checks and builds every pull request and non-`main` push.
- `.github/workflows/release.yml` — release on push to `main`: check, build, version-gated npm
  publish via trusted publishing (OIDC), GitHub release tagged `v<version>`.

## Errors

Encode a constraint in the toolchain before writing it as prose — lint, typecheck, tests, scripts,
hooks, CI. A doc rule is the fallback for what cannot be mechanised, and it links to the mechanism
instead of restating it.

A fix ships the artifact that would have caught the bug: a test, an assertion, a validator rule, or a
type. The artifact must fail on the old behaviour and pass on the new one; if the old failure cannot
be reproduced, name the case it covers and state that it is unproven. The same mistake twice means
the artifact sat one layer too late — move it earlier (test, then hook, then lint or type, then
unrepresentable) instead of adding a second test for one shape.

## Rules

- CLI writes asset content only to stdout; diagnostics go to stderr; it never writes files.
- Treat `--help`, exit codes, and `--json` as the agent interface: document every command,
  flag, and exit status; no prompts, pagers, color, or TTY assumptions.
- No runtime dependencies; use `node:` stdlib only, and keep `dependencies` out of `package.json`.
  The generated MCP server's dependencies (`@modelcontextprotocol/sdk`, `zod`) stay in
  devDependencies for testing this repo; `tests/package.test.ts` fails once a runtime dependency
  appears.
- Reuse `src/` helpers and `node:` stdlib before adding code; propose a devDependency with
  its reason and cost, and wait for approval before adding it.
- Performance is a design input, not a later phase: the shape chosen when the code is written —
  algorithm, data structure, query count, allocation — is what keeps it fast for years. `review`
  only: no gate can see a design that was never considered.
- Assume this code runs for 20 years: readable beats clever. Names say what they mean, functions
  stay small, and the next reader can change the code without archaeology. `review` only: the cost
  surfaces years later.
- Every new asset needs: a manifest entry in `src/assets.ts`, its directory in the `files` field of
  `package.json` if new, README and docs rows, and tests when it affects rendering or validation.
- Shared assets stay host-agnostic; per-host wiring notes go in the asset's README.
- No LLM-provider dependencies in code assets; use env-configured OpenAI-compatible endpoints when a
  model is unavoidable.
- Frontmatter is the single-line `key: value` subset parsed by `scripts/lib/frontmatter.ts`; do not
  use folded, nested, or multi-line values.
- Relative links and path references in tracked markdown must resolve to an existing or generated
  file; `pnpm docs:check` runs in `pnpm check` and the pre-commit hook.
- `dist/` is generated: never edit, stage, or commit. `pnpm-lock.yaml` is committed but never
  hand-edited. Formatting is `pnpm format`; don't hand-format.
- Releases are version-gated: bump `version` in `package.json` in the PR. The workflow skips the
  publish when that version is already on npm.
- npm authentication is Trusted Publishing (OIDC). Never add npm tokens or `NPM_TOKEN` secrets to
  this repo; the workflow relies on `id-token: write` and the trusted publisher configured on
  npmjs.com.

## Gate

```sh
pnpm check                     # tsc --noEmit -> biome -> vitest -> pnpm validate -> docs
pnpm build                     # tsup -> dist/cli.js
node dist/cli.js list          # exercise the built CLI
```

Then run the touched command against the built CLI and inspect stdout and stderr separately
(`node dist/cli.js <command> > out.txt`). For the MCP server source, `pnpm mcp:example` plus a stdio
handshake. Report the command, its exit code, and the line of output that proves the change; a gate
you did not run is not evidence.

## Communication

For unclear input — pure Chinese, mixed Chinese/English, or broken English — reply in this shape,
then answer entirely in English:

```
🎯 <polished English restatement>
📚 <中文 1> -> <english 1> · <中文 2> -> <english 2>
```

Drop the 📚 line when the input contains no Chinese.

- Ask only when blocked. Investigate the code, docs, and history first; if you must ask, state
  what you found, the options, and your recommendation.
- Number items when presenting options, findings, or questions, so the user can reply by number.
- The user can be wrong. If a request conflicts with the code, docs, or verified facts, say so
  promptly with evidence and a proposed alternative; do not silently comply.

## Docs

- `AGENTS.md` and `README.md` are written for agents: structured, minimal, declarative. State
  constraints and non-obvious knowledge; omit rationale, decision history, and restated config.
- Keep docs tree-shaped: a small entry that names the scope and links precisely to the module or
  file that owns each detail. One purpose per file; add detail in its owning file and update the
  index instead of inlining it.
- If a rule or doc is stale, contradictory, harmful, or low-value — for agents or humans — say so
  in the same turn, with evidence (`path:line`) and a proposed replacement; wait for approval
  before editing outside the task.
- Update the README command and layout tables whenever a CLI command, asset, or root script changes.
- Asset frontmatter rules live in `docs/asset-conventions.md`; asset-specific constraints live in
  the asset's README.
