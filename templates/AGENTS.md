# AGENTS.md

<PROJECT_NAME> — <one-line description>. <Runtime version>, <package manager>, <language>.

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

## Docs

- This file and the README carry structure and constraints only — no rationale, no decision
  history.
- Component-specific constraints live next to the component; read them before changing behavior.
