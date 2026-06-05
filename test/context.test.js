import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SharedContext, buildAgentContext } from "../src/context.js";

describe("SharedContext", () => {
  it("stores and retrieves values per workflow", () => {
    const ctx = new SharedContext();
    ctx.set("w1", "key", "value");
    assert.equal(ctx.get("w1", "key"), "value");
    assert.equal(ctx.get("w2", "key"), null);
  });

  it("gets all keys for a workflow", () => {
    const ctx = new SharedContext();
    ctx.set("w1", "a", 1);
    ctx.set("w1", "b", 2);
    const all = ctx.getAll("w1");
    assert.deepEqual(all, { a: 1, b: 2 });
  });

  it("deletes keys", () => {
    const ctx = new SharedContext();
    ctx.set("w1", "x", 1);
    ctx.delete("w1", "x");
    assert.equal(ctx.get("w1", "x"), null);
  });

  it("flushes entire workflow", () => {
    const ctx = new SharedContext();
    ctx.set("w1", "a", 1);
    ctx.set("w1", "b", 2);
    ctx.set("w2", "c", 3);
    ctx.flush("w1");
    assert.deepEqual(ctx.getAll("w1"), {});
    assert.deepEqual(ctx.getAll("w2"), { c: 3 });
  });
});

describe("buildAgentContext", () => {
  it("provides shared read/write and results access", () => {
    const shared = new SharedContext();
    const ctx = buildAgentContext({ workflowId: "w1", shared, results: new Map([["prev", "result"]]), previousOutput: "hello" });
    ctx.shared.set("note", "data");
    assert.equal(ctx.shared.get("note"), "data");
    assert.equal(ctx.results.get("prev"), "result");
    assert.equal(ctx.previousOutput, "hello");
  });
});
