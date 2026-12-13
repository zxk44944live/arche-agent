import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export type AssetType = 'template' | 'skill' | 'agent' | 'command' | 'hook' | 'mcp' | 'mcp-config'

export interface AssetDefinition {
  readonly type: AssetType
  readonly name: string
  readonly description: string
  readonly path: string
  readonly token?: string
}

export const ASSETS: readonly AssetDefinition[] = [
  {
    type: 'template',
    name: 'agents-md',
    description: 'Starter AGENTS.md for a repository (supports --project).',
    path: 'templates/AGENTS.md',
  },
  {
    type: 'skill',
    name: 'example-skill',
    description: 'SKILL.md skeleton with when-to-use, instructions, and output sections.',
    path: 'skills/example-skill/SKILL.md',
    token: 'example-skill',
  },
  {
    type: 'agent',
    name: 'example-agent',
    description: 'Focused subagent definition skeleton.',
    path: 'agents/example-agent.md',
    token: 'example-agent',
  },
  {
    type: 'command',
    name: 'example-command',
    description: 'Slash-command prompt template.',
    path: 'commands/example-command.md',
  },
  {
    type: 'hook',
    name: 'pre-tool-guard',
    description: 'Portable pre-tool-use hook that blocks destructive shell commands.',
    path: 'hooks/pre-tool-guard/guard.mjs',
  },
  {
    type: 'mcp',
    name: 'example-echo',
    description: 'Minimal stdio MCP server source (TypeScript) with an echo tool.',
    path: 'mcp/servers/example-echo/src/index.ts',
    token: 'arche-example-echo',
  },
  {
    type: 'mcp-config',
    name: 'example-echo',
    description: 'MCP client config entry matching the example server.',
    path: 'mcp/configs/generic-stdio.json',
    token: 'arche-example-echo',
  },
]

export interface RenderOptions {
  readonly name?: string
  readonly project?: string
}

export function packageRoot(): string {
  return fileURLToPath(new URL('..', import.meta.url))
}

export function getAsset(type: AssetType): AssetDefinition | undefined {
  return ASSETS.find((asset) => asset.type === type)
}

export async function readAssetSource(asset: AssetDefinition): Promise<string> {
  return readFile(join(packageRoot(), asset.path), 'utf8')
}

export function renderAsset(
  asset: AssetDefinition,
  source: string,
  { name, project }: RenderOptions,
): string {
  let rendered = source
  if (asset.token !== undefined && name !== undefined) {
    rendered = rendered.replaceAll(asset.token, name)
  }
  if (asset.type === 'template' && project !== undefined) {
    rendered = rendered.replaceAll('<PROJECT_NAME>', project)
  }
  return rendered
}
