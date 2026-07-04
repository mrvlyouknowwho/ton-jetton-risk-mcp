# token-risk MCP (ton-jetton-risk-mcp)

An [MCP](https://modelcontextprotocol.io) server that gives an AI agent tools to
**screen any token for rug-pull / honeypot risk** — live, on-chain, free, no API keys.

Covers three ecosystems:

| tool | chains | what it checks |
|------|--------|----------------|
| `assess_evm_token_risk` | Ethereum, BSC, Base, Arbitrum, Polygon, Optimism, Avalanche | honeypot (static + **live buy/sell simulation** on ETH/BSC/Base), buy/sell tax, owner powers (mint / pause / blacklist / balance change), hidden owner, proxy, open source, DEX liquidity, holder concentration |
| `assess_solana_token_risk` | Solana | mint / freeze authority, balance-mutable, closable accounts, transfer hooks & fees, DEX TVL + top pools, holder concentration; flags `dataSparse` for minutes-old mints |
| `assess_ton_jetton_risk` | TON | mint authority not revoked, admin present, holder concentration, DEX liquidity & blacklist (STON.fi), taxable transfer, honeypot heuristic |

Every tool returns a **0–100 risk score** plus concrete flags and the raw facts
(taxes, holders, liquidity, owner) as structured JSON.

Data sources: GoPlus token_security, honeypot.is v2 simulation, TonAPI, STON.fi —
all live reads, nothing cached, nothing invented.

## Install

No global install — run straight from GitHub with `npx`.

**Claude Desktop / Claude Code** (`claude_desktop_config.json` or `.mcp.json`):

```json
{
  "mcpServers": {
    "token-risk": {
      "command": "npx",
      "args": ["-y", "github:mrvlyouknowwho/ton-jetton-risk-mcp"]
    }
  }
}
```

Works the same in any MCP client (Cursor, Windsurf, VS Code, …).

Optional env: `TONAPI_KEY` — a [tonapi.io](https://tonapi.io) key raises TON rate limits (works fine without).

## Example

> "Is `0x4ed4E862860beD51a9570b96d89aF5E1B0Efefed` on Base safe to buy?"

The agent calls `assess_evm_token_risk` and gets back score `0`, a passing live
sell simulation, taxes `0/0`, open-source contract, deep liquidity — with every
flag it would have raised if any of that were off.

## Related

- HTTP pay-per-call version of the same analyzers (x402, USDC): `https://213-165-37-71.sslip.io/v1/evm/token/risk` · `/v1/jetton/risk` — machine-readable schema at [`/openapi.json`](https://213-165-37-71.sslip.io/openapi.json)
- Web checker (browser, free): https://mrvlyouknowwho.github.io/ruglens/
- Telegram: [@RugLens_bot](https://t.me/RugLens_bot)

## License

MIT
