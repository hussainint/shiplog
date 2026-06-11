import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-sonnet-4-20250514';

const SYSTEM_PROMPT = `You are a changelog writer for indie hackers and builders.
You write clearly, without corporate jargon. Be specific about what changed.
Never say 'various improvements' or 'bug fixes' without details.`;

function buildUserPrompt(commits, version) {
  const commitList = commits
    .map((c, i) => `${i + 1}. [${c.hash.slice(0, 7)}] ${c.message}`)
    .join('\n');

  const versionLine = version ? `Version: ${version}` : 'Version: (not specified)';

  return `${versionLine}

Commits:
${commitList}

Return a JSON object with exactly this shape (no markdown fences, no extra keys):
{
  "github": "markdown string — headers, bullet points, technical detail",
  "producthunt": "2-3 punchy sentences, present tense, builder voice, no markdown",
  "blog": "one paragraph, narrative tone, explains why this release matters to users"
}`;
}

function extractJson(text) {
  const trimmed = text.trim();

  // Strip markdown code fences if the model wraps the response
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    throw new Error(
      'Claude returned malformed JSON. Expected an object with github, producthunt, and blog keys.',
    );
  }
}

function validateSections(parsed) {
  const required = ['github', 'producthunt', 'blog'];
  const missing = required.filter((key) => typeof parsed[key] !== 'string');

  if (missing.length > 0) {
    throw new Error(
      `Claude response is missing or has invalid fields: ${missing.join(', ')}`,
    );
  }

  return {
    github: parsed.github,
    producthunt: parsed.producthunt,
    blog: parsed.blog,
  };
}

export async function generateChangelog(commits, version) {
  const client = new Anthropic();

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserPrompt(commits, version) }],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock) {
    throw new Error('Claude returned an empty response');
  }

  const parsed = extractJson(textBlock.text);
  return validateSections(parsed);
}
