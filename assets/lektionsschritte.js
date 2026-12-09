/* Existing lessons keep their interactive elements. The original Register
   is also used for the formerly long extra pages; no second navigation engine. */
(function(){
"use strict";
const src=document.currentScript.src, root=new URL("../",src);
const path=location.pathname.slice(root.pathname.length);
const lesson=path.match(/^extra\/(\d{2})-[a-z0-9-]+\.html$/);
if(!lesson)return;
const checks={
 "13":[
 {q:"Anzahl und Einzelpreis sollen den Gesamtpreis ergeben. Welche Funktion gehört in den Datenfluss?",options:["SUMME","PRODUKT","MAX"],right:1,why:"Gesamtpreis = Anzahl · Einzelpreis."},
 {q:"Die berechnete Summe wird an zwei Stellen gebraucht. Was zeigt das Diagramm?",options:["Einen Verteiler","Zwei voneinander unabhängige Eingaben","Eine Schleife"],right:0,why:"Ein Verteiler gibt denselben Wert an mehrere Stellen weiter."}],
 "14":[
 {q:"200 Mitglieder werden zu 210. Wie groß ist die tatsächliche Zunahme?",options:["5 %","10 %","100 %"],right:0,why:"10 von 200 sind 5 %. Die Achsenskalierung ändert die Daten nicht."},
 {q:"Bei einer Umfrage sind mehrere Antworten möglich. Welches Diagramm passt besser?",options:["Kreisdiagramm","Säulendiagramm"],right:1,why:"Mehrfachantworten ergeben nicht unbedingt zusammen 100 %."}],
 "15":[
 {q:"50 Fahrenheitwerte sollen in Celsius umgerechnet werden. Welches Werkzeug ist besonders sinnvoll?",options:["Tabellenkalkulation","Jeden Wert im Kopf berechnen","Eine Umformung beweisen"],right:0,why:"Die gleiche Formel lässt sich für viele Werte ausfüllen."},
 {q:"Ist 2(x+3)=2x+6 für alle x richtig, wenn die Tabelle für zehn Werte dasselbe ergibt?",options:["Ja, zehn Beispiele sind ein Beweis.","Nein, dafür braucht man eine allgemeine Begründung."],right:1,why:"Beispiele prüfen eine Vermutung, ersetzen aber keinen allgemeinen Beweis."}],
 "16":[
 {q:"Ein Kinoticket kostet 9 Euro. Darf die Darstellung auch einen Wert für 2,5 Tickets suggerieren?",options:["Ja, die Gerade ist immer vollständig.","Nein, hier sind nur ganze Ticketzahlen sinnvoll."],right:1,why:"Die Definitionsmenge ist diskret."},
 {q:"Die x-Werte sind 0, 1, 2, 5 und 10. Welche Darstellung zeigt ihre Abstände maßstäblich?",options:["XY-Punktdiagramm","Säulendiagramm mit gleich weit entfernten Kategorien"],right:0,why:"Ein XY-Diagramm verwendet eine numerische x-Achse."}]
};
async function init(){
 const main=document.querySelector("main");if(!main||main.querySelector(".register"))return;
 const panels=Array.from(main.children).filter(el=>el.matches("section.card:not(.gym-transfer)"));
 if(panels.length<2)return;
 const e=await KursPfad.data.then(d=>KursPfad.current(d)).catch(()=>null);
 const box=document.createElement("div");box.id="lernen-schritte";panels[0].before(box);
 for(const [i,p] of panels.entries()){
   if(!p.id)p.id="extra-schritt-"+(i+1);
   const h=p.querySelector("h2");if(h&&!h.querySelector(".step-no")){h.textContent=h.textContent.replace(/^\d+\.\s*/,"");const span=document.createElement("span");span.className="step-no";span.textContent=String(i+1);h.prepend(span," ")}
   box.append(p);
 }
 if(window.TKSExtraDemos)TKSExtraDemos.mount(lesson[1],panels);
 const questions=checks[lesson[1]];
 if(questions){
   const check=document.createElement("section");check.className="card";check.id="kurz-check";check.dataset.wait="";
   const h=document.createElement("h2"),num=document.createElement("span");num.className="step-no";h.append(num," Kurz-Check");check.append(h);
   const target=panels.find(p=>p.querySelector('a[href*="downloads/fach/extra-"]'));
   if(target){
     box.insertBefore(check,target);
     if(e){const a=document.createElement("a");a.className="gridcraft-link workbook-open";a.textContent="Arbeitsmappe in GridCraft öffnen";
       const u=new URL("werkstatt.html",root);u.searchParams.set("fachdatei","extra-"+path.split("/").pop().replace(/\.html$/,".xlsx"));u.searchParams.set("einheit",e.id);u.searchParams.set("grade",e.grade);u.searchParams.set("from",path);
       if(KursPfad.note())u.hash=new URLSearchParams({auftrag:KursPfad.note()}).toString();a.href=u.href;target.querySelector("h2").after(a);
       for(const f of target.querySelectorAll('a[download]')){const ext=f.href.match(/\.(xlsx|ods)$/i)?.[0];if(ext){f.download=e.number+"-"+path.split("/").pop().replace(/^\d+-/,"").replace(/\.html$/,ext);f.textContent=ext.slice(1).toUpperCase()+" herunterladen"}}
     }
   }else box.append(check);
   Kurs.quiz(check,questions,{onDone:()=>Register.done(check.id)});
   // Consistent step numbering for new extras, including the inserted check.
   Array.from(box.children).forEach((p,i)=>{const n=p.querySelector(".step-no");if(n)n.textContent=String(i+1)});
 }
 const completion=document.createElement("p");completion.id="extra-abschluss";completion.textContent="Du kannst deine Arbeit jetzt sichern oder zur Kursübersicht zurückkehren.";box.after(completion);
 Register(box,{key:e?.id||("werkzeug-"+path),nr:e?.number,after:completion.id,lastLabel:"Fertig ↓"});
}
function load(){if(window.Register)return Promise.resolve();return new Promise((ok,fail)=>{const s=document.createElement("script");s.src=new URL("assets/register.js",root);s.onload=ok;s.onerror=fail;document.head.append(s)})}
load().then(init).catch(e=>console.warn("Lernschritte:",e));
})();
