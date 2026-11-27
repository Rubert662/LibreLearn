import { OpenLearnCourse, OpenLearnCourseSchema, Step } from './course.js';

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface QualityBreakdown {
  schema: number;
  pacing: number;
  variety: number;
  clarity: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  score: number;
  breakdown: QualityBreakdown;
  stats: {
    units: number;
    nodes: number;
    steps: number;
    stepTypesUsed: string[];
    draftNodes: number;
  };
}

const SLOP_PATTERNS = [
  /\b(todo|tbd|lorem ipsum|placeholder|insert text|example text)\b/i,
  /\boption\s+[a-d]\b/i,
  /\bsample\s+(question|answer|prompt)\b/i,
];

function hasSlopText(text: string | undefined): boolean {
  if (!text) return false;
  return SLOP_PATTERNS.some((re) => re.test(text));
}

function getStepPromptKey(step: Step): string {
  switch (step.type) {
    case 'workout_checkin':
      return step.defaultVariant.name;
    case 'flashcard_concept':
      return step.title;
    case 'dialogue':
      return step.title;
    case 'checklist_lab':
      return step.title;
    default:
      return step.prompt;
  }
}

function auditStep(
  step: Step,
  basePath: string,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  penalties: { clarity: number }
) {
  const promptKey = getStepPromptKey(step);
  if (hasSlopText(promptKey)) {
    warnings.push({
      path: basePath,
      message: `Placeholder/slop phrasing detected in "${promptKey.slice(0, 48)}"`,
    });
    penalties.clarity += 8;
  }

  if ('explanation' in step && typeof step.explanation === 'string') {
    if (step.explanation.trim().length < 18) {
      warnings.push({
        path: `${basePath}.explanation`,
        message: 'Explanation is too brief (<18 chars); explain the "why" clearly so learners retain it.',
      });
      penalties.clarity += 4;
    }
    if (hasSlopText(step.explanation)) {
      warnings.push({
        path: `${basePath}.explanation`,
        message: 'Placeholder phrasing detected in explanation.',
      });
      penalties.clarity += 8;
    }
  }

  if (step.type === 'multiple_choice') {
    const ids = new Set(step.options.map((o) => o.id));
    if (!ids.has(step.correctOptionId)) {
      errors.push({
        path: `${basePath}.correctOptionId`,
        message: `correctOptionId "${step.correctOptionId}" is not in options (${Array.from(ids).join(', ')})`,
      });
    }
  } else if (step.type === 'dialogue') {
    const ids = new Set(step.question.options.map((o) => o.id));
    if (!ids.has(step.question.correctOptionId)) {
      errors.push({
        path: `${basePath}.question.correctOptionId`,
        message: `Dialogue question correctOptionId "${step.question.correctOptionId}" is missing from options`,
      });
    }
  } else if (step.type === 'code_predict') {
    const ids = new Set(step.options.map((o) => o.id));
    if (!ids.has(step.correctOptionId)) {
      errors.push({
        path: `${basePath}.correctOptionId`,
        message: `Code predict correctOptionId "${step.correctOptionId}" is missing from options`,
      });
    }
  } else if (step.type === 'listening') {
    if (step.mode === 'choice') {
      if (!step.options || step.options.length < 2 || !step.correctOptionId) {
        errors.push({
          path: basePath,
          message: 'Listening step in "choice" mode requires options (>=2) and correctOptionId',
        });
      } else if (!step.options.some((o) => o.id === step.correctOptionId)) {
        errors.push({
          path: `${basePath}.correctOptionId`,
          message: `Listening correctOptionId "${step.correctOptionId}" is not in options`,
        });
      }
    } else if (!step.acceptedAnswers || step.acceptedAnswers.length === 0) {
      errors.push({
        path: `${basePath}.acceptedAnswers`,
        message: 'Listening step in "type" mode requires at least 1 acceptedAnswer',
      });
    }
  } else if (step.type === 'fill_blank') {
    if (!step.template.includes('___')) {
      warnings.push({
        path: `${basePath}.template`,
        message: 'fill_blank template should include "___" so the blank renders inline cleanly',
      });
      penalties.clarity += 4;
    }
  } else if (step.type === 'reorder') {
    const itemIds = new Set(step.items.map((i) => i.id));
    if (step.correctOrder.length !== step.items.length) {
      errors.push({
        path: `${basePath}.correctOrder`,
        message: `correctOrder length (${step.correctOrder.length}) must match items length (${step.items.length})`,
      });
    }
    for (const id of step.correctOrder) {
      if (!itemIds.has(id)) {
        errors.push({
          path: `${basePath}.correctOrder`,
          message: `correctOrder references unknown item id "${id}"`,
        });
      }
    }
  } else if (step.type === 'word_bank') {
    if (step.distractors.length < 1) {
      warnings.push({
        path: `${basePath}.distractors`,
        message: 'Adding 2–4 distractors makes word_bank much more engaging',
      });
      penalties.clarity += 3;
    }
  }
}

