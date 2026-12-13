#!/usr/bin/env node
import { stderr, stdin } from 'node:process'

const BLOCKED = [
  {
    pattern: /\bgit\s+push\b[^\n]*\s(--force|-f)(\s|$)/,
    reason: 'git force-push can overwrite remote history',
  },
  {
    pattern: /\bgit\s+reset\s+--hard\b/,
    reason: 'git reset --hard discards uncommitted work',
  },
  {
    pattern: /\bgit\s+clean\b[^\n]*\s-[a-z]*f/,
    reason: 'git clean -f deletes untracked files',
  },
  {
    pattern: /\brm\b[^\n]*\s-[a-z]*[rf][a-z]*/,
    reason: 'recursive or forced rm deletes files irreversibly',
  },
]

function findCommand(event) {
  if (typeof event?.tool_input?.command === 'string') {
    return event.tool_input.command
  }
  if (typeof event?.toolInput?.command === 'string') {
    return event.toolInput.command
  }
  if (typeof event?.command === 'string') {
    return event.command
  }
  return null
}

const chunks = []
for await (const chunk of stdin) {
  chunks.push(chunk)
}

const raw = Buffer.concat(chunks).toString('utf8').trim()
if (raw === '') {
  process.exit(0)
}

let event
try {
  event = JSON.parse(raw)
} catch {
  process.exit(0)
}

const command = findCommand(event)
if (command === null) {
  process.exit(0)
}

for (const { pattern, reason } of BLOCKED) {
  if (pattern.test(command)) {
    stderr.write(`Blocked: ${reason}\n`)
    stderr.write(`Command: ${command}\n`)
    process.exit(2)
  }
}

process.exit(0)
