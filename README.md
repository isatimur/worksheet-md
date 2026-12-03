# worksheet-md

[![CI](https://github.com/isatimur/worksheet-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/worksheet-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/worksheet-md)](https://github.com/isatimur/worksheet-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-14161b)](https://isatimur.github.io/worksheet-md/)

Ask for a worksheet for your class, get a printable page and its answer key.

![A Spanish word search worksheet in the classic theme](site/shots/spanish-animals.jpg)

worksheet-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/worksheet-md/

## What it does

- Turns a request like "a Year 2 addition sheet" into a small JSON file, and the JSON into one print-ready HTML file: the worksheet, then its answer key.
- Ten kinds of exercise: arithmetic, fill in the blanks, matching, multiple choice, word search, crossword, handwriting tracing, number lines, clocks and fractions.
- Works out the fiddly parts itself, from a seed: sums with no negative answers and whole-number division, word search grids, connected crosswords, clock hands at the right angles. The same seed always gives the same sheet.
- A4 or US Letter, with a name, date and score header. Large print and a dyslexia-friendly mode.
- Five themes: classic, playful, minimal, chalkboard and Montessori calm.
- Escapes all user text. Arabic and Hebrew pages read right to left.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/worksheet-md
/plugin install worksheet-md@worksheet-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/worksheet-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/worksheet-md render worksheet.json --out worksheet.html
```

## Ask your agent

> Make a Year 2 worksheet on adding to 20, with a number line. Playful theme, A4.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show the sheet in three themes, so you can pick one.
5. Render the worksheet and its answer key, and open the file for you to print.

The skill never invents facts. Science sheets stick to basic, well-known ones.

## Themes

| | | |
| --- | --- | --- |
| ![Classic theme](site/shots/theme-classic.jpg) **classic**: the exercise book | ![Playful theme](site/shots/theme-playful.jpg) **playful**: the crayon box | ![Minimal theme](site/shots/theme-minimal.jpg) **minimal**: a Swiss study sheet |
| ![Chalkboard theme](site/shots/theme-chalkboard.jpg) **chalkboard**: for screens | ![Montessori calm theme](site/shots/theme-montessori.jpg) **montessori**: quiet and airy | |

More in [skills/worksheet-md/references/themes.md](skills/worksheet-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/worksheet-md.mjs <command>`. Without a clone, use `npx github:isatimur/worksheet-md <command>`.

```text
worksheet-md validate <worksheet.json>
worksheet-md render   <worksheet.json> [--theme <id>] [--paper a4|letter] [--large-print] [--dyslexia] [--no-key] [--seed 7] [--out worksheet.html]
worksheet-md preview  <worksheet.json> [--themes a,b,c|all] [--out previews.html]
worksheet-md pdf      <worksheet.html> [--out worksheet.pdf]    # only when Playwright is installed
worksheet-md themes
```

The input format is in [skills/worksheet-md/references/schema.md](skills/worksheet-md/references/schema.md), [kinds.md](skills/worksheet-md/references/kinds.md) and [schema/worksheet-md.schema.json](schema/worksheet-md.schema.json). The seven examples in [examples/](examples/) are fictional, in English, Spanish, Portuguese and Arabic.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints as laid out (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
