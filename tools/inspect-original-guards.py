#!/usr/bin/env python3
"""Inventory actual source control regexes; do not modify any files."""
import re, json
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
root=Path(__file__).resolve().parents[1]
ns={'table':'urn:oasis:names:tc:opendocument:xmlns:table:1.0'}
seen={}
for p in sorted((root/'downloads').glob('*.ods')):
    with ZipFile(p) as z:
        tree=ET.fromstring(z.read('content.xml'))
    for el in tree.iter():
        f=el.get('{'+ns['table']+'}formula','')
        for m in re.finditer(r'REGEX\([^;]+;("(?:[^"]|"")*")',f,re.I):
            pattern=m.group(1)
            rec=seen.setdefault(pattern,{'count':0,'example':p.name,'formula':f[:1000]})
            rec['count']+=1
print(json.dumps(seen,ensure_ascii=False,indent=2))
