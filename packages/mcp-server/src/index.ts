#!/usr/bin/env node
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  CourseMechanicsSchema,
  CourseNodeSchema,
  GuideItemSchema,
  MascotIdSchema,
  StepSchema,
  ThemeColorSchema,
  TopicIdSchema,
  unwrapAndAuditCourse,
  validateCourse,
} from '@openlearn/schema';
import { CourseStore } from './store.js';
import { AUTHORING_GUIDE, STEP_EXAMPLES } from './reference.js';

const store = new CourseStore();

const server = new McpServer({
  name: 'librelearn-course-studio',
  version: '1.1.0',
});

function jsonText(obj: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(obj, null, 2) }] };
}

server.resource('authoring-guide', 'librelearn://authoring-guide', async (uri) => ({
  contents: [{ uri: uri.href, mimeType: 'text/markdown', text: AUTHORING_GUIDE }],
}));

server.resource('schema-examples', 'librelearn://schema', async (uri) => ({
  contents: [
    {
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(
        {
          mascots: MascotIdSchema.options,
          themes: ThemeColorSchema.options,
          topics: TopicIdSchema.options,
          stepTypes: Object.keys(STEP_EXAMPLES),
          stepExamples: STEP_EXAMPLES,
        },
        null,
        2
      ),
    },
  ],
}));

server.resource('courses-list', 'librelearn://courses', async (uri) => ({
  contents: [
    {
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(store.listCourses(), null, 2),
    },
  ],
}));

server.resource(
  'course-detail',
  new ResourceTemplate('librelearn://course/{id}', { list: undefined }),
  async (uri, { id }) => {
    const courseId = Array.isArray(id) ? id[0] : id;
    const course = store.readCourse(courseId);
    return {
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(course, null, 2),
        },
      ],
    };
  }
);

server.prompt(
  'generate_full_course',
  {
    topic: z.string().describe('Subject to teach, e.g. "French A1", "Guitar Fingerpicking", "Rust Ownership"'),
    targetUnits: z.string().optional().describe('Desired number of units (default 4)'),
    nodesPerUnit: z.string().optional().describe('Desired nodes per unit (default 5)'),
  },
  ({ topic, targetUnits = '4', nodesPerUnit = '5' }) => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `You are building a complete, anti-slop LibreLearn course on "${topic}".
Follow this autonomous loop until 100% of nodes are complete and quality score >= 95:
1. Call \`get_schema_reference\` to inspect the 12 interactive step UIs and glossary format.
2. Call \`scaffold_course_blueprint\` with ${targetUnits} units and ${nodesPerUnit} draft nodes per unit (ending each unit with a 'boss' node).
3. Repeatedly call \`get_generation_progress\` to pick the next incomplete node.
4. For every lesson node, START by teaching (\`flashcard_concept\` or \`dialogue\` with \`glossary\` hover translations and TTS \`audio\`), then include 3–5 varied practice steps (\`multiple_choice\`, \`listening\`, \`word_bank\`, \`match_pairs\`, \`fill_blank\`, \`type_answer\`, \`code_predict\`, \`reorder\`, \`checklist_lab\`, or \`workout_checkin\`).
5. Run \`validate_course\` and fix all warnings across schema, pacing, variety, and clarity until score >= 95/100.`,
        },
      },
    ],
  })
);

server.prompt(
  'expand_unit',
  {
    courseId: z.string().describe('Existing course ID to expand'),
    unitIdea: z.string().describe('Focus of the new unit'),
  },
  ({ courseId, unitIdea }) => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Inspect \`get_course_outline\` for "${courseId}", match its tone, mascot, and mechanics, then add a new unit about "${unitIdea}" using \`add_unit\` and populate 4–5 rich teach-first nodes via \`add_node\`. Verify with \`validate_course\`.`,
        },
      },
    ],
  })
);

server.prompt(
  'audit_and_polish_course',
  { courseId: z.string().describe('Course ID to audit and improve') },
  ({ courseId }) => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Run \`validate_course\` and \`get_generation_progress\` on "${courseId}". Upgrade any draft nodes, quiz-without-teaching lessons, missing hover glossaries, or thin explanations so every node scores >= 95/100.`,
        },
      },
    ],
  })
);

