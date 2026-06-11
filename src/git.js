import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import simpleGit from 'simple-git';

const git = simpleGit();

export async function assertGitRepo() {
  const isRepo = await git.checkIsRepo();
  if (!isRepo) {
    throw new Error('shiplog must be run inside a git repository');
  }
}

export async function getLastTag() {
  const tags = await git.tags();
  if (tags.all.length === 0) {
    const log = await git.log({ maxCount: 1, reverse: true });
    if (!log.latest) {
      throw new Error('No commits found in this repository');
    }
    return log.latest.hash;
  }

  // Most recently created tag
  const sorted = await git.raw([
    'for-each-ref',
    '--sort=-creatordate',
    '--format=%(refname:short)',
    'refs/tags',
  ]);
  const latest = sorted.trim().split('\n')[0];
  return latest || tags.all[tags.all.length - 1];
}

export async function getCommits(from, to) {
  const log = await git.log({ from, to });

  return log.all.map((entry) => ({
    hash: entry.hash,
    message: entry.message,
    author: entry.author_name,
    date: entry.date,
  }));
}

export async function getCurrentVersion() {
  try {
    const raw = await readFile(join(process.cwd(), 'package.json'), 'utf8');
    const pkg = JSON.parse(raw);
    return pkg.version ?? null;
  } catch {
    return null;
  }
}
