import { z } from 'zod';

export const MascotIdSchema = z.enum([
  'reppy',
  'pip',
  'byte',
  'cadence',
  'sprout',
  'nova',
]);
export type MascotId = z.infer<typeof MascotIdSchema>;

export const ThemeColorSchema = z.enum([
  'navy',
  'blue',
  'green',
  'orange',
  'rose',
  'purple',
  'teal',
]);
export type ThemeColor = z.infer<typeof ThemeColorSchema>;

export const TopicIdSchema = z.enum([
  'languages',
  'fitness',
  'coding',
  'cooking',
  'music',
  'science',
  'life',
  'art',
]);
export type TopicId = z.infer<typeof TopicIdSchema>;

export const AudioRefSchema = z.object({
  text: z.string().min(1),
  lang: z.string().min(2).max(16),
});
export type AudioRef = z.infer<typeof AudioRefSchema>;

export const GlossarySchema = z.record(z.string(), z.string()).optional();
export type GlossaryMap = Record<string, string>;

export const CourseMechanicsSchema = z.object({
  dailyGuardrail: z
    .object({
      enabled: z.boolean(),
      idealMax: z.number().int().min(1).max(20),
      warnAt: z.number().int().min(1).max(20),
      label: z.string().min(1),
      reason: z.string().min(1),
    })
    .optional(),
  variants: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        icon: z.string().min(1),
        subtitle: z.string().optional(),
      })
    )
    .optional(),
  adaptiveDifficulty: z
    .object({
      enabled: z.boolean(),
      min: z.number().min(0.4).max(1.5),
      max: z.number().min(1.0).max(3.0),
      default: z.number().min(0.5).max(2.0),
    })
    .optional(),
});
export type CourseMechanics = z.infer<typeof CourseMechanicsSchema>;

const VariantExerciseSchema = z.object({
  name: z.string().min(1),
  cues: z.array(z.string().min(1)).min(1),
});

export const WorkoutCheckinStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('workout_checkin'),
  muscle: z.string().min(1),
  mode: z.enum(['reps', 'time']),
  baseVal: z.number().int().min(1).max(600),
  sets: z.number().int().min(1).max(10),
  tempo: z.string().min(1),
  defaultVariant: VariantExerciseSchema,
  variants: z.record(z.string(), VariantExerciseSchema).optional(),
  regression: z.string().min(1),
  coachPrompt: z.string().optional(),
});

export const ChoiceOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  sublabel: z.string().optional(),
  icon: z.string().optional(),
});

export const MultipleChoiceStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('multiple_choice'),
  prompt: z.string().min(1),
  subprompt: z.string().optional(),
  audio: AudioRefSchema.optional(),
  glossary: GlossarySchema,
  options: z.array(ChoiceOptionSchema).min(2).max(6),
  correctOptionId: z.string().min(1),
  explanation: z.string().min(1),
  mascotMood: z.enum(['happy', 'celebrate', 'coach', 'warn', 'chill']).optional(),
});

export const WordBankStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('word_bank'),
  prompt: z.string().min(1),
  sourceText: z.string().min(1),
  audio: AudioRefSchema.optional(),
  glossary: GlossarySchema,
  correctTokens: z.array(z.string().min(1)).min(1),
  acceptedAnswers: z.array(z.string().min(1)).optional(),
  distractors: z.array(z.string().min(1)),
  explanation: z.string().min(1),
});

export const TypeAnswerStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('type_answer'),
  prompt: z.string().min(1),
  sourceText: z.string().optional(),
  placeholder: z.string().optional(),
  audio: AudioRefSchema.optional(),
  glossary: GlossarySchema,
  acceptedAnswers: z.array(z.string().min(1)).min(1),
  caseSensitive: z.boolean().optional(),
  ignoreAccents: z.boolean().optional(),
  hint: z.string().optional(),
  explanation: z.string().min(1),
});

export const MatchPairsStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('match_pairs'),
  prompt: z.string().min(1),
  pairs: z
    .array(
      z.object({
        id: z.string().min(1),
        left: z.string().min(1),
        right: z.string().min(1),
      })
    )
    .min(2)
    .max(8),
  explanation: z.string().optional(),
});

export const FillBlankStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('fill_blank'),
  prompt: z.string().min(1),
  template: z.string().min(3),
  glossary: GlossarySchema,
  choices: z.array(z.string().min(1)).optional(),
  acceptedAnswers: z.array(z.string().min(1)).min(1),
  codeStyle: z.boolean().optional(),
  explanation: z.string().min(1),
});

export const ReorderStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('reorder'),
  prompt: z.string().min(1),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        detail: z.string().optional(),
      })
    )
    .min(2)
    .max(8),
  correctOrder: z.array(z.string().min(1)).min(2),
  explanation: z.string().min(1),
});

export const FlashcardConceptStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('flashcard_concept'),
  badge: z.string().optional(),
  title: z.string().min(1),
  body: z.string().min(1),
  highlight: z.string().optional(),
  audio: AudioRefSchema.optional(),
  glossary: GlossarySchema,
  bullets: z.array(z.string().min(1)).optional(),
  tip: z.string().optional(),
  mascotSpeech: z.string().optional(),
});

