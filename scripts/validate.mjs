import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');

const MANIFEST_PATHS = [
  'gemini-extension.json',
  'plugin.json',
  '.codex-plugin/plugin.json',
  '.agents/plugins/marketplace.json',
  '.cursor-plugin/plugin.json',
  '.cursor-plugin/marketplace.json',
  '.claude-plugin/plugin.json',
  '.claude-plugin/marketplace.json',
];

const EXPECTED_SKILLS = [
  'cgf-coding-context',
  'cgf-coding-deployment-and-ops',
  'cgf-coding-design',
  'cgf-coding-implementation',
  'cgf-coding-requirements-analysis',
  'cgf-coding-testing-and-review',
  'cgf-coding-workflow',
];

const FORBIDDEN_LEGACY_REFS = [
  'cgf-coding-workflow-core',
  'cgf-coding-design-phase',
  'cgf-coding-code-design',
  'cgf-coding-project-init',
  'project-artifact-layout.md',
  'scenarios.md',
  '改造标记',
  'ESCALATE(requirements-analysis',
];

const COMMON_START = '<!-- cgf-common:start -->';
const COMMON_END = '<!-- cgf-common:end -->';

function getSkillDirs() {
  if (!fs.existsSync(SKILLS_DIR)) {
    throw new Error(`Missing skills directory: ${SKILLS_DIR}`);
  }
  return fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(SKILLS_DIR, name, 'SKILL.md')))
    .sort();
}

function parseFrontmatter(content) {
  const lines = content.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') {
    return null;
  }
  const endIndex = lines.slice(1).findIndex((line) => line.trim() === '---');
  if (endIndex === -1) {
    return null;
  }
  const yamlLines = lines.slice(1, endIndex + 1);
  const data = {};
  for (let i = 0; i < yamlLines.length; i += 1) {
    const rawLine = yamlLines[i];
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      continue;
    }
    const key = trimmed.slice(0, colonIdx).trim();
    let value = trimmed.slice(colonIdx + 1).trim();
    if (/^[|>][+-]?$/.test(value)) {
      const folded = value.startsWith('>');
      const parts = [];
      while (i + 1 < yamlLines.length && /^[ \t]+\S/.test(yamlLines[i + 1])) {
        i += 1;
        parts.push(yamlLines[i].trim());
      }
      value = parts.join(folded ? ' ' : '\n');
    } else {
      const contParts = [value];
      while (i + 1 < yamlLines.length && /^[ \t]+\S/.test(yamlLines[i + 1])) {
        i += 1;
        contParts.push(yamlLines[i].trim());
      }
      value = contParts.join(' ').trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
    }
    data[key] = value;
  }
  return data;
}

function extractCommonBlock(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  const startIdx = normalized.indexOf(COMMON_START);
  const endIdx = normalized.indexOf(COMMON_END);
  if (
    startIdx === -1 ||
    endIdx === -1 ||
    endIdx <= startIdx ||
    normalized.indexOf(COMMON_START, startIdx + COMMON_START.length) !== -1 ||
    normalized.indexOf(COMMON_END, endIdx + COMMON_END.length) !== -1
  ) {
    return null;
  }
  return normalized.slice(startIdx + COMMON_START.length, endIdx).trim();
}

function extractRelativeLinks(markdown) {
  const links = [];
  const regex = /\]\(([^)\s]+)\)/g;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    const rawTarget = match[1];
    if (
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('#')
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split('#')[0];
    if (cleanTarget) {
      links.push(cleanTarget);
    }
  }
  return links;
}

