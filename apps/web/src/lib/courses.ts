import {
  CourseManifestItem,
  CourseNode,
  OpenLearnCourse,
  unwrapAndAuditCourse,
  wrapCoursePack,
} from '@openlearn/schema';

export interface LoadedCourse extends OpenLearnCourse {
  isCommunity?: boolean;
}

export const COMMUNITY_HUB_BASE = 'https://rubert662.github.io/LibreLearn-Courses';

function resolveCourseUrl(relative: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}${relative.replace(/^\/+/, '')}`;
}

export async function fetchBuiltInCourses(): Promise<LoadedCourse[]> {
  const res = await fetch(resolveCourseUrl('courses/index.json'));
  if (!res.ok) {
    throw new Error(`Failed to load courses/index.json (${res.status})`);
  }
  const manifest = (await res.json()) as CourseManifestItem[];
  const loaded = await Promise.all(
    manifest.map(async (item) => {
      const courseRes = await fetch(resolveCourseUrl(`courses/${item.file}`));
      if (!courseRes.ok) {
        throw new Error(`Failed to load course ${item.file}`);
      }
      const raw = await courseRes.json();
      const audited = unwrapAndAuditCourse(raw);
      if (!audited.ok || !audited.course) {
        throw new Error(`Course ${item.file} failed schema check: ${audited.error}`);
      }
      return { ...audited.course, isCommunity: false };
    })
  );
  return loaded;
}

export async function fetchCommunityHubManifest(): Promise<CourseManifestItem[]> {
  const res = await fetch(`${COMMUNITY_HUB_BASE}/index.json`);
  if (!res.ok) {
    throw new Error(`Community hub returned HTTP ${res.status}`);
  }
  return (await res.json()) as CourseManifestItem[];
}

export async function fetchCommunityHubCourse(file: string): Promise<OpenLearnCourse> {
  const res = await fetch(`${COMMUNITY_HUB_BASE}/courses/${file}`);
  if (!res.ok) {
    throw new Error(`Failed to download ${file} (${res.status})`);
  }
  const raw = await res.json();
  const audited = unwrapAndAuditCourse(raw);
  if (!audited.ok || !audited.course) {
    throw new Error(audited.error || 'Course failed schema validation');
  }
  return audited.course;
}

export function getAllNodes(course: OpenLearnCourse): Array<CourseNode & { unitId: string; unitTitle: string }> {
  const out: Array<CourseNode & { unitId: string; unitTitle: string }> = [];
  for (const unit of course.units) {
    for (const node of unit.nodes) {
      out.push({ ...node, unitId: unit.id, unitTitle: unit.title });
    }
  }
  return out;
}

export function exportCourseAsDownload(course: OpenLearnCourse) {
  const pack = wrapCoursePack(course);
  const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${course.id}.librelearn.json`;
  a.click();
  URL.revokeObjectURL(url);
}
