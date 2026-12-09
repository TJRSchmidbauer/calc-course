/* Small interactive explanations for the four new lessons.
   The original Register and Kurz-Check remain the only navigation and assessment. */
(function(){
"use strict";
const ns="http://www.w3.org/2000/svg",fmt=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
function add(parent,tag,attrs,text){const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;parent.append(n);return n}
function button(text,handler){const b=el("button",text,"btn");b.type="button";b.onclick=handler;return b}
function range(label,min,max,step,value,handler){const l=el("label",label+" "),o=el("output"),i=el("input");i.type="range";i.min=min;i.max=max;i.step=step;i.value=value;i.setAttribute("aria-label",label);l.append(o,i);i.oninput=()=>{o.textContent=fmt(+i.value);handler()};o.textContent=fmt(+i.value);return {l,i}}
function svg(){const s=document.createElementNS(ns,"svg");s.setAttribute("viewBox","0 0 640 280");s.setAttribute("role","img");return s}
function demo(parent,title){const box=el("div","","anim fach-animation extra-demo"),say=el("p",title,"anim-say"),controls=el("div","","fach-controls"),status=el("p","","fach-values");status.setAttribute("aria-live","polite");box.append(say,controls);const details=parent.querySelector("details");if(details)details.before(box);else parent.append(box);return {box,say,controls,status}}
function flow(parent){
 const {box,controls,status}=demo(parent,"Verändere die Eingaben. Verfolge, wie die Werte von Zelle zu Zelle weitergegeben werden.");
 let stage=0;
 const n=range("Anzahl",1,12,1,4,render),p=range("Einzelpreis in €",5,40,5,25,render);
 controls.append(n.l,p.l);
 const table=el("table","","plain flow-demo");const head=el("tr"),row=el("tr"),forms=el("tr");
 ["A · Anzahl","B · Preis","C · Summe","D · Rabatt","E · Endpreis"].forEach(t=>head.append(el("th",t)));
 for(let j=0;j<5;j++){row.append(el("td","—"));const td=el("td");forms.append(td)}
 const codes=["","","=A2*B2","=WENN(C2>=100;C2*0,1;0)","=C2-D2"];
 codes.forEach((s,i)=>{if(s)forms.cells[i].append(el("code",s,"long"))});
 table.append(head,row,forms);const wrap=el("div","","demo-overflow");wrap.append(table);
 const next=button("Weiter ▶",()=>{stage=(stage+1)%4;render()});
 box.append(wrap,status,next);
 function render(){
  const q=+n.i.value,price=+p.i.value,total=q*price,discount=total>=100?total*.1:0;
  [q,fmt(price)+" €",fmt(total)+" €",fmt(discount)+" €",fmt(total-discount)+" €"].forEach((v,i)=>{row.cells[i].textContent=i<2||i<=stage+1?String(v):"—";forms.cells[i].style.visibility=i<=stage+1?"visible":"hidden"});
  status.textContent=["Die Zellen A2 und B2 sind die Eingaben.","C2 multipliziert die beiden Eingaben.","D2 prüft die Rabattgrenze. C2 wird an zwei Stellen gebraucht.","E2 zieht den Rabatt von der Summe ab."][stage];
  next.textContent=stage===3?"↺ Nochmal ansehen":"Weiter ▶";
 }
 render();
}
function axes(parent){
 const {box,controls,status}=demo(parent,"Verschiebe den Beginn der y-Achse. Die Mitgliederzahlen ändern sich dabei nicht.");
 const graph=svg();graph.setAttribute("aria-label","Säulendiagramm mit veränderlichem Beginn der y-Achse");
 const start=range("y-Achse beginnt bei",0,190,10,0,render);controls.append(start.l);
 controls.append(button("Achse bei 0",()=>{start.i.value=0;start.i.oninput()}),button("Achse bei 190",()=>{start.i.value=190;start.i.oninput()}));
 box.append(graph,status);
 function render(){
  const low=+start.i.value,high=220,Y=y=>240-(y-low)/(high-low)*205;graph.replaceChildren();
  add(graph,"path",{d:"M70 25V240H610",stroke:"currentColor",fill:"none"});
  for(let i=0;i<=4;i++){const y=low+(high-low)*i/4;add(graph,"line",{x1:70,x2:610,y1:Y(y),y2:Y(y),stroke:"var(--line)"});add(graph,"text",{x:62,y:Y(y)+4,"text-anchor":"end",fill:"currentColor","font-size":13},fmt(y))}
  [200,210].forEach((n,i)=>{const x=175+i*230;add(graph,"rect",{x,y:Y(n),width:90,height:240-Y(n),rx:3,fill:"var(--accent)"});add(graph,"text",{x:x+45,y:Y(n)-7,"text-anchor":"middle",fill:"currentColor","font-size":15},String(n));add(graph,"text",{x:x+45,y:263,"text-anchor":"middle",fill:"currentColor","font-size":14},String(2024+i))});
  status.textContent="Tatsächliche Zunahme: 5 %. Verhältnis der sichtbaren Säulenhöhen: "+fmt((210-low)/(200-low))+".";
 }
 render();
}
function table(parent){
 const {box,controls,status}=demo(parent,"Entscheide: Wann lohnt sich das Ausfüllen einer Formel?");
 const count=range("Anzahl der Temperaturen",1,50,1,1,render);controls.append(count.l);
 const tbl=el("table","","plain"),h=el("tr");h.append(el("th","Fahrenheit in °F"),el("th","Celsius in °C"));const body=el("tbody");tbl.append(h,body);
 const formula=el("p");formula.append(el("span","Tabellenformel:","anim-part")," ",el("code","=(A2-32)*5/9"));
 box.append(formula,tbl,status);
 function render(){const n=+count.i.value;body.replaceChildren();for(let i=0;i<Math.min(n,6);i++){const r=el("tr");r.append(el("td",fmt(32+i*9)),el("td",fmt(i*5)));body.append(r)}if(n>6){const r=el("tr");r.append(el("td","…"),el("td","…"));body.append(r)}
  status.textContent=n===1?"Bei nur einem Wert kann Kopfrechnen oder Papier schneller sein.":"Bei "+n+" Werten kannst du die Formel einmal eingeben und "+(n-1)+"-mal ausfüllen. Die Formel bleibt dieselbe."}
 render();
}
function points(parent){
 const {box,controls,status}=demo(parent,"Vergleiche gleichmäßig angeordnete Kategorien mit einer numerischen x-Achse.");
 const graph=svg();graph.setAttribute("aria-label","Vergleich Säulendiagramm und XY-Punktdiagramm");
 let numeric=true;
 const xy=button("XY-Punktdiagramm",()=>{numeric=true;render()}),cat=button("Säulendiagramm",()=>{numeric=false;render()});
 controls.append(xy,cat);box.append(graph,status);
 function render(){graph.replaceChildren();const X=v=>70+v/10*540,Y=v=>240-v/100*210;add(graph,"path",{d:"M55 22V240H620",stroke:"currentColor",fill:"none"});for(let y=0;y<=100;y+=25){add(graph,"line",{x1:55,x2:620,y1:Y(y),y2:Y(y),stroke:"var(--line)"});add(graph,"text",{x:48,y:Y(y)+4,"text-anchor":"end",fill:"currentColor","font-size":13},String(y))}
 [0,1,2,5,10].forEach((x,i)=>{const xx=numeric?X(x):100+120*i;const yy=Y(x*x);if(numeric)add(graph,"circle",{cx:xx,cy:yy,r:6,fill:"var(--accent)"});else add(graph,"rect",{x:xx-24,y:yy,width:48,height:240-yy,fill:"var(--accent)"});add(graph,"text",{x:xx,y:262,"text-anchor":"middle",fill:"currentColor","font-size":13},String(x))});
 xy.setAttribute("aria-pressed",String(numeric));cat.setAttribute("aria-pressed",String(!numeric));status.textContent=numeric?"Die x-Achse ist maßstäblich. Von 5 bis 10 ist der Abstand fünfmal so groß wie von 0 bis 1.":"Alle Kategorien stehen im gleichen Abstand. Die tatsächlichen x-Abstände sind nicht erkennbar."}
 render();
}
window.TKSExtraDemos={mount:(id,panels)=>{if(id==="13")flow(panels[0]);if(id==="14"){axes(panels[0]);for(const graph of panels[0].querySelectorAll(":scope > svg"))graph.remove()}if(id==="15")table(panels[0]);if(id==="16")points(panels[1]||panels[0])}};
})();
