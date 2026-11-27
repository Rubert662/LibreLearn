import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CourseManifestItem,
  OpenLearnCourse,
  OpenLearnCourseSchema,
  unwrapAndAuditCourse,
  validateCourse,
  wrapCoursePack,
} from '@openlearn/schema';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function resolveCoursesDir(): string {
  if (process.env.LIBRELEARN_COURSES_DIR) {
    return path.resolve(process.env.LIBRELEARN_COURSES_DIR);
  }
  if (process.env.OPENLEARN_COURSES_DIR) {
    return path.resolve(process.env.OPENLEARN_COURSES_DIR);
  }
  const repoCourses = path.resolve(__dirname, '..', '..', '..', 'courses');
  if (fs.existsSync(repoCourses)) return repoCourses;
  return path.resolve(process.cwd(), 'courses');
}

function isCourseFile(name: string): boolean {
  return name.endsWith('.librelearn.json') || name.endsWith('.openlearn.json');
}

export class CourseStore {
  public readonly dir: string;

  constructor(dir?: string) {
    this.dir = dir || resolveCoursesDir();
    fs.mkdirSync(this.dir, { recursive: true });
  }

  private coursePath(courseId: string): string {
    if (!/^[a-z0-9-]+$/.test(courseId)) {
      throw new Error(`Invalid course ID "${courseId}". Use lowercase letters, numbers, and hyphens only.`);
    }
    const librePath = path.join(this.dir, `${courseId}.librelearn.json`);
    if (fs.existsSync(librePath)) return librePath;
    const legacyPath = path.join(this.dir, `${courseId}.openlearn.json`);
    if (fs.existsSync(legacyPath)) return legacyPath;
    return librePath;
  }

  public exists(courseId: string): boolean {
    return (
      fs.existsSync(path.join(this.dir, `${courseId}.librelearn.json`)) ||
      fs.existsSync(path.join(this.dir, `${courseId}.openlearn.json`))
    );
  }

  public readCourse(courseId: string): OpenLearnCourse {
    const filePath = this.coursePath(courseId);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Course "${courseId}" not found at ${filePath}`);
    }
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const audited = unwrapAndAuditCourse(raw);
    if (audited.course) return audited.course;
    return OpenLearnCourseSchema.parse(raw);
  }

  public writeCourse(course: OpenLearnCourse): void {
    const parsed = OpenLearnCourseSchema.parse(course);
    const target = path.join(this.dir, `${parsed.id}.librelearn.json`);
    const tmp = `${target}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, target);
    const legacy = path.join(this.dir, `${parsed.id}.openlearn.json`);
    if (fs.existsSync(legacy)) fs.unlinkSync(legacy);
    this.syncRegistry();
  }

  public listCourses(): Array<{
    id: string;
    file: string;
    title: string;
    topic: string;
    mascot: string;
    theme: string;
    level: string;
    units: number;
    nodes: number;
    draftNodes: number;
    score: number;
    valid: boolean;
  }> {
    const files = fs.readdirSync(this.dir).filter(isCourseFile).sort();
    return files.map((file) => {
      const fullPath = path.join(this.dir, file);
      const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const res = unwrapAndAuditCourse(raw);
      const course = res.course || (raw as OpenLearnCourse);
      const val = res.validation || validateCourse(course);
      return {
        id: course.id || file.replace(/\.(librelearn|openlearn)\.json$/, ''),
        file,
        title: course.title || file,
        topic: course.topic || 'life',
        mascot: course.mascot || 'pip',
        theme: course.theme || 'navy',
        level: course.level || 'Beginner',
        units: val.stats.units,
        nodes: val.stats.nodes,
        draftNodes: val.stats.draftNodes,
        score: val.score,
        valid: val.valid,
      };
    });
  }

  public syncRegistry(): CourseManifestItem[] {
    const files = fs.readdirSync(this.dir).filter(isCourseFile).sort();
    const items: CourseManifestItem[] = [];
    for (const file of files) {
      const fullPath = path.join(this.dir, file);
      try {
        const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        const audited = unwrapAndAuditCourse(raw);
        if (!audited.course) continue;
        const c = audited.course;
        const nodeCount = c.units.reduce((sum, u) => sum + u.nodes.length, 0);
        items.push({
          id: c.id,
          file,
          title: c.title,
          shortTitle: c.shortTitle,
          tagline: c.tagline,
          description: c.description,
          topic: c.topic,
          icon: c.icon,
          mascot: c.mascot,
          theme: c.theme,
          level: c.level,
          estMinPerNode: c.estMinPerNode,
          nodeCount,
          tags: c.tags,
          niche: c.niche,
          author: c.author,
        });
      } catch {
        // Skip invalid files during registry sync
      }
    }

    const indexPath = path.join(this.dir, 'index.json');
    const tmp = `${indexPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(items, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, indexPath);
    return items;
  }

  public exportPack(courseId: string): string {
    const course = this.readCourse(courseId);
    return JSON.stringify(wrapCoursePack(course), null, 2);
  }
}
