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

- [x] A2A 1.0 client/server implementation
- [x] Agent Card auto-discovery via .well-known/agent-card.json
- [x] JSON-RPC 2.0 transport over HTTP
- [x] Task lifecycle management: SUBMITTED -> WORKING -> COMPLETED

### Task 3: Visual Canvas UI

- [x] React Flow-based DAG canvas for agent composition
- [x] Drag agents from registry, connect outputs -> inputs
- [x] Real-time execution progress visualization
- [x] Conditional branching UI (if/else nodes)

### Task 4: Context Sharing

- [x] Structured context passing between agents (not clipboard copying)
- [x] Shared memory pool for multi-agent collaboration
- [x] Context compaction for long-running workflows

### Task 5: Governance

- [x] Human approval gates for destructive operations
- [x] Full audit trail per agent action with attribution
- [x] Team workspace + RBAC

### Task 6: Release Assets

- [x] README + README.zh-CN with quick-start
- [x] GitHub Actions CI
- [x] Docker Compose for local deployment
- [x] LAUNCH.md with channel plan
