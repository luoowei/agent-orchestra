import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ApprovalGate } from "../src/approval.js";

describe("ApprovalGate", () => {
  it("creates pending approval request", () => {
    const gate = new ApprovalGate();
    const id = gate.request({ workflowId: "w1", nodeId: "deploy", message: "Deploy?" });
    assert.ok(gate.isPending(id));
    assert.equal(gate.getStatus(id).message, "Deploy?");
  });

  it("decides approval", () => {
    const gate = new ApprovalGate();
    const id = gate.request({ workflowId: "w1", nodeId: "deploy", message: "Deploy?" });
    gate.decide(id, "approved", "alice");
    assert.ok(!gate.isPending(id));
    assert.equal(gate.getStatus(id).status, "approved");
  });

  it("rejects approval", () => {
    const gate = new ApprovalGate();
    const id = gate.request({ workflowId: "w1", nodeId: "deploy", message: "Deploy?" });
    gate.decide(id, "rejected", "bob");
    assert.equal(gate.getStatus(id).status, "rejected");
  });

  it("throws on double decide", () => {
    const gate = new ApprovalGate();
    const id = gate.request({ workflowId: "w1", nodeId: "deploy", message: "Deploy?" });
    gate.decide(id, "approved", "alice");
    assert.throws(() => gate.decide(id, "rejected", "bob"));
  });

  it("lists pending approvals by workflow", () => {
    const gate = new ApprovalGate();
    gate.request({ workflowId: "w1", nodeId: "a", message: "M1" });
    gate.request({ workflowId: "w2", nodeId: "b", message: "M2" });
    assert.equal(gate.listPending("w1").length, 1);
    assert.equal(gate.listPending("w2").length, 1);
    assert.equal(gate.listPending().length, 2);
  });

  it("times out implicitly via timer", async () => {
    const gate = new ApprovalGate();
    const id = gate.request({ workflowId: "w1", nodeId: "x", message: "M", timeoutSeconds: 0.05 });
    await new Promise(r => setTimeout(r, 100));
    assert.equal(gate.getStatus(id).status, "timed_out");
  });
});