export function validateCourse(input: unknown): ValidationResult {
  const parsed = OpenLearnCourseSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
      warnings: [],
      score: 0,
      breakdown: { schema: 0, pacing: 0, variety: 0, clarity: 0 },
      stats: {
        units: 0,
        nodes: 0,
        steps: 0,
        stepTypesUsed: [],
        draftNodes: 0,
      },
    };
  }

  const course: OpenLearnCourse = parsed.data;
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const penalties = { pacing: 0, variety: 0, clarity: 0 };

  const unitIds = new Set<string>();
  const nodeIds = new Set<string>();
  const stepTypes = new Set<string>();

  let totalNodes = 0;
  let totalSteps = 0;
  let draftNodes = 0;
  let languageGlossaryHits = 0;

  if (course.guide.length < 2) {
    warnings.push({
      path: 'guide',
      message: 'Course guide has fewer than 2 tips; 3–4 practical tips help learners succeed.',
    });
    penalties.clarity += 5;
  }

  course.units.forEach((unit, uIdx) => {
    const uPath = `units[${uIdx}]`;
    if (unitIds.has(unit.id)) {
      errors.push({ path: `${uPath}.id`, message: `Duplicate unit id "${unit.id}"` });
    }
    unitIds.add(unit.id);

    if (unit.nodes.length === 0) {
      warnings.push({ path: `${uPath}.nodes`, message: `Unit "${unit.title}" currently has 0 nodes` });
      penalties.pacing += 10;
    }

    unit.nodes.forEach((node, nIdx) => {
      totalNodes += 1;
      const nPath = `${uPath}.nodes[${nIdx}]`;
      if (nodeIds.has(node.id)) {
        errors.push({ path: `${nPath}.id`, message: `Duplicate node id "${node.id}"` });
      }
      nodeIds.add(node.id);

      if (node.status === 'draft' || node.steps.length === 0) {
        draftNodes += 1;
        warnings.push({
          path: nPath,
          message: `Node "${node.title}" is still a draft (${node.steps.length} steps)`,
        });
        penalties.pacing += 12;
        return;
      }

      if (node.steps.length < 3) {
        warnings.push({
          path: `${nPath}.steps`,
          message: `Node "${node.title}" only has ${node.steps.length} steps; aim for 3–6 varied steps per node.`,
        });
        penalties.pacing += 8;
      }

      const isPureWorkout = node.steps.every((s) => s.type === 'workout_checkin');
      const hasTeachingStep = node.steps.some(
        (s) => s.type === 'flashcard_concept' || s.type === 'dialogue'
      );

      if (node.type === 'lesson' && !isPureWorkout && !hasTeachingStep) {
        warnings.push({
          path: `${nPath}.steps`,
          message: `Lesson "${node.title}" quizzes without teaching first — add a flashcard_concept or dialogue step before testing.`,
        });
        penalties.pacing += 6;
      }

      const nodeStepTypes = new Set<string>();
      const stepIds = new Set<string>();
      const seenPrompts = new Set<string>();
      let consecutiveSameType = 1;

      node.steps.forEach((step, sIdx) => {
        totalSteps += 1;
        stepTypes.add(step.type);
        nodeStepTypes.add(step.type);
        const sPath = `${nPath}.steps[${sIdx}]`;

        if (stepIds.has(step.id)) {
          errors.push({ path: `${sPath}.id`, message: `Duplicate step id "${step.id}" inside node "${node.id}"` });
        }
        stepIds.add(step.id);

        if ('glossary' in step && step.glossary && Object.keys(step.glossary).length > 0) {
          languageGlossaryHits += 1;
        }

        const pKey = getStepPromptKey(step).trim().toLowerCase();
        if (seenPrompts.has(pKey)) {
          warnings.push({
            path: sPath,
            message: `Duplicate prompt "${getStepPromptKey(step)}" inside node "${node.title}".`,
          });
          penalties.variety += 5;
        }
        seenPrompts.add(pKey);

        if (sIdx > 0 && node.steps[sIdx - 1].type === step.type && step.type !== 'workout_checkin') {
          consecutiveSameType += 1;
          if (consecutiveSameType >= 3) {
            warnings.push({
              path: sPath,
              message: `3+ consecutive "${step.type}" steps in "${node.title}"; interleave step UIs for better pacing.`,
            });
            penalties.variety += 6;
          }
        } else {
          consecutiveSameType = 1;
        }

        auditStep(step, sPath, errors, warnings, penalties);
      });

      if (
        node.steps.length >= 3 &&
        nodeStepTypes.size === 1 &&
        !nodeStepTypes.has('workout_checkin')
      ) {
        warnings.push({
          path: `${nPath}.steps`,
          message: `Node "${node.title}" uses only "${Array.from(nodeStepTypes)[0]}"; mixing 2–4 step types boosts retention.`,
        });
        penalties.variety += 7;
      }
    });
  });

  if (course.topic === 'languages' && languageGlossaryHits === 0) {
    warnings.push({
      path: 'units',
      message: 'Language course has no hover `glossary` word hints — add word translations so learners can hover/tap words.',
    });
    penalties.clarity += 8;
  }

  const schemaScore = errors.length === 0 ? 100 : Math.max(0, 100 - errors.length * 25);
  const pacingScore = Math.max(0, 100 - penalties.pacing);
  const varietyBase = totalNodes > 0 && stepTypes.size >= 3 ? 100 : totalNodes > 0 && stepTypes.size === 1 ? 82 : 94;
  const varietyScore = Math.max(0, Math.min(100, varietyBase - penalties.variety));
  const clarityScore = Math.max(0, 100 - penalties.clarity);

  const weighted = Math.round(
    schemaScore * 0.35 + pacingScore * 0.25 + varietyScore * 0.2 + clarityScore * 0.2
  );
  const score = errors.length > 0 ? Math.min(60, weighted) : weighted;

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    score,
    breakdown: {
      schema: schemaScore,
      pacing: pacingScore,
      variety: varietyScore,
      clarity: clarityScore,
    },
    stats: {
      units: course.units.length,
      nodes: totalNodes,
      steps: totalSteps,
      stepTypesUsed: Array.from(stepTypes),
      draftNodes,
    },
  };
}
