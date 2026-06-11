import { appendFile, writeFile } from 'node:fs/promises';

export function printToStdout(formatted) {
  console.log(`\n${formatted}\n`);
}

export async function writeToFile(formatted, path, append = false) {
  if (append) {
    const date = new Date().toISOString().split('T')[0];
    const header = `\n\n## Release — ${date}\n\n`;
    await appendFile(path, header + formatted + '\n', 'utf8');
  } else {
    await writeFile(path, formatted + '\n', 'utf8');
  }
}
