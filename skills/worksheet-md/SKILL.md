---
name: worksheet-md
description: Make a printable classroom worksheet and its answer key as one HTML file, in A4 or US Letter. Maths drills, fill in the blanks, matching, multiple choice, word searches, crosswords, handwriting tracing, number lines, clocks and fractions, with a name, date and score header. Use when a teacher, parent or tutor asks for a worksheet, practice sheet, homework sheet, word search, crossword, times-table drill or telling-the-time page for a class or a child.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/worksheet-md/
  repository: https://github.com/isatimur/worksheet-md
---

# worksheet-md

Turn a request like "a Year 2 addition sheet" or "a Spanish animals word search" into one worksheet and its answer key. The output is one HTML file: the worksheet pages first, then the answer key pages. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/worksheet-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/worksheet-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/worksheet-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/worksheet-md.mjs`.

## Rules

- **Never invent facts.** In science, history or geography, use only basic, well-known facts that every textbook agrees on, such as "Water freezes at 0 °C" or "The Moon orbits the Earth". If you are not sure a fact is right, leave it out or ask. Never add numbers, dates or names you cannot check.
- **Get every answer right.** The engine works out arithmetic, word search, crossword, clock and fraction answers itself. For fill in the blanks, matching and multiple choice, you write the answers: check each one twice.
- **Fit the level.** Match the numbers, words and reading load to the class the user names. Ask when you do not know the level.
- **Keep the user's words.** Use their word lists, clues and questions as given; fix only clear typos.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- Write the worksheet in the language the class reads. Set `lang` so Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- the class or level, and the subject or topic;
- what goes on the sheet (the section kinds below), and how many questions;
- the language of the sheet;
- the paper (A4 or US Letter), only if the user cares.

If the user says "no questions", take the defaults and say which ones you took: theme `playful` for ages up to about 8, `classic` for 8 to 11, `minimal` from 11 up; paper `a4` (`letter` for the US or Canada); a name, date and score header; the answer key on.

### 2. Write the JSON

Write `worksheet.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md); the section kinds are in [references/kinds.md](references/kinds.md).

```json
{
  "title": "Adding to 20",
  "subject": "Maths",
  "level": "Year 2",
  "seed": 2026,
  "theme": "playful",
  "sections": [
    { "kind": "arithmetic", "title": "Quick sums", "operations": ["+"], "count": 12, "min": 1, "max": 10, "maxAnswer": 20, "carrying": "none" },
    { "kind": "number-line", "title": "Jump along", "lines": [{ "start": 0, "end": 20, "jump": { "from": 6, "by": 5 } }] }
  ]
}
```

| Kind | What it makes | The engine works out |
| --- | --- | --- |
| `arithmetic` | Sums in rows or columns: + − × ÷ | The problems and answers. No negative answers unless asked; division always comes out whole. |
| `fill-blank` | Sentences with `___` gaps, and a word bank | Nothing: you give the answers. |
| `matching` | Two columns to join with lines | The order of the right column. |
| `multiple-choice` | Questions with lettered choices | Nothing: you give the answer. |
| `word-search` | A letter grid and a word list | Where the words go, in 2 to 8 directions. |
| `crossword` | A numbered grid and clues | The grid and the numbers. |
| `tracing` | Dotted letters on handwriting lines | Nothing to mark. |
| `number-line` | Ticks with gaps, and jumps | The missing numbers. |
| `clock` | Clocks to read, or to draw hands on | The times and the hands. |
| `fraction` | Shaded pies or bars | The fractions. |

The `seed` makes the random parts repeatable: the same seed always gives the same sheet. For a second version of the same sheet, change the seed.

### 3. Validate

```bash
node "ENGINE" validate worksheet.json
```

Fix every error and run it again. Errors name the field and say what to change, for example "Set "size" to 12 or more" for a word search that is too small.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. All five themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview worksheet.json --out worksheet-previews.html
```

The preview shows `classic`, `playful` and `minimal`. Add `--themes all` for all five, or name them: `--themes chalkboard,montessori`. Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render worksheet.json --theme playful --paper a4 --out worksheet.html
```

Options: `--large-print` (bigger text, boxes, grids and clocks), `--dyslexia` (Lexend type, wider spacing, no italics, cream paper), `--no-key` (no answer key pages), `--seed 7` (a new version of the same sheet). The same settings work in the JSON as `largePrint`, `dyslexia`, `answerKey` and `seed`.

Open `worksheet.html`. To print: margins "None", "Background graphics" on, scale 100%. Print the first pages for the class, and the answer key pages for the teacher.

`node "ENGINE" pdf worksheet.html --out worksheet.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

## Report back

Tell the user the output path, the theme, the paper, the number of worksheet and answer key pages, and any warnings. Keep it short.

## Troubleshooting

- **A word search or crossword fails.** The error names the word. Make the grid larger, allow more directions, or swap the word for one that shares letters with the others.
- **No arithmetic problem fits.** The range is too narrow for the carrying rule. Widen `min` and `max`, raise `maxAnswer`, or set `"carrying": "any"`.
- **The sheet runs onto a second page.** That is fine: sections never split across pages in the middle of a question. To keep one page, use fewer questions.
- **Text looks a little small.** The engine shrinks a crowded page slightly (never below 84 percent) to keep it on one sheet. Cut a section or move it to a second sheet.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