server.tool(
  'get_schema_reference',
  'Returns the LibreLearn dynamic UI schema reference, anti-slop authoring rules, mascots, themes, and JSON examples for all 12 step types.',
  {
    stepType: z.string().optional().describe('Optional specific step type (e.g., word_bank, workout_checkin, code_predict)'),
  },
  async ({ stepType }) => {
    if (stepType) {
      const ex = STEP_EXAMPLES[stepType];
      if (!ex) {
        return jsonText({
          error: `Unknown stepType "${stepType}". Valid types: ${Object.keys(STEP_EXAMPLES).join(', ')}`,
        });
      }
      return jsonText({ stepType, example: ex });
    }
    return jsonText({
      guide: AUTHORING_GUIDE,
      mascots: MascotIdSchema.options,
      themes: ThemeColorSchema.options,
      topics: TopicIdSchema.options,
      stepTypes: Object.keys(STEP_EXAMPLES),
      stepExamples: STEP_EXAMPLES,
    });
  }
);

server.tool(
  'list_courses',
  'Lists all courses currently in the LibreLearn courses directory with unit/node counts, draft counts, and quality scores.',
  {},
  async () => jsonText({ coursesDir: store.dir, courses: store.listCourses() })
);

server.tool(
  'get_course_outline',
  'Returns a compact outline (metadata + units + node summaries without heavy step payloads) so agents can plan efficiently.',
  { courseId: z.string() },
  async ({ courseId }) => {
    const c = store.readCourse(courseId);
    return jsonText({
      id: c.id,
      title: c.title,
      topic: c.topic,
      mascot: c.mascot,
      theme: c.theme,
      level: c.level,
      mechanics: c.mechanics,
      guide: c.guide,
      units: c.units.map((u) => ({
        id: u.id,
        title: u.title,
        desc: u.desc,
        nodes: u.nodes.map((n) => ({
          id: n.id,
          title: n.title,
          type: n.type,
          status: n.status ?? (n.steps.length > 0 ? 'complete' : 'draft'),
          xp: n.xp,
          estMin: n.estMin,
          stepCount: n.steps.length,
          stepTypes: n.steps.map((s) => s.type),
        })),
      })),
    });
  }
);

server.tool(
  'get_node_details',
  'Returns the full JSON payload for a single node inside a course.',
  { courseId: z.string(), nodeId: z.string() },
  async ({ courseId, nodeId }) => {
    const c = store.readCourse(courseId);
    for (const u of c.units) {
      const node = u.nodes.find((n) => n.id === nodeId);
      if (node) return jsonText({ unitId: u.id, unitTitle: u.title, node });
    }
    throw new Error(`Node "${nodeId}" not found in course "${courseId}"`);
  }
);

server.tool(
  'create_course',
  'Creates a brand new starter course file with metadata, mechanics, and guide tips.',
  {
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(2),
    shortTitle: z.string().min(2),
    tagline: z.string().min(4),
    description: z.string().min(8),
    topic: TopicIdSchema,
    icon: z.string().min(1),
    mascot: MascotIdSchema,
    theme: ThemeColorSchema.default('navy'),
    level: z.enum(['Beginner', 'Intermediate', 'Deep Dive']).default('Beginner'),
    estMinPerNode: z.number().int().min(1).max(60).default(6),
    niche: z.boolean().optional(),
    tags: z.array(z.string()).min(1).max(8),
    author: z.string().default('LibreLearn Agent'),
    mechanics: CourseMechanicsSchema.default({}),
    guide: z.array(GuideItemSchema).min(1),
    initialUnitTitle: z.string().default('Unit 1: Foundations'),
    initialUnitDesc: z.string().default('Core skills and interactive practice.'),
  },
  async (args) => {
    if (store.exists(args.id)) {
      throw new Error(`Course "${args.id}" already exists. Use update_course_meta or scaffold_course_blueprint.`);
    }
    const course = {
      schemaVersion: '1.0' as const,
      id: args.id,
      title: args.title,
      shortTitle: args.shortTitle,
      tagline: args.tagline,
      description: args.description,
      topic: args.topic,
      icon: args.icon,
      mascot: args.mascot,
      theme: args.theme,
      level: args.level,
      estMinPerNode: args.estMinPerNode,
      niche: args.niche,
      tags: args.tags,
      author: args.author,
      version: '1.0.0',
      mechanics: args.mechanics,
      guide: args.guide,
      units: [
        {
          id: `${args.id}-u1`,
          title: args.initialUnitTitle,
          desc: args.initialUnitDesc,
          nodes: [],
        },
      ],
    };
    store.writeCourse(course);
    return jsonText({ created: args.id, validation: validateCourse(course) });
  }
);

