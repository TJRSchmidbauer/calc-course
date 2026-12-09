import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root='http://127.0.0.1:8765';
const browser=await chromium.launch();
const context=await browser.newContext({locale:'de-DE',viewport:{width:1280,height:850},acceptDownloads:true});
const page=await context.newPage(),errors=[],external=[],checks=[];
context.on('request',r=>{if(!r.url().startsWith(root+'/')&&!/^(data:|blob:)/.test(r.url()))external.push(r.url())});
page.on('pageerror',e=>errors.push(String(e)));
page.on('dialog',d=>d.accept());
const teacher=async()=>{await page.goto(root+'/lehrkraefte.html');await page.locator('#teacher-preview h3').first().waitFor();await page.locator('#assignment-grade').selectOption('9');await page.locator('#assignment-unit').selectOption('j9-m9');};
const lesson=async (mode,level='standard')=>{const u=new URL(root+'/lernen.html?id=j9-m9');u.hash=new URLSearchParams({modus:mode,niveau:level,zeit:30,einsatz:'vertretung'}).toString();await page.goto(u.href);await page.locator('#lernen .card').first().waitFor();};
try{
 await teacher();
 await page.locator('#teacher-mode').selectOption('practice');
 await page.locator('#teacher-level').selectOption('support');
 await page.locator('#teacher-minutes').selectOption('30');
 await page.locator('#teacher-context').selectOption('vertretung');
 await page.locator('#assignment-note').fill('Heron: x > 0 & √10 <test>');
 const u=new URL(await page.locator('#assignment-url').inputValue()),p=new URLSearchParams(u.hash.slice(1));
 assert.equal(u.searchParams.get('id'),'j9-m9');
 for(const [key,value] of Object.entries({modus:'practice',niveau:'support',zeit:'30',einsatz:'vertretung',auftrag:'Heron: x > 0 & √10 <test>'}))assert.equal(p.get(key),value);
 assert.equal(await page.locator('.teacher-phase').count(),3);
 const minutes=await page.locator('.teacher-phase strong').allTextContents();
 assert.equal(minutes.reduce((s,x)=>s+parseInt(x,10),0),30);
 await page.getByRole('button',{name:'Als Favorit merken'}).click();
 assert(await page.locator('#teacher-quick').getByRole('button',{name:/Heron/}).isVisible());
 await page.getByRole('button',{name:'Zum Paket hinzufügen'}).click();
 await page.locator('#teacher-minutes').selectOption('45');
 await page.getByRole('button',{name:'Zum Paket hinzufügen'}).click();
 assert.equal(await page.locator('.teacher-package-row').count(),2);
 await page.locator('.teacher-package-row').last().getByRole('button',{name:'Aufgabe nach oben'}).click();
 assert((await page.locator('.teacher-package-row').first().innerText()).includes('45 Min.'));
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'JSON exportieren'}).click();
 const download=await downloadPromise;const exported=JSON.parse(await fs.readFile(await download.path(),'utf8'));
 assert.equal(exported.version,1);assert.equal(exported.items.length,2);assert.equal(exported.items[0].minutes,45);
 await page.getByRole('button',{name:'Paket leeren'}).click();assert.equal(await page.locator('.teacher-package-row').count(),0);
 await page.locator('#teacher-packages input[type=file]').setInputFiles({name:'paket.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});
 await page.waitForFunction(()=>document.querySelectorAll('.teacher-package-row').length===2);
 await page.locator('#teacher-packages input[type=file]').setInputFiles({name:'kaputt.json',mimeType:'application/json',buffer:Buffer.from('{"version":1,"items":[{"id":"invalid"}]}')});
 await page.getByText('Datei ungültig oder unbekannte Aufgaben.',{exact:false}).waitFor();assert.equal(await page.locator('.teacher-package-row').count(),2);
 await teacher();assert.equal(await page.locator('.teacher-package-row').count(),2);
 assert(await page.locator('#teacher-quick').getByRole('button',{name:/Heron/}).isVisible());checks.push('Lehrkraft: Einstellungen, Zeitplan, Favorit, Reihenfolge, JSON Export/Import, ungültige Datei und Persistenz');
 for(const [mode,count] of Object.entries({full:4,intro:1,practice:3,review:2,transfer:3,present:1})){
  await lesson(mode);assert.equal(await page.locator('#lernen > section.card').count(),count,mode);
  if(mode==='present'){assert(await page.locator('.present-controls').isVisible());await page.keyboard.press('ArrowRight');assert.equal(await page.locator('.fach-animation').getAttribute('data-stage'),'0')}
  checks.push('Unterrichtsmodus '+mode);
 }
 await lesson('practice','support');assert(await page.getByText('Vorwissen zur Unterstützung',{exact:true}).isVisible());
 await lesson('practice','challenge');assert(await page.getByText('Zusätzliche Herausforderung:',{exact:true}).isVisible());checks.push('Differenzierung');
 for(const size of [{width:375,height:812},{width:820,height:1180}]){
  await page.setViewportSize(size);
  await page.goto(root+'/aufgabe.html?einheit=j12-ph12-aufladung&mint=ph12-aufladung&lang=ar');
  await page.waitForFunction(()=>window.I18N?.ready&&window.I18N.lang==='ar'&&document.querySelector('#goal .sprachhilfe-text'));
  assert(await page.locator('math mfrac').count()>0);assert(await page.locator('.sprachhilfe-text[dir=rtl]').count()>0);
  assert(await page.locator('link[rel=icon][href*=favicon]').count()>0);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
  assert(!overflow,'course overflow '+size.width);
  await page.screenshot({path:'kursstruktur-report/mobil-'+size.width+'.png',fullPage:true});
  await teacher();const over=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),r:Math.round(e.getBoundingClientRect().right),w:Math.round(e.getBoundingClientRect().width)})).filter(e=>e.r>innerWidth+2).slice(0,25)}));assert(over.scroll<=over.width+2,'teacher overflow '+JSON.stringify(over));
  checks.push('Responsive Chromium '+size.width+' px');
 }
 // Repeat the exact previously visited route with its cached translation assets offline.
 await page.setViewportSize({width:1280,height:850});
 const offline=root+'/aufgabe.html?einheit=j9-m9&mint=m9&lang=fr';
 await page.goto(offline);await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await page.reload();await page.waitForFunction(()=>window.I18N?.ready&&window.I18N.lang==='fr'&&document.querySelector('#goal .sprachhilfe-text'));
 await context.setOffline(true);
 await page.reload();await page.waitForFunction(()=>window.I18N?.ready&&window.I18N.lang==='fr'&&document.querySelector('#goal .sprachhilfe-text'));
 assert(await page.locator('math mfrac').count()>0);
 await context.setOffline(false);checks.push('Bereits besuchte Fachaufgabe inklusive Sprachhilfe offline');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('Abschluss:',checks.length,'Prüfgruppen erfolgreich:',checks.join('; '));
}finally{await fs.mkdir('kursstruktur-report',{recursive:true});await fs.writeFile('kursstruktur-report/abschluss.json',JSON.stringify({checks,errors,external},null,2));await browser.close()}
