/**
 * Audit Trail -- immutable append-only log for multi-agent workflows.
 * JSONL output for SIEM integration (Splunk, Elasticsearch).
 */
export class AuditTrail {
  constructor({ output = "stdout" } = {}) {
    this.output = output;
    this.entries = [];
  }

  workflowStart({ workflowId, name, nodeCount }) {
    return this._log({ type: "workflow.start", workflowId, name, nodeCount });
  }

  workflowEnd({ workflowId, status, elapsedMs, error = null }) {
    return this._log({ type: "workflow.end", workflowId, status: status || "completed", elapsedMs, error });
  }

  nodeStart({ workflowId, nodeId, agent }) {
    return this._log({ type: "node.start", workflowId, nodeId, agent });
  }

  nodeEnd({ workflowId, nodeId, agent, status, inputHash = null, outputHash = null, elapsedMs = 0, error = null }) {
    return this._log({ type: "node.end", workflowId, nodeId, agent, status, inputHash, outputHash, elapsedMs, error });
  }

  communication({ workflowId, from, to, payloadSizeBytes }) {
    return this._log({ type: "agent.communication", workflowId, from, to, payloadSizeBytes });
  }

  approvalRequested({ workflowId, nodeId, message, timeoutSeconds }) {
    return this._log({ type: "approval.requested", workflowId, nodeId, message, timeoutSeconds });
  }

  approvalDecided({ workflowId, nodeId, decision, decidedBy, comment = null }) {
    return this._log({ type: "approval.decided", workflowId, nodeId, decision, decidedBy, comment });
  }

  query({ workflowId, type, since } = {}) {
    return this.entries.filter(e => {
      if (workflowId && e.workflowId !== workflowId) return false;
      if (type && !e.type.startsWith(type)) return false;
      if (since) return new Date(e.timestamp) >= new Date(since);
      return true;
    });
  }

  exportJSONL({ workflowId, type } = {}) {
    return this.query({ workflowId, type }).map(e => JSON.stringify(e)).join("\n");
  }

  _log(entry) {
    const record = { ...entry, timestamp: new Date().toISOString(), correlationId: crypto.randomUUID() };
    this.entries.push(record);
    if (this.output === "stdout") process.stdout.write(JSON.stringify(record) + "\n");
    return record;
  }
}