server.tool(
  'update_course_meta',
  'Updates top-level metadata, mechanics (dailyGuardrail/variants/adaptiveDifficulty), or guide tips of an existing course.',
  {
    courseId: z.string(),
    title: z.string().optional(),
    shortTitle: z.string().optional(),
    tagline: z.string().optional(),
    description: z.string().optional(),
    topic: TopicIdSchema.optional(),
    icon: z.string().optional(),
    mascot: MascotIdSchema.optional(),
    theme: ThemeColorSchema.optional(),
    level: z.enum(['Beginner', 'Intermediate', 'Deep Dive']).optional(),
    estMinPerNode: z.number().int().min(1).max(60).optional(),
    niche: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
    mechanics: CourseMechanicsSchema.optional(),
    guide: z.array(GuideItemSchema).optional(),
  },
  async ({ courseId, ...updates }) => {
    const course = store.readCourse(courseId);
    const merged = {
      ...course,
      ...Object.fromEntries(Object.entries(updates).filter(([, v]) => v !== undefined)),
    };
    store.writeCourse(merged);
    return jsonText({ updated: courseId, validation: validateCourse(merged) });
  }
);

server.tool(
  'scaffold_course_blueprint',
  'Creates a full multi-unit course blueprint with draft nodes so an agent can systematically fill out dozens of nodes over long sessions.',
  {
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(2),
    shortTitle: z.string().min(2),
    tagline: z.string().min(4),
    description: z.string().min(8),
    topic: TopicIdSchema,
    icon: z.string().min(1),
    mascot: MascotIdSchema,
    theme: ThemeColorSchema.default('navy'),
    level: z.enum(['Beginner', 'Intermediate', 'Deep Dive']).default('Beginner'),
    estMinPerNode: z.number().int().min(1).max(60).default(6),
    tags: z.array(z.string()).min(1).max(8),
    author: z.string().default('LibreLearn Agent'),
    mechanics: CourseMechanicsSchema.default({}),
    guide: z.array(GuideItemSchema).min(1),
    units: z
      .array(
        z.object({
          id: z.string().min(1),
          title: z.string().min(1),
          desc: z.string().min(1),
          nodes: z.array(
            z.object({
              id: z.string().min(1),
              title: z.string().min(1),
              type: z.enum(['lesson', 'practice', 'form', 'story', 'challenge', 'boss']).default('lesson'),
              icon: z.string().default('⚡'),
              xp: z.number().int().default(30),
              estMin: z.number().int().default(6),
            })
          ),
        })
      )
      .min(1),
    overwrite: z.boolean().default(false),
  },
  async ({ overwrite, units, ...meta }) => {
    if (store.exists(meta.id) && !overwrite) {
      throw new Error(`Course "${meta.id}" already exists. Pass overwrite: true to replace.`);
    }
    const course = {
      schemaVersion: '1.0' as const,
      ...meta,
      version: '1.0.0',
      units: units.map((u) => ({
        ...u,
        nodes: u.nodes.map((n) => ({
          ...n,
          status: 'draft' as const,
          steps: [],
        })),
      })),
    };
    store.writeCourse(course);
    return jsonText({
      scaffolded: course.id,
      units: course.units.length,
      draftNodes: course.units.reduce((s, u) => s + u.nodes.length, 0),
      nextStep: 'Call get_generation_progress to begin populating draft nodes.',
    });
  }
);

server.tool(
  'add_unit',
  'Appends a new unit to an existing course.',
  {
    courseId: z.string(),
    unitId: z.string().min(1),
    title: z.string().min(1),
    desc: z.string().min(1),
    guidebook: z.array(GuideItemSchema).optional(),
  },
  async ({ courseId, unitId, title, desc, guidebook }) => {
    const course = store.readCourse(courseId);
    if (course.units.some((u) => u.id === unitId)) {
      throw new Error(`Unit "${unitId}" already exists in "${courseId}"`);
    }
    course.units.push({ id: unitId, title, desc, guidebook, nodes: [] });
    store.writeCourse(course);
    return jsonText({ addedUnit: unitId, totalUnits: course.units.length });
  }
);

