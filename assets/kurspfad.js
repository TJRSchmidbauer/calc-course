/* Stable course identities; all links are local and contain no account data. */
(function(){
"use strict";
const src=document.currentScript.src, root=new URL("../",src);
const params=new URLSearchParams(location.search);
const data=fetch(new URL("assets/kursstruktur.json",root)).then(r=>{if(!r.ok)throw Error("Kursstruktur fehlt");return r.json()});
function url(e,note=""){
 const u=new URL("lernen.html",root);u.searchParams.set("id",e.id);
 if(note)u.hash=new URLSearchParams({auftrag:note.slice(0,1000)}).toString();
 return u;
}
function target(e,note=""){
 const u=new URL(e.kind==="fachaufgabe"?"aufgabe.html":e.path,root);
 u.searchParams.set("einheit",e.id);
 if(e.kind==="fachaufgabe")u.searchParams.set("mint",e.module);
 if(note)u.hash=new URLSearchParams({auftrag:note.slice(0,1000)}).toString();
 return u;
}
function note(){return (new URLSearchParams(location.hash.slice(1)).get("auftrag")||"").slice(0,1000)}
function current(d){
 const path=location.pathname.slice(root.pathname.length);
 const id=params.get("einheit"), mint=params.get("mint");
 const matches=d.entries.filter(e=>e.path===path || ((path==="aufgabe.html"||path==="werkstatt.html")&&mint&&e.module===mint));
 if(path==="werkstatt.html"&&id){
   const e=d.entries.find(e=>e.id===id);
   if(e&&(!mint||e.module===mint))return e;
 }
 return matches.find(e=>e.id===id)||(!id&&matches.length===1?matches[0]:null);
}
function assignment(parent){
 const value=note();if(!value||!parent||parent.querySelector(".zuweisung"))return;
 const box=document.createElement("aside");box.className="card zuweisung";
 const h=document.createElement("strong");h.textContent="Dein Arbeitsauftrag";
 const p=document.createElement("p");p.textContent=value;p.style.whiteSpace="pre-wrap";box.append(h,p);parent.prepend(box);
}
async function copy(value,button){
 try{await navigator.clipboard.writeText(value);button.textContent="Kopiert";}
 catch{const input=document.createElement("textarea");input.value=value;input.readOnly=true;button.after(input);input.select();button.textContent="Link markieren und kopieren";}
}
window.KursPfad={root,data,url,target,current,note,assignment,copy};
})();
