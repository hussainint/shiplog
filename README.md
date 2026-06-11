# shiplog

AI-powered changelog generator for indie hackers — turns git commits into polished release notes.

## Install

```bash
npm install -g shiplog
```

## Setup

Create a `.env` file (or export the variable in your shell):

```bash
cp .env.example .env
# Add your key:
ANTHROPIC_API_KEY=sk-ant-...
```

## Usage

**Default** — commits since the last git tag through `HEAD`:

```bash
shiplog
```

**Custom range**:

```bash
shiplog --from v1.0.0 --to v1.2.0
```

**Write to file**:

```bash
shiplog --out CHANGELOG.md
```

**Append to an existing file**:

```bash
shiplog --out CHANGELOG.md --append
```

**Skip a section**:

```bash
shiplog --skip product-hunt
```

Valid `--skip` values: `github`, `product-hunt`, `blog`.

## Sample output

```
── GitHub Release ──────────────────────
### What's new in v1.2.0

- **Dark mode** — toggle in settings, respects system preference
- **Export to PDF** — one-click export from any document
- Fixed crash when opening empty projects (#42)

── Product Hunt ────────────────────────
We shipped dark mode and PDF export — the two most-requested features from our community. Empty projects no longer crash the app, and everything feels faster.

── Blog Intro ──────────────────────────
This release is about giving you control over how you work. Dark mode lands after hundreds of requests, and PDF export means you can share docs without copy-pasting. We also squashed a nasty crash that hit new users on day one — because first impressions matter.
```

## Roadmap

- `--format` flag for raw JSON output
- Push directly to GitHub Releases API
- Conventional commits support for smarter grouping
- Config file (`.shiplog.json`) for defaults and tone

## License

MIT
