export function mcpToAgentCard(mcpConfig) {
  const skills = [];
  for (const [name, server] of Object.entries(mcpConfig.mcpServers || {})) {
    skills.push({
      id: "mcp:" + name,
      name: name,
      description: server.description || ("MCP server: " + server.command),
      tags: ["mcp", "tool"],
      provider: "mcp",
    });
  }
  return {
    name: "Agent Orchestra",
    description: "Federated multi-agent orchestration with MCP support",
    url: "http://localhost:3000",
    version: "1.0.0",
    skills,
    capabilities: { streaming: true },
  };
}
