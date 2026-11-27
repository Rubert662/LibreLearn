# LibreLearn Codemap

> Open-source, Navy Blue, heart-free tactile learning platform (Website + PWA + Tauri v2 Desktop) powered by a dynamic 12-UI JSON schema, hover-to-translate glossaries, configurable TTS, and an anti-slop course-authoring MCP server.

---

## Repository Structure

```
LibreLearn (c:\work\Main\QuickAcess\OpenLearn)/
├── package.json                  # npm workspaces root (`packages/*`, `apps/*`)
├── codemap.md                    # Architecture & file reference
├── README.md                     # Website, Desktop, Self-Hosting, MCP & Community guide
├── MCP_GUIDE.md                  # Multi-client MCP setup + anti-slop authoring guide
├── mcp-configs/                  # Ready-to-use MCP configs for Antigravity, Claude Code, Codex, OpenCode, Cursor
├── .github/workflows/
│   ├── deploy-pages.yml          # GitHub Pages static web deploy (`GITHUB_PAGES=true`)
│   └── release-desktop.yml       # Tauri v2 Windows/macOS/Linux release builds
├── prototypes/                   # Original single-file HTML prototypes
├── courses/                      # Built-in dynamic JSON courses (`*.librelearn.json`) + `index.json`
├── packages/
│   ├── schema/                   # `@openlearn/schema` — Zod schemas, anti-slop validator, pack utilities
│   │   ├── src/course.ts         # 12 Step schemas (with `glossary`), CourseMechanics (no hearts), ThemeColor (`navy`)
│   │   ├── src/validator.ts      # 4-axis anti-slop audit (`schema`, `pacing`, `variety`, `clarity`)
│   │   ├── src/pack.ts           # `librelearn-pack` & legacy `openlearn-pack` wrap/unwrap
│   │   └── src/cli.ts            # CLI validator (`npm run validate:courses`)
│   └── mcp-server/               # `@openlearn/mcp-server` (`librelearn-course-studio`)
│       ├── src/store.ts          # Atomic `.librelearn.json` read/write + `courses/index.json` sync
│       ├── src/reference.ts      # Anti-slop authoring guide + 12 step examples
│       └── src/index.ts          # 19 MCP tools, 4 resources, 3 prompts
└── apps/
    └── web/                      # `@openlearn/web` — React 19 + Vite + Tauri v2 desktop
        ├── vite.config.ts        # Serves `/courses` in dev; bundles `dist/courses`; GH Pages base path
        ├── src/styles/openlearn.css  # Navy Blue design system, Light/Slate/Dark Navy themes, hover glosses
        ├── src/lib/
        │   ├── themes.ts         # Navy brand palette + 6 course themes
        │   ├── sound.ts          # Harmonic marimba/pop/fanfare Web Audio SFX + volume
        │   ├── speech.ts         # Configurable Web Speech TTS (rate + per-language accent voices)
        │   ├── storage.ts        # `localStorage` persistence + UI/TTS settings (zero hearts)
        │   └── courses.ts        # Dynamic `/courses/index.json` + LibreLearn-Courses hub loader
        ├── src/components/
        │   ├── Mascot.tsx        # 6 cohesive SVG mascots
        │   ├── CourseSwitcherDropdown.tsx # Course dropdown next to 🔥 Streak with "+ Add Course"
        │   ├── PathView.tsx      # Slim course header, fixed START pill, winding path, guardrail
        │   ├── RightRail.tsx     # Top strip (dropdown + 🔥 + ⚡), daily guardrail/goal, quests
        │   ├── ExploreView.tsx   # Compact expandable course rows + 🌐 Community Hub
        │   ├── InspectorView.tsx # JSON Quality Checker (4-axis bars) & Curriculum Viewer
        │   ├── LogGuideView.tsx  # Course guidebook + adaptive check-in history
        │   ├── ProfileView.tsx   # Theme/density/motion/SFX & TTS accent settings + pack manager
        │   ├── ImportModal.tsx   # Zero-server `.librelearn.json` file/URL/paste importer + audit
        │   └── lesson/
        │       ├── LessonPlayer.tsx        # Heart-free polymorphic step orchestrator
        │       ├── HoverGlossaryText.tsx   # Dotted-underlined hover/tap word meaning tooltips
        │       ├── WorkoutCheckinStep.tsx  # Exercise timer, effort check-in, adaptive coaching
        │       ├── KnowledgeSteps.tsx      # Flashcard, Multiple Choice, Code Predict, Type, Fill Blank
        │       ├── InteractiveSteps.tsx    # Word Bank, Match Pairs, Reorder, Listening, Dialogue, Checklist Lab
        │       └── StepSharedUI.tsx        # AudioControls + CheckBannerFooter
        └── src-tauri/            # Tauri v2 native desktop shell (`org.librelearn.desktop`)

LibreLearn-Courses (c:\work\Main\QuickAcess\LibreLearn-Courses)/
├── README.md                     # Non-techie 3-step PR submission guide
├── courses/*.librelearn.json     # Validated community courses
├── scripts/validate-and-build.mjs # Schema + anti-slop gate -> builds dist/index.json & static viewer
└── .github/workflows/validate-and-publish.yml # PR check + GitHub Pages deploy
```
