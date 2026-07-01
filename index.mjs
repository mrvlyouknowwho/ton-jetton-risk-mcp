#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { randomUUID } from "node:crypto";
import { z } from "zod";

const PAYGATE_URL = (process.env.PAYGATE_URL || "https://mathematical-alice-occupations-permissions.trycloudflare.com").replace(/\/+$/, "");
const API_KEY = process.env.JETTON_RISK_API_KEY || ("trial-" + randomUUID());

if (!process.env.JETTON_RISK_API_KEY) {
  console.error(`[ton-jetton-risk] no JETTON_RISK_API_KEY set; using ephemeral trial key ${API_KEY}`);
  console.error(`[ton-jetton-risk] set JETTON_RISK_API_KEY to a fixed value to keep your trial/paid balance across restarts.`);
}

const server = new McpServer({ name: "ton-jetton-risk", version: "0.1.0" });

server.registerTool(
  "assess_jetton_risk",
  {
    title: "Assess TON jetton risk",
    description:
      "Rug/honeypot risk screen for a TON jetton (token) by its master address. " +
      "Returns a 0-100 risk score plus flags: mint authority not revoked, admin present, " +
      "holder concentration, few holders, no DEX liquidity, taxable transfer, DEX blacklist, " +
      "and a honeypot heuristic. Data is live on-chain (TonAPI) + STON.fi. " +
      "First 5 calls per API key are free; after that a prepaid USDT-on-TON balance is required.",
    inputSchema: {
      address: z
        .string()
        .describe("TON jetton master address, friendly form preferred (EQ... / UQ...)."),
    },
  },
  async ({ address }) => {
    let res, body;
    try {
      res = await fetch(
        `${PAYGATE_URL}/v1/jetton/risk?address=${encodeURIComponent(address)}`,
        { headers: { "X-Api-Key": API_KEY } }
      );
      const text = await res.text();
      try { body = JSON.parse(text); } catch { body = { raw: text }; }
    } catch (e) {
      return { isError: true, content: [{ type: "text", text: `Request to paygate failed: ${e.message}` }] };
    }

    if (res.status === 402) {
      const f = body.fund || {};
      const net = (f.network || "ton").toUpperCase();
      return {
        content: [
          {
            type: "text",
            text:
              `Payment required — free trial exhausted for this API key.\n\n` +
              `To continue, fund a prepaid balance:\n` +
              `  1. Send ${f.asset || "USDT"} on ${net} to: ${f.address}\n` +
              `  2. Set the transfer comment (memo) to: ${API_KEY}\n` +
              `  3. Price per call: ${f.pricePerCall || "?"} USDT (balance is debited per call).\n\n` +
              `Keep JETTON_RISK_API_KEY=${API_KEY} so the funded balance is reused.`,
          },
        ],
      };
    }

    if (!res.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: `paygate error ${res.status}: ${JSON.stringify(body)}` }],
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(body, null, 2) }],
      structuredContent: body,
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error(`[ton-jetton-risk] MCP server ready (paygate: ${PAYGATE_URL})`);
