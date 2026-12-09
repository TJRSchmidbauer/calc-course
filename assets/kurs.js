/* Calc-Kurs · gemeinsame Bausteine: Hell/Dunkel, Quiz, Ich-kann-Liste. Lizenz: CC BY-SA 4.0 · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const faviconURL=new URL("../favicon.svg?v=spreadsheet20261209",document.currentScript.src);
  document.querySelectorAll('link[rel="icon"],link[rel="shortcut icon"]').forEach(n=>n.remove());
  const favicon=document.createElement("link");favicon.rel="icon";favicon.type="image/svg+xml";favicon.href=faviconURL.href;document.head.append(favicon);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* privat-Modus: egal */ } },
  };

  const T = (x) => (window.T ? window.T(x) : x);   // Sprachhilfe (i18n.js), falls geladen

  /* Compact theme switch: the icon indicates the mode that will be activated. */
  const media=window.matchMedia("(prefers-color-scheme: dark)");
  const saved=store.get("calc-theme");
  if(saved==="dark"||saved==="light")document.documentElement.dataset.theme=saved;
  const isDark=()=>document.documentElement.dataset.theme?document.documentElement.dataset.theme==="dark":media.matches;
  function syncTheme(){
    const dark=isDark(),label=dark?"Zum Hellmodus wechseln":"Zum Dunkelmodus wechseln";
    for(const b of document.querySelectorAll(".theme-btn")){
      b.setAttribute("aria-label",label);b.title=label;
      b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>':'<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/>')+'</svg>';
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",syncTheme);else syncTheme();
  if(media.addEventListener)media.addEventListener("change",syncTheme);else if(media.addListener)media.addListener(syncTheme);
  document.addEventListener("click",ev=>{
    if(!ev.target.closest(".theme-btn"))return;
    const next=isDark()?"light":"dark";
    document.documentElement.dataset.theme=next;store.set("calc-theme",next);syncTheme();
  });

  /** Rückmeldung in einem .fb-Element anzeigen. kind: ok | hint | info */
  function feedback(el, html, kind) {
    const neu = el.innerHTML !== T(html) || !el.classList.contains(kind);
    el.className = "fb " + kind;
    if (neu) void el.offsetWidth;   // Animation neu starten: neue Meldung leuchtet kurz auf
    el.classList.add("show");
    el.innerHTML = T(html);
  }

  /**
   * Quiz: questions = [{ q, options:[...], right: index, why, miss:[...] }]
   * miss (optional): pro Antwort ein Satz zum typischen Denkfehler dahinter (null bei der richtigen).
   * Ablauf: Antworten wählen (änderbar) → „Prüfen“. Richtige werden fest, falsche bleiben offen
   * und können verbessert werden → „Nochmal prüfen“. Gezählt wird das erste Prüfen.
   */
  function quiz(el, questions, opts = {}) {
    const pick = questions.map(() => null);
    const done = questions.map(() => false);
    let first = null;                       // Punkte beim ersten Prüfen
    const parts = [];
    questions.forEach((item, qi) => {
      const q = document.createElement("p");
      q.className = "quiz-q";
      q.innerHTML = `${qi + 1}. <span class="t">${item.q}</span>`;
      el.appendChild(q);
      const box = document.createElement("div");
      box.className = "choices";
      const why = document.createElement("p");
      why.className = "fb quiz-why";
      why.setAttribute("aria-live", "polite");
      const btns = item.options.map((opt, oi) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "choice";
        b.innerHTML = opt;
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => {
          if (done[qi]) return;
          pick[qi] = oi;
          btns.forEach((x, xi) => {
            x.classList.toggle("picked", xi === oi);
            x.classList.remove("wrong");
            x.setAttribute("aria-pressed", String(xi === oi));
          });
          why.className = "fb quiz-why";      // alte Rückmeldung weg, sobald neu gewählt wird
        });
        box.appendChild(b);
        return b;
      });
      el.appendChild(box);
      el.appendChild(why);
      parts.push({ btns, why });
    });

    const row = document.createElement("div");
    row.className = "btn-row";
    const check = document.createElement("button");
    check.type = "button";
    check.className = "btn";
    check.textContent = T("Prüfen");
    row.appendChild(check);
    el.appendChild(row);
    const score = document.createElement("p");
    score.className = "quiz-score";
    score.setAttribute("aria-live", "polite");
    el.appendChild(score);

    check.addEventListener("click", () => {
      const open = pick.map((p, i) => (p === null && !done[i] ? i + 1 : 0)).filter(Boolean);
      if (open.length) {
        score.innerHTML = T(open.length === 1
          ? `Frage ${open[0]} fehlt noch.`
          : `Diese Fragen fehlen noch: ${open.join(", ")}`);
        return;
      }
      let correct = 0;
      questions.forEach((item, qi) => {
        const { btns, why } = parts[qi];
        if (done[qi]) { correct++; return; }
        const oi = pick[qi], ok = oi === item.right;
        if (ok) {
          done[qi] = true; correct++;
          btns.forEach((x, xi) => { x.disabled = true; x.classList.remove("picked"); if (xi === item.right) x.classList.add("right"); });
          window.Kurs.feedback(why, '<span class="feedback-part">✔ Richtig!</span> <span class="feedback-part">'+T(item.why)+'</span>', "ok"); why.classList.add("quiz-why");
        } else {
          btns[oi].classList.add("wrong");
          const miss = item.miss && item.miss[oi] ? T(item.miss[oi]) : T("Überleg noch einmal und wähle eine andere Antwort.");
          window.Kurs.feedback(why, '<span class="feedback-part">✘ Nicht ganz.</span> <span class="feedback-part">'+miss+'</span>', "hint"); why.classList.add("quiz-why");
        }
      });
      const n = questions.length;
      if (first === null) first = correct;
      if (correct === n) {
        check.hidden = true;
        if (opts.onDone) opts.onDone();
        score.innerHTML = T(first === n ? `🏆 ${n} von ${n} – stark!` : `✔ Jetzt stimmt alles. Beim ersten Prüfen: ${first} von ${n}.`);
      } else {
        check.textContent = T("Nochmal prüfen");
        score.innerHTML = T(`${correct} von ${n} richtig. Ändere die markierten Antworten und prüfe noch einmal.`);
      }
    });
  }

  /* Die Startseite öffnet beim nächsten Mal gleich den Reiter der zuletzt besuchten Seite. */
  const reiter = location.pathname.match(/\/(k\d|extra)\/[^/]+\.html$/);
  if (reiter) store.set("calc-klasse", reiter[1] === "extra" ? "mehr" : reiter[1]);

  /* Calc-Wörter: Wer die Sprachhilfe benutzt, sieht die Wortliste gleich aufgeklappt. */
  document.addEventListener("DOMContentLoaded", () => {
    if (document.documentElement.lang && document.documentElement.lang !== "de") {
      document.querySelectorAll("details.woerter").forEach((d) => { d.open = true; });
    }
  });

  /* Tabellen-Bild: eine feste Tabelle zum Anschauen (keine Eingabezeile, nichts anklickbar).
     Formeln stehen sichtbar in der Zelle – wie ein Ausschnitt aus Calc.
     opts: { cols, rows, cells: {A1: "…"}, styles: {A1: "head"}, mark: "B2" } */
  function bild(el, { cols, rows, cells = {}, styles = {}, mark }) {
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    let h = '<table class="bild"><thead><tr><th></th>';
    for (let c = 0; c < cols; c++) h += `<th>${String.fromCharCode(65 + c)}</th>`;
    h += "</tr></thead><tbody>";
    for (let r = 1; r <= rows; r++) {
      h += `<tr><th>${r}</th>`;
      for (let c = 0; c < cols; c++) {
        const a = String.fromCharCode(65 + c) + r, v = cells[a];
        const f = typeof v === "string" && v.startsWith("=");
        const cls = [styles[a] || "", f ? "f" : "", typeof v === "number" ? "num" : "", a === mark ? "mark" : ""].filter(Boolean).join(" ");
        h += `<td${cls ? ` class="${cls}"` : ""}>${v === undefined ? "" : f ? `<code>${esc(v)}</code>` : esc(T(String(v)))}</td>`;
      }
      h += "</tr>";
    }
    el.innerHTML = h + "</tbody></table>";
  }

  window.Kurs = { feedback, quiz, store, bild };
})();

