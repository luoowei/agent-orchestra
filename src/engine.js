/**
 * Orchestration Engine — workflow patterns, DAG validation, agent card registry.
 */
export class OrchestrationEngine {
  constructor() {
    this.agents = new Map(); // agent name -> Agent Card
    this.workflows = new Map(); // workflow id -> DAG definition
  }

  registerAgent(agentCard) {
    if (!agentCard.name) throw new Error("Agent card requires a name");
    this.agents.set(agentCard.name, {
      name: agentCard.name,
      description: agentCard.description || "",
      skills: agentCard.skills || [],
      interfaces: agentCard.supported_interfaces || [],
      registeredAt: new Date().toISOString(),
    });
    return this.agents.get(agentCard.name);
  }

  unregisterAgent(name) { return this.agents.delete(name); }

  discoverAgents(filter = {}) {
    let results = [...this.agents.values()];
    if (filter.skill) results = results.filter(a => a.skills.some(s => s.id === filter.skill || s.name === filter.skill));
    return results;
  }

  defineWorkflow(id, { name, nodes, edges, pattern = "sequential" }) {
    this.validateDAG(nodes, edges);
    this.workflows.set(id, {
      name: name || id,
      nodes: nodes.map(n => ({ id: n.id, agent: n.agent, config: n.config || {} })),
      edges: edges.map(e => ({ from: e.from, to: e.to, condition: e.condition || null })),
      pattern,
      createdAt: new Date().toISOString(),
    });
    return this.workflows.get(id);
  }

  validateDAG(nodes, edges) {
    const nodeIds = new Set(nodes.map(n => n.id));
    for (const e of edges) {
      if (!nodeIds.has(e.from)) throw new Error(`Edge references unknown node: ${e.from}`);
      if (!nodeIds.has(e.to)) throw new Error(`Edge references unknown node: ${e.to}`);
    }
    if (this.detectCycle(nodeIds, edges)) throw new Error("Workflow contains a cycle — DAG required");
  }

  detectCycle(nodeIds, edges) {
    const adj = new Map();
    for (const id of nodeIds) adj.set(id, []);
    for (const e of edges) adj.get(e.from).push(e.to);
    const visited = new Set(), recStack = new Set();
    const dfs = (node) => {
      visited.add(node); recStack.add(node);
      for (const neighbor of adj.get(node)) {
        if (!visited.has(neighbor) && dfs(neighbor)) return true;
        if (recStack.has(neighbor)) return true;
      }
      recStack.delete(node);
      return false;
    };
    for (const id of nodeIds) { if (!visited.has(id) && dfs(id)) return true; }
    return false;
  }

  /**
   * Execute a workflow by topologically sorting nodes and calling an
   * async executor callback for each node in dependency order.
   *
   * @param {string} id - workflow id
   * @param {*} input - initial input to pass to the first node
   * @param {function} executor - async (node, input, ctx) => output
   *   Called for each node with its definition, the passed input, and a context
   *   object { results: Map<nodeId, output>, previousOutput }. Must return the
   *   output that will be fed to downstream nodes.
   * @returns {Promise<{workflowId, results: Map, steps}>}
   */
  async executeWorkflow(id, input, executor) {
    const wf = this.workflows.get(id);
    if (!wf) throw new Error(`Unknown workflow: ${id}`);

    const sorted = this.topologicalSort(wf.nodes, wf.edges);
    const results = new Map();
    let previousOutput = input;

    for (const nodeId of sorted) {
      const node = wf.nodes.find(n => n.id === nodeId);
      const agent = this.agents.get(node.agent);
      if (!agent) throw new Error(`Agent "${node.agent}" not registered for node "${nodeId}"`);

      try {
        const output = await executor(
          { id: nodeId, agent: agent.name, config: node.config },
          previousOutput,
          { results: new Map(results), workflowId: id }
        );
        results.set(nodeId, output);
        previousOutput = output;
      } catch (err) {
        throw new Error(`Execution failed at node "${nodeId}" (agent "${agent.name}"): ${err.message}`);
      }
    }

    return { workflowId: id, results, steps: sorted };
  }

  /**
   * Topological sort returning flat array (backward compatible).
   * Use topologicalSortLevels() for grouped parallel-aware output.
   */
  topologicalSort(nodes, edges) {
    const levels = this.topologicalSortLevels(nodes, edges);
    return levels.flat();
  }

  /**
   * Topological sort returning groups of parallelizable nodes.
   * Each level contains nodes whose dependencies are satisfied.
   * Nodes within a level can execute concurrently.
   */
  topologicalSortLevels(nodes, edges) {
    const adj = new Map();
    const inDegree = new Map();
    for (const n of nodes) { adj.set(n.id, []); inDegree.set(n.id, 0); }
    for (const e of edges) { adj.get(e.from).push(e.to); inDegree.set(e.to, (inDegree.get(e.to) || 0) + 1); }

    let queue = nodes.filter(n => inDegree.get(n.id) === 0).map(n => n.id);
    const levels = [];

    while (queue.length > 0) {
      levels.push([...queue]); // snapshot of current parallel-able nodes
      const nextQueue = [];
      for (const current of queue) {
        for (const neighbor of adj.get(current)) {
          inDegree.set(neighbor, inDegree.get(neighbor) - 1);
          if (inDegree.get(neighbor) === 0) nextQueue.push(neighbor);
        }
      }
      queue = nextQueue;
    }

    return levels;
  }

  listWorkflows() { return [...this.workflows.values()].map(w => ({ id: w.name, pattern: w.pattern, nodes: w.nodes.length, edges: w.edges.length })); }
}
