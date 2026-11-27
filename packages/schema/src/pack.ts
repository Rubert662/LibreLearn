import { CoursePack, CoursePackSchema, OpenLearnCourse, OpenLearnCourseSchema } from './course.js';
import { validateCourse, ValidationResult } from './validator.js';

export function computeDeterministicHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x01000193);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

export function wrapCoursePack(course: OpenLearnCourse): CoursePack {
  const clean = OpenLearnCourseSchema.parse(course);
  const canonical = JSON.stringify(clean);
  return {
    format: 'librelearn-pack',
    schemaVersion: '1.0',
    exportedAt: new Date().toISOString(),
    sha256: computeDeterministicHash(canonical),
    course: clean,
  };
}

export interface UnwrapResult {
  ok: boolean;
  course?: OpenLearnCourse;
  validation?: ValidationResult;
  packMeta?: {
    exportedAt: string;
    hashVerified: boolean;
  };
  error?: string;
}

export function unwrapAndAuditCourse(rawJson: unknown): UnwrapResult {
  if (!rawJson || typeof rawJson !== 'object') {
    return { ok: false, error: 'File does not contain a JSON object.' };
  }

  let candidateCourse: unknown = rawJson;
  let packMeta: { exportedAt: string; hashVerified: boolean } | undefined;

  const maybePack = rawJson as Record<string, unknown>;
  if (
    (maybePack.format === 'librelearn-pack' || maybePack.format === 'openlearn-pack') &&
    maybePack.course
  ) {
    const packParsed = CoursePackSchema.safeParse(rawJson);
    if (!packParsed.success) {
      return {
        ok: false,
        error: `Invalid LibreLearn pack wrapper: ${packParsed.error.issues[0]?.message ?? 'unknown error'}`,
      };
    }
    candidateCourse = packParsed.data.course;
    const expectedHash = computeDeterministicHash(JSON.stringify(packParsed.data.course));
    packMeta = {
      exportedAt: packParsed.data.exportedAt,
      hashVerified: !packParsed.data.sha256 || packParsed.data.sha256 === expectedHash,
    };
  }

  const validation = validateCourse(candidateCourse);
  if (!validation.valid) {
    return {
      ok: false,
      validation,
      packMeta,
      error: validation.errors.map((e) => `${e.path || 'root'}: ${e.message}`).join('; '),
    };
  }

  return {
    ok: true,
    course: OpenLearnCourseSchema.parse(candidateCourse),
    validation,
    packMeta,
  };
}
