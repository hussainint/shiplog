import chalk from 'chalk';

const SECTIONS = [
  { key: 'github', label: 'GitHub Release', skip: 'github' },
  { key: 'producthunt', label: 'Product Hunt', skip: 'product-hunt' },
  { key: 'blog', label: 'Blog Intro', skip: 'blog' },
];

const HEADER_WIDTH = 40;

function sectionHeader(label) {
  const dashes = '─'.repeat(Math.max(1, HEADER_WIDTH - label.length - 3));
  return chalk.cyan(`── ${label} ${dashes}`);
}

export function formatOutput(sections, skip = []) {
  const skipSet = new Set(skip.map((s) => s.toLowerCase()));
  const blocks = [];

  for (const { key, label, skip: skipKey } of SECTIONS) {
    if (skipSet.has(skipKey)) continue;
    blocks.push(`${sectionHeader(label)}\n${chalk.white(sections[key])}`);
  }

  return blocks.join('\n\n');
}
