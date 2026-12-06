# GridCraft Learning Workshop

[Deutsche Version](README.de.md) · [Launch course](https://tjrschmidbauer.github.io/calc-course/) · [Open spreadsheet editor](https://tjrschmidbauer.github.io/calc-course/werkstatt.html)

An independent, interactive spreadsheet course for grades 8 and 9, adapted for [GridCraft](https://github.com/storytold/gridcraft) by ArtCraft. It combines Herr Seibert's open educational resources with a self-hosted WebAssembly editor and the schmidbauer.io visual design.

## Features

- 25 modules: 7 introductory, 8 advanced and 10 optional modules.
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

Open http://localhost:8765. The bundled GridCraft release is v0.20.0. The Prepare course materials workflow converts workbooks and retrieves the official web release with checksum verification.

## Development status

All 174 converted workbooks passed structural validation and the web editor is present in the repository. Direct workbook opening and downloading are implemented but still require full browser testing. Formula compatibility, original screenshots and videos, and persistent local storage remain to be reviewed or completed. The course itself is primarily in German.

## AI transparency

Artificial intelligence (Claude by Anthropic and ChatGPT by OpenAI) was used to create and further develop the learning materials and software. AI-assisted content may contain errors. Exercises, solutions and calculations should be reviewed for accuracy before classroom use. No AI service is required to use the workshop.

## Credits and licensing

- Original course: Herr Seibert, [calc.herrseibert.de](https://calc.herrseibert.de/) · [upstream repository](https://github.com/baumlaube/calc-course). Originally created with Claude by Anthropic.
- Adaptation: Tobias Schmidbauer, [schmidbauer.io](https://schmidbauer.io/), December 2026. Changes include branding, navigation, workbook conversion and editor integration.
- Course materials and adaptations: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), see [LICENSE](LICENSE).
- The separately bundled GridCraft editor retains its own MIT/Apache-2.0 license notices and attribution files in the editor directory.
- Independent adaptation; no official affiliation or endorsement by ArtCraft or the original author.
