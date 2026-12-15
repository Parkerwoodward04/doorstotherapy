// Stops the build if a published guide still holds a note for Parker.
// Guides with draft: true are skipped, since they never appear on the live site.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'src/content/guides';
const problems = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const text = readFileSync(join(dir, file), 'utf8');
  const front = text.match(/^---\n([\s\S]*?)\n---/);
  const isDraft = front && /^draft:\s*true\s*$/m.test(front[1]);
  if (isDraft) continue;
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (line.includes('[Parker:')) problems.push(`${file}:${i + 1}: ${line.trim().slice(0, 80)}`);
  });
}
if (problems.length) {
  console.error('These published guides still have [Parker: ...] notes. Fill them in or delete them before publishing:');
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log('Guide check: no unanswered [Parker: ...] notes in published guides.');
