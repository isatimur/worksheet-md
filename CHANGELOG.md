# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `worksheet-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the worksheet with its answer key.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`, and the options `--large-print`, `--dyslexia`, `--no-key` and `--seed`.
- Ten section kinds: arithmetic, fill-blank, matching, multiple-choice, word-search, crossword, tracing, number-line, clock and fraction.
- Seeded engines, tested over many seeds: arithmetic (carrying rules, no negative answers unless asked, whole-number division), word search placement (up to eight directions, filler letters from the words' alphabet), crossword builder (one connected grid, numbered in reading order), clocks with correct hand angles, fraction pies and bars, number lines.
- Every worksheet gets an answer key on its own page. Sections flow onto more pages between questions, never through one.
- A4 and US Letter, a name, date, class and score header, large print and a dyslexia-friendly mode.
- Five themes: `classic`, `playful`, `minimal`, `chalkboard` and `montessori`.
- Labels in English, Portuguese, Spanish, French and Arabic, or your own. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Seven fictional examples, including Portuguese and Arabic–English sheets.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/worksheet-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/worksheet-md/releases/tag/v0.1.0
