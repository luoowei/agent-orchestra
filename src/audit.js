/**
 * Audit log with correlation IDs and workflow trace spans.
 */
export class AuditLog {
  log(entry) {
    const record = {
      timestamp: new Date().toISOString(),
      correlationId: entry.correlationId || crypto.randomUUID(),
      ...entry,
    };
    process.stdout.write(JSON.stringify(record) + "\n");
    return record;
  }
  workflowStart(id, nodes) { return this.log({ event: "workflow_start", workflowId: id, nodeCount: nodes.length }); }
  workflowEnd(id, status) { return this.log({ event: "workflow_end", workflowId: id, status }); }
}
