# ton-jetton-risk-mcp

An [MCP](https://modelcontextprotocol.io) server that gives an AI agent a single tool to
**screen any TON jetton (token) for rug-pull / honeypot risk** — live, on-chain.

One call returns a 0–100 risk score plus concrete flags:

- mint authority not revoked / admin still present
- holder concentration (top-1 / top-10 %) and holder count
- DEX liquidity (STON.fi): listed, price, liquidity tier
- taxable transfer / DEX blacklist
- a honeypot heuristic (precise sell-emulation on the roadmap)

Data comes from live on-chain reads (TonAPI) plus STON.fi. **The first 5 calls per API key are free;**
after that a small prepaid USDT-on-TON balance is required (pay-per-call).

## Tool

| tool | input | output |
|------|-------|--------|
| `assess_jetton_risk` | `address`: TON jetton master address (friendly `EQ…`/`UQ…` form) | JSON risk report (`score`, `flags`, `holders`, `liquidity`, `honeypot`, …) |

## Install

No global install — run straight from GitHub with `npx`.

**Claude Desktop / Claude Code** (`claude_desktop_config.json` or `.mcp.json`):

```json
{
  "mcpServers": {
    "ton-jetton-risk": {
      "command": "npx",
      "args": ["-y", "github:mrvlyouknowwho/ton-jetton-risk-mcp"],
      "env": {
        "JETTON_RISK_API_KEY": "pick-any-string-for-your-free-trial"
      }
    }
  }
}
```

**Cursor** (`~/.cursor/mcp.json`) uses the same `mcpServers` block.

Then ask your agent: *"Assess the rug risk of TON jetton `EQ…`."*

## Configuration

| env var | default | meaning |
|---------|---------|---------|
| `JETTON_RISK_API_KEY` | random ephemeral `trial-…` | your key. Keep it fixed to preserve your trial/paid balance across restarts. |
| `PAYGATE_URL` | current public endpoint | override to point at a self-hosted paygate. |

## Paying (after the free trial)

When the trial is exhausted the tool returns funding instructions: send USDT on **TON** to the
address it prints, with the **transfer comment (memo) set to your API key**. Your balance is then
debited per call. TON and TRON USDT are different networks — use the address the tool gives you.

## License

MIT
