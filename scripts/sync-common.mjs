import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const COMMON_DIR = path.join(ROOT_DIR, 'common_references');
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

function getCommonFiles() {
  if (!fs.existsSync(COMMON_DIR)) {
    throw new Error(`Missing common_references directory: ${COMMON_DIR}`);
  }
  return fs
    .readdirSync(COMMON_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();
}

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

function extractReferenceLinks(markdown) {
  const links = [];
  const regex = /\]\((references\/[^)#\s]+)(?:#[^)]*)?\)/g;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    links.push(match[1]);
  }
  return links;
}

function syncCommonFiles() {
  const commonFiles = getCommonFiles();
  const skillDirs = getSkillDirs();

  if (commonFiles.length === 0) {
    throw new Error('No .md files found in common_references/');
  }
  if (skillDirs.length === 0) {
    throw new Error('No skill directories with SKILL.md found in skills/');
  }

  let copiedCount = 0;
  for (const skill of skillDirs) {
    const targetRefsDir = path.join(SKILLS_DIR, skill, 'references');
    fs.mkdirSync(targetRefsDir, { recursive: true });
    for (const fileName of commonFiles) {
      const src = path.join(COMMON_DIR, fileName);
      const dest = path.join(targetRefsDir, fileName);
      fs.copyFileSync(src, dest);
      copiedCount += 1;
    }
  }

  console.log(
    `Synced ${commonFiles.length} common reference file(s) into ${skillDirs.length} skill(s) (${copiedCount} copies).`
  );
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

function checkAll() {
  const errors = [];
  const commonFiles = getCommonFiles();
  const skillDirs = getSkillDirs();

  if (skillDirs.length === 0) {
    errors.push('No skill directories with SKILL.md found in skills/.');
  }

  const commonContents = new Map(
    commonFiles.map((file) => [file, fs.readFileSync(path.join(COMMON_DIR, file))])
  );

  for (const skill of skillDirs) {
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

    if (content.includes('../common_references/')) {
      errors.push(`skills/${skill}/SKILL.md: still contains "../common_references/" link.`);
    }

    for (const fileName of commonFiles) {
      const destPath = path.join(skillPath, 'references', fileName);
      if (!fs.existsSync(destPath)) {
        errors.push(`skills/${skill}/references/${fileName}: missing synced file.`);
        continue;
      }
      const destBuf = fs.readFileSync(destPath);
      if (!destBuf.equals(commonContents.get(fileName))) {
        errors.push(
          `skills/${skill}/references/${fileName}: out of sync with common_references/${fileName}. Run "node scripts/sync-common.mjs".`
        );
      }
    }

    const refLinks = extractReferenceLinks(content);
    for (const relLink of refLinks) {
      const resolved = path.join(skillPath, relLink);
      if (!fs.existsSync(resolved)) {
        errors.push(`skills/${skill}/SKILL.md: broken link "${relLink}".`);
      }
    }
  }

  validateManifests(errors);

  if (errors.length > 0) {
    console.error('Check failed with the following error(s):');
    for (const err of errors) {
      console.error(`- ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `All checks passed: ${skillDirs.length} skill(s), ${commonFiles.length} synced common reference(s), and ${MANIFEST_PATHS.length} manifest(s).`
  );
}

const args = new Set(process.argv.slice(2));
if (args.has('--check')) {
  checkAll();
} else {
  syncCommonFiles();
}
