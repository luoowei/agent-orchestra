# agent-orchestra Design Specification

## Overview

`agent-orchestra` is an open-source, federated multi-agent orchestration platform. It provides a visual DAG canvas for composing AI agent workflows, shared context memory across agents, human approval gates, and full audit trails. Built on A2A 1.0 (Agent-to-Agent) and MCP (Model Context Protocol) — both under Linux Foundation governance.

## Motivation

V2EX developers report "manually copying context between 4-5 concurrent Claude Code sessions is painful." ROSS Q1 2026: top 5 fastest-growing open-source startups all related to Agent Harness/OS. A2A 1.0 milestone reached 2026 — protocol layer standardized, application layer completely blank. Agent Skills is Q2 2026's #1 new GitHub Trending category.

## Architecture

```
┌─────────────────────────────────────────────┐
│  Visual DAG Canvas (React Flow / tldraw)     │
│  ├─ Drag agents, connect outputs → inputs    │
│  ├─ Conditional branching (if/else/switch)   │
│  └─ Real-time execution visualization        │
├─────────────────────────────────────────────┤
│  Orchestration Engine                        │
│  ├─ Pattern library: Sequential/Parallel/    │
│  │   Loop/Fan-Out/Conditional                │
│  ├─ Context sharing protocol                 │
│  └─ Error recovery + retry                   │
├─────────────────────────────────────────────┤
│  Protocol Layer (A2A 1.0 + MCP)              │
│  ├─ Agent Card registry & discovery          │
│  ├─ A2A client/server for agent-agent comms  │
│  └─ MCP integration for tool access          │
├─────────────────────────────────────────────┤
│  Governance & Audit                           │
│  ├─ Human approval gates for critical ops     │
│  ├─ Full audit trail per agent action         │
│  └─ Team workspace + RBAC                    │
└─────────────────────────────────────────────┘
```

### Key features

- **Visual Canvas**: drag-and-drop agent nodes, connect with typed edges, conditional routing
- **Context Sharing Protocol**: agents pass structured context, not raw clipboard text
- **Agent Card Registry**: auto-discover agents via `/.well-known/agent-card.json`
- **Human-in-the-loop**: approval gates for destructive operations
- **Audit Trail**: every agent-to-agent communication logged with attribution

### Orchestration patterns (built-in)

| Pattern | Behavior | Use Case |
|---------|----------|----------|
| Sequential | A → B → C pipeline | Research → Analysis → Output |
| Parallel | A, B, C simultaneously | Multi-source search |
| Loop | A → Judge → (repeat until pass) | Quality feedback loop |
| Fan-Out/Fan-In | Split → Process N → Merge | Distributed processing |
| Conditional | if/else agent routing | Route by query type |

## Distribution

Docker Compose. Web UI (React). Backend engine (Node.js). A2A-compatible agents can be any language/framework — they just expose an Agent Card at a well-known URL.

## Tech Stack

React (canvas UI), Node.js 20+ (orchestration engine), A2A 1.0 SDK, MCP SDK, Redis (shared memory). PostgreSQL (audit logs).

## License

AGPL-3.0
