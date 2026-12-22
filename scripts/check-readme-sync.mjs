import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const FILES = [
  'README.md',
  'README-en.md',
  'README-es.md',
  'README-pt.md',
  'README-hi.md',
];
const INSTALL_COMMAND = 'dsh plugin --profile <name> add dsh-power-loss-split';
const CONFIG_HEADING_RE = /^##\s+(?:Configuration|配置|Configuración|Configuração|कॉन्फ़िगरेशन)\s*$/u;
const HEADER_CELLS = new Set([
  'Key', 'Flag', 'Option', 'Name', 'Setting', 'Field',
  '键', '配置键', '配置项', '参数', '选项', '字段',
  'Clave', 'Chave', 'कुंजी',
]);
const SEPARATOR_ROW_RE = /^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u;

function extractHeadings(markdown) {
  return markdown
    .split(/\r?\n/)
    .filter((line) => /^##\s+/.test(line))
    .map((line) => line.replace(/^##\s+/, '').trim());
}

function extractConfigKeys(markdown) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => CONFIG_HEADING_RE.test(line.trim()));
  if (start === -1) return [];
  const end = lines.findIndex((line, idx) => idx > start && /^##\s+/.test(line.trim()));
  const section = lines.slice(start + 1, end === -1 ? undefined : end);

  const tableKeys = [];
  for (let i = 0; i < section.length; i += 1) {
    const line = section[i].trim();
    if (!line.startsWith('|')) continue;
    if (SEPARATOR_ROW_RE.test(line)) continue;
    const nextLine = section[i + 1]?.trim();
    if (nextLine && SEPARATOR_ROW_RE.test(nextLine)) continue;
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    if (cells.length === 0) continue;
    const rawKey = cells[0].replace(/`/g, '').trim();
    if (!rawKey || HEADER_CELLS.has(rawKey) || /^[\s:-]+$/u.test(rawKey)) continue;
    tableKeys.push(rawKey);
  }
  if (tableKeys.length > 0) return [...new Set(tableKeys)];

  // Fallback for prose-only Configuration sections: extract camelCase backtick keys outside code fences
  const proseKeys = [];
  let inFence = false;
  for (const rawLine of section) {
    const line = rawLine.trim();
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    for (const match of line.matchAll(/`([a-z][a-zA-Z0-9_]+)`/gu)) {
      proseKeys.push(match[1]);
    }
  }
  return [...new Set(proseKeys)];
}

const baseline = readFileSync(join(root, FILES[0]), 'utf8');
const baselineHeadings = extractHeadings(baseline);
const baselineKeys = extractConfigKeys(baseline);

let failed = false;

for (const file of FILES) {
  const content = readFileSync(join(root, file), 'utf8');
  const headings = extractHeadings(content);

  if (headings.length !== baselineHeadings.length) {
    console.error(`[FAIL] ${file}: expected ${baselineHeadings.length} h2 sections, got ${headings.length}`);
    failed = true;
  }
  if (!content.includes(INSTALL_COMMAND)) {
    console.error(`[FAIL] ${file}: missing install command "${INSTALL_COMMAND}"`);
    failed = true;
  }
  for (const key of baselineKeys) {
    if (!content.includes(`\`${key}\``)) {
      console.error(`[FAIL] ${file}: missing config key \`${key}\``);
      failed = true;
    }
  }
}

if (failed) {
  process.exit(1);
}

console.log(`README sync OK across ${FILES.length} files (${baselineHeadings.length} sections, ${baselineKeys.length} config keys).`);