server.tool(
  'update_unit',
  'Updates title, description, or unit guidebook for an existing unit.',
  {
    courseId: z.string(),
    unitId: z.string(),
    title: z.string().optional(),
    desc: z.string().optional(),
    guidebook: z.array(GuideItemSchema).optional(),
  },
  async ({ courseId, unitId, title, desc, guidebook }) => {
    const course = store.readCourse(courseId);
    const unit = course.units.find((u) => u.id === unitId);
    if (!unit) throw new Error(`Unit "${unitId}" not found`);
    if (title !== undefined) unit.title = title;
    if (desc !== undefined) unit.desc = desc;
    if (guidebook !== undefined) unit.guidebook = guidebook;
    store.writeCourse(course);
    return jsonText({ updatedUnit: unitId });
  }
);

server.tool(
  'add_node',
  'Adds a complete (or draft) node with interactive steps into a target unit.',
  {
    courseId: z.string(),
    unitId: z.string(),
    node: CourseNodeSchema,
  },
  async ({ courseId, unitId, node }) => {
    const course = store.readCourse(courseId);
    const unit = course.units.find((u) => u.id === unitId);
    if (!unit) throw new Error(`Unit "${unitId}" not found in "${courseId}"`);
    if (course.units.some((u) => u.nodes.some((n) => n.id === node.id))) {
      throw new Error(`Node ID "${node.id}" already exists in "${courseId}"`);
    }
    unit.nodes.push(node);
    store.writeCourse(course);
    return jsonText({ addedNode: node.id, validation: validateCourse(course) });
  }
);

server.tool(
  'update_node',
  'Replaces or updates a node (title, type, status, steps, etc.) inside an existing course.',
  {
    courseId: z.string(),
    nodeId: z.string(),
    title: z.string().optional(),
    type: z.enum(['lesson', 'practice', 'form', 'story', 'challenge', 'boss']).optional(),
    icon: z.string().optional(),
    xp: z.number().int().min(5).max(500).optional(),
    estMin: z.number().int().min(1).max(60).optional(),
    status: z.enum(['complete', 'draft']).optional(),
    steps: z.array(StepSchema).optional(),
  },
  async ({ courseId, nodeId, ...patch }) => {
    const course = store.readCourse(courseId);
    for (const unit of course.units) {
      const idx = unit.nodes.findIndex((n) => n.id === nodeId);
      if (idx >= 0) {
        unit.nodes[idx] = {
          ...unit.nodes[idx],
          ...Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)),
        };
        store.writeCourse(course);
        return jsonText({ updatedNode: nodeId, validation: validateCourse(course) });
      }
    }
    throw new Error(`Node "${nodeId}" not found in "${courseId}"`);
  }
);

server.tool(
  'delete_node',
  'Deletes a node from a course.',
  { courseId: z.string(), nodeId: z.string() },
  async ({ courseId, nodeId }) => {
    const course = store.readCourse(courseId);
    for (const unit of course.units) {
      const idx = unit.nodes.findIndex((n) => n.id === nodeId);
      if (idx >= 0) {
        unit.nodes.splice(idx, 1);
        store.writeCourse(course);
        return jsonText({ deletedNode: nodeId });
      }
    }
    throw new Error(`Node "${nodeId}" not found in "${courseId}"`);
  }
);

server.tool(
  'append_steps',
  'Appends one or more interactive steps to an existing node and optionally marks it complete.',
  {
    courseId: z.string(),
    nodeId: z.string(),
    steps: z.array(StepSchema).min(1),
    markComplete: z.boolean().default(true),
  },
  async ({ courseId, nodeId, steps, markComplete }) => {
    const course = store.readCourse(courseId);
    for (const unit of course.units) {
      const node = unit.nodes.find((n) => n.id === nodeId);
      if (node) {
        node.steps.push(...steps);
        if (markComplete) node.status = 'complete';
        store.writeCourse(course);
        return jsonText({
          nodeId,
          totalSteps: node.steps.length,
          validation: validateCourse(course),
        });
      }
    }
    throw new Error(`Node "${nodeId}" not found in "${courseId}"`);
  }
);

