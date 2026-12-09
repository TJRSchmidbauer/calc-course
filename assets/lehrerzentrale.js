/* Teacher workspace, CC BY-SA 4.0 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const mk=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;if(parent)parent.append(n);return n};
const btn=(text,parent,fn)=>{const n=mk("button",text,parent,"btn");n.type="button";n.onclick=fn;return n};
const link=(text,url,parent)=>{const n=mk("a",text,parent);n.href=url;return n};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
let controls={},ctx,items=[],favorites=[],recent=[];
const key="tks-teacher-packages-v1",favkey="tks-teacher-favorites-v1",recentkey="tks-teacher-recent-v1";
function settings(){return {mode:controls.mode?.value||"full",level:controls.level?.value||"standard",minutes:Number(controls.minutes?.value||45),context:controls.context?.value||"unterricht"}}
const entry=id=>ctx.structure.entries.find(e=>e.id===id);
const moduleFor=e=>ctx.modules.find(m=>m.id===e?.module);
function select(parent,title,name,values,initial){const l=mk("label",title,parent),s=mk("select","",l);s.id="teacher-"+name;for(const [v,t] of Object.entries(values)){const o=mk("option",t,s);o.value=v}s.value=initial;controls[name]=s;s.onchange=()=>{ctx.updateAssignment();renderPreview()};return s}
function jump(id){const e=entry(id);if(!e)return;ctx.g.value=e.grade;ctx.fillUnits(e.id);ctx.unit.value=e.id;ctx.updateAssignment();renderPreview();$("zuweisen").scrollIntoView({block:"start"});}
function record(e){recent=[e.id,...recent.filter(id=>id!==e.id)].slice(0,6);save(recentkey,recent);renderQuick()}
function renderQuick(){const n=$("teacher-quick");n.replaceChildren();if(!favorites.length&&!recent.length)return;for(const [title,ids] of [["Favoriten",favorites],["Zuletzt geöffnet",recent]]){const valid=ids.filter(id=>entry(id));if(!valid.length)continue;mk("strong",title,n);const row=mk("div","",n,"teacher-actions");for(const id of valid){const e=entry(id);btn(e.number+" "+e.title,row,()=>jump(id))}}}
function renderPreview(){const e=entry(ctx.unit.value);if(!e)return;const m=moduleFor(e);const n=$("teacher-preview");n.replaceChildren();n.className="teacher-preview";
 const subject=!!m;controls.mode.disabled=!subject;controls.level.disabled=!subject;
 if(!subject){controls.mode.value="full";controls.level.value="standard";ctx.updateAssignment()}
 const o=settings(),left=mk("div","",n),right=mk("div","",n);
 mk("h3",e.number+" · "+e.title,left);mk("p",m?m.fach+" · Richtwert "+m.dauer+" Min.":"Tabellenkalkulation · keine geprüfte Zeitangabe",left);
 if(m){const status=ctx.status?.eintraege?.[m.id];mk("p",status?.status==="geprueft"?"Fachlich geprüft: "+status.von:"Entwurf · fachliche Prüfung erforderlich",left,"note");mk("strong","Lernziel",left);mk("p",m.lernziel,left);mk("strong","Vorwissen",left);mk("p",m.vorwissen,left);link(m.bezug,m.quelle,left);
 const d=mk("details","",left);mk("summary","Erwartungshorizont und typische Fehler",d);mk("p",m.loesung,d);mk("p",m.typische_fehler,d);const row=mk("div","",left,"teacher-actions");link("Lehrerfassung (PDF)","downloads/lehrer/"+m.id+".pdf",row);link("XLSX","downloads/fach/"+m.id+".xlsx",row);link("ODS","downloads/fach/"+m.id+".ods",row);
 if(o.minutes<m.dauer&&["full","practice","transfer"].includes(o.mode))mk("p","Zeit reicht voraussichtlich nicht für die vollständige Bearbeitung. Wähle einen Ausschnitt oder mehr Zeit.",left,"note");
 }else{mk("p",e.description,left);mk("p","Für diese Bestandslektion ist nur der vollständige Lernpfad verfügbar.",left,"note")}
 mk("h3","Unterrichtsablauf · "+o.minutes+" Min.",right);mk("p","Planungsvorschlag · "+TKSUnterricht.contexts[o.context],right,"note");
 for(const phase of TKSUnterricht.phases(e,m,o)){const p=mk("div","",right,"teacher-phase");mk("strong",phase.min+" Min. · "+phase.title,p);mk("p",phase.text,p)}
 const actions=mk("div","",right,"teacher-actions");
 btn(favorites.includes(e.id)?"Favorit entfernen":"Als Favorit merken",actions,()=>{favorites=favorites.includes(e.id)?favorites.filter(id=>id!==e.id):[...favorites,e.id];if(!save(favkey,favorites))alert("Speichern im Browser nicht möglich.");renderQuick();renderPreview()});
 btn("Zum Paket hinzufügen",actions,()=>{if(items.length>=100){alert("Ein Paket kann höchstens 100 Aufgaben enthalten.");return;}items.push({id:e.id,note:ctx.note.value.trim().slice(0,1000),...o});persist();renderPackages()});
 btn("Plan drucken",actions,()=>{document.body.classList.add("teacher-print");window.print();document.body.classList.remove("teacher-print")});
 if(m){const a=link("Präsentieren",TKSUnterricht.url(e,"",{...o,mode:"present"}).href,actions);a.target="_blank";a.rel="noopener noreferrer"}
}
function persist(){if(!save(key,items))$("package-status").textContent="Lokales Speichern nicht möglich. Exportiere dein Paket als Datei."}
function validItem(x){return x&&entry(x.id)&&typeof x.note==="string"&&x.note.length<=1000&&Object.hasOwn(TKSUnterricht.modes,x.mode)&&Object.hasOwn(TKSUnterricht.levels,x.level)&&Object.hasOwn(TKSUnterricht.contexts,x.context)&&[15,30,45,90].includes(x.minutes)}
function normalized(x){const e=entry(x.id);return {id:x.id,note:x.note,mode:e.kind==="fachaufgabe"?x.mode:"full",level:e.kind==="fachaufgabe"?x.level:"standard",minutes:x.minutes,context:x.context}}
function renderPackages(){const root=$("teacher-packages");root.replaceChildren();const status=mk("p",items.length?items.length+" Aufgaben · "+items.reduce((s,x)=>s+x.minutes,0)+" Min.":"Noch keine Aufgaben im Paket.",root);status.id="package-status";status.setAttribute("role","status");
 items.forEach((item,i)=>{const e=entry(item.id),row=mk("div","",root,"teacher-package-row");mk("span",e.number+" "+e.title+" · "+item.minutes+" Min. · "+TKSUnterricht.modes[item.mode],row);link("Öffnen",TKSUnterricht.url(e,item.note,item).href,row);const up=btn("↑",row,()=>move(i,-1));up.disabled=i===0;up.setAttribute("aria-label","Aufgabe nach oben");const down=btn("↓",row,()=>move(i,1));down.disabled=i===items.length-1;down.setAttribute("aria-label","Aufgabe nach unten");btn("Entfernen",row,()=>{items.splice(i,1);persist();renderPackages()})});
 const actions=mk("div","",root,"teacher-actions");const copy=btn("Paketlinks kopieren",actions,()=>KursPfad.copy(items.map((x,i)=>{const e=entry(x.id);return (i+1)+". "+e.title+" ("+x.minutes+" Min.)\n"+TKSUnterricht.url(e,x.note,x).href}).join("\n\n"),copy));copy.disabled=!items.length;
 const exp=btn("JSON exportieren",actions,()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({version:1,items},null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="unterrichtspaket.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});exp.disabled=!items.length;
 const file=mk("input","",actions);file.type="file";file.accept=".json,application/json";file.hidden=true;btn("JSON importieren",actions,()=>file.click());file.onchange=async()=>{try{if(!file.files[0]||file.files[0].size>200000)throw Error();const v=JSON.parse(await file.files[0].text());if(v.version!==1||!Array.isArray(v.items)||v.items.length>100||!v.items.every(validItem))throw Error();items=v.items.map(normalized);persist();renderPackages()}catch{status.textContent="Datei ungültig oder unbekannte Aufgaben. Das bisherige Paket bleibt erhalten."}};
 const clear=btn("Paket leeren",actions,()=>{if(confirm("Das lokale Unterrichtspaket leeren?")){items=[];persist();renderPackages()}});clear.disabled=!items.length;
}
function move(i,d){const j=i+d;if(j<0||j>=items.length)return;[items[i],items[j]]=[items[j],items[i]];persist();renderPackages()}
function init(c){ctx=c;const old=read(key,[]);items=Array.isArray(old)?old.filter(validItem).map(normalized):[];const a=read(favkey,[]),b=read(recentkey,[]);favorites=Array.isArray(a)?a.filter(id=>entry(id)):[];recent=Array.isArray(b)?b.filter(id=>entry(id)):[];
 const n=$("teacher-settings");n.className="teacher-settings";select(n,"Unterrichtsmodus","mode",TKSUnterricht.modes,"full");select(n,"Arbeitsweise","level",TKSUnterricht.levels,"standard");select(n,"Zeitrahmen","minutes",{15:"15 Minuten",30:"30 Minuten",45:"45 Minuten",90:"90 Minuten"},"45");select(n,"Einsatz","context",TKSUnterricht.contexts,"unterricht");
 const quick=mk("div","",null);quick.id="teacher-quick";n.before(quick);renderQuick();renderPackages();
 ctx.g.addEventListener("change",renderPreview);ctx.unit.addEventListener("change",renderPreview);$("open-assignment").addEventListener("click",()=>{const e=entry(ctx.unit.value);if(e)record(e)});queueMicrotask(renderPreview);
}
window.TKSLehrer={init,settings,renderPreview};
})();
