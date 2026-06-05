import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AuditTrail } from "../src/audit.js";

describe("AuditTrail", () => {
  it("records workflow start and end", () => {
    const t = new AuditTrail();
    t.workflowStart({ workflowId: "w1", name: "test", nodeCount: 3 });
    t.workflowEnd({ workflowId: "w1", status: "completed", elapsedMs: 150 });
    const entries = t.query({ workflowId: "w1" });
    assert.equal(entries.length, 2);
    assert.equal(entries[0].type, "workflow.start");
    assert.equal(entries[1].type, "workflow.end");
  });

  it("records node executions", () => {
    const t = new AuditTrail();
    t.nodeStart({ workflowId: "w1", nodeId: "a", agent: "researcher" });
    t.nodeEnd({ workflowId: "w1", nodeId: "a", agent: "researcher", status: "completed", inputHash: "abc", outputHash: "def", elapsedMs: 42 });
    assert.equal(t.query({ workflowId: "w1" }).length, 2);
  });

  it("records communications", () => {
    const t = new AuditTrail();
    t.communication({ workflowId: "w1", from: "a", to: "b", payloadSizeBytes: 1024 });
    assert.equal(t.query({ type: "agent" }).length, 1);
  });

  it("records approval events", () => {
    const t = new AuditTrail();
    t.approvalRequested({ workflowId: "w1", nodeId: "deploy", message: "Deploy?", timeoutSeconds: 300 });
    t.approvalDecided({ workflowId: "w1", nodeId: "deploy", decision: "approved", decidedBy: "alice" });
    assert.equal(t.query({ workflowId: "w1" }).length, 2);
  });

  it("exports JSONL", () => {
    const t = new AuditTrail();
    t.workflowStart({ workflowId: "w1", name: "test", nodeCount: 1 });
    const jsonl = t.exportJSONL({ workflowId: "w1" });
    assert.ok(jsonl.startsWith("{"));
    assert.ok(jsonl.includes("workflow.start"));
  });
});
