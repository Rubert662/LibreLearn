#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { unwrapAndAuditCourse } from './pack.js';

const targetDir = path.resolve(process.argv[2] || 'courses');

if (!fs.existsSync(targetDir)) {
  console.error(`Directory not found: ${targetDir}`);
  process.exit(1);
}

const files = fs
  .readdirSync(targetDir)
  .filter((f) => f.endsWith('.librelearn.json') || f.endsWith('.openlearn.json'))
  .sort();

if (files.length === 0) {
  console.error(`No *.librelearn.json or *.openlearn.json files found in ${targetDir}`);
  process.exit(1);
}

let hasError = false;
console.log(`Validating ${files.length} LibreLearn course(s) in ${targetDir}...\n`);

for (const file of files) {
  const fullPath = path.join(targetDir, file);
  const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const res = unwrapAndAuditCourse(raw);
  if (!res.ok || !res.validation || !res.course) {
    hasError = true;
    console.error(`FAIL  ${file}`);
    console.error(`      ${res.error}`);
    continue;
  }

  const { stats, score, breakdown, warnings } = res.validation;
  console.log(
    `PASS  ${file.padEnd(36)} score=${score}/100 [S:${breakdown.schema} P:${breakdown.pacing} V:${breakdown.variety} C:${breakdown.clarity}] nodes=${stats.nodes} steps=${stats.steps}`
  );
  if (warnings.length > 0) {
    for (const w of warnings) {
      console.log(`      WARN (${w.path}): ${w.message}`);
    }
  }
}

if (hasError) {
  process.exit(1);
}
console.log('\nAll courses passed strict LibreLearn schema & anti-slop validation!');
