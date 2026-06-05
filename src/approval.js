/**
 * Approval Gates -- human-in-the-loop checkpoints for destructive operations.
 */
export class ApprovalGate {
  constructor({ timeout = 3600, onRequest = null } = {}) {
    this.pending = new Map(); // approvalId -> { status, requestedAt, timeout, ... }
    this._onRequest = onRequest;
  }

  /**
   * Request approval. Returns a promise that resolves when decided.
   */
  request({ workflowId, nodeId, message, timeoutSeconds = 3600 }) {
    const id = crypto.randomUUID();
    const timer = setTimeout(() => {
      const p = this.pending.get(id);
      if (p && p.status === "pending") {
        p.status = "timed_out";
      }
    }, timeoutSeconds * 1000);

    this.pending.set(id, {
      id, workflowId, nodeId, message, status: "pending",
      requestedAt: Date.now(), timeout: timeoutSeconds * 1000, timer
    });

    if (this._onRequest) this._onRequest({ id, workflowId, nodeId, message });

    return id;
  }

  /**
   * Decide on an approval. Returns the updated state.
   */
  decide(id, decision, decidedBy = "human", comment = null) {
    const p = this.pending.get(id);
    if (!p) throw new Error(`Unknown approval: ${id}`);
    if (p.status !== "pending") throw new Error(`Approval ${id} already ${p.status}`);

    p.status = decision; // "approved" | "rejected"
    p.decidedBy = decidedBy;
    p.decidedAt = Date.now();
    p.comment = comment;
    clearTimeout(p.timer);

    return p;
  }

  /**
   * Check if an approval is still pending.
   */
  isPending(id) {
    const p = this.pending.get(id);
    return p ? p.status === "pending" : false;
  }

  getStatus(id) {
    return this.pending.get(id) || null;
  }

  listPending(workflowId) {
    return [...this.pending.values()].filter(p =>
      p.status === "pending" && (!workflowId || p.workflowId === workflowId)
    );
  }
}
