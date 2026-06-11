#!/usr/bin/env node

import 'dotenv/config';
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import {
  assertGitRepo,
  getLastTag,
  getCommits,
  getCurrentVersion,
} from '../src/git.js';
import { generateChangelog } from '../src/ai.js';
import { formatOutput } from '../src/formatter.js';
import { printToStdout, writeToFile } from '../src/writer.js';

const program = new Command();

program
  .name('shiplog')
  .description('AI-powered changelog generator for indie hackers')
  .option('--from <ref>', 'start git ref (default: latest tag)')
  .option('--to <ref>', 'end git ref', 'HEAD')
  .option('--out <path>', 'write output to file')
  .option('--append', 'append to output file instead of overwriting')
  .option(
    '--skip <section>',
    'skip a section (github, product-hunt, blog)',
    (value, previous) => previous.concat([value]),
    [],
  )
  .parse();

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Set ANTHROPIC_API_KEY in .env or environment');
    process.exit(1);
  }

  const opts = program.opts();
  const spinner = ora('Reading git history…').start();

  try {
    await assertGitRepo();
  } catch (err) {
    spinner.fail();
    console.error(err.message);
    process.exit(1);
  }

  let from = opts.from;
  if (!from) {
    from = await getLastTag();
  }

  const to = opts.to;
  const commits = await getCommits(from, to);

  if (commits.length === 0) {
    spinner.stop();
    console.log(`No commits found between ${from} and ${to}`);
    process.exit(0);
  }

  const version = await getCurrentVersion();

  spinner.text = 'Generating changelog with Claude…';

  let sections;
  try {
    sections = await generateChangelog(commits, version);
  } catch (err) {
    spinner.fail();
    const message = err?.message ?? 'An unexpected error occurred';
    console.error(message);
    process.exit(1);
  }

  spinner.stop();

  const formatted = formatOutput(sections, opts.skip);
  printToStdout(formatted);

  if (opts.out) {
    await writeToFile(formatted, opts.out, opts.append);
    console.log(chalk.green(`✔ Written to ${opts.out}`));
  }
}

main().catch((err) => {
  console.error(err?.message ?? 'An unexpected error occurred');
  process.exit(1);
});
