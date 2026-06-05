/**
 * A2A 1.0 Protocol - Agent-to-Agent JSON-RPC 2.0 over HTTP
 */
export class A2AClient {
  constructor(endpoint) { this.endpoint = endpoint; }
  async send(method, params = {}) {
    const resp = await fetch(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
    });
    const data = await resp.json();
    if (data.error) throw new Error(data.error.message);
    return data.result;
  }
  async getAgentCard() { return this.send("agent/getCard"); }
  async submitTask(task) { return this.send("tasks/send", { id: task.id, message: task.message }); }
  async getTask(id) { return this.send("tasks/get", { id }); }
}

export class A2AServer {
  constructor(agentCard) { this.agentCard = agentCard; this.tasks = new Map(); }
  async handleRequest(body) {
    const msg = JSON.parse(body);
    switch (msg.method) {
      case "agent/getCard": return { jsonrpc: "2.0", id: msg.id, result: this.agentCard };
      case "tasks/send": {
        const task = { id: msg.params.id, status: "SUBMITTED", message: msg.params.message, createdAt: new Date().toISOString() };
        this.tasks.set(task.id, task);
        task.status = "WORKING";
        return { jsonrpc: "2.0", id: msg.id, result: task };
      }
      case "tasks/get": {
        const t = this.tasks.get(msg.params.id);
        return { jsonrpc: "2.0", id: msg.id, result: t || { error: "not_found" } };
      }
      case "tasks/cancel": {
        const t = this.tasks.get(msg.params.id);
        if (t) t.status = "CANCELED";
        return { jsonrpc: "2.0", id: msg.id, result: t || { error: "not_found" } };
      }
      default: return { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: "Method not found" } };
    }
  }
  completeTask(id, result) {
    const t = this.tasks.get(id);
    if (t) { t.status = "COMPLETED"; t.result = result; }
  }
}

export async function discoverAgentCard(baseUrl) {
  try {
    const resp = await fetch(baseUrl + "/.well-known/agent-card.json");
    return resp.ok ? await resp.json() : null;
  } catch { return null; }
}
