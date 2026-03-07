# Autothropic

<p align="center">
  <img src="https://raw.githubusercontent.com/mtvadam/autothropic-no-fork/main/autothropic.png" alt="Autothropic" width="120" />
</p>

<p align="center">
  <strong>Multi-agent IDE for Claude Code</strong>
</p>

<p align="center">
  Spawn, orchestrate, and visually debug teams of Claude agents from a single workspace.
</p>

<p align="center">
  <a href="https://autothropic.com">Website</a> &middot;
  <a href="https://x.com/autothropic">X (Twitter)</a> &middot;
  <a href="https://www.mediafire.com/file/b4u5d896kecdshb/Autothropic_macOS.zip/file">Download macOS</a> &middot;
  <a href="https://www.mediafire.com/file/jn3ho11yxgflumi/Autothropic_win32-x64.zip/file">Download Windows</a>
</p>

---

## What is Autothropic?

Autothropic is a desktop IDE built on VS Code that lets you run multiple Claude Code agents simultaneously, connect them in visual topologies, and watch them collaborate in real time.

Instead of juggling 5+ terminals and manually copying context between agents, you get one window with full visibility into what every agent sees and produces.

## Key Features

- **Multi-agent terminals** — Spawn Claude agents like terminal tabs. Assign roles (Leader, Builder, Reviewer, Tester, Architect) each with tuned system prompts. Color-coded with live status.

- **Visual agent graph** — Drag-and-drop topology editor. Connect agents with conditional edges — forward all output, only code changes, errors, or summaries. Watch data pulse between nodes in real time.

- **Topology presets** — Deploy pre-built multi-agent teams in one click: Pipeline, Star, Review Loop, Fan-out/Fan-in, or build your own from scratch.

- **Built-in live preview** — See what your agents are building instantly. Device-emulated Chromium preview with screenshot capture and send-to-agent for visual feedback.

- **MCP server integration** — Built-in orchestration MCP server that agents use to communicate, read messages, and send responses to downstream agents.

## How It Works

1. **Define your agents** — Assign roles and system prompts to each agent.
2. **Connect the graph** — Drag edges between agents and set forwarding conditions.
3. **Watch them work** — Live output streaming, visual debugging, and real-time agent status.

## Requirements

- Claude Code CLI installed
- Active Anthropic API key or Claude Max subscription with Claude Code enabled

## Tech Stack

- Built on [VS Code](https://github.com/microsoft/vscode) (Code - OSS)
- [Electron](https://electronjs.org/) desktop runtime
- Custom extensions for agent management, graph visualization, and live preview

## Download

| Platform | Link |
|----------|------|
| macOS | [Download](https://www.mediafire.com/file/b4u5d896kecdshb/Autothropic_macOS.zip/file) |
| Windows | [Download](https://www.mediafire.com/file/jn3ho11yxgflumi/Autothropic_win32-x64.zip/file) |
| Linux | Coming soon |

Free to download. Works with Claude Code plans (Pro, Max).

## License

Copyright (c) Autothropic. All rights reserved.

Licensed under the [MIT](LICENSE.txt) license.
