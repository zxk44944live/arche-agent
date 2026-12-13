import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ASSETS, packageRoot } from '../src/assets'

interface PackageManifest {
  readonly dependencies?: Record<string, string>
  readonly files?: readonly string[]
}

const GLOB_CHARS = ['*', '?', '{', '}', '!', '[', ']']

async function readManifest(): Promise<PackageManifest> {
  const source = await readFile(join(packageRoot(), 'package.json'), 'utf8')
  return JSON.parse(source) as PackageManifest
}

function isLiteralEntry(entry: string): boolean {
  return !GLOB_CHARS.some((char) => entry.includes(char))
}

describe('package manifest', () => {
  it('ships without runtime dependencies', async () => {
    const manifest = await readManifest()
    expect(manifest.dependencies ?? {}).toEqual({})
  })

  it('ships every asset under a literal files entry', async () => {
    const manifest = await readManifest()
    const entries = (manifest.files ?? []).filter(isLiteralEntry)
    for (const asset of ASSETS) {
      const covered = entries.some(
        (entry) => asset.path === entry || asset.path.startsWith(`${entry}/`),
      )
      expect(covered, `${asset.path} is not covered by the files field`).toBe(true)
    }
  })
})
