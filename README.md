# LibreLearn

**Free, open-source, tactile learning paths for literally anything** — languages, targeted muscle training, coding, cooking, music, and hands-on skills. Built as a fast Website, PWA, and Tauri v2 Desktop App with **zero hearts, zero ads, and a 12-UI dynamic JSON engine**.

- **Live Website (GitHub Pages):** https://rubert662.github.io/LibreLearn/
- **Desktop App Downloads (Windows / macOS / Linux):** https://github.com/Rubert662/LibreLearn/releases
- **Community Courses Hub:** https://github.com/Rubert662/LibreLearn-Courses
- **MCP Authoring Guide:** [MCP_GUIDE.md](MCP_GUIDE.md)

---

## Features

- **12 Dynamic Interactive Step UIs**: `workout_checkin`, `flashcard_concept`, `multiple_choice`, `word_bank`, `type_answer`, `match_pairs`, `fill_blank`, `reorder`, `listening`, `dialogue`, `checklist_lab`, and `code_predict`.
- **Hover-to-Translate Word Glosses**: Dotted-underlined vocabulary terms reveal instant definitions on hover or tap.
- **No Hearts, Smart Pacing**: Zero lockouts for mistakes. Fitness & kitchen courses include optional daily recovery guardrails (`<3 nodes/day`) and adaptive rep/time scaling.
- **Appearance & TTS Settings**: Switch between Crisp Light, Soft Slate, and Dark Navy themes; customize layout density, reduced motion, Web Audio SFX volume, and per-language TTS voice/accent & speed.
- **Built-In JSON Quality Inspector**: Paste or drop any `.librelearn.json` pack to inspect its Schema, Pacing, Variety, and Clarity scores before installing.

---

## Run & Build Locally

### Prerequisites
- Node.js 20+
- (Optional, for Desktop App) Rust + Tauri v2 system prerequisites

### Web App
```bash
npm install
npm run build
npm run dev
```
Open http://localhost:5173/

### Validate All Courses (Anti-Slop Check)
```bash
npm run validate:courses
```

### Desktop App (Tauri v2)
```bash
npm install
npm run tauri:build
```
The compiled installer/binary will be generated under `apps/web/src-tauri/target/release/bundle/`.

---

## Self-Hosting the Website

Because LibreLearn compiles into pure static files (`apps/web/dist/`), you can host it anywhere for free:

1. **GitHub Pages** (already configured in `.github/workflows/deploy-pages.yml`):
   - In your GitHub repo go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   - Every push to `main` builds and publishes automatically.
2. **Netlify / Vercel / Cloudflare Pages**:
   - Build command: `npm run build`
   - Publish directory: `apps/web/dist`

---

## Autonomous Course Creation via MCP

Connect **Antigravity**, **Claude Code**, **OpenAI Codex**, **OpenCode**, or **Cursor** using the pre-built configs in [mcp-configs/](mcp-configs/) and instructions in [MCP_GUIDE.md](MCP_GUIDE.md). Agents can run for hours scaffolding units, writing teach-first lessons with hover glossaries, and validating quality scores >= 95/100.

---

## Sharing Community Courses

Anyone (including non-techies!) can share `.librelearn.json` packs safely without a backend server:
1. Export any course from LibreLearn (**Courses → Expand → Export `.librelearn.json`**), or upload a file to [LibreLearn-Courses](https://github.com/Rubert662/LibreLearn-Courses).
2. In LibreLearn, click **Courses → 🌐 Community Hub** or **📁 Import JSON** to validate and install in 1 click.

## Current Roadmap

1. Fix some weird parts of the UI and desloppify some other parts.
2. Add support for more kinds of questions and learning topics.
3. Polish out the bugs
