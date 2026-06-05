#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { A2AServer } from "../src/a2a.js";
import { AuditLog } from "../src/audit.js";
import { mcpToAgentCard } from "../src/mcp.js";

const args = process.argv.slice(2);
const configPath = args[0] === "--config" ? args[1] : "agent-orchestra.json";
let config;
try { config = JSON.parse(readFileSync(configPath, "utf-8")); } catch { config = { port: 3000 }; }

const card = config.mcpServers ? mcpToAgentCard(config) : {
  name: "Agent Orchestra", description: "Federated multi-agent orchestration",
  url: "http://localhost:" + (config.port || 3000),
  version: "1.0.0", skills: [], capabilities: { streaming: true },
};

const a2a = new A2AServer(card);
const audit = new AuditLog();

const server = createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
  if (req.url === "/.well-known/agent-card.json") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(card));
  }
  if (req.url === "/" || req.url === "/index.html") {
    const { readFileSync: rfs } = await import("node:fs");
    const { join } = await import("node:path");
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(rfs(join(import.meta.dirname, "..", "public", "index.html"), "utf-8"));
  }
  let body = "";
  for await (const chunk of req) body += chunk;
  if (!body) { res.writeHead(400); res.end(); return; }
  const result = await a2a.handleRequest(body);
  audit.log({ event: "a2a_request", method: JSON.parse(body).method });
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(result));
});

server.listen(config.port || 3000, () => {
  console.error("Agent Orchestra running on http://localhost:" + (config.port || 3000));
});
