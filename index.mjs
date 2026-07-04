#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { assessTon } from "./analyzers/ton.mjs";
import { assessEvm } from "./analyzers/evm.mjs";
import { assessSol } from "./analyzers/sol.mjs";

const server = new McpServer({ name: "token-risk", version: "0.2.0" });

function report(body) {
  return {
    content: [{ type: "text", text: JSON.stringify(body, null, 2) }],
    structuredContent: body,
  };
}

function fail(e) {
  return { isError: true, content: [{ type: "text", text: `analysis failed: ${e.message}` }] };
}

server.registerTool(
  "assess_evm_token_risk",
  {
    title: "Assess EVM token risk (honeypot / rug screen)",
    description:
      "Rug-pull / honeypot risk screen for an ERC-20 token on Ethereum, BSC, Base, Arbitrum, " +
      "Polygon, Optimism or Avalanche. Returns a 0-100 risk score plus flags: honeypot " +
      "(static analysis + live buy/sell simulation on ETH/BSC/Base), buy/sell tax, " +
      "owner powers (mint, pause, blacklist, balance change), hidden owner, proxy, " +
      "open-source status, DEX liquidity and holder concentration. " +
      "Sources: GoPlus token_security + honeypot.is simulation, live on-chain data. Free.",
    inputSchema: {
      chain: z
        .string()
        .describe("Chain: ethereum | bsc | base | arbitrum | polygon | optimism | avalanche (or numeric chain id)."),
      address: z.string().describe("Token contract address (0x-prefixed)."),
    },
  },
  async ({ chain, address }) => {
    try { return report(await assessEvm(chain, address)); } catch (e) { return fail(e); }
  }
);

server.registerTool(
  "assess_solana_token_risk",
  {
    title: "Assess Solana token risk (rug screen)",
    description:
      "Rug-pull risk screen for an SPL token on Solana by mint address. Returns a 0-100 risk " +
      "score plus flags: active mint/freeze authority, balance-mutable authority, closable " +
      "accounts, non-transferable, transfer hooks/fees, DEX liquidity (TVL, top pools) and " +
      "holder concentration. Note: tokens minted minutes ago may return sparse data " +
      "(dataSparse=true) — treat those as unverified, not safe. Source: GoPlus Solana. Free.",
    inputSchema: {
      address: z.string().describe("SPL token mint address (base58)."),
    },
  },
  async ({ address }) => {
    try { return report(await assessSol(address)); } catch (e) { return fail(e); }
  }
);

server.registerTool(
  "assess_ton_jetton_risk",
  {
    title: "Assess TON jetton risk (rug screen)",
    description:
      "Rug-pull / honeypot risk screen for a TON jetton (token) by its master address. " +
      "Returns a 0-100 risk score plus flags: mint authority not revoked, admin present, " +
      "holder concentration, few holders, no DEX liquidity, taxable transfer, DEX blacklist, " +
      "and a honeypot heuristic. Sources: live on-chain reads (TonAPI) + STON.fi. Free.",
    inputSchema: {
      address: z
        .string()
        .describe("TON jetton master address, friendly form preferred (EQ... / UQ...)."),
    },
  },
  async ({ address }) => {
    try { return report(await assessTon(address)); } catch (e) { return fail(e); }
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("[token-risk] MCP server ready (tools: evm, solana, ton)");
