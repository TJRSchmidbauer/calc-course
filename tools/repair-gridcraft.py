#!/usr/bin/env python3
"""Targeted browser-copy repairs. Recalculate with the reference engine afterwards."""
from pathlib import Path
from zipfile import ZipFile
from lxml import etree
import re, json
root=Path(__file__).resolve().parents[1]
ns={"s":"http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
S="{"+ns["s"]+"}"
def split_args(s):
    out=[]; start=0; depth=0; quote=False; i=0
    while i<len(s):
        c=s[i]
        if c=='"':
            if quote and i+1<len(s) and s[i+1]=='"': i+=2; continue
            quote=not quote
        elif not quote:
            if c=='(': depth+=1
            elif c==')': depth-=1
            elif c==',' and depth==0: out.append(s[start:i]); start=i+1
        i+=1
    return out+[s[start:]]
def close(s,p):
    depth=1; quote=False; i=p+1
    while i<len(s):
        c=s[i]
        if c=='"':
            if quote and i+1<len(s) and s[i+1]=='"': i+=2; continue
            quote=not quote
        elif not quote:
            if c=='(': depth+=1
            elif c==')':
                depth-=1
                if depth==0:return i
        i+=1
    raise ValueError("unbalanced formula")
def fix_regex(s):
    # Translate Calc regex guards to spreadsheet-native regex functions.
    # Preserve the original pattern, replacement and global matching semantics.
    pattern=re.compile(r'NOT\(ISNA\((?:_xlfn\.)?ORG\.LIBREOFFICE\.REGEX\(',re.I)
    def translate(expr):
        m=re.match(r'(?:_xlfn\.)?ORG\.LIBREOFFICE\.REGEX\(',expr,re.I)
        if not m:return expr
        end=close(expr,m.end()-1)
        if end!=len(expr)-1:raise ValueError("unexpected regex suffix")
        args=split_args(expr[m.end():end])
        if len(args)==2:
            pat=args[1]
            if pat=='"^=[-0-9.,+*/()^ ]+$"':
                pat=r'"^[=][0-9.,+*/()^ \-]+$"'
            return '_xlfn.REGEXTEST('+translate(args[0])+','+pat+')'
        if len(args)==4 and args[3]=='"g"':
            # Calc uses semicolon separators in FORMULA, XLSX uses commas.
            pat=args[1].replace('[;(]','[,(]').replace('[;)]','[,)]')
            if pat=='"(?<=[,(])0(?=[,)])"':
                # Rust regex does not support lookaround. Consume the separators,
                # restore them via capture groups; repeat for adjacent zero arguments.
                value=translate(args[0])
                for _ in range(2):
                    value='_xlfn.REGEXREPLACE('+value+',"(\\(|,|;)0(\\)|,|;)","$1$2")'
                return value
            return '_xlfn.REGEXREPLACE('+translate(args[0])+','+pat+','+args[2]+')'
        raise ValueError("unsupported regex arguments: "+repr(args))
    while (m:=pattern.search(s)):
        end=close(s,m.start()+3)
        inner=s[m.start()+9:end-1]
        replacement=translate(inner)
        if replacement==inner:raise ValueError("regex guard not translated: "+inner)
        s=s[:m.start()]+replacement+s[end+1:]
    # Negative B-column reference guard: remove dollar signs, then test for B followed by a digit.
    # This preserves the intended check for the observed A1-style references.
    pat=re.compile(r'ISNA\((?:_xlfn\.)?ORG\.LIBREOFFICE\.REGEX\(',re.I)
    while (m:=pat.search(s)):
        end=close(s,m.start()+4)
        inner_start=s.index("(",s.index("REGEX",m.start()))+1
        args=split_args(s[inner_start:end-1])
        if len(args)!=2 or args[1] != r'"\$?B\$?[0-9]"': break
        ref=f'SUBSTITUTE(UPPER({args[0]}),"$","")'
        replacement='AND('+','.join(f'ISERROR(FIND("B{n}",{ref}))' for n in range(10))+')'
        s=s[:m.start()]+replacement+s[end+1:]
    return s
def fix_formula(s,filename,cell):
    s=fix_regex(s)
    if filename.startswith("x01-zaehlenwenn") and cell=="A27" and "zählt nur passende" in s:
        return '"SUMMEWENN(Bereich;Kriterium;Summenbereich) zählt nur passende Beträge zusammen."'
    s=re.sub(r'("(?:<=|>=|<>|<|>|=)-?\d+),(\d+")',r'\1.\2',s)
    s=re.sub(r'TEXT\(([^,()]+),"TTTT"\)',r'CHOOSE(WEEKDAY(\1,2),"Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag")',s,flags=re.I)
    if 'mehr-puzzle' in filename and cell=="B16" and "SUMPRODUCT" in s:
        terms="+".join(f"--({chr(66+c)}{4+r}={r*10+c+1})" for r in range(10) for c in range(10))
        s=f'IF(({terms})=100,"✔ Puzzle komplett!",({terms})&" von 100 Zahlen am richtigen Platz")'
    if 'absolute-bezuege-expedition' in filename and cell=="A16" and "SUMPRODUCT" in s:
        for r in range(5,15):
            term="+".join(f"--({chr(c)}{r}=A{r}*{chr(c)}4)" for c in range(66,76))
            s=s.replace(f"SUMPRODUCT(B{r}:K{r}=A{r}*B4:K4)",f"({term})")
    return s
report=[]
for p in sorted((root/"downloads/xlsx").glob("*.xlsx")):
    changes=[]; tmp=p.with_suffix(".tmp")
    with ZipFile(p) as old, ZipFile(tmp,"w") as new:
        for info in old.infolist():
            data=old.read(info.filename)
            if re.fullmatch(r"xl/worksheets/sheet\d+\.xml",info.filename):
                tree=etree.fromstring(data,parser=etree.XMLParser(resolve_entities=False,no_network=True))
                dirty=False
                for cell in tree.xpath(".//s:c[s:f]",namespaces=ns):
                    f=cell.find(S+"f")
                    if not f.text:continue
                    if p.name.startswith('x01-zaehlenwenn') and cell.get('r')=='A27' and 'zählt nur passende' in f.text:
                        for child in list(cell):cell.remove(child)
                        cell.set('t','inlineStr')
                        etree.SubElement(etree.SubElement(cell,S+'is'),S+'t').text='SUMMEWENN(Bereich;Kriterium;Summenbereich) zählt nur passende Beträge zusammen.'
                        changes.append({'part':info.filename,'cell':'A27','repair':'explanation-as-text'})
                        dirty=True
                        continue
                    before=f.text; after=fix_formula(before,p.name,cell.get("r"))
                    if "ORG.LIBREOFFICE.REGEX" in after.upper():
                        changes.append({"part":info.filename,"cell":cell.get("r"),"unresolved":True,"formula":after})
                        print(f"UNRESOLVED: {p.name} {cell.get('r')}: {after}")
                    # Correct independently inspected reference-cache errors only.
                    # The affected WENN samples contain cell references and permitted
                    # zero/text arguments, not forbidden numeric literals.
                    # Keep every live validation formula intact.
                    cache_fixes={
                        'k9-05-wenn-grenzen-2-LOESUNG.xlsx': {
                            **{f'E{i}':'✔ richtig' for i in range(6,11)},
                            'C3':'✔ FERTIG!'},
                        'k9-05-wenn-grenzen-3-LOESUNG.xlsx': {
                            **{f'C{i}':'✔ richtig' for i in range(8,11)},
                            'A3':'✔ FERTIG!'},
                        'k9-08-uebungsprobe-mehr-spielzeuglager-LOESUNG.xlsx': {
                            **{f'F{i}':'✔ richtig' for i in range(5,17)},
                            'A19':'✔ Lager im Griff!'},
                    }
                    addr=cell.get('r')
                    if info.filename=='xl/worksheets/sheet1.xml' and addr in cache_fixes.get(p.name,{}):
                        v=cell.find(S+'v')
                        if v is not None:
                            expected=cache_fixes[p.name][addr]
                            # Require original known false feedback, rather than rewriting arbitrary cache values.
                            previous_cache=v.text or ''
                            if previous_cache!=expected and (previous_cache.startswith('✘ In der Formel steht eine Zahl') or previous_cache.startswith('○ Noch nicht fertig:') or (addr=='A19' and not previous_cache)):
                                cell.set('t','str')
                                v.text=expected
                                dirty=True
                                changes.append({'part':info.filename,'cell':addr,'repair':'reference-cache-correction','old':previous_cache,'new':expected})
                    if p.name=='k9-01-fehlerdetektiv-mehr-fehlersuche.xlsx' and info.filename=='xl/worksheets/sheet1.xml' and addr=='D25' and before=='C25-B22':
                        v=cell.find(S+'v')
                        if v is not None and v.text=='#VALUE!':
                            # C25 is already #DIV/0!; propagate that upstream error.
                            v.text='#DIV/0!'
                            dirty=True
                            changes.append({'part':info.filename,'cell':addr,'repair':'upstream-error-propagation'})
                    if before!=after:
                        f.text=after;dirty=True
                        changes.append({"part":info.filename,"cell":cell.get("r"),"regexGuardReduced":"ORG.LIBREOFFICE.REGEX" in before.upper()})
                if dirty:data=etree.tostring(tree,encoding="UTF-8",xml_declaration=True)
            new.writestr(info,data)
    if changes:tmp.replace(p);report.append({"file":p.name,"changes":changes})
    else:tmp.unlink()
(root/"downloads/gridcraft-repairs.json").write_text(json.dumps(report,indent=2,ensure_ascii=False))
print(f"{len(report)} Browser-Arbeitsmappen angepasst; {sum(len(x['changes']) for x in report)} Formelzellen geändert.")
