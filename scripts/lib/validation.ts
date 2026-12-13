import { MAX_NAME_LENGTH, NAME_PATTERN } from '../../src/names'
import { parseFrontmatter } from './frontmatter'

export { MAX_NAME_LENGTH, NAME_PATTERN } from '../../src/names'

export interface ValidationIssue {
  file: string
  message: string
}

export const MAX_DESCRIPTION_LENGTH = 1024

interface MarkdownChecks {
  requireName: boolean
  expectedName?: string
}

function validateMarkdownAsset(
  file: string,
  source: string,
  { requireName, expectedName }: MarkdownChecks,
): ValidationIssue[] {
  const frontmatter = parseFrontmatter(source)
  if (frontmatter === null) {
    return [{ file, message: 'missing YAML frontmatter block at the top of the file' }]
  }

  const issues: ValidationIssue[] = []

  if (requireName) {
    const name = frontmatter.name
    if (name === undefined || name === '') {
      issues.push({ file, message: 'frontmatter.name is required' })
    } else {
      if (expectedName !== undefined && name !== expectedName) {
        issues.push({
          file,
          message: `frontmatter.name "${name}" must match "${expectedName}"`,
        })
      }
      if (!NAME_PATTERN.test(name)) {
        issues.push({ file, message: 'frontmatter.name must be kebab-case' })
      }
      if (name.length > MAX_NAME_LENGTH) {
        issues.push({
          file,
          message: `frontmatter.name must be at most ${MAX_NAME_LENGTH} characters`,
        })
      }
    }
  }

  const description = frontmatter.description
  if (description === undefined || description === '') {
    issues.push({ file, message: 'frontmatter.description is required' })
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    issues.push({
      file,
      message: `frontmatter.description must be at most ${MAX_DESCRIPTION_LENGTH} characters`,
    })
  }

  return issues
}

export function validateSkillFile(
  folderName: string,
  file: string,
  source: string,
): ValidationIssue[] {
  return validateMarkdownAsset(file, source, { requireName: true, expectedName: folderName })
}

export function validateAgentFile(
  fileStem: string,
  file: string,
  source: string,
): ValidationIssue[] {
  return validateMarkdownAsset(file, source, { requireName: true, expectedName: fileStem })
}

export function validateCommandFile(file: string, source: string): ValidationIssue[] {
  return validateMarkdownAsset(file, source, { requireName: false })
}

export function validateMcpConfig(file: string, json: unknown): ValidationIssue[] {
  if (typeof json !== 'object' || json === null || Array.isArray(json)) {
    return [{ file, message: 'config must be a JSON object' }]
  }

  const servers = (json as Record<string, unknown>).mcpServers
  if (typeof servers !== 'object' || servers === null || Array.isArray(servers)) {
    return [{ file, message: 'missing "mcpServers" object' }]
  }

  const entries = Object.entries(servers)
  if (entries.length === 0) {
    return [{ file, message: '"mcpServers" must define at least one server' }]
  }

  const issues: ValidationIssue[] = []
  for (const [name, config] of entries) {
    if (typeof config !== 'object' || config === null || Array.isArray(config)) {
      issues.push({ file, message: `mcpServers.${name} must be an object` })
      continue
    }

    const record = config as Record<string, unknown>
    if (typeof record.command !== 'string' || record.command.trim() === '') {
      issues.push({ file, message: `mcpServers.${name}.command must be a non-empty string` })
    }

    if (record.args !== undefined) {
      const args = record.args
      const valid = Array.isArray(args) && args.every((arg: unknown) => typeof arg === 'string')
      if (!valid) {
        issues.push({ file, message: `mcpServers.${name}.args must be an array of strings` })
      }
    }

    if (record.env !== undefined) {
      const env = record.env
      const valid = typeof env === 'object' && env !== null && !Array.isArray(env)
      if (!valid) {
        issues.push({ file, message: `mcpServers.${name}.env must be an object` })
      }
    }
  }

  return issues
}
