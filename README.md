# TKS Lernwerkstatt

**Tabellenkalkulations-Lernwerkstatt · Spreadsheet learning workshop**

[Deutsche Version](README.de.md) · [Launch course](https://tjrschmidbauer.github.io/tks-course/) · [Open spreadsheet editor](https://tjrschmidbauer.github.io/tks-course/werkstatt.html)

An independent, interactive spreadsheet course for grades 5–12 in Bavarian Gymnasium schools, adapted for [GridCraft](https://github.com/storytold/gridcraft) by ArtCraft. It combines Herr Seibert's open educational resources with a self-hosted WebAssembly editor and the schmidbauer.io visual design.

## Quick start

[Teacher guide (German)](docs/LEHRKRAEFTE.md) · [Update guide (German)](docs/UPDATE.md)

![Grade-based course overview](docs/screenshots/startseite.png)

Select a grade, open a lesson and work on a subject-specific exercise. Original ODS files remain available for LibreOffice; the browser uses XLSX. Grade 12 includes linear regression and six physics curve models.

![Physics curve laboratory](docs/screenshots/physik-kurvenlabor.png)

Screenshots are generated from the running site; they may be missing until the screenshot workflow succeeds.

## Teaching approach

All 19 subject tasks now include learning goals, prerequisites, estimated duration, model assumptions, guided steps, starter formulas, worked checks and transfer questions. Constructed datasets are identified as such.

[Illustrated guides](docs/infografiken/README.md)

## German formula input

The embedded editor defaults to German formula syntax, including `=SUMME(A1:A5)`, `=WENN(A1>0;1;0)` and `=20+0,3*A2`. The patch covers roughly 80 function mappings; stored XLSX formulas remain canonical. Number/date display and less common function names are not fully localized.

## Features

- 25 original modules, 2 new regression lessons and 19 subject-specific exercises.
- Interactive mini spreadsheets, quizzes, games, self-check exercises and multilingual learning support.
- 174 converted XLSX exercise and solution workbooks, with original files retained.
- Open exercises directly in the embedded GridCraft editor, edit, reset and download workbooks.
- Static GitHub Pages hosting; no account required for course exercises.

## Project structure

| Path | Contents |
|---|---|
| `index.html` | Course overview |
| `k8/`, `k9/`, `extra/` | Learning modules |
| `werkstatt.html` | Integrated workspace |
| `downloads/xlsx/` | Converted workbooks |
| `downloads/` | Original materials and manifest |
| `editor/` | GridCraft web release |
| `assets/` | Course scripts, translations and theme |
| `tools/` | Conversion and preparation scripts |
| `.github/workflows/` | Automated material preparation |

## Run locally

Download the repository and run from its root:

```bash
python3 -m http.server 8765
```

Open http://localhost:8765. The bundled GridCraft release is v0.20.0 with a German formula locale patch. The Prepare course materials workflow converts workbooks without overwriting the localized editor.

## Development status

All 174 workbooks opened in GridCraft v0.20.0. The first engine audit matched 2,361 of 2,587 comparable formula cells, with 226 differences and 945 volatile cells recorded separately. The [December 6, 2026 engine audit](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47693181175) matched all 2,585 comparable cells after repairs, including the correction of erroneous reference values and conversion of two accidental formulas to text. Original ODS files are retained. The [German build](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47703183899) and [TKS integration](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47705511337) passed, including 52 integration checks covering German input, save, download, restore, reset, all 19 subject modules and representative workbooks from the 25 original lessons. Full practical validation of every self-check, chart and device remains outstanding. Local storage is implemented but is not a backup.

## AI transparency

Artificial intelligence (Claude by Anthropic and ChatGPT by OpenAI) was used to create and further develop the learning materials and software. AI-assisted content may contain errors. Exercises, solutions and calculations should be reviewed for accuracy before classroom use. No AI service is required to use the workshop.

## Credits and licensing

- Original course: Herr Seibert, [calc.herrseibert.de](https://calc.herrseibert.de/) · [upstream repository](https://github.com/baumlaube/calc-course). Originally created with Claude by Anthropic.
- Adaptation: Tobias Schmidbauer, [schmidbauer.io](https://schmidbauer.io/), December 2026. Changes include branding, navigation, workbook conversion and editor integration.
- Course materials and adaptations: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), see [LICENSE](LICENSE).
- The separately bundled GridCraft editor retains its own MIT/Apache-2.0 license notices and attribution files in the editor directory.
- Independent adaptation; no official affiliation or endorsement by ArtCraft or the original author.
