#!/usr/bin/env node
const { execSync, spawnSync } = require('child_process');
const fs = require('fs');

process.env.NODE_ENV = 'test';
require('dotenv').config({ path: '.env.test' });

const EXCLUDED_PATTERNS = [
  /\.d\.ts$/,
  /\.types\.ts$/,
  /(^|\/)types\.ts$/,
  /\.(test|spec)\.tsx?$/,
  /(^|\/)__tests__\//,
];

function isMutableSourceFile(filePath) {
  if (!/^src\/.+\.tsx?$/.test(filePath)) return false;
  if (EXCLUDED_PATTERNS.some((pattern) => pattern.test(filePath))) return false;
  return fs.existsSync(filePath);
}

function getChangedFiles() {
  try {
    const out = execSync('git diff --name-only origin/main...HEAD', { encoding: 'utf8' });
    return out
      .split(/\r?\n/)
      .map((line) => line.trim().replace(/\\/g, '/'))
      .filter(Boolean)
      .filter(isMutableSourceFile);
  } catch {
    console.error('Failed to determine changed files');
    process.exit(1);
  }
}

const files = getChangedFiles();
if (files.length === 0) {
  console.log('No eligible production TypeScript files changed – skipping mutation testing.');
  process.exit(0);
}

console.log('Running mutation testing on changed files:', files);
const result = spawnSync('pnpm', ['exec', 'stryker', 'run', '--mutate', files.join(',')], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
