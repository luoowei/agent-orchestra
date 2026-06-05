# agent-orchestra Implementation Plan

> **For agentic workers:** Use superpowers:subagent-driven-development or superpowers:executing-plans.

**Goal:** Build a federated multi-agent orchestration platform with visual DAG canvas, A2A 1.0 + MCP support.

**Architecture:** Visual Canvas (React) + Orchestration Engine (Node.js) + A2A 1.0 Protocol Layer + Audit.

**Tech Stack:** React (canvas), Node.js 20+ (engine), A2A 1.0 SDK, MCP SDK. AGPL-3.0.

---

### Task 1: Orchestration Engine

- [x] Agent Card registry: register, discover, filter by skill
- [x] DAG validation: node/edge integrity, cycle detection
- [x] Topological sort for workflow execution
- [x] Workflow definition with nodes, edges, and pattern types
- [x] Built-in patterns: sequential, parallel, loop, fan-out, conditional

### Task 2: A2A Protocol Integration

- [ ] A2A 1.0 client/server implementation
- [ ] Agent Card auto-discovery via .well-known/agent-card.json
- [ ] JSON-RPC 2.0 transport over HTTP
- [ ] Task lifecycle management: SUBMITTED -> WORKING -> COMPLETED

### Task 3: Visual Canvas UI

- [ ] React Flow-based DAG canvas for agent composition
- [ ] Drag agents from registry, connect outputs -> inputs
- [ ] Real-time execution progress visualization
- [ ] Conditional branching UI (if/else nodes)

### Task 4: Context Sharing

- [ ] Structured context passing between agents (not clipboard copying)
- [ ] Shared memory pool for multi-agent collaboration
- [ ] Context compaction for long-running workflows

### Task 5: Governance

- [ ] Human approval gates for destructive operations
- [ ] Full audit trail per agent action with attribution
- [ ] Team workspace + RBAC

### Task 6: Release Assets

- [ ] README + README.zh-CN with quick-start
- [ ] GitHub Actions CI
- [ ] Docker Compose for local deployment
- [ ] LAUNCH.md with channel plan
