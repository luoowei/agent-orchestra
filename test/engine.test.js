import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OrchestrationEngine } from "../src/engine.js";

describe("OrchestrationEngine", () => {
  it("registers and discovers agents", () => {
    const engine = new OrchestrationEngine();
    engine.registerAgent({ name: "researcher", description: "Searches the web", skills: [{ id: "search" }] });
    engine.registerAgent({ name: "judge", description: "Validates output", skills: [{ id: "evaluate" }] });
    assert.equal(engine.discoverAgents().length, 2);
    assert.equal(engine.discoverAgents({ skill: "search" }).length, 1);
  });

  it("validates DAG without cycles", () => {
    const engine = new OrchestrationEngine();
    const wf = engine.defineWorkflow("wf1", {
      name: "test",
      nodes: [{ id: "a", agent: "researcher" }, { id: "b", agent: "judge" }, { id: "c", agent: "publisher" }],
      edges: [{ from: "a", to: "b" }, { from: "b", to: "c" }]
    });
    assert.equal(wf.nodes.length, 3);
    assert.equal(wf.pattern, "sequential");
  });

  it("rejects cyclic DAG", () => {
    const engine = new OrchestrationEngine();
    assert.throws(() => engine.defineWorkflow("cycle", {
      nodes: [{ id: "a", agent: "x" }, { id: "b", agent: "y" }],
      edges: [{ from: "a", to: "b" }, { from: "b", to: "a" }]
    }));
  });

  it("rejects edges with unknown nodes", () => {
    const engine = new OrchestrationEngine();
    assert.throws(() => engine.defineWorkflow("bad", {
      nodes: [{ id: "a", agent: "x" }],
      edges: [{ from: "a", to: "nonexistent" }]
    }));
  });

  it("produces topological sort", async () => {
    const engine = new OrchestrationEngine();
    engine.registerAgent({ name: "x", skills: [] });
    engine.registerAgent({ name: "y", skills: [] });
    engine.registerAgent({ name: "z", skills: [] });
    engine.defineWorkflow("wf", {
      nodes: [{ id: "a", agent: "x" }, { id: "b", agent: "y" }, { id: "c", agent: "z" }],
      edges: [{ from: "a", to: "b" }, { from: "a", to: "c" }, { from: "b", to: "c" }]
    });
    const result = await engine.executeWorkflow("wf", { query: "test" }, async (_, prev) => prev);
    assert.equal(result.steps.length, 3);
    assert.equal(result.steps[0], "a");
    assert.equal(result.steps[2], "c");
  });

  it("lists workflows", () => {
    const engine = new OrchestrationEngine();
    engine.defineWorkflow("a", { nodes: [{ id: "n1", agent: "x" }], edges: [] });
    assert.equal(engine.listWorkflows().length, 1);
  });
});