function collectFilesRecursive(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFilesRecursive(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

const MAX_DESCRIPTION_LENGTH = 1024;
const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validateManifests(errors) {
  const versionRecords = [];

  for (const relPath of MANIFEST_PATHS) {
    const fullPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing manifest: ${relPath}`);
      continue;
    }
    const rawText = fs.readFileSync(fullPath, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
      continue;
    }

    for (const legacy of FORBIDDEN_LEGACY_REFS) {
      if (rawText.includes(legacy)) {
        errors.push(`Manifest ${relPath} still references removed identifier "${legacy}".`);
      }
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      errors.push(`Manifest ${relPath} must be a JSON object.`);
      continue;
    }
    if (typeof parsed.name !== 'string' || parsed.name.trim() === '') {
      errors.push(`Manifest ${relPath} is missing a valid "name" field.`);
    }

    if (typeof parsed.version === 'string' && parsed.version.trim() !== '') {
      versionRecords.push({ source: relPath, version: parsed.version.trim() });
    }

    if (relPath === '.agents/plugins/marketplace.json') {
      if (!Array.isArray(parsed.plugins) || parsed.plugins.length === 0) {
        errors.push(`${relPath} must contain a non-empty "plugins" array.`);
      } else {
        for (const item of parsed.plugins) {
          if (!item.source || typeof item.source !== 'object') {
            errors.push(`${relPath}: plugin "${item.name}" must have an object "source".`);
          }
        }
      }
    }

    if (relPath === '.cursor-plugin/marketplace.json') {
      if (!Array.isArray(parsed.plugins) || parsed.plugins.length === 0) {
        errors.push(`${relPath} must contain a non-empty "plugins" array.`);
      } else {
        const allowedKeys = new Set(['name', 'source', 'description', 'minClientVersions']);
        for (const item of parsed.plugins) {
          for (const key of Object.keys(item)) {
            if (!allowedKeys.has(key)) {
              errors.push(`${relPath}: unexpected key "${key}" in plugins entry.`);
            }
          }
        }
      }
    }

    if (relPath === '.claude-plugin/marketplace.json' && Array.isArray(parsed.plugins)) {
      for (const item of parsed.plugins) {
        if (typeof item.version === 'string' && item.version.trim() !== '') {
          versionRecords.push({
            source: `${relPath}#plugins[${item.name}]`,
            version: item.version.trim(),
          });
        }
      }
    }
  }

  if (versionRecords.length > 1) {
    const expectedVersion = versionRecords[0].version;
    for (const record of versionRecords.slice(1)) {
      if (record.version !== expectedVersion) {
        errors.push(
          `Manifest version mismatch: ${record.source} has "${record.version}", expected "${expectedVersion}" (from ${versionRecords[0].source}).`
        );
      }
    }
  }
}

