import { dirname, join, normalize } from 'node:path'

export interface DocPointer {
  readonly file: string
  readonly line: number
  readonly target: string
}

export interface DocPointerDeps {
  readonly readFile: (file: string) => Promise<string>
  readonly exists: (repoPath: string) => boolean
  readonly isIgnored: (repoPath: string) => boolean
}

export interface DocPointerReport {
  readonly checked: number
  readonly issues: readonly DocPointer[]
}

const SCHEME = /^[a-zA-Z][a-zA-Z0-9+.-]*:/
const UNSAFE = /[\s<>*?{}\[\]|`]/

export function normalizeDocTarget(raw: string): string | null {
  let target = raw.trim()
  if (target === '' || target.startsWith('#')) {
    return null
  }
  if (target.startsWith('<') || /^[~@/]/.test(target) || SCHEME.test(target)) {
    return null
  }
  target = target.split('#')[0] ?? ''
  target = target.split('?')[0] ?? ''
  if (target === '' || UNSAFE.test(target)) {
    return null
  }
  return target
}

export function codeSpanTarget(raw: string): string | null {
  const target = normalizeDocTarget(raw.replace(/:\d+(?:-\d+)?$/, ''))
  if (target === null || !target.includes('/')) {
    return null
  }
  return target
}

export function extractDocPointers(file: string, markdown: string): DocPointer[] {
  const pointers: DocPointer[] = []
  let fence: string | null = null

  markdown.split(/\r?\n/).forEach((line, index) => {
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line)
    if (fenceMatch !== null) {
      const marker = fenceMatch[1] ?? ''
      fence = fence === null ? (marker[0] ?? null) : marker.startsWith(fence) ? null : fence
      return
    }
    if (fence !== null) {
      return
    }

    for (const match of line.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = normalizeDocTarget(match[1] ?? '')
      if (target !== null) {
        pointers.push({ file, line: index + 1, target })
      }
    }

    for (const match of line.matchAll(/`([^`\n]+)`/g)) {
      const target = codeSpanTarget(match[1] ?? '')
      if (target !== null) {
        pointers.push({ file, line: index + 1, target })
      }
    }
  })

  return pointers
}

export function pointerCandidates(file: string, target: string): string[] {
  const candidates = [normalize(join(dirname(file), target))]
  const rootRelative = normalize(target)
  if (rootRelative !== candidates[0]) {
    candidates.push(rootRelative)
  }
  return candidates
}

export async function findMissingPointers(
  files: readonly string[],
  deps: DocPointerDeps,
): Promise<DocPointerReport> {
  const issues: DocPointer[] = []
  let checked = 0

  for (const file of files) {
    const source = await deps.readFile(file)
    for (const pointer of extractDocPointers(file, source)) {
      checked += 1
      const resolved = pointerCandidates(file, pointer.target).some(
        (candidate) => deps.exists(candidate) || deps.isIgnored(candidate),
      )
      if (!resolved) {
        issues.push(pointer)
      }
    }
  }

  return { checked, issues }
}
