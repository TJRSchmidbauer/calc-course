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