function main() {
  const errors = [];

  if (fs.existsSync(path.join(ROOT_DIR, 'common_references'))) {
    errors.push('common_references/ directory must not exist.');
  }
  for (const forbiddenInstructionFile of ['CLAUDE.md', 'GEMINI.md']) {
    if (fs.existsSync(path.join(ROOT_DIR, forbiddenInstructionFile))) {
      errors.push(`Forbidden instruction file "${forbiddenInstructionFile}" must not exist (use root AGENTS.md).`);
    }
  }

  const workflowSkillPath = path.join(SKILLS_DIR, 'cgf-coding-workflow', 'SKILL.md');
  const artifactLayoutPath = path.join(SKILLS_DIR, 'cgf-coding-workflow', 'references', 'artifact-layout.md');
  if (!fs.existsSync(workflowSkillPath)) {
    errors.push('Missing orchestrator skill: skills/cgf-coding-workflow/SKILL.md');
  }
  if (!fs.existsSync(artifactLayoutPath)) {
    errors.push('Missing reference file: skills/cgf-coding-workflow/references/artifact-layout.md');
  }

  const skillDirs = getSkillDirs();
  if (
    skillDirs.length !== EXPECTED_SKILLS.length ||
    skillDirs.some((s, idx) => s !== EXPECTED_SKILLS[idx])
  ) {
    errors.push(
      `Expected ${EXPECTED_SKILLS.length} skills [${EXPECTED_SKILLS.join(', ')}], found ${skillDirs.length} [${skillDirs.join(', ')}].`
    );
  }

  let referenceCommonBlock = null;
  let referenceCommonSource = null;

  for (const skill of skillDirs) {
    if (!skill.startsWith('cgf-coding-')) {
      errors.push(`skills/${skill}: skill folder name must start with "cgf-coding-".`);
    }
    const skillPath = path.join(SKILLS_DIR, skill);
    const skillMdPath = path.join(skillPath, 'SKILL.md');
    const content = fs.readFileSync(skillMdPath, 'utf8');

    const frontmatter = parseFrontmatter(content);
    if (!frontmatter) {
      errors.push(`skills/${skill}/SKILL.md: missing or malformed YAML frontmatter.`);
    } else {
      if (frontmatter.name !== skill) {
        errors.push(
          `skills/${skill}/SKILL.md: frontmatter name "${frontmatter.name}" does not match folder name "${skill}".`
        );
      }
      if (!SKILL_NAME_PATTERN.test(frontmatter.name || '')) {
        errors.push(
          `skills/${skill}/SKILL.md: frontmatter name "${frontmatter.name}" must match lowercase kebab-case.`
        );
      }
      if (!frontmatter.description || frontmatter.description.trim() === '') {
        errors.push(`skills/${skill}/SKILL.md: frontmatter description must be non-empty.`);
      } else if (frontmatter.description.length > MAX_DESCRIPTION_LENGTH) {
        errors.push(
          `skills/${skill}/SKILL.md: frontmatter description length (${frontmatter.description.length}) exceeds ${MAX_DESCRIPTION_LENGTH} characters.`
        );
      }
    }

    const commonBlock = extractCommonBlock(content);
    if (!commonBlock) {
      errors.push(
        `skills/${skill}/SKILL.md: missing required common conventions block (${COMMON_START} ... ${COMMON_END}).`
      );
    } else if (referenceCommonBlock === null) {
      referenceCommonBlock = commonBlock;
      referenceCommonSource = skill;
    } else if (commonBlock !== referenceCommonBlock) {
      errors.push(
        `skills/${skill}/SKILL.md: common conventions block differs from skills/${referenceCommonSource}/SKILL.md.`
      );
    }

    if (skill !== 'cgf-coding-workflow') {
      if (/\.\.\/cgf-coding-workflow(?:\/|\b)/.test(content)) {
        errors.push(
          `skills/${skill}/SKILL.md: phase skills must not have a relative path dependency on cgf-coding-workflow.`
        );
      }
    }

    if (skill === 'cgf-coding-context') {
      if (frontmatter?.['disable-model-invocation'] === 'true') {
        errors.push(
          'skills/cgf-coding-context/SKILL.md must not set "disable-model-invocation: true" (auto mode needs recon/sync).'
        );
      }
    }

    const allFiles = collectFilesRecursive(skillPath);

    if (skill !== 'cgf-coding-workflow') {
      for (const filePath of allFiles) {
        const base = path.basename(filePath);
        if (base === 'workflow.md' || base === 'project-artifact-layout.md' || base === 'artifact-layout.md') {
          errors.push(`Duplicate shared file found: ${path.relative(ROOT_DIR, filePath)}`);
        }
      }
    }

    for (const filePath of allFiles.filter((f) => f.endsWith('.md'))) {
      const mdContent = fs.readFileSync(filePath, 'utf8');
      const relFile = path.relative(ROOT_DIR, filePath);

      for (const legacy of FORBIDDEN_LEGACY_REFS) {
        if (mdContent.includes(legacy)) {
          errors.push(`${relFile}: contains legacy reference "${legacy}".`);
        }
      }

      if (skill !== 'cgf-coding-workflow' && /\.\.\/cgf-coding-workflow(?:\/|\b)/.test(mdContent)) {
        errors.push(`${relFile}: phase skills must not have a relative path dependency on cgf-coding-workflow.`);
      }

      const mdDir = path.dirname(filePath);
      for (const relLink of extractRelativeLinks(mdContent)) {
        const resolved = path.resolve(mdDir, relLink);
        if (!fs.existsSync(resolved)) {
          errors.push(`${relFile}: broken relative link "${relLink}".`);
        }
      }
    }
  }

  for (const docFile of ['AGENTS.md', 'README.md', '使用说明.html']) {
    const docPath = path.join(ROOT_DIR, docFile);
    if (fs.existsSync(docPath)) {
      const docText = fs.readFileSync(docPath, 'utf8');
      for (const legacy of FORBIDDEN_LEGACY_REFS) {
        if (docText.includes(legacy)) {
          errors.push(`${docFile}: still references legacy identifier "${legacy}".`);
        }
      }
      if (docFile.endsWith('.md')) {
        for (const relLink of extractRelativeLinks(docText)) {
          const resolved = path.resolve(ROOT_DIR, relLink);
          if (!fs.existsSync(resolved)) {
            errors.push(`${docFile}: broken relative link "${relLink}".`);
          }
        }
      }
    }
  }

  validateManifests(errors);

  if (errors.length > 0) {
    console.error('Validation failed with the following error(s):');
    for (const err of errors) {
      console.error(`- ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `All checks passed: ${skillDirs.length} self-contained skill(s) (common header synced) and ${MANIFEST_PATHS.length} manifest(s).`
  );
}

main();
