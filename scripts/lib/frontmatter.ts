export type Frontmatter = Record<string, string>

const FRONTMATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/

export function parseFrontmatter(source: string): Frontmatter | null {
  const match = FRONTMATTER_BLOCK.exec(source)
  if (match === null) {
    return null
  }

  const body = match[1] ?? ''
  const result: Frontmatter = {}
  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (trimmed === '' || trimmed.startsWith('#')) {
      continue
    }

    const separator = line.indexOf(':')
    if (separator === -1) {
      continue
    }

    const key = line.slice(0, separator).trim()
    let value = line.slice(separator + 1).trim()
    if (value.length >= 2) {
      const first = value[0]
      const last = value.at(-1)
      const quoted = (first === '"' && last === '"') || (first === "'" && last === "'")
      if (quoted) {
        value = value.slice(1, -1)
      }
    }
    if (key !== '') {
      result[key] = value
    }
  }
  return result
}
