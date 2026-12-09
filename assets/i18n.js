/* Sprachhilfe (DaZ), CC BY-SA 4.0. Original dictionaries: herrseibert.de / KI Claude.
   German remains authoritative. Never replace exercise DOM or execute translated HTML. */
(function(){
"use strict";
const script=document.currentScript,base=new URL("./",script.src);
const langs={de:["Deutsch","Sprachhilfe aus"],en:["English","AI-generated translation. The operator cannot reliably verify it. Errors are possible. The German original is authoritative."],uk:["Українська","Переклад створено за допомогою ШІ. Адміністратор сайту не може надійно його перевірити. Можливі помилки. Визначальним є німецький оригінал."],ar:["العربية","أُعدّت الترجمة بمساعدة الذكاء الاصطناعي. لا يستطيع مسؤول الموقع التحقق منها بشكل موثوق. قد توجد أخطاء. النص الألماني الأصلي هو المرجع."],ru:["Русский","Перевод создан с помощью ИИ. Администратор сайта не может надёжно его проверить. Возможны ошибки. Определяющим является немецкий оригинал."],tr:["Türkçe","Çeviri yapay zekâ yardımıyla hazırlanmıştır. Site yöneticisi çeviriyi güvenilir biçimde doğrulayamaz. Hatalar olabilir. Almanca özgün metin esas alınır."],fa:["فارسی / دری","ترجمه با کمک هوش مصنوعی تهیه شده است. مسئول وب‌سایت نمی‌تواند آن را به‌طور قابل اعتماد بررسی کند. احتمال خطا وجود دارد. متن اصلی آلمانی ملاک است."],ro:["Română","Traducerea a fost realizată cu ajutorul inteligenței artificiale. Administratorul site-ului nu o poate verifica în mod fiabil. Pot exista erori. Textul original în germană este cel de referință."],sq:["Shqip","Përkthimi është krijuar me ndihmën e inteligjencës artificiale. Administratori i faqes nuk mund ta verifikojë me siguri. Mund të ketë gabime. Teksti origjinal në gjermanisht është përcaktues."],pl:["Polski","Tłumaczenie przygotowano z pomocą sztucznej inteligencji. Administrator strony nie może go wiarygodnie zweryfikować. Możliwe są błędy. Wiążący jest niemiecki oryginał."],vi:["Tiếng Việt","Bản dịch được tạo với sự hỗ trợ của trí tuệ nhân tạo. Người quản lý trang web không thể kiểm tra bản dịch một cách đáng tin cậy. Có thể có sai sót. Bản gốc tiếng Đức là văn bản chính thức để đối chiếu."],fr:["Français","La traduction a été réalisée à l’aide de l’intelligence artificielle. Le responsable du site ne peut pas la vérifier de manière fiable. Des erreurs sont possibles. Le texte original allemand fait foi."],es:["Español","La traducción se ha realizado con ayuda de inteligencia artificial. El responsable del sitio no puede verificarla de forma fiable. Puede contener errores. El texto original alemán es el de referencia."],bs:["Bosanski","Prijevod je izrađen uz pomoć umjetne inteligencije. Administrator stranice ne može ga pouzdano provjeriti. Moguće su greške. Mjerodavan je njemački original."]};
const page=script.dataset.page||location.pathname.split("/").pop().replace(/\.html$/,"")||"index";
const get=()=>{try{return localStorage.getItem("tks-sprachhilfe")||"de"}catch{return "de"}};
let lang=new URLSearchParams(location.search).get("lang")||get(), dict={}, generation=0, observer, loading=false;
if(!Object.hasOwn(langs,lang))lang="de";
// All existing interactive engines continue to receive German strings.
window.T=x=>x;window.I18N={lang:"de",T:window.T,ready:true};
const norm=s=>String(s).replace(/\s+/g," ").trim();
const plain=html=>{const doc=document.createElement("template");doc.innerHTML=String(html);doc.content.querySelectorAll("script,style,iframe,object,embed,img,svg").forEach(n=>n.remove());return norm(doc.content.textContent)};
const strip=s=>norm(String(s).replace(/^[\d.]+\s*/,"").replace(/\s*\d+\s*Min\s*$/,""));
let exact=new Map(),patterns=[],literalKeys=new Set();
function prepare(){exact=new Map();patterns=[];for(const [k,v] of Object.entries(dict)){if(typeof v!=="string")continue;const key=norm(k);if(/\{\d*\}/.test(key)){const parts=key.split(/\{\d*\}/);if(parts.join("").length<5)continue;const esc=x=>Array.from(x,c=>"\\^$.*+?()[]{}|".includes(c)?"\\"+c:c).join("");patterns.push({re:new RegExp("^"+parts.map(esc).join("(.+?)")+"$"),v,literal:literalKeys.has(k)});}else{const entry=literalKeys.has(k)?v:plain(v);exact.set(key,entry);const short=strip(key);if(short!==key&&short.length>3&&!exact.has(short))exact.set(short,entry)}}}
const skip="script,style,svg,math,code,kbd,pre,textarea,input,select,.mc-grid,.mc-bar,.ui-grid,.ui-bar,.ui-tabs,.lang-menu,.sprachhilfe-text,.sprachhilfe-hinweis,.zuweisung,.workbook-actions,footer";
const selector="main h1,main h2,main h3,main p,main li,main summary,main figcaption,main .rule,main .lead,main .t,main .anim-say,main .quiz-q,main .choice,main .fb,main .quiz-why,main .feedback-part,main .quiz-score,main .reg-label,main .btn,main .fach-values,main .fach-controls label,main .woerter td,main .mk,main .erklaerung,main .quiz-q,main .reg-next button,main .anim-btn,main .fb,main .hero .chip,main .workbook-open,main .gridcraft-note,main .gridcraft-note p,main .gridcraft-link,main .fach-sheet span,main label:has(input[type=checkbox]),main label:has(input[type=range]),main .btn-row button,main .anim-ctl button,#mint-task p,#mint-task li,#mint-task summary,#mint-task .work-step strong,#mint-task .work-step button,#status,#safe-entry label,#safe-entry small,#safe-entry button,.toolbar button,.toolbar #filename,.toolbar #course-context";
// Render mathematical notation in prose, not editable spreadsheet formulas.
const mathNS="http://www.w3.org/1998/Math/MathML";
const inlineForms={"U(t) = U∞·(1 − e^(−t/τ))":'<mrow><mi>U</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><msub><mi>U</mi><mi>∞</mi></msub><mo>·</mo><mo>(</mo><mn>1</mn><mo>−</mo><msup><mi>e</mi><mrow><mo>−</mo><mfrac><mi>t</mi><mi>τ</mi></mfrac></mrow></msup><mo>)</mo></mrow>',"a_y/(2v₀²)":'<mfrac><msub><mi>a</mi><mi>y</mi></msub><mrow><mn>2</mn><msup><msub><mi>v</mi><mn>0</mn></msub><mn>2</mn></msup></mrow></mfrac>',"U∞":'<msub><mi>U</mi><mi>∞</mi></msub>',"U₀":'<msub><mi>U</mi><mn>0</mn></msub>',"e^(−t/τ)":'<msup><mi>e</mi><mrow><mo>−</mo><mfrac><mi>t</mi><mi>τ</mi></mfrac></mrow></msup>',"x(n+1)":'<msub><mi>x</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub>',"x(n)":'<msub><mi>x</mi><mi>n</mi></msub>',"x(0)":'<msub><mi>x</mi><mn>0</mn></msub>'};
const formKeys=Object.keys(inlineForms).sort((a,b)=>b.length-a.length);
function typeset(n){
 const walk=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),nodes=[];
 while(walk.nextNode()){const t=walk.currentNode;if(!t.parentElement.closest("math,code,kbd,pre,script,style,input,textarea,.inline-math"))nodes.push(t)}
 for(const t of nodes){let rest=t.data,frag=document.createDocumentFragment(),changed=false;
 while(rest){let pos=-1,key="";for(const k of formKeys){const i=rest.indexOf(k);if(i>=0&&(pos<0||i<pos)){pos=i;key=k}}if(pos<0){frag.append(rest);break}
 changed=true;frag.append(rest.slice(0,pos));const w=document.createElement("span");w.className="inline-math";w.dataset.original=key;w.dir="ltr";const math=document.createElementNS(mathNS,"math");math.setAttribute("aria-label",key);math.innerHTML=inlineForms[key];w.append(math);frag.append(w);rest=rest.slice(pos+key.length);}
 if(changed)t.replaceWith(frag);}
}

// Preserve the left-to-right ordering of spreadsheet formulas, cell references and
// numerical expressions inside Arabic and Persian explanations.
function isolateMath(root){
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(walk.nextNode()){const t=walk.currentNode;if(!t.parentElement.closest("math,bdi,.inline-math"))nodes.push(t)}
 const re=/[A-Za-z0-9ρπτφ√∛∞Δ−≈≤≥±%€µΩ°$=<>()[\]{}+*/^|.,:;·⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉ₓ\-]+(?:[ \t]+[A-Za-z0-9ρπτφ√∛∞Δ−≈≤≥±%€µΩ°$=<>()[\]{}+*/^|.,:;·⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉ₓ\-]+)*/gu;
 for(const t of nodes){let end=0,changed=false;const f=document.createDocumentFragment();for(const m of t.data.matchAll(re)){if(!/[A-Za-z0-9ρπτφ√∛]/u.test(m[0]))continue;changed=true;f.append(t.data.slice(end,m.index));const b=document.createElement("bdi");b.dir="ltr";b.textContent=m[0];f.append(b);end=m.index+m[0].length}if(changed){f.append(t.data.slice(end));t.replaceWith(f)}}
}
const inserted=new Map();
function source(n,full=false){const copy=n.cloneNode(true);copy.querySelectorAll(".inline-math").forEach(x=>x.replaceWith(x.dataset.original));copy.querySelectorAll(".sprachhilfe-text,svg,math,input,select,textarea,output,.anim-dots"+(full?"":",.step-no,.chip")).forEach(x=>x.remove());return norm(copy.textContent)}
function lookup(key){const v=exact.get(key);if(v!==undefined)return v;for(const p of patterns){const m=p.re.exec(key);if(!m)continue;let i=0;return (p.literal?p.v:plain(p.v)).replace(/\{(\d*)\}/g,(_,n)=>m[1+(n!==""?+n:i++)]||"")}return ""}
function refresh(){
 if(observer)observer.disconnect();
 try{
 for(const [n,b] of inserted){if(!n.isConnected||!n.contains(b)||lang==="de"||b.dataset.source!==source(n)){b.remove();inserted.delete(n)}}
 for(const n of document.querySelectorAll("#lernen p,#lernen li,#mint-task p"))if(!n.closest(".zuweisung"))typeset(n);
 if(lang==="de"||loading)return;
 for(const n of document.querySelectorAll(selector)){if(n.matches(".woerter td")){const d=n.closest("details");if(d)d.open=true;}
 if(n.closest(skip)||n.querySelector("textarea,select")||inserted.has(n)||n.closest("[data-no-sprachhilfe]"))continue;if([...inserted.keys()].some(p=>p!==n&&p.contains(n)))continue;
 const key=source(n);if(!key||key.length>2500)continue;
 const tr=lookup(source(n,true))||lookup(key)||lookup(strip(key));if(!tr||tr===key)continue;
 for(const [child,old] of inserted){if(child!==n&&n.contains(child)){old.remove();inserted.delete(child)}}
 const b=document.createElement("span");b.className="sprachhilfe-text";b.lang=lang;b.dir=["ar","fa"].includes(lang)?"rtl":"ltr";b.dataset.source=key;b.textContent=tr;typeset(b);if(b.dir==="rtl")isolateMath(b);n.append(b);inserted.set(n,b);
 }
 }finally{if(observer)observer.observe(document.body,{childList:true,subtree:true,characterData:true})}
}
async function load(code,name){try{const r=await fetch(new URL("i18n/"+code+"/"+name+".json",base));return r.ok?await r.json():{}}catch{return {}}}
async function change(code){
 if(!Object.hasOwn(langs,code))return;
 lang=code;loading=true;window.I18N.lang=code;window.I18N.ready=false;const ticket=++generation;try{localStorage.setItem("tks-sprachhilfe",code)}catch{}
 for(const b of inserted.values())b.remove();inserted.clear();dict={};
 const note=document.getElementById("sprachhilfe-hinweis"),local=note.querySelector("[data-local]");
 note.hidden=code==="de";note.open=code!=="de";local.textContent=code==="de"?"":langs[code][1];local.lang=code;local.dir=["ar","fa"].includes(code)?"rtl":"ltr";
 if(code!=="de"){const sets=await Promise.all([load(code,"common"),load(code,page),load(code,"fachhilfe")]);if(ticket!==generation)return;dict=Object.assign({},...sets);literalKeys=new Set(Object.keys(sets[2]));prepare()}
 loading=false;refresh();window.I18N.ready=true;document.dispatchEvent(new CustomEvent("sprachhilfe-ready",{detail:{lang}}));
}
function init(){
 const bar=document.querySelector(".top .wrap,.toolbar");if(!bar||document.getElementById("sprachhilfe-auswahl"))return;
 const label=document.createElement("label");label.className="sprachhilfe-control";label.textContent="Sprachhilfe ";
 const select=document.createElement("select");select.id="sprachhilfe-auswahl";select.setAttribute("aria-label","Sprachhilfe / Language support");
 for(const [code,[name]] of Object.entries(langs)){const o=document.createElement("option");o.value=code;o.lang=code;o.textContent=code==="de"?"Aus · Deutsch":name;select.append(o)}
 select.value=lang;label.append(select);bar.append(label);
 const note=document.createElement("details");note.id="sprachhilfe-hinweis";note.className="sprachhilfe-hinweis";note.hidden=true;
 const summary=document.createElement("summary");summary.textContent="KI-Sprachhilfe · nicht sprachlich geprüft";
 const de=document.createElement("p");de.textContent="Die Übersetzungen wurden mit KI erstellt. Ich (Tobias Schmidbauer) kann sie mangels entsprechender Sprachkenntnisse nicht zuverlässig überprüfen. Fehler sind möglich. Maßgeblich ist die deutsche Originalfassung. Nicht übersetzte Texte bleiben deutsch.";
 const local=document.createElement("p");local.dataset.local="";note.append(summary,de,local);
 const main=document.querySelector("main");if(main)main.prepend(note);else bar.after(note);
 let pending=false;observer=new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;refresh()})}});
 select.onchange=()=>change(select.value);change(lang);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
