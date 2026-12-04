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
  for (const rawLine of yamlLines) {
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
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  return data;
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

function validateManifests(errors) {
  for (const relPath of MANIFEST_PATHS) {
    const fullPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing manifest: ${relPath}`);
      continue;
    }
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
      continue;
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      errors.push(`Manifest ${relPath} must be a JSON object.`);
      continue;
    }
    if (typeof parsed.name !== 'string' || parsed.name.trim() === '') {
      errors.push(`Manifest ${relPath} is missing a valid "name" field.`);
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
  }
}

function main() {
  const errors = [];

  if (fs.existsSync(path.join(ROOT_DIR, 'common_references'))) {
    errors.push('common_references/ directory must not exist; shared rules belong in skills/workflow-core-cgf/.');
  }

  const coreSkillPath = path.join(SKILLS_DIR, 'workflow-core-cgf', 'SKILL.md');
  const coreLayoutPath = path.join(SKILLS_DIR, 'workflow-core-cgf', 'references', 'project-artifact-layout.md');
  if (!fs.existsSync(coreSkillPath)) {
    errors.push('Missing single source file: skills/workflow-core-cgf/SKILL.md');
  }
  if (!fs.existsSync(coreLayoutPath)) {
    errors.push('Missing single source file: skills/workflow-core-cgf/references/project-artifact-layout.md');
  }

  const skillDirs = getSkillDirs();
  if (skillDirs.length !== 8) {
    errors.push(`Expected 8 skills under skills/, found ${skillDirs.length}: ${skillDirs.join(', ')}`);
  }

  for (const skill of skillDirs) {
    if (!skill.endsWith('-cgf')) {
      errors.push(`skills/${skill}: skill folder name must end with "-cgf".`);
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
      if (!frontmatter.description || frontmatter.description.trim() === '') {
        errors.push(`skills/${skill}/SKILL.md: frontmatter description must be non-empty.`);
      }
    }

    if (skill !== 'workflow-core-cgf') {
      for (const filePath of collectFilesRecursive(skillPath)) {
        const base = path.basename(filePath);
        if (base === 'workflow.md' || base === 'project-artifact-layout.md') {
          errors.push(`Duplicate shared file found: ${path.relative(ROOT_DIR, filePath)}`);
        }
      }
    }

    for (const relLink of extractRelativeLinks(content)) {
      const resolved = path.resolve(skillPath, relLink);
      if (!fs.existsSync(resolved)) {
        errors.push(`skills/${skill}/SKILL.md: broken relative link "${relLink}".`);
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
    `All checks passed: ${skillDirs.length} skill(s) (single-source workflow-core-cgf) and ${MANIFEST_PATHS.length} manifest(s).`
  );
}

main();
