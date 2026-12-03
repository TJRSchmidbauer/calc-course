/* Calc-Kurs · Startseite: Fortschritt auf den Lektionskarten, „Weiter, wo du warst“, lebendige Mini-Tabelle.
   Alles bleibt im Browser (localStorage). Merkt sich der Browser nichts (z. B. am Schulrechner),
   gibt es keinen Stand – dann zeigt die Seite einfach keinen Fortschritt und keinen Weiter-Knopf.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const store = window.Kurs.store;

  function stand(key) {
    try { return JSON.parse(store.get("register:" + key) || "null"); } catch (e) { return null; }
  }

  /* ---------- Fortschritt auf den Karten ---------- */
  // Nur Klassen/Attribute am <a>: Die Sprachhilfe ersetzt den Inhalt der Karte, das Äußere bleibt.
  function fortschritt() {
    document.querySelectorAll("a.unit[data-key]").forEach((a) => {
      const s = stand(a.dataset.key);
      if (!s || (!s.reached && !(s.done || []).length && !s.fertig)) return;   // nur angeschaut, noch nichts geschafft
      if (s.fertig) { a.classList.add("fertig"); return; }
      const n = s.n || 6;
      a.classList.add("dran");
      a.style.setProperty("--p", Math.min(90, Math.round((100 * ((s.reached || 0) + 1)) / n)) + "%");
    });
  }

  /* ---------- Weiter, wo du warst ---------- */
  function weiter() {
    const key = store.get("calc-zuletzt");
    const box = document.getElementById("weiter");
    if (!key || !box) return;
    const karte = document.querySelector(`a.unit[data-key="${key}"]`);
    if (!karte) return;
    const s = stand(key);
    if (!s) return;
    let ziel = karte, label = T("Weiter, wo du warst:");
    if (s.fertig) {
      const next = karte.nextElementSibling;
      if (!next || !next.matches("a.unit")) return;   // letzte Lektion der Klasse geschafft
      ziel = next; label = T("Als Nächstes:");
    }
    const klasse = (ziel.dataset.key || "").match(/^k(\d)/);
    const nr = (klasse ? klasse[1] + "." : "") + ziel.querySelector(".no").textContent.trim();
    const titel = ziel.querySelector("strong").textContent.trim();
    const a = document.createElement("a");
    a.className = "weiter-btn";
    a.href = ziel.getAttribute("href");
    a.innerHTML = `<span class="w-play" aria-hidden="true">▶</span><span><small></small><strong></strong></span>`;
    a.querySelector("small").textContent = label;
    a.querySelector("strong").textContent = `${nr} · ${titel}`;
    a.setAttribute("data-tr", "");
    box.appendChild(a);
    box.hidden = false;
  }

  /* ---------- Lebendige Mini-Tabelle ---------- */
  function demo() {
    const root = document.getElementById("demo");
    if (!root) return;
    const cell = (ref) => root.querySelector(`[data-c="${ref}"]`);
    const ref = root.querySelector(".ui-ref"), inp = root.querySelector(".ui-in");
    const cap = root.querySelector(".demo-cap");
    const bars = [...root.querySelectorAll(".d-bar")];
    const START = { B3: "4,50 €", B5: "", C5: "" };
    const ruhig = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lauf = 0, sichtbar = true;
    const sleep = (ms, id) => new Promise((r, x) => setTimeout(() => (id === lauf ? r() : x("stop")), ms));
    const warten = async (id) => { while (!sichtbar || document.hidden) { await sleep(400, id); } };

    function select(r) {
      root.querySelectorAll(".ui-grid td.sel").forEach((td) => td.classList.remove("sel"));
      if (r) cell(r).classList.add("sel");
      ref.textContent = r || "";
    }
    function bereich(on) { ["B2", "B3", "B4"].forEach((r) => cell(r).classList.toggle("rng", on)); }
    function say(t) { cap.textContent = T(t); cap.classList.remove("neu"); void cap.offsetWidth; cap.classList.add("neu"); }
    function balken(werte) { bars.forEach((b, i) => b.style.setProperty("--h", (werte[i] / 10).toFixed(3))); }
    async function tippe(r, text, id) {
      select(r);
      inp.textContent = ""; cell(r).textContent = "";
      cell(r).classList.remove("ok", "no");
      for (const ch of text) {
        await warten(id);
        inp.textContent += ch;
        cell(r).textContent = inp.textContent;
        if (inp.textContent === "=SUMME(B2:B4") bereich(true);
        await sleep(ch === "(" || ch === ";" ? 260 : 85, id);
      }
    }
    function ergebnis(r, wert, cls) {
      const c = cell(r);
      c.textContent = wert;
      c.classList.remove("pop", "ok", "no");
      void c.offsetWidth;
      c.classList.add("pop");
      if (cls) c.classList.add(cls);
      inp.textContent = "";
    }
    function reset() {
      Object.entries(START).forEach(([r, v]) => { cell(r).textContent = v; cell(r).classList.remove("ok", "no", "pop"); });
      bereich(false); select(null); inp.textContent = ""; balken([0, 0, 0]); cap.textContent = "";
    }
    function endbild() {   // ohne Bewegung: gleich das fertige Bild
      cell("B5").textContent = "17,00 €"; cell("C5").textContent = "passt"; cell("C5").classList.add("ok");
      balken([9.5, 4.5, 3]); cap.textContent = T("Formel rein – Calc rechnet. Ändert sich eine Zahl, rechnet alles neu.");
    }

    async function film(id) {
      reset();
      await sleep(700, id);
      say("1. Formel eintippen");
      await tippe("B5", "=SUMME(B2:B4)", id);
      await sleep(400, id);
      say("2. Enter – Calc rechnet.");
      bereich(false);
      ergebnis("B5", "17,00 €");
      balken([9.5, 4.5, 3]);
      await sleep(1800, id);
      say("3. WENN prüft: Passt das ins Budget?");
      await tippe("C5", '=WENN(B5<=B6;"passt";"zu teuer")', id);
      await sleep(400, id);
      ergebnis("C5", "passt", "ok");
      await sleep(2000, id);
      say("4. Popcorn wird teurer …");
      await tippe("B3", "8,50", id);
      await sleep(350, id);
      ergebnis("B3", "8,50 €");
      balken([9.5, 8.5, 3]);
      await sleep(450, id);
      ergebnis("B5", "21,00 €");
      ergebnis("C5", "zu teuer", "no");
      select(null);
      say("… und alles rechnet von selbst neu.");
      await sleep(4500, id);
    }

    if (ruhig) { endbild(); return; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((e) => { sichtbar = e[0].isIntersecting; }).observe(root);
    }
    (async function schleife() {
      const id = ++lauf;
      for (let runde = 0; runde < 4; runde++) {   // 4 Runden, dann bleibt das Endbild stehen
        try { await film(id); } catch (e) { return; }
      }
    })();
  }

  document.addEventListener("DOMContentLoaded", () => { fortschritt(); demo(); });
  // Der Weiter-Knopf braucht den übersetzten Lektionsnamen von der Karte – darum nach der Sprachhilfe.
  if (document.documentElement.lang && document.documentElement.lang !== "de") document.addEventListener("i18n-ready", weiter);
  else document.addEventListener("DOMContentLoaded", weiter);
})();
