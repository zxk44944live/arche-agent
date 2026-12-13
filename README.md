# @amgi/agent

Print ready-to-use assets for AI agents — AGENTS.md templates, skills, subagent definitions, hooks,
and MCP servers — straight to stdout. Nothing is written to disk: the agent (or you) captures the
output and saves it wherever the host expects it.

```sh
npx @amgi/agent list
```

## Usage

```sh
npx @amgi/agent --help
npx @amgi/agent --version
npx @amgi/agent list [--json]
npx @amgi/agent agents-md [--project my-app]
npx @amgi/agent skill release-notes
npx @amgi/agent agent test-runner
npx @amgi/agent command
npx @amgi/agent hook
npx @amgi/agent mcp my-tools
npx @amgi/agent mcp-config my-tools
```

Asset content goes to stdout and diagnostics go to stderr, so output is safe to redirect:

```sh
npx @amgi/agent agents-md --project my-app > AGENTS.md
mkdir -p skills/release-notes
npx @amgi/agent skill release-notes > skills/release-notes/SKILL.md
```

Names must be kebab-case (lowercase letters, digits, single hyphens). The name replaces the template
identifier inside the generated content, so frontmatter and server names stay consistent.

Notes on the generated content:

- `mcp` prints a TypeScript stdio server. Add `@modelcontextprotocol/sdk` and `zod` to the project
  that runs it.
- `mcp-config` prints the matching client config entry; set its script path to wherever you wrote
  the server.
- `hook` prints a dependency-free Node script. See `hooks/pre-tool-guard/README.md` in this repo for
  the stdin/exit-code contract.
- `list --json` returns `{ "assets": [...] }` with `type`, `name`, `description`, and `path` for
  each asset, for tooling and agent discovery.

## Commands

| Command             | Prints                                                    |
| ------------------- | --------------------------------------------------------- |
| `--help`            | Usage, commands, examples, and exit codes                 |
| `--version`         | Package version                                           |
| `list`              | Available assets; `--json` for machine-readable output    |
| `agents-md`         | AGENTS.md template; `--project` fills the project name    |
| `skill <name>`      | `SKILL.md` skeleton                                       |
| `agent <name>`      | Subagent definition skeleton                              |
| `command`           | Slash-command prompt template                             |
| `hook`              | Portable pre-tool-use guard script                        |
| `mcp <name>`        | TypeScript stdio MCP server source                        |
| `mcp-config <name>` | MCP client config entry for the generated server          |

## Repo layout

| Path                     | Contents                                                |
| ------------------------ | ------------------------------------------------------- |
| `src/cli.ts`             | CLI entry (bin: `arche-agent`)                          |
| `src/assets.ts`          | Asset manifest and render logic                         |
| `src/names.ts`           | Shared kebab-case name rules                            |
| `skills/<name>/SKILL.md` | Skills                                                  |
| `agents/<name>.md`       | Subagent definitions                                    |
| `commands/<name>.md`     | Slash-command templates                                 |
| `hooks/<name>/`          | Portable hook scripts with wiring notes                 |
| `mcp/servers/<name>/`    | TypeScript MCP servers                                  |
| `mcp/configs/*.json`     | MCP client config templates                             |
| `templates/AGENTS.md`    | Starter AGENTS.md for other repos                       |
| `.githooks/`             | Pre-commit hook running the doc pointer check           |
| `scripts/`               | Dev validators for assets and doc pointers              |
| `tests/`                 | Vitest coverage for the manifest and validation rules   |
| `docs/`                  | Asset conventions                                       |

## Development

```sh
pnpm install
pnpm check                         # typecheck -> lint -> tests -> asset + doc validation
pnpm build                         # tsup -> dist/cli.js
node dist/cli.js list              # exercise the built CLI
pnpm mcp:example                   # run the MCP server source in this repo
pnpm hooks:install                 # enable .githooks (pre-commit doc pointer check)
pnpm docs:check                    # verify doc links and paths resolve
```

## Design

- Zero runtime dependencies; Node stdlib only. Assets are read from the package at runtime.
- stdout carries asset content; stderr carries diagnostics. The CLI never writes files.
- Host-agnostic core: shared assets avoid host-specific fields; per-host notes live in READMEs.
- Provider-independent: no LLM-provider dependencies in any code asset.
- Every asset is registered in `src/assets.ts` and checked by tests.

## Releases

Pushing or merging to `main` runs `.github/workflows/release.yml`:

1. Installs, typechecks, lints, tests, validates assets, and builds.
2. Publishes to npm only when the `package.json` version is not yet on the registry.
3. Authenticates with npm Trusted Publishing (GitHub OIDC); no tokens are stored. Provenance is
   generated automatically for this public repo.
4. Creates a GitHub release tagged `v<version>`.

To cut a release, bump `version` in `package.json` and merge to `main`.

### One-time setup

The npm package must exist before npm accepts a trusted publisher, so bootstrap the first version
manually:

```sh
npm login
pnpm build
npm publish
```

Then, within 2 days, open `@amgi/agent` on npmjs.com → Settings → Trusted publishing → GitHub
Actions and add:

- Organization or user: `zxk44944live`
- Repository: `arche-agent`
- Workflow filename: `release.yml`
- Allowed actions: allow `npm publish` (staged-only is also supported if you want manual approval)

The next version-bumping merge to `main` validates the configuration. After it succeeds, consider
restricting token-based publishing in the same settings page ("disallow tokens"), since the workflow
no longer needs one.

## License

MIT
