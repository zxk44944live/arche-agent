# pre-tool-guard hook

Portable example hook that inspects a tool-call command and blocks a small set of destructive shell
commands. Plain Node ESM with no dependencies, so any host that can run a command can wire it up.

## Contract

- Reads one JSON event from stdin.
- Looks for a command string at `tool_input.command`, `toolInput.command`, or `command`.
- Exit `0` — allow the tool call.
- Exit `2` — block the tool call; the reason is written to stderr.
- Empty or unparsable input is allowed (exit `0`) so a malformed event never breaks the host.

Hosts that follow the Claude Code hook convention treat exit code `2` as a deny and show stderr to
the agent. If a host cannot consume exit codes, have it parse stderr instead.

## Wiring

Register the script as the host's pre-tool-use hook:

```sh
node /absolute/path/to/arche-agent/hooks/pre-tool-guard/guard.mjs
```

Config registration differs per host; keep host-specific wiring notes here rather than in the
script.

## Rules

Edit `BLOCKED` in `guard.mjs` to tune the pattern list. Patterns are case-sensitive regular
expressions matched against the full command string. The defaults block force-push,
`git reset --hard`, `git clean -f`, and recursive or forced `rm`.
