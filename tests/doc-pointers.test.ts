import { describe, expect, it } from 'vitest'
import {
  codeSpanTarget,
  extractDocPointers,
  findMissingPointers,
  normalizeDocTarget,
} from '../scripts/lib/doc-pointers'

describe('normalizeDocTarget', () => {
  it('keeps relative paths and strips anchors and queries', () => {
    expect(normalizeDocTarget('docs/guide.md#setup')).toBe('docs/guide.md')
    expect(normalizeDocTarget('./README.md?raw=1')).toBe('./README.md')
  })

  it('rejects targets that are not repo paths', () => {
    expect(normalizeDocTarget('#section')).toBeNull()
    expect(normalizeDocTarget('https://example.com/doc')).toBeNull()
    expect(normalizeDocTarget('mailto:dev@example.com')).toBeNull()
    expect(normalizeDocTarget('/absolute/path')).toBeNull()
    expect(normalizeDocTarget('~/notes.md')).toBeNull()
    expect(normalizeDocTarget('@amgi/agent')).toBeNull()
    expect(normalizeDocTarget('skills/<name>/SKILL.md')).toBeNull()
    expect(normalizeDocTarget('docs with spaces/x.md')).toBeNull()
  })
})

describe('codeSpanTarget', () => {
  it('requires a slash and strips line suffixes', () => {
    expect(codeSpanTarget('src/cli.ts:12')).toBe('src/cli.ts')
    expect(codeSpanTarget('SKILL.md')).toBeNull()
    expect(codeSpanTarget('pnpm check')).toBeNull()
  })
})

describe('extractDocPointers', () => {
  it('finds links and path code spans with line numbers', () => {
    const markdown = ['# Title', '', 'See [guide](docs/guide.md).', 'Run `src/cli.ts`.', ''].join(
      '\n',
    )
    expect(extractDocPointers('README.md', markdown)).toEqual([
      { file: 'README.md', line: 3, target: 'docs/guide.md' },
      { file: 'README.md', line: 4, target: 'src/cli.ts' },
    ])
  })

  it('ignores fenced code blocks and non-path code spans', () => {
    const markdown = ['```sh', 'node dist/cli.js', '```', '`SKILL.md` and `@amgi/agent`'].join('\n')
    expect(extractDocPointers('README.md', markdown)).toEqual([])
  })
})

describe('findMissingPointers', () => {
  it('reports missing targets and skips existing, root-relative, and ignored ones', async () => {
    const sources = new Map([
      ['docs/a.md', '`src/cli.ts` `src/missing.ts` `dist/generated.js` [x](docs/guide.md)'],
    ])
    const report = await findMissingPointers(['docs/a.md'], {
      readFile: async (file) => sources.get(file) ?? '',
      exists: (repoPath) => repoPath === 'src/cli.ts' || repoPath === 'docs/docs/guide.md',
      isIgnored: (repoPath) => repoPath === 'dist/generated.js',
    })
    expect(report.checked).toBe(4)
    expect(report.issues).toEqual([{ file: 'docs/a.md', line: 1, target: 'src/missing.ts' }])
  })
})
