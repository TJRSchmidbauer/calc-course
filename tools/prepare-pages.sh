#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/prepare-workbooks.py
# Reuse the installed release for ordinary workbook repairs.
if [[ "${UPDATE_GRIDCRAFT:-0}" != "1" ]] && python3 -c 'import json,pathlib; assert pathlib.Path(json.load(open("editor-manifest.json"))["entry"]).is_file()'; then
  echo "Using existing pinned GridCraft release"
  exit 0
fi
# Never silently replace the German editor with an unlocalized official binary.
if python3 -c 'import json; assert json.load(open("editor-manifest.json")).get("formulaLocale")=="de"'; then
  echo "German editor pinned: use the localized build and integration workflow for editor updates."
  exit 0
fi
# Obtain the official web release and checksum manifest from the same release.
python3 - <<'PY'
import json, urllib.request, pathlib, hashlib, zipfile, tempfile, os
url="https://api.github.com/repos/storytold/gridcraft/releases/latest"
headers={"User-Agent":"TKS-course-builder","Accept":"application/vnd.github+json"}
if os.environ.get("GH_TOKEN"): headers["Authorization"]="Bearer "+os.environ["GH_TOKEN"]
with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=60) as r: release=json.load(r)
assets={a["name"]:a["browser_download_url"] for a in release["assets"]}
name=next(n for n in assets if n.startswith("gridcraft-web-") and n.endswith(".zip"))
with urllib.request.urlopen(assets["SHA256SUMS.txt"]) as r: checks=r.read().decode()
expected=next(line.split()[0] for line in checks.splitlines() if line.split()[-1].lstrip("*")==name)
with tempfile.TemporaryDirectory() as d:
    p=pathlib.Path(d)/name
    urllib.request.urlretrieve(assets[name],p)
    if hashlib.sha256(p.read_bytes()).hexdigest()!=expected: raise SystemExit("Checksum mismatch")
    with zipfile.ZipFile(p) as z:
        target=pathlib.Path("editor").resolve()
        target.mkdir(exist_ok=True)
        for item in z.infolist():
            if not (target/item.filename).resolve().is_relative_to(target): raise SystemExit("Unsafe archive")
        z.extractall(target)
    indexes=[target / item.filename for item in z.infolist() if item.filename.endswith("/index.html") or item.filename=="index.html"]
    if not indexes: raise SystemExit("No web entry point")
    entry=min(indexes,key=lambda p:len(p.parts))
    pathlib.Path("editor-manifest.json").write_text(json.dumps({"entry":str(entry.relative_to(pathlib.Path.cwd())),"release":release["tag_name"]}),encoding="utf-8")
PY
