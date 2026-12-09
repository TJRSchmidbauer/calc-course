/* Local, accessible explanations: mathematical notation is not spreadsheet syntax.
   No renderer, network service or external library. Inspired by Seibert's click-paced Anim. */
(function(){
"use strict";
const ns="http://www.w3.org/2000/svg";
const mi=s=>"<mi>"+s+"</mi>", mn=s=>"<mn>"+s+"</mn>", mo=s=>"<mo>"+s+"</mo>";
const row=(...a)=>"<mrow>"+a.join("")+"</mrow>";
const sub=(a,b)=>"<msub>"+a+b+"</msub>", sup=(a,b)=>"<msup>"+a+b+"</msup>";
const frac=(a,b)=>"<mfrac>"+row(a)+row(b)+"</mfrac>";
const sum=(term)=>row("<munderover>"+mo("∑")+row(mi("i"),mo("="),mn(1))+mi("n")+"</munderover>",term);
const sqrt=a=>"<msqrt>"+a+"</msqrt>", par=a=>row(mo("("),a,mo(")"));
const eq=(a,b)=>row(a,mo("="),b), mul=(a,b)=>row(a,mo("·"),b);
const plus=(a,b)=>row(a,mo("+"),b), minus=(a,b)=>row(a,mo("−"),b);
const call=(name,a)=>row(mi(name),par(a)), squared=a=>sup(a,mn(2));
const x=mi("x"), y=mi("y"), t=mi("t"), r=mi("r"), a=mi("a"), b=mi("b"), m=mi("m"), U=mi("U"), tau=mi("τ"), T=mi("T"), phi=mi("φ"), v0=sub(mi("v"),mn(0)), U0=sub(U,mn(0)), Uinf=sub(U,mi("∞")), ay=sub(a,mi("y")), yn=sub(y,mi("i")), yhat=sub(mi("ŷ"),mi("i"));
const expneg=sup(mi("e"),row(mo("−"),frac(t,tau)));
const f={
 nu5:[eq(sub(mi("Δh"),mi("i")),minus(sub(mi("h"),mi("i")),sub(mi("h"),minus(mi("i"),mn(1)))))],
 nu7:[eq(mi("ρ"),frac(m,mi("V")))],
 m6:[eq(mi("x̄"),frac(sum(sub(x,mi("i"))),mi("n")))],
 m7:[eq(call("f",x),minus(mul(mn(2),squared(x)),mn(3)))],
 m8f:[eq(row(sub(mi("K"),mi("A")),par(x)),plus(mn(20),mul(mn("0,30"),x))),eq(row(sub(mi("K"),mi("B")),par(x)),plus(mn(50),mul(mn("0,20"),x)))],
 m8z:[eq(mi("h"),frac(mi("H"),mi("n"))),eq(mi("P"),frac(mn(1),mn(6)))],
 m9:[eq(sub(x,plus(mi("n"),mn(1))),frac(plus(sub(x,mi("n")),frac(a,sub(x,mi("n")))),mn(2))),eq(a,mn(10)),sqrt(mn(10))],
 m10:[row(mi("π"),mo("≈"),mul(mn(4),frac(sub(mi("N"),mi("Treffer")),sub(mi("N"),mi("gesamt")))))],
 m11:[eq(call("f",x),minus(sup(x,mn(3)),mn(2))),eq(sub(x,plus(mi("n"),mn(1))),minus(sub(x,mi("n")),frac(call("f",sub(x,mi("n"))),call("f′",sub(x,mi("n"))))))],
 ph8:[eq(mi("F"),mul(mi("D"),mi("s")))],
 ph10:[eq(plus(mul(sub(m,mn(1)),sub(mi("v"),mn(1))),mul(sub(m,mn(2)),sub(mi("v"),mn(2)))),mul(par(plus(sub(m,mn(1)),sub(m,mn(2)))),mi("v′")))],
 inf9:[eq(sub(mi("P"),mi("Ende")),minus(sub(mi("P"),mi("Summe")),mi("Rabatt")))],
 m12reg:[eq(mi("ŷ"),plus(mul(m,x),b)),eq(sub(mi("e"),mi("i")),minus(yn,yhat)),eq(mi("S"),sum(squared(par(minus(yn,yhat)))))],
 "ph12-potential":[eq(call("φ",x),plus(mul(a,x),b)),eq(sub(mi("E"),mi("x")),row(mo("−"),frac(row(mi("d"),phi),row(mi("d"),x))))],
 "ph12-querfeld":[eq(x,mul(v0,t)),eq(y,mul(frac(ay,mn(2)),squared(t))),eq(y,mul(frac(ay,mul(mn(2),squared(v0))),squared(x)))],
 "ph12-coulomb":[eq(mi("F"),frac(a,squared(r))),eq(a,mul(frac(mn(1),mul(mul(mn(4),mi("π")),sub(mi("ε"),mn(0)))),row(mo("|"),sub(mi("q"),mn(1)),sub(mi("q"),mn(2)),mo("|"))))],
 "ph12-entladung":[eq(call("U",t),mul(U0,expneg)),eq(tau,mul(mi("R"),mi("C")))],
 "ph12-aufladung":[eq(call("U",t),mul(Uinf,par(minus(mn(1),expneg)))),eq(tau,mul(mi("R"),mi("C")))],
 "ph12-schwingung":[eq(call("U",t),mul(U0,call("cos",frac(row(mn(2),mo("·"),mi("π"),mo("·"),t),T)))),eq(T,mul(row(mn(2),mi("π")),sqrt(mul(mi("L"),mi("C")))))]
};
const configs={
 m12reg:{a:-2.15,b:49.23,min:-4,max:0,step:.05,label:"Steigung m",unit:"kWh/(Tag·°C)",symbol:"Temperatur",yLabel:"Heizenergie",fn:(x,a,b)=>a*x+b,explain:"Je negativer die Steigung, desto stärker sinkt der modellierte Heizbedarf mit der Temperatur.",code:"=$H$2*A2+$H$3"},
 "ph12-potential":{a:.8,b:1,min:.2,max:1.4,step:.05,label:"Steigung a",unit:"V/cm",symbol:"Ort",yLabel:"Potential",fn:(x,a,b)=>a*x+b,explain:"Die Feldstärke ist die negative Potentialsteigung. Eine Steigung in V/cm muss für V/m mit 100 multipliziert werden.",code:"=$H$2*A2+$H$3"},
 "ph12-querfeld":{a:.11,b:0,min:.03,max:.22,step:.005,label:"Bahnparameter a",unit:"1/cm",symbol:"x",yLabel:"y",fn:(x,a)=>a*x*x,explain:"Die Auslenkung wächst quadratisch mit x. Bei doppelter Eintrittsgeschwindigkeit wird a unter gleichen Feldbedingungen geviertelt.",code:"=$H$2*A2^2"},
 "ph12-coulomb":{a:80,b:0,min:20,max:140,step:5,label:"Kraftparameter a",unit:"mN·cm²",symbol:"Abstand",yLabel:"Kraft",fn:(x,a)=>a/(x*x),explain:"Beim doppelten Abstand bleibt nur ein Viertel der Kraft. Die Modellkurve gilt für r > 0.",code:"=$H$2/A2^2"},
 "ph12-entladung":{a:3,b:5,min:1,max:6,step:.1,label:"Zeitkonstante τ",unit:"s",symbol:"Zeit",yLabel:"Spannung",fn:(x,a,b)=>b*Math.exp(-x/a),explain:"Nach einer Zeitkonstante ist die Spannung auf etwa 36,8 % des Anfangswerts gefallen.",code:"=$H$2*EXP(-A2/$H$3)"},
 "ph12-aufladung":{a:3,b:5,min:1,max:6,step:.1,label:"Zeitkonstante τ",unit:"s",symbol:"Zeit",yLabel:"Spannung",fn:(x,a,b)=>b*(-Math.expm1(-x/a)),explain:"Nach einer Zeitkonstante sind etwa 63,2 % der Endspannung erreicht. Die Kurve nähert sich der Endspannung an.",code:"=$H$2*(1-EXP(-A2/$H$3))"},
 "ph12-schwingung":{a:8,b:2,min:4,max:12,step:.2,label:"Periodendauer T",unit:"ms",symbol:"Zeit",yLabel:"Spannung",fn:(x,a,b)=>b*Math.cos(2*Math.PI*x/a),explain:"Die Periodendauer ist die Zeit zwischen zwei gleichen Schwingungszuständen. Die Frequenz ist ihr Kehrwert (T in Sekunden).",code:"=$H$2*COS(2*PI()*A2/$H$3)"}
};
const fmt=v=>v.toLocaleString("de-DE",{maximumFractionDigits:4});
function formulas(parent,id){
 if(!f[id])return;
 const el=document.createElement("div");el.className="math-formulas";el.setAttribute("aria-label","Mathematische Formeln");
 for(const body of f[id]){
   const line=document.createElement("div");line.className="math-formula";
   line.innerHTML='<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">'+body+'</math>';
   el.append(line);
 }
 parent.append(el);
}
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
function animation(parent,mod,done){
 const c=configs[mod.id];if(!c)return false;
 const [header,...lines]=mod.daten.trim().split("\n"), [xh,yh]=header.split(";");
 const data=lines.map(l=>l.split(";").slice(0,2).map(s=>Number(s.replace(",",".")))).filter(p=>p.every(Number.isFinite));
 if(data.length<2)return false;
 const xmin=Math.min(...data.map(p=>p[0])),xmax=Math.max(...data.map(p=>p[0]));
 const box=node("div","","anim fach-animation"), say=node("p","Schau dir an, wie aus den Beispieldaten ein Modell wird.","anim-say");
 const plot=document.createElementNS(ns,"svg");plot.setAttribute("viewBox","0 0 640 310");plot.setAttribute("role","img");plot.setAttribute("aria-label",yh+" in Abhängigkeit von "+xh+"; Daten, Modell und Residuen");
 const controls=node("div","","fach-controls"), label=node("label",c.label+" "), param=node("input"), output=node("output");
 param.type="range";param.min=c.min;param.max=c.max;param.step=c.step;param.value=c.a;param.setAttribute("aria-label",c.label);label.append(output,param);controls.append(label);
 const scanLabel=node("label",c.symbol+" im Modell "),scan=node("input");scan.type="range";scan.min=xmin;scan.max=xmax;scan.step=(xmax-xmin)/200;scan.value=xmin;scan.setAttribute("aria-label",c.symbol+" im Modell");scanLabel.append(scan);controls.append(scanLabel);
 const value=node("p","","fach-values"), sheet=node("p","","fach-sheet");sheet.append(node("span","In GridCraft, Zelle C2:","anim-part")," ",node("code",c.code));
 const play=node("button","▶ Verlauf abspielen","btn");play.type="button";controls.append(play);
 const nav=node("div","","anim-ctl"), dots=node("span","","anim-dots"), next=node("button","▶ Start","btn anim-btn");next.type="button";dots.setAttribute("aria-hidden","true");for(let i=0;i<4;i++)dots.append(node("i"));nav.append(dots,next);
 box.append(say,plot,controls,value,sheet,nav);parent.append(box);
 let stage=-1,frame=0,run=0;
 function stop(){run++;if(frame)cancelAnimationFrame(frame);frame=0;play.textContent="▶ Verlauf abspielen"}
 function add(tag,attrs,text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;plot.append(n);return n}
 function render(){
  const av=Number(param.value),xv=Number(scan.value),fn=x=>c.fn(x,av,c.b);
  const samples=Array.from({length:121},(_,i)=>xmin+(xmax-xmin)*i/120);
  const vals=[0,...(stage>=0?data.map(p=>p[1]):[1]),...(stage>=1?samples.map(fn):[])];
  const lo=Math.min(...vals),hi=Math.max(...vals),pad=(hi-lo||1)*.08;
  const X=x=>65+(x-xmin)/(xmax-xmin)*550,Y=y=>260-(y-lo+pad)/(hi-lo+2*pad)*216;
  plot.replaceChildren();
  for(let i=0;i<=4;i++){const y=lo+(hi-lo)*i/4,x=xmin+(xmax-xmin)*i/4;add("line",{x1:65,y1:Y(y),x2:615,y2:Y(y),stroke:"var(--line)","stroke-width":1});add("text",{x:58,y:Y(y)+4,"text-anchor":"end",fill:"currentColor","font-size":12},fmt(y));add("text",{x:X(x),y:279,"text-anchor":"middle",fill:"currentColor","font-size":12},fmt(x))}
  add("path",{d:"M65 30V260H615",fill:"none",stroke:"currentColor"});
  add("text",{x:65,y:17,fill:"currentColor","font-size":13},yh);
  add("text",{x:615,y:300,"text-anchor":"end",fill:"currentColor","font-size":13},xh);
  if(stage>=1)add("polyline",{points:samples.map(x=>X(x)+","+Y(fn(x))).join(" "),fill:"none",stroke:"var(--accent)","stroke-width":3,class:"model-curve"});
  if(stage>=3)for(const [x,y] of data)add("line",{x1:X(x),x2:X(x),y1:Y(y),y2:Y(fn(x)),stroke:"var(--brand-dot)","stroke-width":3,class:"model-residual"});
  if(stage>=0)for(const [x,y] of data)add("circle",{cx:X(x),cy:Y(y),r:5,fill:"var(--text)",stroke:"var(--surface)","stroke-width":1.5,class:"model-point"});
  if(stage>=2){add("line",{x1:X(xv),x2:X(xv),y1:30,y2:260,stroke:"var(--muted)","stroke-dasharray":"4 4"});add("circle",{cx:X(xv),cy:Y(fn(xv)),r:7,fill:"var(--brand-dot)",stroke:"var(--text)","stroke-width":1.2,class:"model-marker"})}
  output.textContent=fmt(av)+" "+c.unit;
  const loss=data.reduce((sum,[x,y])=>sum+(y-fn(x))**2,0);
  value.replaceChildren();
  const item=(label,val)=>{const group=node("span","","model-value");group.append(node("span",label,"value-label")," ",node("bdi",val));group.lastChild.dir="ltr";value.append(group)};
  if(stage===0)value.textContent="Die Punkte sind konstruierte Beispielwerte.";
  if(stage===1)item(c.label,fmt(av)+" "+c.unit);
  if(stage>=2){item(xh,fmt(xv));item(yh,fmt(fn(xv)));if(stage>=3)item("Fehlerquadratsumme",fmt(loss));}
  controls.hidden=stage<1;scanLabel.hidden=play.hidden=stage<2;sheet.hidden=stage<3;
 }
 const messages=["Trage die Werte als Punkte ein. Was fällt dir auf?","Jetzt erscheint die Modellkurve. Verändere den Parameter und beobachte den Unterschied.",c.explain,"Die farbigen Strecken sind die Residuen. Ändere den Parameter und versuche, die Fehlerquadratsumme zu verkleinern. Mit der Formel in C2 rechnest du in GridCraft weiter."];
 function animate(){
  stop();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){scan.value=xmax;render();return}
  const ticket=run;const start=performance.now();play.textContent="Ⅱ Pause";
  function tick(now){if(ticket!==run)return;if(box.closest("[hidden]")){stop();return}const p=Math.min(1,(now-start)/4000);scan.value=xmin+p*(xmax-xmin);render();if(p<1)frame=requestAnimationFrame(tick);else stop()}
  frame=requestAnimationFrame(tick);
 }
 play.onclick=()=>frame?stop():animate();
 param.oninput=scan.oninput=()=>{stop();render()};
 next.onclick=()=>{stop();stage=stage===3?0:stage+1;if(stage===0){param.value=c.a;scan.value=xmin}say.replaceChildren(node("span",messages[stage],"anim-part"));if(stage===2)say.append(" ",node("span","Fahre die Kurve mit dem Regler ab oder spiele den Verlauf ab.","anim-part"));box.dataset.stage=String(stage);Array.from(dots.children).forEach((el,i)=>el.classList.toggle("on",i<=stage));next.textContent=stage===3?"↺ Nochmal ansehen":"Weiter ▶";render();if(stage===3&&done)done()};
 render();return true;
}
window.TKSFachmodelle={formulas,animation};
})();
