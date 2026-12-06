#!/usr/bin/env python3
"""Small, fail-closed source patch for upstream GridCraft v0.20.0 (MIT/Apache-2.0).
Use its existing locale-aware parser and AST printer; do not rewrite formula strings.
"""
import pathlib, sys
root=pathlib.Path(sys.argv[1])
def change(path, edits):
    p=root/path
    s=p.read_text()
    for old,new in edits:
        if old not in s: raise SystemExit(f"Patch anchor missing in {path}: {old[:100]}")
        s=s.replace(old,new)
    p.write_text(s)
aliases={
"SUM":"SUMME","AVERAGE":"MITTELWERT","IF":"WENN","COUNT":"ANZAHL","COUNTA":"ANZAHL2","COUNTBLANK":"ANZAHLLEEREZELLEN","SUMIF":"SUMMEWENN","COUNTIF":"ZÄHLENWENN","SUMIFS":"SUMMEWENNS","COUNTIFS":"ZÄHLENWENNS","AVERAGEIF":"MITTELWERTWENN","AVERAGEIFS":"MITTELWERTWENNS","VLOOKUP":"SVERWEIS","HLOOKUP":"WVERWEIS","XLOOKUP":"XVERWEIS","MATCH":"VERGLEICH","IFERROR":"WENNFEHLER","IFNA":"WENNNV","AND":"UND","OR":"ODER","NOT":"NICHT","TRUE":"WAHR","FALSE":"FALSCH","SQRT":"WURZEL","POWER":"POTENZ","ROUND":"RUNDEN","ROUNDUP":"AUFRUNDEN","ROUNDDOWN":"ABRUNDEN","INT":"GANZZAHL","MOD":"REST","RAND":"ZUFALLSZAHL","RANDBETWEEN":"ZUFALLSBEREICH","TODAY":"HEUTE","NOW":"JETZT","DATE":"DATUM","DAY":"TAG","MONTH":"MONAT","YEAR":"JAHR","WEEKDAY":"WOCHENTAG","TIME":"ZEIT","HOUR":"STUNDE","MINUTE":"MINUTE","SECOND":"SEKUNDE","LEN":"LÄNGE","LEFT":"LINKS","RIGHT":"RECHTS","MID":"TEIL","UPPER":"GROSS","LOWER":"KLEIN","TRIM":"GLÄTTEN","CONCATENATE":"VERKETTEN","CONCAT":"TEXTKETTE","TEXTJOIN":"TEXTVERKETTEN","VALUE":"WERT","FIND":"FINDEN","SEARCH":"SUCHEN","SUBSTITUTE":"WECHSELN","REPLACE":"ERSETZEN","ISNUMBER":"ISTZAHL","ISTEXT":"ISTTEXT","ISBLANK":"ISTLEER","ISERROR":"ISTFEHLER","ISNA":"ISTNV","SLOPE":"STEIGUNG","INTERCEPT":"ACHSENABSCHNITT","RSQ":"BESTIMMTHEITSMASS","CORREL":"KORREL","STDEV.S":"STABW.S","STDEV.P":"STABW.N","VAR.S":"VAR.S","VAR.P":"VAR.P","SUMPRODUCT":"SUMMENPRODUKT","PRODUCT":"PRODUKT","LARGE":"KGRÖSSTE","SMALL":"KKLEINSTE","RANK.EQ":"RANG.GLEICH","CHOOSE":"WAHL","COLUMN":"SPALTE","ROW":"ZEILE","COLUMNS":"SPALTEN","ROWS":"ZEILEN","TRANSPOSE":"MTRANS","INDIRECT":"INDIREKT","OFFSET":"BEREICH.VERSCHIEBEN","ADDRESS":"ADRESSE","FORMULATEXT":"FORMELTEXT","SUBTOTAL":"TEILERGEBNIS","NA":"NV","SIGN":"VORZEICHEN","TRUNC":"KÜRZEN","CEILING":"OBERGRENZE","FLOOR":"UNTERGRENZE","DEGREES":"GRAD","RADIANS":"BOGENMASS","FACT":"FAKULTÄT","COMBIN":"KOMBINATIONEN","BINOM.DIST":"BINOM.VERT","NORM.DIST":"NORM.VERT","NORM.INV":"NORM.INV","COUNTUNIQUE":"ANZAHLUNIKAT"}
# Exclude unverified/nonstandard alias; unchanged names already work.
aliases.pop("COUNTUNIQUE")
aliases.update({"EXACT":"IDENTISCH","CELL":"ZELLE","ERROR.TYPE":"FEHLER.TYP","TYPE":"TYP","ISFORMULA":"ISTFORMEL","ISLOGICAL":"ISTLOG","ISREF":"ISTBEZUG","ISERR":"ISTFEHL","CHAR":"ZEICHEN","CODE":"CODE","REPT":"WIEDERHOLEN","CLEAN":"SÄUBERN"})
table="const GERMAN: &[(&str, &str)] = &[\n"+"".join(f'    ("{a}", "{b}"),\n' for a,b in aliases.items() if a!=b)+"];\n\n"
change("crates/formula/src/input.rs",[
("    Es,\n}", "    Es,\n    De,\n}"),
("impl FormulaLocale {",table+"impl FormulaLocale {\n    fn aliases(self) -> &'static [(&'static str, &'static str)] {\n        match self { Self::En => &[], Self::Es => SPANISH, Self::De => GERMAN }\n    }"),
("if self == Self::Es { ';' }", "if self != Self::En { ';' }"),
("if self == Self::Es { ',' }", "if self != Self::En { ',' }"),
("if self == Self::Es { '\\\\' } else { ',' }", "match self { Self::En => ',', Self::Es => '\\\\', Self::De => '.' }"),
('if self == Self::Es {\n            SPANISH.iter().find(|(en, _)| en.eq_ignore_ascii_case(canonical)).map(|(_, es)| *es).unwrap_or(canonical)\n        } else {\n            canonical\n        }','self.aliases().iter().find(|(en, _)| crate::same_name(en, canonical)).map(|(_, local)| *local).unwrap_or(canonical)'),
('if self == Self::Es {\n            SPANISH.iter().find(|(_, es)| es.eq_ignore_ascii_case(localized)).map(|(en, _)| *en).unwrap_or(localized)\n        } else {\n            localized\n        }','self.aliases().iter().find(|(_, local)| crate::same_name(local, localized)).map(|(en, _)| *en).unwrap_or(localized)'),
("if locale == FormulaLocale::Es {","if locale != FormulaLocale::En {"),
("normalize(&mut expr, &known_name,", "normalize(&mut expr, locale, &known_name,"),
("fn normalize(expr: &mut Expr, known_name:", "fn normalize(expr: &mut Expr, locale: FormulaLocale, known_name:"),
("normalize(value, known_name,","normalize(value, locale, known_name,"),
("normalize(body, known_name,","normalize(body, locale, known_name,"),
("normalize(arg, known_name,","normalize(arg, locale, known_name,"),
("normalize(callee, known_name,","normalize(callee, locale, known_name,"),
("normalize(child, known_name,","normalize(child, locale, known_name,"),
("normalize(right, known_name,","normalize(right, locale, known_name,"),
("normalize(node, known_name,","normalize(node, locale, known_name,"),
('let alias = if *value { "VERDADERO" } else { "FALSO" };','let alias = locale.function_name(if *value { "TRUE" } else { "FALSE" });'),
("boolean_alias(name)", "boolean_alias(name, locale)"),
("FormulaLocale::Es.function_name(name)", "locale.function_name(name)"),
("FormulaLocale::Es.canonical_name(name)", "locale.canonical_name(name)"),
('pub(crate) fn boolean_alias(name: &str) -> Option<bool> {\n    if name.eq_ignore_ascii_case("VERDADERO") {\n        Some(true)\n    } else if name.eq_ignore_ascii_case("FALSO") {\n        Some(false)\n    } else {\n        None\n    }\n}', 'pub(crate) fn boolean_alias(name: &str, locale: FormulaLocale) -> Option<bool> {\n    match locale.canonical_name(name) { "TRUE" => Some(true), "FALSE" => Some(false), _ => None }\n}')
])
change("crates/formula/src/parser.rs",[
("input: locale == crate::FormulaLocale::Es", "input: locale"),
("    input: bool,", "    input: crate::FormulaLocale,"),
("Tok::Word(w) if self.input => crate::input::boolean_alias(&w)", "Tok::Word(w) if self.input != crate::FormulaLocale::En => crate::input::boolean_alias(&w, self.input)")
])
change("crates/ui-egui/src/i18n.rs",[
("if self == Self::Es { gridcraft_engine::formula::FormulaLocale::Es } else { gridcraft_engine::formula::FormulaLocale::En }","match self { Self::Es => gridcraft_engine::formula::FormulaLocale::Es, Self::De => gridcraft_engine::formula::FormulaLocale::De, _ => gridcraft_engine::formula::FormulaLocale::En }")
])
change("crates/ui-egui/src/editor.rs",[
("c.is_ascii_alphanumeric()","c.is_alphanumeric()"),
("word.to_ascii_uppercase()","word.to_uppercase()"),
("name.to_ascii_uppercase(), arg","name.to_uppercase(), arg")
])
# German is the default in the embedded TKS editor; user may switch in View.
change("apps/gridcraft-web/src/web.rs",[
("crate::prefs::restore(&mut app, stored_ui.as_deref(), stored_prefs.as_deref());","crate::prefs::restore(&mut app, stored_ui.as_deref(), stored_prefs.as_deref());\n                    if query_param(\"lang\").as_deref() == Some(\"de\") { app.ui.language = gridcraft_ui_egui::i18n::Language::De; }")
])
# Append tests to existing integration-test modules, so cargo discovers them.
p=root/"crates/formula/tests/it/spanish_input.rs"
with p.open("a") as f: f.write(r'''
#[test]
fn tks_german_formula_roundtrip() {
    let de = FormulaLocale::De;
    for (src, expected) in [
        ("SUMME(A2:A6)", "SUM(A2:A6)"),
        ("20+0,3*A3", "20+0.3*A3"),
        ("WENN(WAHR;SUMME(1,5;2,25);0)", "IF(TRUE,SUM(1.5,2.25),0)"),
        ("zählenwenn(A1:A5;6)", "COUNTIF(A1:A5,6)"),
        ("SVERWEIS(A2;D:E;2;FALSCH)", "VLOOKUP(A2,D:E,2,FALSE)"),
        ("WENN(A1>0;\"a,b;c\";\"SUMME\")", "IF(A1>0,\"a,b;c\",\"SUMME\")"),
        ("'SUMME;A'!A1+2,5", "'SUMME;A'!A1+2.5"),
        ("WURZEL(10)", "SQRT(10)"),
        ("{WAHR.FALSCH;TRUE.FALSE}", "{TRUE,FALSE;TRUE,FALSE}"),
        ("SUMME({1,5.2;3.4})", "SUM({1.5,2;3,4})"),
    ] {
        let expr = parse_input(src, de, |_| false).unwrap();
        assert_eq!(print(&expr), expected, "{src}");
        let shown = print_input(&expr, de, |_| false).unwrap();
        assert_eq!(print(&parse_input(&shown, de, |_| false).unwrap()), expected);
    }
    assert_eq!(print(&parse_input("LET(SUMME;7;SUMME)", de, |_| false).unwrap()), "LET(SUMME,7,SUMME)");
    assert!(parse_input("SUMME(1;2)", FormulaLocale::En, |_| false).is_err());
}
''')
p=root/"crates/ui-egui/tests/it/formula_locale.rs"
with p.open("a") as f: f.write(r'''
#[test]
fn tks_german_ui_entry_and_xlsx_roundtrip() {
    let mut app = app();
    app.run("app.language.set", json!({"language":"de"})).unwrap();
    assert!(enter(&mut app, "=WENN(WAHR;SUMME(1,5;2,25);0)"));
    assert_eq!(formula(&app), "IF(TRUE,SUM(1.5,2.25),0)");
    assert_eq!(app.session.active().unwrap().wb.active().unwrap().value(CellRef::new(0,0)), Value::Number(3.75));
    let saved = app.run("file.save", json!({"format":"xlsx"})).unwrap();
    app.run("file.open", json!({"name":"de.xlsx","base64":saved["base64"]})).unwrap();
    app.begin_edit(None,true);
    assert_eq!(app.editor.as_ref().unwrap().text, "=WENN(WAHR;SUMME(1,5;2,25);0)");
    assert!(app.commit_edit(0,0,false,false));
    assert!(enter(&mut app,"-1,5"));
    assert_eq!(app.session.active().unwrap().wb.active().unwrap().value(CellRef::new(0,0)), Value::Number(-1.5));
}
''')
print(f"TKS German locale patch applied ({len(aliases)} function names).")