export const ListeningStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('listening'),
  prompt: z.string().min(1),
  audio: AudioRefSchema,
  glossary: GlossarySchema,
  mode: z.enum(['choice', 'type']),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
      })
    )
    .optional(),
  correctOptionId: z.string().optional(),
  acceptedAnswers: z.array(z.string().min(1)).optional(),
  transcript: z.string().min(1),
  explanation: z.string().min(1),
});

export const DialogueStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('dialogue'),
  title: z.string().min(1),
  setting: z.string().optional(),
  glossary: GlossarySchema,
  messages: z
    .array(
      z.object({
        speaker: z.string().min(1),
        side: z.enum(['left', 'right']),
        text: z.string().min(1),
        translation: z.string().optional(),
        audio: AudioRefSchema.optional(),
      })
    )
    .min(2),
  question: z.object({
    prompt: z.string().min(1),
    options: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
        })
      )
      .min(2)
      .max(4),
    correctOptionId: z.string().min(1),
    explanation: z.string().min(1),
  }),
});

export const ChecklistLabStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('checklist_lab'),
  title: z.string().min(1),
  intro: z.string().min(1),
  durationSec: z.number().int().min(10).max(3600).optional(),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
        detail: z.string().optional(),
      })
    )
    .min(2),
  reflectionPrompt: z.string().optional(),
  tip: z.string().optional(),
});

export const CodePredictStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('code_predict'),
  prompt: z.string().min(1),
  language: z.string().min(1),
  code: z.string().min(1),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
      })
    )
    .min(2)
    .max(5),
  correctOptionId: z.string().min(1),
  explanation: z.string().min(1),
});

export const StepSchema = z.discriminatedUnion('type', [
  WorkoutCheckinStepSchema,
  MultipleChoiceStepSchema,
  WordBankStepSchema,
  TypeAnswerStepSchema,
  MatchPairsStepSchema,
  FillBlankStepSchema,
  ReorderStepSchema,
  FlashcardConceptStepSchema,
  ListeningStepSchema,
  DialogueStepSchema,
  ChecklistLabStepSchema,
  CodePredictStepSchema,
]);
export type Step = z.infer<typeof StepSchema>;
export type StepType = Step['type'];

export const CourseNodeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  type: z.enum(['lesson', 'practice', 'form', 'story', 'challenge', 'boss']),
  icon: z.string().min(1),
  xp: z.number().int().min(5).max(500),
  estMin: z.number().int().min(1).max(60),
  status: z.enum(['complete', 'draft']).optional(),
  steps: z.array(StepSchema),
});
export type CourseNode = z.infer<typeof CourseNodeSchema>;

export const GuideItemSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
});
export type GuideItem = z.infer<typeof GuideItemSchema>;

export const CourseUnitSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  desc: z.string().min(1),
  guidebook: z.array(GuideItemSchema).optional(),
  nodes: z.array(CourseNodeSchema),
});
export type CourseUnit = z.infer<typeof CourseUnitSchema>;

export const OpenLearnCourseSchema = z.object({
  schemaVersion: z.literal('1.0'),
  id: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, 'Course ID must be lowercase alphanumeric with hyphens'),
  title: z.string().min(2).max(120),
  shortTitle: z.string().min(2).max(40),
  tagline: z.string().min(4).max(200),
  description: z.string().min(8).max(800),
  topic: TopicIdSchema,
  icon: z.string().min(1),
  mascot: MascotIdSchema,
  theme: ThemeColorSchema,
  level: z.enum(['Beginner', 'Intermediate', 'Deep Dive']),
  estMinPerNode: z.number().int().min(1).max(60),
  niche: z.boolean().optional(),
  tags: z.array(z.string().min(1)).min(1).max(8),
  author: z.string().min(1),
  version: z.string().min(1),
  mechanics: CourseMechanicsSchema,
  guide: z.array(GuideItemSchema).min(1),
  units: z.array(CourseUnitSchema).min(1),
});
export type OpenLearnCourse = z.infer<typeof OpenLearnCourseSchema>;

export const CoursePackSchema = z.object({
  format: z.enum(['librelearn-pack', 'openlearn-pack']),
  schemaVersion: z.literal('1.0'),
  exportedAt: z.string(),
  sha256: z.string().optional(),
  course: OpenLearnCourseSchema,
});
export type CoursePack = z.infer<typeof CoursePackSchema>;

export const CourseManifestItemSchema = z.object({
  id: z.string(),
  file: z.string(),
  title: z.string(),
  shortTitle: z.string(),
  tagline: z.string(),
  description: z.string(),
  topic: TopicIdSchema,
  icon: z.string(),
  mascot: MascotIdSchema,
  theme: ThemeColorSchema,
  level: z.enum(['Beginner', 'Intermediate', 'Deep Dive']),
  estMinPerNode: z.number(),
  nodeCount: z.number(),
  tags: z.array(z.string()),
  niche: z.boolean().optional(),
  author: z.string(),
});
export type CourseManifestItem = z.infer<typeof CourseManifestItemSchema>;