/* GridCraft adaptation: preserve original exercise engine and translations. */
document.addEventListener("DOMContentLoaded", () => {
  const script = Array.from(document.scripts).find(s => /\/assets\/kurs\.js(?:\?|$)/.test(s.src));
  if (!script) return;
  // Brand styles are loaded synchronously in every HTML head, not after rendering.
  const brand = document.querySelector(".top .brand");
  if (brand) {
    brand.replaceChildren();
    const logo = document.createElement("strong"); logo.className = "ts-logo"; logo.append("ts");
    const dot = document.createElement("span"); dot.textContent = "."; logo.append(dot);
    brand.append(logo, document.createTextNode(" TKS Lernwerkstatt"));
  }
  document.title = document.title.replace(/Calc-Kurs/g,"TKS Lernwerkstatt");
  if (!document.querySelector(".gridcraft-note") && !/\/(aufgabe|lehrkraefte)\.html$/.test(location.pathname)) {
    const main = document.querySelector("main");
    if (main) {
      const note = document.createElement("aside"); note.className = "gridcraft-note";
      const link = document.createElement("a"); link.className = "gridcraft-link"; link.href = new URL("../werkstatt.html",script.src).href;  link.textContent = "GridCraft öffnen";
      note.append(link);
      main.prepend(note);
    }
  }
  const main = document.querySelector("main"); if(main){main.id ||= "kursinhalt";const skip=document.createElement("a");skip.className="skip-course";skip.href="#"+main.id;skip.textContent="Zum Lerninhalt";document.body.prepend(skip);}
  const footer = document.querySelector("footer");
  if (footer) {
    const p = document.createElement("div"); p.className = "wrap";
    p.append("Bearbeitung: Tobias Schmidbauer (2026) · Original: ");
    const a = document.createElement("a"); a.href = "https://calc.herrseibert.de/"; a.textContent = "Herr Seibert"; p.append(a," · ");
    const l = document.createElement("a"); l.href="https://creativecommons.org/licenses/by-sa/4.0/deed.de"; l.textContent="CC BY-SA 4.0"; p.append(l); footer.append(p); const privacy=document.createElement("p");privacy.className="wrap";privacy.textContent="Diese Seite ist ein privates Angebot und steht in keinem Zusammenhang mit meinem Dienstherrn oder einer Schule. Alle Inhalte, Einschätzungen und Meinungen sind ausschließlich meine persönliche, private Sicht.";footer.append(privacy);const home=document.createElement('p');home.className='wrap';const h=document.createElement('a');h.href='https://schmidbauer.io/';h.textContent='schmidbauer.io';home.append(h,' · Verstehen. Bauen. Teilen.');footer.append(home);
    if (!footer.querySelector('.ki-hinweis')) { const ai=document.createElement('p'); ai.className='wrap ki-hinweis'; ai.textContent="KI-Hinweis: Bei der Erstellung und Weiterentwicklung der Lernmaterialien und der Programmierung wurde künstliche Intelligenz eingesetzt (Claude von Anthropic und ChatGPT von OpenAI). KI-unterstützte Inhalte können Fehler enthalten. Aufgaben, Lösungen und Berechnungen sollten vor dem Unterrichtseinsatz fachlich geprüft werden. Für die Nutzung der Lernwerkstatt ist kein KI-Dienst erforderlich."; footer.append(ai); }
  }
});

