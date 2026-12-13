import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { packageRoot } from '../src/assets'

interface PackageManifest {
  readonly dependencies?: Record<string, string>
}

async function readManifest(): Promise<PackageManifest> {
  const source = await readFile(join(packageRoot(), 'package.json'), 'utf8')
  return JSON.parse(source) as PackageManifest
}

describe('package manifest', () => {
  it('ships without runtime dependencies', async () => {
    const manifest = await readManifest()
    expect(manifest.dependencies ?? {}).toEqual({})
  })
})
