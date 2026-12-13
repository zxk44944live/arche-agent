import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findMissingPointers } from './lib/doc-pointers'

const root = fileURLToPath(new URL('..', import.meta.url))

function trackedMarkdown(): string[] {
  const output = execFileSync('git', ['-C', root, 'ls-files', '-z', '--', '*.md'], {
    encoding: 'utf8',
  })
  return output.split('\0').filter((file) => file !== '')
}

function isIgnored(repoPath: string): boolean {
  try {
    execFileSync('git', ['-C', root, 'check-ignore', '-q', '--', repoPath], { stdio: 'ignore' })
    return true
  } catch (error) {
    if ((error as { status?: number }).status === 1) {
      return false
    }
    throw error
  }
}

const files = trackedMarkdown()
const { checked, issues } = await findMissingPointers(files, {
  readFile: (file) => readFile(join(root, file), 'utf8'),
  exists: (repoPath) => existsSync(join(root, repoPath)),
  isIgnored,
})

if (issues.length > 0) {
  for (const issue of issues) {
    process.stderr.write(`${issue.file}:${issue.line}: missing ${issue.target}\n`)
  }
  process.stderr.write(`\n${issues.length} doc pointer(s) do not resolve\n`)
  process.exitCode = 1
} else {
  process.stdout.write(`Docs OK: ${checked} pointer(s) across ${files.length} file(s)\n`)
}