# TEXT format strings are the only quoted strings translated. Store standard XLSX
# format codes with the explicit German LCID, not a private function or marker.
change("crates/formula/src/input.rs",[
('            for arg in args {\n                normalize(arg, locale, known_name, bindings, depth + 1, display)?;\n            }\n        }\n        Expr::Invoke', '''            if locale == FormulaLocale::De && name.eq_ignore_ascii_case("TEXT") && !bound(name, bindings)
                && let Some(Expr::Text(code)) = args.get_mut(1)
            {
                if display {
                    if let Some(body) = code.strip_prefix("[$-407]") {
                        *code = german_text_code(body, true).into();
                    }
                } else if !code.starts_with("[$") && !code.is_empty() {
                    *code = format!("[$-407]{}", german_text_code(code, false)).into();
                }
            }
            for arg in args {
                normalize(arg, locale, known_name, bindings, depth + 1, display)?;
            }
        }
        Expr::Invoke''')
])
p=root/"crates/formula/src/input.rs"
with p.open("a") as f: f.write(r'''
/// Translate format tokens, never quoted or escaped literals. Date separators stay literal.
fn german_text_code(code: &str, display: bool) -> String {
    let chars: Vec<char> = code.chars().collect();
    let mut quoted = false;
    let mut bracket = false;
    let mut escaped = false;
    let mut date = false;
    for &c in &chars {
        if escaped { escaped = false; continue; }
        if c == '\\' || c == '_' || c == '*' { escaped = true; continue; }
        if c == '"' { quoted = !quoted; continue; }
        if quoted { continue; }
        if c == '[' { bracket = true; continue; }
        if c == ']' { bracket = false; continue; }
        if !bracket && matches!(c.to_ascii_lowercase(), 't'|'j'|'d'|'y'|'m'|'h'|'s') { date = true; }
    }
    let mut out = String::new();
    quoted = false; bracket = false; escaped = false;
    for &c in &chars {
        if escaped { out.push(c); escaped = false; continue; }
        if c == '\\' || c == '_' || c == '*' { out.push(c); escaped = true; continue; }
        if c == '"' { quoted = !quoted; out.push(c); continue; }
        if !quoted && c == '[' { bracket = true; }
        if !quoted && c == ']' { bracket = false; }
        let v = if quoted || bracket { c } else if date {
            match (display,c) {
                (false,'T'|'t')=>'d', (false,'J'|'j')=>'y',
                (true,'D'|'d')=>'T', (true,'Y'|'y')=>'J',
                (false,',') if chars.iter().any(|c| *c == ':')=>'.',
                _=>c,
            }
        } else {
            match c { ','=>'.', '.'=>',', _=>c }
        };
        out.push(v);
    }
    out
}
''')
# German names and separator output apply only to explicitly German-tagged sections.
change("crates/numfmt/src/parse.rs",[
("pub(crate) struct Section {\n","pub(crate) struct Section {\n    pub german: bool,\n"),
("struct Raw {\n","struct Raw {\n    german: bool,\n"),
("let mut raw = Raw { toks:", "let mut raw = Raw { german: false, toks:"),
("bracket(&mut raw_parts(toks,",'''if matches!(content.to_ascii_lowercase().as_str(), "$-407" | "$-0407" | "$-de-de") {
                        raw.german = true;
                    }
                    bracket(&mut raw_parts(toks,'''),
("let Raw { toks, color, cond, currency, calendar, prefix, invalid } = raw;","let Raw { toks, color, cond, currency, calendar, prefix, invalid, german } = raw;"),
("let mut sec = Section {\n        toks:","let mut sec = Section {\n        german,\n        toks:")
])
change("crates/numfmt/src/render.rs",[
("let date = sec.calendar.date(&dt)?;","""let mut date = sec.calendar.date(&dt)?;
    if sec.german && sec.calendar == Calendar::Gregorian {
        const MONTHS: [&str;12] = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
        const SHORT: [&str;12] = ["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
        const DAYS: [&str;7] = ["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
        const DS: [&str;7] = ["So","Mo","Di","Mi","Do","Fr","Sa"];
        let m = (dt.month as usize).wrapping_sub(1);
        let d = dt.weekday as usize;
        date.month_name = MONTHS.get(m).copied().unwrap_or("");
        date.month_short = SHORT.get(m).copied().unwrap_or("");
        date.day_name = DAYS.get(d).copied().unwrap_or("");
        date.day_short = DS.get(d).copied().unwrap_or("");
    }"""),
('text.push(\'.\');\n                        for (k, div)',"text.push(if sec.german { ',' } else { '.' });\n                        for (k, div)"),
('parts.set_piece(p, ".");','parts.set_piece(p, if sec.german { "," } else { "." });'),
# Replace only generated grouping separators, not arbitrary literals.
("fn fill_int(toks: &[Tok], idxs: &[usize], digits: &str, thousands: bool, force_zero: bool, parts: &mut Parts)", "fn fill_int(toks: &[Tok], idxs: &[usize], digits: &str, thousands: bool, force_zero: bool, parts: &mut Parts, german: bool)"),
("parts.buf.push(',');","parts.buf.push(if german { '.' } else { ',' });"),
("fn with_commas(digits: &str, thousands: bool)", "fn with_commas(digits: &str, thousands: bool, german: bool)"),
("s.push(',');","s.push(if german { '.' } else { ',' });"),
("fill_int(toks, &exp_idx, &digits, false, false, &mut parts);","fill_int(toks, &exp_idx, &digits, false, false, &mut parts, sec.german);"),
("fill_int(toks, &int_idx, &int_s, sec.thousands, false, &mut parts);","fill_int(toks, &int_idx, &int_s, sec.thousands, false, &mut parts, sec.german);"),
("with_commas(&int_s, sec.thousands)","with_commas(&int_s, sec.thousands, sec.german)"),
("fill_int(toks, &whole_idx, &whole_s, sec.thousands, true, parts);","fill_int(toks, &whole_idx, &whole_s, sec.thousands, true, parts, sec.german);"),
("fill_int(toks, &whole_idx, &whole_s, sec.thousands, force, parts);","fill_int(toks, &whole_idx, &whole_s, sec.thousands, force, parts, sec.german);"),
("fill_int(toks, &num_idx, &num_s, false, true, parts);","fill_int(toks, &num_idx, &num_s, false, true, parts, sec.german);")
])
# Preserve fast initial keystrokes by transferring focus and cursor before
# the first TextEdit draw. Consume only the seed text, not the remaining input.
change("crates/ui-egui/src/grid/keyboard.rs",[
('                seed_editor(app, text);\n                return;','''                ctx.input_mut(|i| {
                    if let Some(pos) = i.events.iter().position(|ev| matches!(ev, egui::Event::Text(t) if t == &text)) {
                        i.events.remove(pos);
                    }
                });
                seed_editor(app, text);
                return;''')
])
change("crates/ui-egui/src/formula_bar.rs",[
('    let synced = mine && !dialog_open && (ed.request_focus || ed.sync_caret);','''    // Grid typing starts an editor within the same frame as the first text
    // event. The seed has already been consumed; let TextEdit see later events
    // at the correct cursor, instead of requesting focus after it was drawn.
    if mine && on_sheet && !dialog_open && ed.request_focus && ed.enter_mode
        && ed.select_from.is_none() && !ed.keep_selection {
        ui.ctx().memory_mut(|m| m.request_focus(id));
        let mut state = egui::text_edit::TextEditState::load(ui.ctx(), id).unwrap_or_default();
        state.cursor.set_char_range(Some(egui::text::CCursorRange::one(egui::text::CCursor::new(ed.caret))));
        state.store(ui.ctx(), id);
        ed.request_focus = false;
        ed.sync_caret = false;
    }
    let synced = mine && !dialog_open && (ed.request_focus || ed.sync_caret);''')
])
# UI tests for the reported examples.
p=root/"crates/ui-egui/tests/it/formula_locale.rs"
with p.open("a") as f: f.write(r'''
#[test]
fn tks_german_text_and_aliases() {
    let mut app = app();
    app.run("app.language.set", json!({"language":"de"})).unwrap();
    for (input, expected) in [
        ("=TEXT(DATUM(2026;12;6);\"TTTT\")", Value::text("Sonntag")),
        ("=TEXT(1,5;\"0,00\")", Value::text("1,50")),
        ("=TEXT(1234,5;\"#.##0,00\")", Value::text("1.234,50")),
        ("=TEXT(DATUM(2026;12;6);\"TT.MM.JJJJ\")", Value::text("06.12.2026")),
        ("=IDENTISCH(\"A\";\"a\")", Value::Bool(false)),
        ("=FEHLER.TYP(1/0)", Value::Number(2.0)),
        ("=ZELLE(\"row\";B3)", Value::Number(3.0)),
        ("=SUM(1,2)", Value::Number(1.2)),
    ] {
        assert!(enter(&mut app, input), "{input}");
        assert_eq!(app.session.active().unwrap().wb.active().unwrap().value(CellRef::new(0,0)), expected, "{input}");
    }
}
''')
