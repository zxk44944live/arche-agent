# Asset conventions

Enforced by `pnpm validate` (`scripts/validate-assets.ts`). Rule coverage lives in
`tests/validation.test.ts`.

## Frontmatter

Markdown assets start with a YAML frontmatter block:

```md
---
name: example-skill
description: One line describing when an agent should use this.
---
```

The validator parses a deliberate subset of YAML:

- The block must be the first thing in the file, delimited by `---` lines.
- One `key: value` pair per line; keys are not indented.
- Values are single-line scalars; surrounding single or double quotes are stripped, with no escape
  handling.
- `#` comment lines are ignored. Multi-line, folded, and nested values are not supported.

If you need YAML outside this subset, extend `scripts/lib/frontmatter.ts` and add tests first.

## Names

- `name` must be kebab-case: lowercase letters, digits, and single hyphens.
- `name` must match the skill folder or the agent file stem.
- `name` is limited to 64 characters; `description` to 1024 characters.

## Category requirements

| Category    | Required frontmatter    | Notes                                                              |
| ----------- | ----------------------- | ------------------------------------------------------------------ |
| Skills      | `name`, `description`   | Folder name must equal `name`                                      |
| Agents      | `name`, `description`   | File stem must equal `name`                                        |
| Commands    | `description`           | File name identifies the command                                   |
| MCP configs | none                    | JSON with a non-empty `mcpServers` object; each entry needs a `command` string, optional `args` string array and `env` object |

## Template

`templates/AGENTS.md` is the file other repos start from, so it carries the rule-shaping convention:
every rule names an enforcement point, or it is tagged `review`. When adding a rule there, add the
mechanism that keeps it, or label it honestly as unenforced.

## Manifest

Every shipped asset is registered in `src/assets.ts`:

| Field         | Meaning                                                                     |
| ------------- | --------------------------------------------------------------------------- |
| `type`        | CLI command that prints it (`template`, `skill`, `agent`, `command`, `hook`, `mcp`, `mcp-config`) |
| `name`        | Default template identifier                                                 |
| `description` | One line shown by `arche-agent list`                                        |
| `path`        | File path relative to the package root                                      |
| `token`       | Literal string replaced when a consumer passes a name                       |

`tests/assets.test.ts` verifies one entry per type and that every path exists. New asset directories
must also be added to the `files` field in `package.json`, or they will not be published.

## Adding a category

Add an example asset, a manifest entry, its directory in `package.json` `files` if new, a README for
it, a validator rule in `scripts/lib/validation.ts` when it has frontmatter, tests, and rows in the
README command and layout tables.
