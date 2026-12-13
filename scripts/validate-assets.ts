import { readdir, readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  type ValidationIssue,
  validateAgentFile,
  validateCommandFile,
  validateMcpConfig,
  validateSkillFile,
} from './lib/validation'

const root = fileURLToPath(new URL('..', import.meta.url))

async function readAsset(path: string, issues: ValidationIssue[]): Promise<string | null> {
  try {
    return await readFile(join(root, path), 'utf8')
  } catch {
    issues.push({ file: path, message: 'file is not readable' })
    return null
  }
}

async function listEntries(dir: string) {
  try {
    return await readdir(join(root, dir), { withFileTypes: true })
  } catch {
    return []
  }
}

async function collectSkills(issues: ValidationIssue[]): Promise<number> {
  let count = 0
  for (const entry of await listEntries('skills')) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) {
      continue
    }

    const skillFile = `skills/${entry.name}/SKILL.md`
    const source = await readAsset(skillFile, issues)
    if (source === null) {
      continue
    }
    issues.push(...validateSkillFile(entry.name, skillFile, source))
    count += 1
  }
  return count
}

async function collectMarkdownAssets(
  kind: 'agents' | 'commands',
  issues: ValidationIssue[],
): Promise<number> {
  let count = 0
  for (const entry of await listEntries(kind)) {
    if (!entry.isFile() || !entry.name.endsWith('.md') || entry.name.startsWith('.')) {
      continue
    }

    const file = `${kind}/${entry.name}`
    const source = await readAsset(file, issues)
    if (source === null) {
      continue
    }

    if (kind === 'agents') {
      const stem = basename(entry.name, '.md')
      issues.push(...validateAgentFile(stem, file, source))
    } else {
      issues.push(...validateCommandFile(file, source))
    }
    count += 1
  }
  return count
}

async function collectMcpConfigs(issues: ValidationIssue[]): Promise<number> {
  let count = 0
  for (const entry of await listEntries('mcp/configs')) {
    if (!entry.isFile() || !entry.name.endsWith('.json') || entry.name.startsWith('.')) {
      continue
    }

    const file = `mcp/configs/${entry.name}`
    const source = await readAsset(file, issues)
    if (source === null) {
      continue
    }

    let json: unknown
    try {
      json = JSON.parse(source)
    } catch (error) {
      issues.push({ file, message: `invalid JSON: ${(error as Error).message}` })
      continue
    }
    issues.push(...validateMcpConfig(file, json))
    count += 1
  }
  return count
}

async function main(): Promise<void> {
  const issues: ValidationIssue[] = []
  const skills = await collectSkills(issues)
  const agents = await collectMarkdownAssets('agents', issues)
  const commands = await collectMarkdownAssets('commands', issues)
  const configs = await collectMcpConfigs(issues)

  if (issues.length > 0) {
    for (const issue of issues) {
      console.error(`${issue.file}: ${issue.message}`)
    }
    console.error(`\n${issues.length} issue(s) found`)
    process.exitCode = 1
    return
  }

  console.log(
    `Assets OK: ${skills} skill(s), ${agents} agent(s), ${commands} command(s), ${configs} MCP config(s)`,
  )
}

await main()
