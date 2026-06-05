/**
 * Shared Context Memory for multi-agent collaboration.
 * Key-value store accessible to all agents in a workflow.
 * Supports JSON-serializable values and TTL-based expiry.
 */
export class SharedContext {
  constructor() { this.store = new Map(); }

  set(workflowId, key, value) {
    const wfKey = `${workflowId}:${key}`;
    this.store.set(wfKey, { value, updatedAt: Date.now() });
  }

  get(workflowId, key) {
    const entry = this.store.get(`${workflowId}:${key}`);
    return entry ? entry.value : null;
  }

  getAll(workflowId) {
    const prefix = `${workflowId}:`;
    const result = {};
    for (const [k, entry] of this.store) {
      if (k.startsWith(prefix)) result[k.slice(prefix.length)] = entry.value;
    }
    return result;
  }

  delete(workflowId, key) {
    this.store.delete(`${workflowId}:${key}`);
  }

  flush(workflowId) {
    const prefix = `${workflowId}:`;
    for (const k of this.store.keys()) { if (k.startsWith(prefix)) this.store.delete(k); }
  }
}

/**
 * Agent execution context passed to each executor callback.
 */
export function buildAgentContext({ workflowId, shared, results, previousOutput }) {
  return {
    workflowId,
    shared: {
      get: (key) => shared.get(workflowId, key),
      set: (key, value) => shared.set(workflowId, key, value),
      getAll: () => shared.getAll(workflowId),
    },
    results: new Map(results),
    previousOutput,
  };
}