/* Native workbook downloads: only use generated files after manifest verification. */
document.addEventListener("DOMContentLoaded", async () => {
  const script = Array.from(document.scripts).find(s => /\/assets\/kurs\.js(?:\?|$)/.test(s.src));
  if (!script) return;
  const root = new URL("../", script.src);
  let manifest;
  try { const response = await fetch(new URL("downloads/xlsx-manifest.json", root)); if (!response.ok) return; manifest = await response.json(); } catch (_) { return; }
  const available = new Set(manifest.files || []);
  for (const a of document.querySelectorAll('a[href$=".ods"]')) {
    const name = decodeURIComponent(new URL(a.href).pathname.split("/").pop()).replace(/\.ods$/i, ".xlsx");
    if (!available.has(name)) continue;
    const exerciseTitle=a.querySelector("strong")?.textContent?.trim()||a.textContent.trim();
    const original = a.cloneNode(true);
    original.className = "original-workbook";
    original.textContent = "ODS (Original)";
    original.setAttribute("aria-label", "Originaldatei herunterladen");
    a.after(original);
    const open = document.createElement("a"); open.className="gridcraft-link workbook-open"; open.textContent=/-(LOESUNG|BEISPIEL)\.xlsx$/i.test(name)?"Lösung in GridCraft ansehen":"Aufgabe in GridCraft öffnen";
    const workspace = new URL("werkstatt.html",root); workspace.searchParams.set("file",name); workspace.searchParams.set("from",location.pathname.slice(root.pathname.length)); open.href=workspace.href; a.before(open); open.classList.add("primary-workbook"); const actions=document.createElement("span"); actions.className="workbook-actions";actions.dataset.workbook=name; open.before(actions); const label=document.createElement("strong");label.className="workbook-title";label.textContent=exerciseTitle||"Arbeitsmappe";actions.append(label,open,a,original); original.hidden=false; original.removeAttribute("aria-hidden"); original.textContent="ODS herunterladen"; original.title="Mit LibreOffice am PC bearbeiten"; original.setAttribute("download",name.replace(/\.xlsx$/i,".ods")); original.setAttribute("aria-label","Original-Arbeitsmappe für LibreOffice herunterladen");
    a.href = new URL("downloads/xlsx/" + encodeURIComponent(name), root).href;
    a.setAttribute("download", name); a.classList.add("workbook-download"); a.setAttribute("aria-label",name+" herunterladen"); a.title="XLSX-Datei herunterladen"; a.textContent="XLSX herunterladen";
    a.querySelectorAll("small").forEach(s => {s.textContent = s.textContent.replace(/\.ods/g, ".xlsx");});
  }
  document.dispatchEvent(new Event("tks-links-ready"));
});

