import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root='http://127.0.0.1:8765';
const structure=JSON.parse(await fs.readFile('assets/kursstruktur.json','utf8'));
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({locale:'de-DE',viewport:{width:1280,height:850}});
const errors=[],requests=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('request',r=>requests.push(r.url()));
page.on('dialog',d=>d.accept());
const report=[];
async function open(e,note=''){
 const u=new URL(root+'/lernen.html');u.searchParams.set('id',e.id);if(note)u.hash=new URLSearchParams({auftrag:note}).toString();
 await page.goto(u.href,{waitUntil:'domcontentloaded'});
 await page.waitForURL(u=>u.pathname.endsWith(e.kind==='fachaufgabe'?'/aufgabe.html':'/'+e.path)&&u.searchParams.get('einheit')===e.id);
 await page.waitForFunction(n=>document.title.startsWith(n+' '),e.number);
 assert((await page.locator('h1').innerText()).startsWith(e.number+' '));
 if(e.kind==='fachaufgabe')await page.waitForFunction(g=>document.querySelector('#context')?.textContent.includes('Jahrgangsstufe '+g),e.grade);
 else await page.locator('#course-path').getByText('← Jahrgangsstufe '+e.grade,{exact:true}).waitFor();
 if(note)assert.equal(await page.locator('.zuweisung p').innerText(),note);
 report.push({id:e.id,number:e.number,ok:true});
}
try{
 await page.goto(root+'/index.html#j6');
 assert.equal(await page.locator('.unit[data-number]').count(),structure.entries.length);
 for(const e of structure.entries){const a=page.locator('.unit[data-key="'+e.id+'"]');assert.equal(await a.count(),1);assert.equal(await a.getAttribute('href'),'lernen.html?id='+e.id);assert.equal(await a.locator('.no').innerText(),e.number)}
 // Original register and lock remain intact.
 const p6=structure.entries.find(e=>e.id==='j6-prozentrechnung');
 await open(p6,'Teste <Formel> & überprüfe das Ergebnis.');
 await page.locator('.reg-tabs').waitFor();
 assert(await page.locator('.reg-tab').nth(1).isDisabled());
 assert.equal(await page.locator('.reg-panel:not([hidden])').count(),1);
 assert.equal(await page.locator('.reg-nr').innerText(),p6.number);
 assert(!(await page.locator('h1').innerText()).includes('Klasse 9'));
 for(const sel of ['#course-path li a','#course-path li.now span','.reg-nr']){
  const size=await page.locator(sel).first().evaluate(n=>{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return [r.width,r.height,c.borderRadius]});
  assert.equal(size[0],size[1],sel+' must be circular');assert.equal(size[2],'50%');
 }
 assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(251, 244, 236)');
 assert(await page.locator('head link[href*="ts-theme.css"]').count());

 // Same source, two grade contexts, different IDs.
 await open(structure.entries.find(e=>e.id==='j5-erste-schritte'));
 await open(structure.entries.find(e=>e.id==='j6-erste-schritte'));
 // Test every canonical route and all new subject tasks.
 for(const e of structure.entries){
  await open(e);
  if(e.kind==='fachaufgabe'){
   await page.locator('.math-formula math').first().waitFor({state:'attached'});
   if(e.grade<12){
    const anim=page.locator('.junior-animation');await anim.waitFor({state:'visible'});
    const next=anim.locator('.anim-btn');
    for(let i=0;i<4;i++){await next.click();assert.equal(await anim.getAttribute('data-stage'),String(i));}
    assert(await anim.locator('.fach-sheet code').isVisible());
    assert(await anim.locator('.fach-mini-check').isVisible());
    const slider=anim.locator('input[type=range]').first();
    await slider.evaluate(n=>{n.value=n.max;n.dispatchEvent(new Event('input',{bubbles:true}))});
    assert(!(await anim.locator('.fach-values').innerText()).includes('NaN'));
    await next.click();assert.equal(await anim.getAttribute('data-stage'),'0');
   }
   if(e.grade===12){
    const anim=page.locator('.fach-animation');await anim.waitFor({state:'visible'});
    const next=anim.locator('.anim-btn');
    await next.click();assert(await anim.locator('.model-point').count()>0);
    await next.click();assert.equal(await anim.locator('.model-curve').count(),1);
    await next.click();assert.equal(await anim.locator('.model-marker').count(),1);
    await next.click();assert(await anim.locator('.model-residual').count()>0);
    const before=await anim.locator('.model-curve').getAttribute('points');
    await anim.locator('input[type=range]').first().evaluate(n=>{n.value=n.min;n.dispatchEvent(new Event('input',{bubbles:true}))});
    assert.notEqual(await anim.locator('.model-curve').getAttribute('points'),before);
    assert(await anim.locator('.fach-sheet code').isVisible());
   }
  }
 }
 const e=structure.entries.find(e=>e.id==='j6-diagramme-pruefen');
 await open(e);await page.locator('#lernen-schritte .reg-tabs').waitFor();
 const demo=page.locator('.extra-demo');await demo.waitFor();
 const before=await demo.locator('svg rect').first().getAttribute('height');
 await demo.getByRole('button',{name:'Achse bei 190'}).click();
 assert.notEqual(await demo.locator('svg rect').first().getAttribute('height'),before);
 assert((await demo.locator('.fach-values').innerText()).includes('5 %'));

 assert.equal(await page.locator('.reg-panel:not([hidden])').count(),1);
 assert(await page.locator('#reg-tab-kurz-check').isDisabled());
 await page.locator('.reg-panel:not([hidden]) .reg-next button').click();
 await page.locator('.reg-panel:not([hidden]) .reg-next button').click();
 await page.locator('#kurz-check .choices').nth(0).locator('button').nth(0).click();
 await page.locator('#kurz-check .choices').nth(1).locator('button').nth(1).click();
 await page.locator('#kurz-check .btn-row button').click();
 await page.locator('#kurz-check .reg-next button').click();
 const extra=page.locator('.reg-panel:not([hidden]) a.workbook-open');
 assert((await extra.getAttribute('href')).includes('fachdatei=extra-14-diagramme-pruefen.xlsx'));
 await extra.click();
 await page.waitForFunction(()=>!document.querySelector('#restart').disabled,{},{timeout:120000});
 assert(await page.locator('#error').isHidden());

 // Teacher assignment with UTF-8 / special characters; fragment remains local.
 await page.goto(root+'/lehrkraefte.html');
 await page.locator('#assignment-grade').selectOption('9');
 await page.locator('#assignment-unit').selectOption('j9-m9');
 const note='Bearbeite Heron: x > 0 & prüfe √10. <test>';
 await page.locator('#assignment-note').fill(note);
 const link=await page.locator('#assignment-url').inputValue();
 const url=new URL(link);assert.equal(url.searchParams.get('id'),'j9-m9');assert.equal(new URLSearchParams(url.hash.slice(1)).get('auftrag'),note);
 await page.goto(link);await page.waitForFunction(()=>document.querySelector('#title')?.textContent==='9.7 Heron-Verfahren');
 assert.equal(await page.locator('.zuweisung p').innerText(),note);
 assert.equal(await page.locator('.reg-panel:not([hidden])').count(),1);
 await page.locator('.reg-panel:not([hidden]) .reg-next button').click();
 await page.locator('.reg-panel:not([hidden]) .reg-next button').click();
 const map=page.locator('.reg-panel:not([hidden]) a.workbook-open');
 assert(await map.isVisible());
 await map.click();
 await page.waitForFunction(()=>document.querySelector('#course-context')?.textContent==='9.7 · Jahrgangsstufe 9');
 await page.waitForFunction(()=>document.querySelector('.work-step strong')?.textContent==='Schritt 1 von 5');
 await page.locator('.work-step button').last().click();
 await page.waitForFunction(()=>document.querySelector('.work-step strong')?.textContent==='Schritt 2 von 5');
 assert((await page.locator('#back').getAttribute('href')).includes('einheit=j9-m9'));
 await page.waitForFunction(()=>!document.querySelector('#restart').disabled,{},{timeout:120000});
 assert.equal(await page.locator('#error').isHidden(),true);
 // Confirm there is no remote application request and no request URL contains the note.
 assert(requests.every(u=>u.startsWith(root)||u.startsWith('data:')||u.startsWith('blob:')),JSON.stringify(requests.filter(u=>!u.startsWith(root))));
 assert(!requests.some(u=>u.includes('auftrag=')||u.includes(encodeURIComponent(note))));
 assert.deepEqual(errors,[]);
 console.log('Verified',report.length,'course routes and assignment/work-step flow');
}finally{
 await fs.mkdir('kursstruktur-report',{recursive:true});
 await fs.writeFile('kursstruktur-report/results.json',JSON.stringify({report,errors,requests},null,2));
 await page.screenshot({path:'kursstruktur-report/last-page.png'}).catch(()=>{});
 await browser.close();
}