server.tool(
  'replace_step',
  'Replaces a single step by stepId inside a node (ideal for surgical fixes during polish loops).',
  {
    courseId: z.string(),
    nodeId: z.string(),
    stepId: z.string(),
    step: StepSchema,
  },
  async ({ courseId, nodeId, stepId, step }) => {
    const course = store.readCourse(courseId);
    for (const unit of course.units) {
      const node = unit.nodes.find((n) => n.id === nodeId);
      if (node) {
        const sIdx = node.steps.findIndex((s) => s.id === stepId);
        if (sIdx < 0) throw new Error(`Step "${stepId}" not found in node "${nodeId}"`);
        node.steps[sIdx] = step;
        store.writeCourse(course);
        return jsonText({ replacedStep: stepId, validation: validateCourse(course) });
      }
    }
    throw new Error(`Node "${nodeId}" not found in "${courseId}"`);
  }
);

server.tool(
  'validate_course',
  'Runs strict Zod schema validation + anti-slop pedagogical quality audit (schema, pacing, variety, clarity) on a course.',
  { courseId: z.string() },
  async ({ courseId }) => {
    const course = store.readCourse(courseId);
    return jsonText({ courseId, ...validateCourse(course) });
  }
);

server.tool(
  'get_generation_progress',
  'Reports completion percentage, draft/thin nodes, anti-slop score breakdown, and recommends the exact next node for a long-running agent to build.',
  { courseId: z.string() },
  async ({ courseId }) => {
    const course = store.readCourse(courseId);
    const val = validateCourse(course);
    const allNodes: Array<{
      unitId: string;
      unitTitle: string;
      nodeId: string;
      title: string;
      type: string;
      status: string;
      stepCount: number;
    }> = [];

    for (const u of course.units) {
      for (const n of u.nodes) {
        const status = n.status === 'draft' || n.steps.length === 0 ? 'draft' : 'complete';
        allNodes.push({
          unitId: u.id,
          unitTitle: u.title,
          nodeId: n.id,
          title: n.title,
          type: n.type,
          status,
          stepCount: n.steps.length,
        });
      }
    }

    const draftNodes = allNodes.filter((n) => n.status === 'draft');
    const thinNodes = allNodes.filter((n) => n.status === 'complete' && n.stepCount < 3);
    const completeCount = allNodes.length - draftNodes.length;
    const pct = allNodes.length === 0 ? 0 : Math.round((completeCount / allNodes.length) * 100);

    return jsonText({
      courseId,
      percentComplete: pct,
      totalNodes: allNodes.length,
      completeNodes: completeCount,
      draftNodesCount: draftNodes.length,
      thinNodesCount: thinNodes.length,
      qualityScore: val.score,
      breakdown: val.breakdown,
      nextRecommendedNode: draftNodes[0] || thinNodes[0] || null,
      warnings: val.warnings.slice(0, 12),
    });
  }
);

server.tool(
  'export_course_pack',
  'Exports a validated, hash-checked .librelearn.json community pack string for sharing.',
  { courseId: z.string() },
  async ({ courseId }) => jsonText({ packJson: store.exportPack(courseId) })
);

server.tool(
  'import_course_pack',
  'Validates and imports a raw LibreLearn course JSON or .librelearn.json pack into the local courses directory.',
  {
    packJson: z.string().describe('Raw JSON string of a LibreLearn course or pack'),
    overwrite: z.boolean().default(false),
  },
  async ({ packJson, overwrite }) => {
    const raw = JSON.parse(packJson);
    const res = unwrapAndAuditCourse(raw);
    if (!res.ok || !res.course) {
      throw new Error(`Invalid course pack: ${res.error}`);
    }
    if (store.exists(res.course.id) && !overwrite) {
      throw new Error(`Course "${res.course.id}" already exists. Pass overwrite: true to replace.`);
    }
    store.writeCourse(res.course);
    return jsonText({ imported: res.course.id, validation: res.validation });
  }
);

server.tool(
  'sync_app_registry',
  'Rebuilds courses/index.json from all valid *.librelearn.json files so the web & desktop apps immediately list every course.',
  {},
  async () => {
    const items = store.syncRegistry();
    return jsonText({ synced: items.length, ids: items.map((i) => i.id) });
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('LibreLearn MCP server failed:', err);
  process.exit(1);
});
