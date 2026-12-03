# Section kinds

Each section has a `kind`, an optional `title` and optional `instructions`, plus the fields below. Fields marked "yes" are required.

## arithmetic

Sums made by the engine from the seed.

| Field | Required | Default | What it does |
| --- | --- | --- | --- |
| `operations` | no | `["+"]` | Any of `+`, `-`, `x`, `/` (or `−`, `×`, `÷`). Mixed operations are shuffled. |
| `count` | no | 12 | 1 to 60 problems. |
| `min`, `max` | no | 0, 10 | The range of the numbers. For division: the divisor and the answer. |
| `maxAnswer` | no | none | No answer above this, such as 20 for "adding to 20". |
| `carrying` | no | `any` | `none`: no carrying in addition and no borrowing in subtraction. `always`: every problem carries or borrows. |
| `negative` | no | `false` | Allow negative answers. Without it, subtraction always gives 0 or more. |
| `layout` | no | `row` | `row` for `7 + 5 = ☐`, `column` for sums written one above the other. |
| `columns` | no | 3 (row), 5 (column) | Problems per row. |

Division always has a whole answer and never divides by zero.

## fill-blank

| Field | Required | What it does |
| --- | --- | --- |
| `items` | yes | 1 to 20 items: `{ "text": "The Sun is a ___.", "answer": "star" }`. Mark each blank with three underscores. For two blanks, give `"answer": ["first", "second"]`. |
| `wordBank` | no | Default `true`: a shuffled box of the answers above the sentences. |

## matching

| Field | Required | What it does |
| --- | --- | --- |
| `pairs` | yes | 2 to 12 pairs: `{ "left": "el perro", "right": "the dog" }`. The right column is shuffled; the key lists the letter for each number. |

## multiple-choice

| Field | Required | What it does |
| --- | --- | --- |
| `questions` | yes | 1 to 20: `{ "question": "...", "choices": ["a", "b", "c"], "answer": "b" }`. 2 to 6 choices; the answer must be one of them, copied exactly. |
| `shuffle` | no | Default `false`. `true` shuffles the choices with the seed. |

## word-search

| Field | Required | Default | What it does |
| --- | --- | --- | --- |
| `words` | yes | | 2 to 30 words. Spaces, hyphens and apostrophes are dropped in the grid; accents and other scripts stay. |
| `size` | no | 12 | The grid is size × size, 5 to 20. |
| `directions` | no | `medium` | `easy`: forwards and down. `medium`: adds two diagonals. `hard`: all eight, backwards too. Or a list of `E`, `W`, `N`, `S`, `NE`, `NW`, `SE`, `SW`. For Arabic or Hebrew words the presets read right to left. |
| `alphabet` | no | the words' script | Letters for the empty cells. By default the script's alphabet plus every letter the words use. |
| `showWords` | no | `true` | `false` hides the word list. |

Every word is placed, or `validate` says which word does not fit and what to change. The answer key shows each word ringed in the grid.

## crossword

| Field | Required | What it does |
| --- | --- | --- |
| `entries` | yes | 2 to 20: `{ "word": "moon", "clue": "It orbits the Earth" }`. Words up to 20 letters. |

The engine builds one connected grid, numbers it in reading order, and lists the clues under Across and Down with the word length. A word that shares no letter with the others is an error that names it. Crosswords support left-to-right scripts for now.

## tracing

| Field | Required | What it does |
| --- | --- | --- |
| `lines` | yes | 1 to 8 lines of up to 22 characters, drawn as dotted letters on four handwriting guide lines. Arabic and Hebrew lines start on the right. |
| `copies` | no | Empty guide lines after each line, 0 to 3. Default 1. |

## number-line

| Field | Required | What it does |
| --- | --- | --- |
| `lines` | yes | 1 to 8 lines: `{ "start": 0, "end": 20, "step": 2 }`, at most 21 ticks. |
| `lines[].blanks` | no | The tick values to leave blank, such as `[4, 10]`. |
| `lines[].hide` | no | Or: how many inner ticks to blank, picked with the seed. |
| `lines[].jump` | no | `{ "from": 6, "by": 5 }` draws a jump and asks `6 + 5 = ☐`. |

## clock

| Field | Required | What it does |
| --- | --- | --- |
| `times` | one of | The times, such as `["3:00", "9:30"]`. |
| `count` | one of | Or: how many times to pick with the seed, 1 to 16. |
| `precision` | no | For `count`: `hour`, `half` (default), `quarter`, `five` or `minute`. |
| `mode` | no | `read` (default): clocks with hands, write the time. `draw`: empty clocks with the time below, draw the hands. |

The hour hand moves with the minutes, as on a real clock: at 6:30 it points halfway between 6 and 7.

## fraction

| Field | Required | What it does |
| --- | --- | --- |
| `items` | one of | `[{ "parts": 4, "shaded": 3 }]`. |
| `count` | one of | Or: how many fractions to pick with the seed. |
| `maxParts` | no | For `count`: the most parts, 2 to 12. Default 8. |
| `mode` | no | `name` (default): shaded shape, write the fraction. `shade`: blank shape and a fraction, shade it. |
| `shape` | no | `pie` (default) or `bar`. |
