# Example MCP server: echo

Minimal stdio MCP server built with the official `@modelcontextprotocol/sdk`. Exposes one tool,
`echo`, which returns its input unchanged.

## Run in this repo

```sh
pnpm install          # dev deps include the SDK and zod for testing this source
pnpm mcp:example      # starts the server on stdio
```

## Use in another project

```sh
npx @amgi/agent mcp my-tools > src/my-tools.ts
pnpm add @modelcontextprotocol/sdk zod
```

Then print the matching client config entry:

```sh
npx @amgi/agent mcp-config my-tools
```

Paste it into the host's `mcpServers` config and replace the placeholder path in `args` with the
file you wrote. Most clients read the same `mcpServers` shape; config file locations and extra
fields vary by host.

## Tools

- `echo(text: string)` — returns the provided text unchanged.

## Extending

Copy this folder to `mcp/servers/<name>/`, rename the server, add tools with
`server.registerTool(name, config, handler)`, and update this README and the manifest entry in
`src/assets.ts`.
