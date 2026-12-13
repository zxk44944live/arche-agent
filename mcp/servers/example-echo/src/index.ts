// Dependencies: @modelcontextprotocol/sdk, zod
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

const server = new McpServer({
  name: 'arche-example-echo',
  version: '0.0.0',
})

server.registerTool(
  'echo',
  {
    title: 'Echo',
    description: 'Return the provided text unchanged.',
    inputSchema: {
      text: z.string().min(1).describe('Text to echo back'),
    },
  },
  async ({ text }) => ({
    content: [{ type: 'text', text }],
  }),
)

await server.connect(new StdioServerTransport())
