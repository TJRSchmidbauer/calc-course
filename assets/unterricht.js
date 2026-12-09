/* Local teacher planning, CC BY-SA 4.0. No external requests or student accounts. */
(function(){
"use strict";
const modes={full:"Vollständige Lektion",intro:"Kurze Einführung",practice:"Arbeitsauftrag",review:"Wiederholung",transfer:"Vertiefung",present:"Präsentation"};
const levels={standard:"Standard",support:"Mit Unterstützung",challenge:"Herausforderung"};
const contexts={unterricht:"Unterricht",selbst:"Selbstständige Erarbeitung",vertretung:"Vertretungsstunde",hausaufgabe:"Hausaufgabe"};
function read(){const p=new URLSearchParams(location.hash.slice(1));return {mode:Object.hasOwn(modes,p.get("modus"))?p.get("modus"):"full",level:Object.hasOwn(levels,p.get("niveau"))?p.get("niveau"):"standard",minutes:[15,30,45,90].includes(+p.get("zeit"))?+p.get("zeit"):45,context:Object.hasOwn(contexts,p.get("einsatz"))?p.get("einsatz"):"unterricht"}}
function options(p,o){if(o.mode&&Object.hasOwn(modes,o.mode)&&o.mode!=="full")p.set("modus",o.mode);if(o.level&&Object.hasOwn(levels,o.level)&&o.level!=="standard")p.set("niveau",o.level);if([15,30,45,90].includes(+o.minutes))p.set("zeit",o.minutes);if(Object.hasOwn(contexts,o.context))p.set("einsatz",o.context);return p}
function url(e,note,o){const u=KursPfad.url(e,note);u.hash=options(new URLSearchParams(u.hash.slice(1)),o||{}).toString();return u}
function preserve(u){const p=new URLSearchParams(u.hash.slice(1)),src=new URLSearchParams(location.hash.slice(1));for(const key of ["modus","niveau","zeit","einsatz"])if(src.has(key))p.set(key,src.get(key));u.hash=p.toString();return u}
function phases(e,m,o){const n=o.minutes;const concept=m?m.lernziel:e.description;const work=m?m.schritte?.[0]||m.auftrag:e.description;
 if(o.mode==="present"||o.mode==="intro")return [{min:Math.max(3,Math.floor(n*.2)),title:"Einstieg",text:m?.idee||concept},{min:Math.floor(n*.6),title:"Erklärung und Vorhersage",text:"Modell bzw. Beispiel zeigen; Parameter gezielt verändern."},{min:n-Math.max(3,Math.floor(n*.2))-Math.floor(n*.6),title:"Sicherung",text:concept}];
 if(o.mode==="review")return [{min:Math.floor(n*.2),title:"Vorwissen aktivieren",text:m?.vorwissen||concept},{min:Math.floor(n*.6),title:"Ergebnis überprüfen",text:m?.typische_fehler||"Vorhandene Übungen wiederholen und Fehler begründen."},{min:n-Math.floor(n*.2)-Math.floor(n*.6),title:"Sicherung",text:"Ergebnis erläutern, offene Fragen klären."}];
 const a=Math.max(3,Math.floor(n*.15)),b=Math.floor(n*.65),c=n-a-b;
 return [{min:a,title:o.context==="hausaufgabe"?"Auftrag lesen":"Einstieg",text:m?.vorwissen||concept},{min:b,title:o.mode==="transfer"?"Vertiefen":"Bearbeiten",text:o.mode==="transfer"?(m?.transfer||work):work},{min:c,title:"Sicherung",text:m?.lernziel||concept}];
}
window.TKSUnterricht={modes,levels,contexts,read,options,url,preserve,phases};
})();
