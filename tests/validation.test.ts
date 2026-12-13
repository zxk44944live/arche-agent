import { describe, expect, it } from 'vitest'
import { parseFrontmatter } from '../scripts/lib/frontmatter'
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  validateAgentFile,
  validateCommandFile,
  validateMcpConfig,
  validateSkillFile,
} from '../scripts/lib/validation'

function markdown(frontmatter: string): string {
  return `---\n${frontmatter}\n---\n\nBody\n`
}

describe('parseFrontmatter', () => {
  it('returns null when the file has no frontmatter block', () => {
    expect(parseFrontmatter('# Title\n\nBody')).toBeNull()
  })

  it('parses key/value pairs', () => {
    const parsed = parseFrontmatter(markdown('name: demo\ndescription: Does a thing'))
    expect(parsed).toEqual({ name: 'demo', description: 'Does a thing' })
  })

  it('strips matching quotes', () => {
    const parsed = parseFrontmatter(markdown(`name: "demo"\ndescription: 'quoted'`))
    expect(parsed).toEqual({ name: 'demo', description: 'quoted' })
  })

  it('keeps colons inside values', () => {
    const parsed = parseFrontmatter(markdown('description: Handles: tricky input'))
    expect(parsed).toEqual({ description: 'Handles: tricky input' })
  })

  it('ignores comment and malformed lines', () => {
    const parsed = parseFrontmatter(markdown('# a comment\nnot a pair\ndescription: ok'))
    expect(parsed).toEqual({ description: 'ok' })
  })

  it('handles CRLF line endings', () => {
    const parsed = parseFrontmatter('---\r\nname: demo\r\n---\r\n\r\nBody')
    expect(parsed).toEqual({ name: 'demo' })
  })

  it('only treats a block at the top of the file as frontmatter', () => {
    expect(parseFrontmatter('\n---\nname: demo\n---\n')).toBeNull()
  })
})

describe('validateSkillFile', () => {
  it('accepts a valid skill', () => {
    expect(
      validateSkillFile('demo', 'skills/demo/SKILL.md', markdown('name: demo\ndescription: ok')),
    ).toEqual([])
  })

  it('requires frontmatter', () => {
    expect(validateSkillFile('demo', 'skills/demo/SKILL.md', '# No frontmatter')).toHaveLength(1)
  })

  it('requires name and description', () => {
    const issues = validateSkillFile('demo', 'skills/demo/SKILL.md', markdown('name: demo'))
    expect(issues.map((issue) => issue.message)).toContain('frontmatter.description is required')
  })

  it('requires the name to match the folder', () => {
    const issues = validateSkillFile(
      'demo',
      'skills/demo/SKILL.md',
      markdown('name: other\ndescription: ok'),
    )
    expect(issues.map((issue) => issue.message)).toContain(
      'frontmatter.name "other" must match "demo"',
    )
  })

  it('requires kebab-case names', () => {
    const issues = validateSkillFile(
      'Demo_Skill',
      'skills/Demo_Skill/SKILL.md',
      markdown('name: Demo_Skill\ndescription: ok'),
    )
    expect(issues.map((issue) => issue.message)).toContain('frontmatter.name must be kebab-case')
  })

  it('limits name and description length', () => {
    const longName = 'a'.repeat(MAX_NAME_LENGTH + 1)
    const longDescription = 'a'.repeat(MAX_DESCRIPTION_LENGTH + 1)
    const issues = validateSkillFile(
      longName,
      'skills/x/SKILL.md',
      markdown(`name: ${longName}\ndescription: ${longDescription}`),
    )
    expect(issues.some((issue) => issue.message.includes(`${MAX_NAME_LENGTH} characters`))).toBe(
      true,
    )
    expect(
      issues.some((issue) => issue.message.includes(`${MAX_DESCRIPTION_LENGTH} characters`)),
    ).toBe(true)
  })
})

describe('validateAgentFile', () => {
  it('requires the file stem to match the name', () => {
    const issues = validateAgentFile(
      'demo-agent',
      'agents/demo-agent.md',
      markdown('name: other-agent\ndescription: ok'),
    )
    expect(issues).toHaveLength(1)
  })
})

describe('validateCommandFile', () => {
  it('does not require a name', () => {
    expect(validateCommandFile('commands/demo.md', markdown('description: ok'))).toEqual([])
  })

  it('requires a description', () => {
    const issues = validateCommandFile('commands/demo.md', markdown('name: demo'))
    expect(issues).toHaveLength(1)
  })
})

describe('validateMcpConfig', () => {
  const file = 'mcp/configs/demo.json'

  it('accepts a generic config', () => {
    const json = {
      mcpServers: {
        demo: { command: 'npx', args: ['-y', 'pkg'], env: { TOKEN: 'x' } },
      },
    }
    expect(validateMcpConfig(file, json)).toEqual([])
  })

  it('rejects non-object input', () => {
    expect(validateMcpConfig(file, [])).toHaveLength(1)
    expect(validateMcpConfig(file, 'text')).toHaveLength(1)
  })

  it('requires mcpServers with at least one entry', () => {
    expect(validateMcpConfig(file, {})).toHaveLength(1)
    expect(validateMcpConfig(file, { mcpServers: {} })).toHaveLength(1)
  })

  it('requires a command and string args', () => {
    const issues = validateMcpConfig(file, {
      mcpServers: { demo: { args: [1, 2] } },
    })
    expect(issues).toHaveLength(2)
  })
})
