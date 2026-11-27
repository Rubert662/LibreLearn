# LibreLearn MCP Server Guide

The `@openlearn/mcp-server` (`librelearn-course-studio`) lets **any MCP-capable coding agent** autonomously design, scaffold, populate, anti-slop audit, and export complete LibreLearn courses over **hours-long runs** — without touching UI code.

First build the server once from the repo root:

```bash
npm install
npm run build
```

> Replace paths below with the absolute path to your cloned `LibreLearn` folder if running outside the repo root.

---

## Client Setup Snippets

### 1. Antigravity
Copy [mcp-configs/antigravity.json](mcp-configs/antigravity.json) into your Antigravity MCP config (`~/.gemini/antigravity/mcp_config.json`):

```json
{
  "mcpServers": {
    "librelearn": {
      "command": "node",
      "args": ["/ABS/PATH/TO/LibreLearn/packages/mcp-server/dist/index.js"],
      "env": {
        "LIBRELEARN_COURSES_DIR": "/ABS/PATH/TO/LibreLearn/courses"
      }
    }
  }
}
```

### 2. Claude Code
Run one command inside the repo root (or copy [mcp-configs/claude-code.json](mcp-configs/claude-code.json) to `.mcp.json`):

```bash
claude mcp add librelearn -- node /ABS/PATH/TO/LibreLearn/packages/mcp-server/dist/index.js
```

### 3. OpenAI Codex CLI
Add [mcp-configs/codex.toml](mcp-configs/codex.toml) to `~/.codex/config.toml` (or `.codex/config.toml`):

```toml
[mcp_servers.librelearn]
command = "node"
args = ["/ABS/PATH/TO/LibreLearn/packages/mcp-server/dist/index.js"]

[mcp_servers.librelearn.env]
LIBRELEARN_COURSES_DIR = "/ABS/PATH/TO/LibreLearn/courses"
```

### 4. OpenCode
Copy [mcp-configs/opencode.json](mcp-configs/opencode.json) to `opencode.json` in the repo root (or `~/.config/opencode/opencode.json`):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "librelearn": {
      "type": "local",
      "command": ["node", "/ABS/PATH/TO/LibreLearn/packages/mcp-server/dist/index.js"],
      "environment": {
        "LIBRELEARN_COURSES_DIR": "/ABS/PATH/TO/LibreLearn/courses"
      },
      "enabled": true
    }
  }
}
```

### 5. Cursor / Claude Desktop
Copy [mcp-configs/cursor.json](mcp-configs/cursor.json) to `.cursor/mcp.json` or Claude Desktop's `claude_desktop_config.json`.

---

## Anti-Slop Pedagogy & Quality Auditor

`validate_course` evaluates every course across 4 axes (`0–100`):
- **Schema**: Valid Zod types, non-empty prompts, valid option/order IDs.
- **Pacing**: Every `lesson` node teaches first (`flashcard_concept` or `dialogue`) before testing; >= 3 steps per node.
- **Variety**: Interleaves different step UIs (avoids 3+ identical non-workout steps in a row, avoids duplicate prompts).
- **Clarity**: Flags placeholder slop (`TODO`, `Option A`, `Lorem ipsum`), brief explanations (`<18` chars), and missing `glossary` hover hints in language courses.

## Recommended Multi-Hour Agent Loop Prompt

> "Use the `librelearn` MCP server to build a 6-unit, 30-node course on **French A1 Everyday Conversation**. Call `get_schema_reference`, then `scaffold_course_blueprint` with all 30 nodes marked `draft`. Loop calling `get_generation_progress` -> `update_node` with 4–6 varied steps (always starting lesson nodes with `flashcard_concept` + `glossary` word hints and `audio` TTS, followed by `listening`, `word_bank`, `match_pairs`, `fill_blank`, `type_answer`, and unit-ending `dialogue` stories). After every unit, run `validate_course` and fix every warning until the quality score is >= 95/100."
