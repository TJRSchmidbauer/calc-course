import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root='http://127.0.0.1:8765';
const structure=JSON.parse(await fs.readFile('assets/kursstruktur.json','utf8'));
const modules=JSON.parse(await fs.readFile('assets/lehrplan-module.json','utf8'));
const langs=['en','fr','es','uk','ru','tr','pl','ro','bs','sq','vi','ar','fa'];
const norm=s=>String(s).replace(/\s+/g,' ').trim();
const results=[],failures=[],errors=[],external=[],animationResults=[],coverage=[];
const correct={nu5:1,m6:0,nu7:2,m7:1,m8f:1,m8z:1,ph8:1,m9:0,inf9:1,m10:0,ph10:0,m11:1};
const browser=await chromium.launch();
const context=await browser.newContext({locale:'de-DE',viewport:{width:1280,height:850}});
const page=await context.newPage();page.setDefaultTimeout(5000);
context.on('request',r=>{if(!r.url().startsWith(root+'/')&&!/^(data:|blob:)/.test(r.url()))external.push(r.url())});
page.on('pageerror',e=>errors.push(String(e)));
async function language(lang){
 await page.locator('#sprachhilfe-auswahl').selectOption(lang);
 await page.waitForFunction(l=>window.I18N?.ready&&window.I18N.lang===l,lang);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
}
async function inspect(){
 return page.evaluate(()=>{
  const norm=s=>s.replace(/\s+/g,' ').trim();
  function source(n){const c=n.cloneNode(true);c.querySelectorAll('.sprachhilfe-text').forEach(x=>x.remove());c.querySelectorAll('.inline-math').forEach(x=>x.replaceWith(x.dataset.original));return norm(c.textContent)}
  const all=[...document.querySelectorAll('main h1,main h2,main h3,main p,main li,main summary,main .choice,main .reg-label,#mint-task p,#mint-task summary,#mint-task .work-step strong')];
  return {texts:all.map(n=>({de:source(n),tr:[...n.children].find(x=>x.classList.contains('sprachhilfe-text'))?.textContent||'',lang:[...n.children].find(x=>x.classList.contains('sprachhilfe-text'))?.lang||''})),
  count:document.querySelectorAll('.sprachhilfe-text').length,invalid:[...document.querySelectorAll('.sprachhilfe-text')].filter(n=>n.lang!==window.I18N.lang||n.querySelector('.sprachhilfe-text')).length,
  missingDir:[...document.querySelectorAll('.sprachhilfe-text[lang=ar],.sprachhilfe-text[lang=fa]')].filter(n=>n.dir!=='rtl').length,
  math:document.querySelectorAll('math').length};
 });
}
async function verifyAnimation(e,lang){
 const box=page.locator('.fach-animation'),next=box.locator('.anim-btn'),say=box.locator('.anim-say');
 const stages=[];
 for(let stage=0;stage<4;stage++){
  await next.click();
  await page.waitForFunction(stage=>document.querySelector('.fach-animation')?.dataset.stage===String(stage),stage);
  await page.waitForFunction(l=>{const el=document.querySelector('.fach-animation .anim-say');return !!el?.querySelector('.sprachhilfe-text[lang="'+l+'"]')},lang,{timeout:3000});
  if(e.grade===12&&stage===2)assert.equal(await say.locator('.sprachhilfe-text').count(),2,'two independent stage-2 explanations');
  if(stage===3){
   const code=await box.locator('.fach-sheet code').textContent();
   assert(code.trim().startsWith('='),'spreadsheet formula must remain editable German syntax');
   assert.equal(await box.locator('.fach-sheet code .sprachhilfe-text').count(),0);
   const hint=e.grade===12?'In GridCraft, Zelle C2:':'In GridCraft:';
   const ui=JSON.parse(await fs.readFile('assets/i18n/'+lang+'/fach-ui.json','utf8'));
   // Proper names need not be duplicated when the translation is identical.
   if(ui[hint]!==hint)await box.locator('.fach-sheet .sprachhilfe-text').first().waitFor();
   else assert.equal(await box.locator('.fach-sheet .anim-part').innerText(),hint);
   const slider=box.locator('input[type=range]').first();
   await slider.evaluate(n=>{n.value=n.max;n.dispatchEvent(new Event('input',{bubbles:true}))});
   assert(!(await box.locator('.fach-values').innerText()).includes('NaN'));
  }
  stages.push(stage);
 }
 if(Object.hasOwn(correct,e.module)){
  const quiz=box.locator('.fach-mini-check');
  await quiz.locator('.quiz-q .sprachhilfe-text').first().waitFor();
  const options=quiz.locator('.choice'),wrong=(correct[e.module]+1)%await options.count();
  await options.nth(wrong).click();
  await quiz.locator('.btn-row button').click();
  await quiz.locator('.quiz-why .sprachhilfe-text').first().waitFor();
  assert(await quiz.locator('.choice.wrong').count()===1);
 }
 animationResults.push({id:e.id,lang,stages,quiz:Object.hasOwn(correct,e.module)});
}
async function verifyRegression(path,lang){
 const curve=path.endsWith('12-physik-regression.html');
 if(!curve&&!path.endsWith('11-regression.html'))return;
 const file=curve?'fach-extra-4':'fach-extra-3';
 const dictionary=JSON.parse(await fs.readFile('assets/i18n/'+lang+'/'+file+'.json','utf8'));
 const pattern=curve?'Fehlerquadratsumme: {} · a = {} · Parameter = {}':'Fehlerquadratsumme: {}';
 const stat=page.locator(curve?'#stats':'#sse');
 if(curve){
  const selection=page.locator('#model');
  await selection.selectOption('linear');
  const label=await selection.locator('option[value=linear]').textContent();
  if(dictionary['Linear: a·x+b']!=='Linear: a·x+b')assert(label.includes(dictionary['Linear: a·x+b']),lang+' translated model option');
  assert.equal(await selection.inputValue(),'linear');
 }else{
  await page.locator('#m').evaluate(n=>{n.value='-1';n.dispatchEvent(new Event('input',{bubbles:true}))});
 }
 await page.locator('#fit').click();
 await stat.locator('.sprachhilfe-text[lang="'+lang+'"]').first().waitFor();
 assert(!/NaN|Infinity/.test(await stat.innerText()),lang+' finite regression result');
 await page.locator('#reset').click();
 if(!curve)assert(await page.locator('.reg-math math mfrac').count()>=2,'regression and correlation fractions rendered');
}
async function record(e,lang,s,required=[]){
 const missing=required.filter(k=>!s.texts.some(t=>(t.de===norm(k)||t.de.endsWith(' '+norm(k)))&&t.lang===lang&&t.tr.trim()));
 const row={entry:e,lang,translated:s.count,unmatched:s.texts.filter(t=>t.de.length>3&&!t.tr).map(t=>t.de),missing};
 results.push(row);
 if(!s.count||s.invalid||s.missingDir||missing.length){const failure={entry:e,lang,missing,count:s.count,invalid:s.invalid,missingDir:s.missingDir};failures.push(failure);console.log('FAIL',JSON.stringify(failure));}
}
try{
 for(const e of structure.entries){
  const u=new URL(e.kind==='fachaufgabe'?'/aufgabe.html':'/'+e.path,root);u.searchParams.set('einheit',e.id);u.searchParams.set('lang','de');
  if(e.kind==='fachaufgabe')u.searchParams.set('mint',e.module);
  await page.goto(u.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(n=>document.title.startsWith(n+' '),e.number);
  await page.locator('#sprachhilfe-auswahl').waitFor();
  if(e.kind==='fachaufgabe')await page.locator('#lernen .math-formula math').first().waitFor({state:'attached'});
  const m=modules.find(m=>m.id===e.module);
  const fields=m?['titel','lernziel','idee','auftrag','vorwissen','hinweis','loesung','typische_fehler','transfer','beispieltyp'].map(k=>m[k]).filter(Boolean).concat(m.schritte||[]):[];
  for(const lang of langs){await language(lang);await record(e.id,lang,await inspect(),fields);if(!m&&e.path&&/extra\/(11-regression|12-physik-regression)\.html$/.test(e.path)){try{await verifyRegression(e.path,lang)}catch(error){failures.push({entry:e.id,lang,regression:String(error)});console.log('FAIL',String(error))}}if(m){try{await verifyAnimation(e,lang)}catch(error){const failure={entry:e.id,lang,animation:String(error)};failures.push(failure);console.log('FAIL',JSON.stringify(failure));const next=page.locator('.fach-animation .anim-btn');for(let i=0;i<4;i++){if(await page.locator('.fach-animation').getAttribute('data-stage')==='3')break;await next.click()}}}}
  if(m&&Object.hasOwn(correct,e.module)){const quiz=page.locator('.fach-mini-check');await quiz.locator('.choice').nth(correct[e.module]).click();await quiz.locator('.btn-row button').click();assert.equal(await quiz.locator('.choice.right').count(),1);for(const lang of langs){await language(lang);await quiz.locator('.quiz-why .sprachhilfe-text').first().waitFor();}}
  await language('de');assert.equal(await page.locator('.sprachhilfe-text').count(),0,e.id+' German mode');console.log('Course',e.id,'checked');
 }
 // All 19 workspaces in every language; no editor initialization necessary for text inspection.
 for(const m of modules){
  const e=structure.entries.find(e=>e.module===m.id);if(!e)continue;
  const u=new URL('/werkstatt.html',root);u.searchParams.set('mint',m.id);u.searchParams.set('einheit',e.id);u.searchParams.set('lang','de');
  await page.goto(u.href,{waitUntil:'domcontentloaded'});
  await page.locator('#mint-task .work-step').waitFor();
  for(const lang of langs){
   await language(lang);
   const fields=['titel','idee','lernziel','vorwissen','beispieltyp','auftrag','hinweis','typische_fehler','loesung','transfer'].map(k=>m[k]).filter(Boolean);
   await record('werkstatt:'+m.id,lang,await inspect(),fields);
   // Test each actual work-step; switching must replace rather than accumulate old translations.
   const prev=page.locator('.work-step button').first(),next=page.locator('.work-step button').last();
   while(await prev.isEnabled())await prev.click();
   for(let i=0;i<m.schritte.length;i++){
    await page.waitForFunction(({l,de})=>{const p=document.querySelector('.work-step p .sprachhilfe-text');return p?.lang===l&&p.dataset.source===de},{l:lang,de:norm(m.schritte[i])},{timeout:5000}).catch(()=>failures.push({entry:'werkstatt:'+m.id,lang,step:i+1}));
    if(i<m.schritte.length-1)await next.click();
   }
  }
 }
 // Report untranslated prose separately, so a green smoke test cannot hide gaps.
 const gaps=new Map();
 for(const row of results){
  for(const raw of row.unmatched){
   const de=norm(raw);
   if(de.length<12||!/[A-Za-zÄÖÜäöüß]{3}/.test(de)||/^[-+0-9.,:;\s]+$/.test(de))continue;
   const key=row.entry+'\u0000'+de;
   if(!gaps.has(key))gaps.set(key,{entry:row.entry,text:de,languages:[]});
   const item=gaps.get(key);if(!item.languages.includes(row.lang))item.languages.push(row.lang);
  }
 }
 coverage.push(...[...gaps.values()].sort((a,b)=>b.languages.length-a.languages.length||a.entry.localeCompare(b.entry)));
 console.log('Unmatched prose candidates:',coverage.length);
 for(const gap of coverage.slice(0,120))console.log('COVERAGE_GAP',JSON.stringify(gap));
 if(errors.length||external.length)failures.push({errors,external:[...new Set(external)]});
 console.log('Checked',results.length,'route/language combinations;',animationResults.length,'animation/language combinations;',failures.length,'failures');
 assert.equal(failures.length,0,JSON.stringify(failures.slice(0,20)));
}finally{
 await fs.mkdir('kursstruktur-report',{recursive:true});
 await fs.writeFile('kursstruktur-report/sprachhilfe.json',JSON.stringify({results,animationResults,failures,errors,external,coverage},null,2));
 await fs.writeFile('kursstruktur-report/uebersetzungsluecken.json',JSON.stringify(coverage,null,2));
 await browser.close();
}