document.addEventListener("DOMContentLoaded", async () => {
  const script = Array.from(document.scripts).find(s => /\/assets\/kurs\.js(?:\?|$)/.test(s.src));
  if (!script) return;
  const root = new URL("../", script.src);
  try {
    const response = await fetch(new URL("editor-manifest.json", root));
    if (!response.ok) return;
    const manifest = await response.json();
    if (!/^editor\/[\w./-]+\.html$/.test(manifest.entry) || manifest.entry.includes("..")) return;
    const url = new URL(manifest.entry, root);
    document.querySelectorAll(".gridcraft-link").forEach(a => { if (a.closest(".gridcraft-note") && !a.classList.contains("workbook-open")) { a.href = new URL("werkstatt.html",root).href; a.textContent = "GridCraft im Browser öffnen"; } });
  } catch (_) { /* Keep official download link as fallback. */ }
});

/* Same-origin cache, no external services. */
if ("serviceWorker" in navigator && window.isSecureContext) {
  const script=Array.from(document.scripts).find(s=>/\/assets\/kurs\.js(?:\?|$)/.test(s.src));
  if(script) navigator.serviceWorker.register(new URL("../sw.js",script.src)).catch(()=>{});
}

/* Gymnasium: subject applications in the existing skill lessons, no separate course. */
document.addEventListener("DOMContentLoaded", async ()=>{
 const script=Array.from(document.scripts).find(s=>/\/assets\/kurs\.js(?:\?|$)/.test(s.src));
 if(!script)return;
 const root=new URL("../",script.src), path=location.pathname.slice(root.pathname.length);
 if(!/^(k8|k9|extra)\//.test(path))return;
 const main=document.querySelector("main");if(!main)return;
 let modules,status={eintraege:{}};try{const r=await fetch(new URL("assets/lehrplan-module.json",root));if(!r.ok)return;modules=await r.json();try{const s=await fetch(new URL("assets/pruefstatus.json",root));if(s.ok)status=await s.json();}catch(e){}}catch(e){return;}
 const matches=modules.filter(m=>m.lektionen&&m.lektionen.includes(path));if(!matches.length)return;
 const el=(tag,text,parent,cls)=>{const x=document.createElement(tag);if(cls)x.className=cls;x.textContent=text;parent.append(x);return x;};
 const section=document.createElement("section");section.className="card gym-transfer";section.id="fachtransfer";
 el("h2","Anwenden im Gymnasium",section);el("p","Dieselben Tabellenwerkzeuge nutzen wir jetzt in einem fachlichen Zusammenhang.",section,"lead");
 for(const m of matches){
 const item=el("article","",section,"gym-exercise");el("p",m.fach+" · Jahrgangsstufe "+m.klasse+" · "+((status.eintraege[m.id]||{}).status==="geprueft"?"fachlich geprüft":"Entwurf, noch nicht fachlich geprüft"),item,"gym-meta");el("h3",m.titel,item);el("p",m.auftrag,item);
 const a=el("a","Aufgabe in GridCraft bearbeiten",item,"gridcraft-link workbook-open");const url=new URL("werkstatt.html",root);url.searchParams.set("mint",m.id);url.searchParams.set("from",path);a.href=url.href;
 const files=el("p","Als Datei: ",item);for(const ext of ["xlsx","ods"]){const f=el("a",ext==="xlsx"?"XLSX":"ODS (LibreOffice)",files);f.href=new URL("downloads/fach/"+m.id+"."+ext,root).href;f.setAttribute("download","");if(ext==="xlsx")files.append(" · ");}
 const d=el("details","",item);el("summary","Hinweise und Erwartungshorizont",d);el("p",m.loesung,d);
 const src=el("a",m.bezug+" · LehrplanPLUS",d);src.href=m.quelle;src.rel="noreferrer";
 }
 main.append(section);
 const link=el("a","Fachanwendungen dieser Lektion",main.querySelector(".gridcraft-note")||main,"gym-jump");link.href="#fachtransfer";
 document.dispatchEvent(new Event("tks-links-ready"));
});

/* Jahrgangskontext: alte URLs und Inhalte bleiben, die Kursidentität kommt aus dem Register. */
(function(){
 const src=document.currentScript?.src;if(!src)return;
 const root=new URL("../",src), path=location.pathname.slice(root.pathname.length);
 if(!/^(k8|k9|extra)\//.test(path))return;
 const loaded=new Promise((resolve,reject)=>{const sc=document.createElement("script");sc.src=new URL("assets/kurspfad.js",root);sc.onload=()=>resolve(window.KursPfad);sc.onerror=reject;document.head.append(sc)});
 const ready=loaded.then(async k=>({k,d:await k.data}));
 function node(tag,text){const el=document.createElement(tag);if(text)el.textContent=text;return el}
 async function apply(){
  try{
   const {k,d}=await ready;
   const e=k.current(d), main=document.querySelector("main");if(!main)return;
   const matches=d.entries.filter(x=>x.path===path);
   const name=e?e.title:(matches[0]?.title||main.querySelector("h1")?.textContent||"Werkzeug");
   document.title=(e?e.number+" ":"")+name+" · TKS Lernwerkstatt";
   const old=main.querySelector(".path:not(#course-path)");if(old)old.remove();
   const h=main.querySelector("h1");
   if(h&&e){if(document.documentElement.lang==="de")h.textContent=e.title;let prefix=h.querySelector(".course-number");if(!prefix){prefix=node("span",e.number+" ");prefix.className="course-number";h.prepend(prefix)}}
   const chip=main.querySelector(".hero .meta .chip");
   if(chip&&/^(Klasse [89]|Grundlagen|Aufbau|Zusatzmodul)\s*·/.test(chip.textContent))chip.textContent=e?"Jahrgangsstufe "+e.grade:"Jahrgangsübergreifendes Werkzeug";
   const brand=document.querySelector(".top .brand");if(brand)brand.href=new URL("index.html#"+(e?"j"+e.grade:"mehr"),root).href;
   let bar=document.getElementById("course-path");if(!bar){bar=node("nav");bar.id="course-path";bar.className="path";bar.setAttribute("aria-label","Lernpfad");main.prepend(bar)}
   bar.replaceChildren();
   const back=node("a",e?"← Jahrgangsstufe "+e.grade:"← Werkzeuge");back.href=new URL("index.html#"+(e?"j"+e.grade:"mehr"),root).href;bar.append(back);
   if(e){
    const peers=d.entries.filter(x=>x.grade===e.grade), list=node("ol");
    for(const peer of peers){const li=node("li");const a=node(peer.id===e.id?"span":"a",peer.number);a.title=peer.title;if(peer.id===e.id){li.className="now";a.setAttribute("aria-current","step")}else a.href=k.url(peer).href;li.append(a);list.append(li)}bar.append(list);
    const copy=node("button","Link kopieren");copy.type="button";copy.className="btn";copy.onclick=()=>k.copy(k.url(e,k.note()).href,copy);bar.append(copy);
   }else if(matches.length){
    const p=node("span","Jahrgang auswählen: ");for(const peer of matches){const a=node("a",peer.number+" · Klasse "+peer.grade);a.href=k.url(peer,k.note()).href;p.append(a," ")}bar.append(p);
   }
   for(const a of main.querySelectorAll('a[href]')){
    const u=new URL(a.href,root);
    if(u.origin!==root.origin||!u.pathname.startsWith(root.pathname))continue;
    const rel=u.pathname.slice(root.pathname.length);
    if(rel==="index.html"&&/^#(?:j\d+|k\d+|zusatz)$/.test(u.hash)&&e){a.href=new URL("index.html#j"+e.grade,root).href;continue}
    if(rel==="werkstatt.html"&&e){
     const mint=u.searchParams.get("mint"), module=d.entries.find(x=>x.module===mint&&mint);
     u.searchParams.set("einheit",module?.id||e.id);u.searchParams.set("grade",module?.grade||e.grade);if(!u.searchParams.has("from"))u.searchParams.set("from",path);
     if(k.note())u.hash=new URLSearchParams({auftrag:k.note()}).toString();
     a.href=u.href;continue;
    }
    const match=d.entries.find(x=>x.path===rel&&e&&x.grade===e.grade);
    if(match&&rel!==path)a.href=k.url(match).href;
   }
   if(e){
    for(const group of main.querySelectorAll(".workbook-actions[data-workbook]")){for(const a of group.querySelectorAll("a[download]")){const ext=a.href.match(/\.(xlsx|ods)$/i)?.[0];if(ext){const base=group.dataset.workbook.replace(/\.xlsx$/i,"").replace(/^(?:k[89]-\d{2}-|x\d{2}-)/,"");a.download=e.number+"-"+base+ext;}}}
    const bar=main.querySelector(".reg-tabs");
    if(bar){let n=bar.querySelector(".reg-nr");if(!n){n=node("span");n.className="reg-nr";n.setAttribute("aria-hidden","true");bar.append(n)}n.textContent=e.number;}
    k.assignment(main);
    const foot=main.querySelector("#fachtransfer");if(foot){for(const article of foot.querySelectorAll(".gym-exercise")){const p=article.querySelector(".gym-meta");if(p&&!p.textContent.includes("Jahrgangsstufe "+e.grade+" ·"))article.hidden=true}}
   }else{for(const n of main.querySelectorAll(".reg-nr"))n.hidden=true}
   if(/^extra\//.test(path)&&!window.__tksExtraSteps){window.__tksExtraSteps=true;const sc=document.createElement("script");sc.src=new URL("assets/lektionsschritte.js",root);document.head.append(sc);}
   const w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);let n;
   while((n=w.nextNode())){const t=n.nodeValue.replace(/Calc-Wörter/g,"Tabellen-Wörter").replace(/Jetzt in LibreOffice Calc/g,"Jetzt an der Datei").replace(/weiter in Calc\b/g,"weiter an der Datei");if(t!==n.nodeValue)n.nodeValue=t}
  }catch(e){console.warn("Kurskontext:",e)}
 }
 document.addEventListener("DOMContentLoaded",apply);document.addEventListener("i18n-ready",apply);
 // Workbook links and transfer cards are generated asynchronously by the original integration.
 document.addEventListener("tks-links-ready",apply);
})();
