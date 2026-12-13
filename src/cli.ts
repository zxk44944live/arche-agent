#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { ASSETS, type AssetType, getAsset, readAssetSource, renderAsset } from './assets'
import { isValidName } from './names'

const USAGE = `arche-agent — print ready-to-use assets for AI agents (stdout)

Usage:
  arche-agent <command> [options]
  arche-agent --help | -h | help
  arche-agent --version

Commands:
  list [--json]            Available assets; --json for machine-readable output
                           Shape: { assets: [{ type, name, description, path }] }
  agents-md [--project <name>]
                           Starter AGENTS.md; --project fills the project name
  skill <name>             SKILL.md skeleton
  agent <name>             Subagent definition skeleton
  command                  Slash-command prompt template
  hook                     Portable pre-tool-use guard script
  mcp <name>               TypeScript stdio MCP server source
  mcp-config <name>        MCP client config for the generated server

Examples:
  npx @amgi/agent agents-md --project my-app > AGENTS.md
  npx @amgi/agent skill release-notes > skills/release-notes/SKILL.md
  npx @amgi/agent mcp my-tools > src/mcp-server.ts

Content goes to stdout and diagnostics go to stderr. Names must be kebab-case.

Exit codes: 0 success, 1 usage or runtime error.`

const MANIFEST = fileURLToPath(new URL('../package.json', import.meta.url))

type NamedType = 'skill' | 'agent' | 'mcp' | 'mcp-config'
type FixedType = 'command' | 'hook'

function fail(message: string): number {
  process.stderr.write(`arche-agent: ${message}\n`)
  return 1
}

function write(content: string): void {
  process.stdout.write(content.endsWith('\n') ? content : `${content}\n`)
}

function requireAsset(type: AssetType) {
  const asset = getAsset(type)
  if (asset === undefined) {
    throw new Error(`missing asset definition for "${type}"`)
  }
  return asset
}

async function printNamed(type: NamedType, args: readonly string[]): Promise<number> {
  if (args.length !== 1) {
    return fail(`${type} requires exactly one name, e.g. "arche-agent ${type} my-${type}"`)
  }
  const name = args[0]
  if (name === undefined || !isValidName(name)) {
    return fail(`"${name}" is not kebab-case (lowercase letters, digits, single hyphens)`)
  }

  const asset = requireAsset(type)
  write(renderAsset(asset, await readAssetSource(asset), { name }))
  return 0
}

async function printFixed(type: FixedType, args: readonly string[]): Promise<number> {
  if (args.length > 0) {
    return fail(`${type} takes no arguments`)
  }

  const asset = requireAsset(type)
  write(await readAssetSource(asset))
  return 0
}

async function printTemplate(args: readonly string[]): Promise<number> {
  let project: string | undefined
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]
    if (arg === '--project') {
      project = args[index + 1]
      if (project === undefined || project === '') {
        return fail('--project requires a value')
      }
      index += 1
    } else {
      return fail(`unexpected argument "${arg}"`)
    }
  }

  const asset = requireAsset('template')
  write(renderAsset(asset, await readAssetSource(asset), { project }))
  return 0
}

async function printList(args: readonly string[]): Promise<number> {
  const wantsJson = args.length === 1 && args[0] === '--json'
  if (args.length > 0 && !wantsJson) {
    return fail('list takes only the optional --json flag')
  }

  if (wantsJson) {
    process.stdout.write(`${JSON.stringify({ assets: ASSETS }, null, 2)}\n`)
    return 0
  }

  for (const asset of ASSETS) {
    process.stdout.write(`${asset.type.padEnd(10)} ${asset.name.padEnd(16)} ${asset.description}\n`)
  }
  return 0
}

async function printVersion(): Promise<number> {
  const manifest = JSON.parse(await readFile(MANIFEST, 'utf8')) as { version: string }
  process.stdout.write(`${manifest.version}\n`)
  return 0
}

async function run(argv: readonly string[]): Promise<number> {
  const [command, ...rest] = argv

  switch (command) {
    case undefined:
    case 'help':
    case '--help':
    case '-h':
      process.stdout.write(`${USAGE}\n`)
      return 0
    case '--version':
      return printVersion()
    case 'list':
      return printList(rest)
    case 'agents-md':
      return printTemplate(rest)
    case 'skill':
    case 'agent':
    case 'mcp':
    case 'mcp-config':
      return printNamed(command, rest)
    case 'command':
    case 'hook':
      return printFixed(command, rest)
    default:
      return fail(`unknown command "${command}". Run "arche-agent --help".`)
  }
}

process.exitCode = await run(process.argv.slice(2))
