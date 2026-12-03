# Worksheet JSON

One worksheet is one JSON object. The JSON Schema is in [../schema.json](../schema.json). The section kinds are in [kinds.md](kinds.md).

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 120 characters | The worksheet title. |
| `sections` | yes | list | 1 to 12 | The parts of the sheet. Each has a `kind`. See [kinds.md](kinds.md). |
| `subject` | no | text | 60 characters | Such as Maths, Science or Spanish. |
| `level` | no | text | 60 characters | The class or level, such as Year 2, Grade 5 or 2.º ano. |
| `instructions` | no | text | 400 characters | One short line for the whole sheet. |
| `footer` | no | text | 120 characters | A line at the foot of every page, such as the school or the teacher. |
| `seed` | no | whole number or text | 60 characters | The same seed always gives the same sheet. Default `1`. |
| `header` | no | list | | Any of `name`, `date`, `class`, `score`, in order. Default `["name", "date", "score"]`. The score shows the total marks. |
| `answerKey` | no | true or false | | Add the answer key pages. Default `true`. |
| `largePrint` | no | true or false | | Bigger text, boxes, grids and clocks. |
| `dyslexia` | no | true or false | | Lexend type, wider letter and word spacing, no italics, no capitals for effect, cream paper. |
| `theme` | no | `classic`, `playful`, `minimal`, `chalkboard`, `montessori` | | Default `classic`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `labels` | no | object | 40 characters each | Override the words the engine prints. See below. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

Every section takes a `kind` (required), a `title` (up to 120 characters) and `instructions` (up to 300 characters), plus the fields of its kind.

## Labels and languages

The engine prints a few words itself: Name, Date, Class, Score, Answer key, Teacher copy, Word bank, Across, Down, Find these words, continued, and the note for tracing. They are built in for English (`en`), Portuguese (`pt`), Spanish (`es`), French (`fr`) and Arabic (`ar`). For any other language, set them in `labels`:

```json
"labels": { "name": "Imię", "date": "Data", "score": "Wynik", "answerKey": "Odpowiedzi" }
```

The keys are `name`, `date`, `class`, `score`, `answerKey`, `teacherCopy`, `wordBank`, `across`, `down`, `findWords`, `continued`, `checkByEye` and `page`.

Numbers use Western digits, with the decimal comma in languages that use one. Matching and multiple-choice letters follow the language: A B C in most, أ ب ج in Arabic.

## Pages

The worksheet starts on a new page and so does the answer key. When the sections do not fit one page, whole sections move to the next page; a long list of questions splits between questions, never inside one. A crowded page may shrink a little (down to 84 percent) to stay on one sheet.

All text is escaped. HTML in any field shows as text; it never runs.

## Example

```json
{
  "title": "Los animales",
  "subject": "Spanish",
  "level": "Year 5",
  "seed": 51,
  "theme": "classic",
  "paper": "a4",
  "sections": [
    { "kind": "word-search", "words": ["perro", "gato", "pájaro", "araña"], "size": 10, "directions": "medium" },
    { "kind": "matching", "pairs": [{ "left": "el perro", "right": "the dog" }, { "left": "el gato", "right": "the cat" }] }
  ]
}
```
