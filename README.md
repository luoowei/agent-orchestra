# agent-orchestra

Federated multi-agent orchestration platform with visual DAG canvas, built on A2A 1.0 and MCP.

```bash
npx --yes git+https://github.com/luoowei/agent-orchestra.git
```

## Why

V2EX developers report "manually copying context between 4-5 concurrent Claude Code sessions." ROSS Q1 2026: top 5 fastest-growing open-source startups all related to Agent Harness/OS. A2A 1.0 milestone reached 2026 — application layer blank.

## What it does

- Visual DAG canvas: drag agents, connect outputs → inputs, conditional branching
- 5 built-in patterns: Sequential, Parallel, Loop, Fan-Out, Conditional
- Agent Card registry: auto-discover via .well-known/agent-card.json
- Human approval gates for destructive operations
- Full audit trail per agent action

## License

AGPL-3.0
