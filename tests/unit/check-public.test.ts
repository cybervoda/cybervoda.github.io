import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, expect, test } from 'vitest';

// scripts/check-public.sh runs in a throwaway git repo, never against this one, so the suite does not depend on a
// .personal-words file here. The words used are made up.
const SCRIPT = fileURLToPath(new URL('../../scripts/check-public.sh', import.meta.url));

let repo = '';

function git(...args: string[]) {
  const r = spawnSync('git', args, { cwd: repo, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
}

function check(env: Record<string, string> = {}) {
  const { CI: _, ...base } = process.env;
  const r = spawnSync('sh', [SCRIPT], { cwd: repo, encoding: 'utf8', env: { ...base, ...env } });
  return { code: r.status, out: r.stdout + r.stderr };
}

function commit(file: string, text: string, message = 'add') {
  writeFileSync(join(repo, file), text);
  git('add', file);
  git('-c', 'user.name=someone', '-c', 'user.email=someone@example.com', 'commit', '-q', '-m', message);
}

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'cv-check-public-'));
  git('init', '-q');
});

afterEach(() => {
  rmSync(repo, { recursive: true, force: true });
});

test('fails without .personal-words outside CI', () => {
  commit('a.txt', 'hello');
  const r = check();
  expect(r.code).not.toBe(0);
  expect(r.out).toContain('.personal-words');
});

test('passes with a notice without .personal-words in CI', () => {
  commit('a.txt', 'hello');
  const r = check({ CI: '1' });
  expect(r.code).toBe(0);
  expect(r.out).toContain('no .personal-words');
});

test('passes when no word is found', () => {
  commit('a.txt', 'hello');
  writeFileSync(join(repo, '.personal-words'), 'zebrafish\n');
  expect(check().code).toBe(0);
});

test('fails on a word in a tracked file or a commit message, and never prints the word', () => {
  commit('a.txt', 'hello\nmy zebrafish\n');
  commit('b.txt', 'clean', 'about Zebrafish');
  writeFileSync(join(repo, '.personal-words'), '# a comment\nzebrafish\n');
  const r = check();
  expect(r.code).toBe(1);
  expect(r.out).toContain('a.txt:2');
  expect(r.out).toMatch(/commit [0-9a-f]+: message/);
  expect(r.out.toLowerCase()).not.toContain('zebrafish');
});

test('fails when git itself fails, rather than passing silently', () => {
  // A repo with no commits: git log exits non-zero.
  writeFileSync(join(repo, '.personal-words'), 'zebrafish\n');
  const r = check();
  expect(r.code).not.toBe(0);
  expect(r.out).toContain('git');
});

test('install-hooks adds a pre-push hook that runs the check', () => {
  const hooks = fileURLToPath(new URL('../../scripts/install-hooks.sh', import.meta.url));
  const r = spawnSync('sh', [hooks], { cwd: repo, encoding: 'utf8' });
  expect(r.status, r.stderr).toBe(0);
  const hook = join(repo, '.git', 'hooks', 'pre-push');
  expect(readFileSync(hook, 'utf8')).toContain('scripts/check-public.sh');
  expect(statSync(hook).mode & 0o111).not.toBe(0);
});
