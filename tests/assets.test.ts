import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ASSETS, type AssetType, getAsset, packageRoot, renderAsset } from '../src/assets'
import { isValidName } from '../src/names'

function assetOf(type: AssetType) {
  const asset = getAsset(type)
  if (asset === undefined) {
    throw new Error(`missing asset definition for "${type}"`)
  }
  return asset
}

describe('asset manifest', () => {
  it('defines one asset per type', () => {
    const types = ASSETS.map((asset) => asset.type)
    expect(new Set(types).size).toBe(types.length)
  })

  it('points at files that exist in the package', async () => {
    for (const asset of ASSETS) {
      const source = await readFile(join(packageRoot(), asset.path), 'utf8')
      expect(source.length).toBeGreaterThan(0)
    }
  })
})

describe('renderAsset', () => {
  it('replaces the template token with the requested name', () => {
    const skill = assetOf('skill')
    const rendered = renderAsset(skill, 'name: example-skill', { name: 'release-notes' })
    expect(rendered).toBe('name: release-notes')
  })

  it('leaves the source unchanged when no name is given', () => {
    const hook = assetOf('hook')
    expect(renderAsset(hook, 'exit 0', {})).toBe('exit 0')
  })

  it('replaces the project placeholder in the AGENTS.md template', () => {
    const template = assetOf('template')
    const rendered = renderAsset(template, '# <PROJECT_NAME>', { project: 'my-app' })
    expect(rendered).toBe('# my-app')
  })

  it('renames the MCP server in both the source and the client config', () => {
    const server = assetOf('mcp')
    const config = assetOf('mcp-config')
    expect(renderAsset(server, "'arche-example-echo'", { name: 'my-tools' })).toBe("'my-tools'")
    expect(renderAsset(config, '"arche-example-echo"', { name: 'my-tools' })).toBe('"my-tools"')
  })
})

describe('isValidName', () => {
  it('accepts kebab-case names', () => {
    expect(isValidName('release-notes')).toBe(true)
    expect(isValidName('mcp2')).toBe(true)
  })

  it('rejects invalid names', () => {
    expect(isValidName('Release_Notes')).toBe(false)
    expect(isValidName('-leading')).toBe(false)
    expect(isValidName('trailing-')).toBe(false)
    expect(isValidName('has space')).toBe(false)
    expect(isValidName('a'.repeat(65))).toBe(false)
  })
})
