import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root='http://127.0.0.1:8765';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report=[];
const errors=[];
const context=await browser.newContext({locale:'en-US',viewport:{width:1440,height:1000},acceptDownloads:true});
const page=await context.newPage();
page.on('pageerror',e=>errors.push(String(e)));
page.on('dialog',d=>d.accept());
const sleep=ms=>page.waitForTimeout(ms);
async function waitFor(fn,description){let error;for(let i=0;i<80;i++){try{const result=await fn();if(result)return result}catch(e){error=e}await sleep(100)}throw Error(description+': '+(error||'timeout'));}
let frame;
const req=(method,params={})=>frame.evaluate(([m,p])=>window.gridcraft.request(m,p),[method,params]);
const cmd=(command,params={})=>frame.evaluate(([c,p])=>window.gridcraft.execute(c,p),[command,params]);
const get=cell=>req('cell.get',{cell});
async function open(query){
 await page.goto(root+'/werkstatt.html'+query,{timeout:90000});
 await page.waitForFunction(()=>!document.querySelector('#restart').disabled,{},{timeout:120000});
 frame=page.frames().find(f=>f.url().includes('host=parent'));
 assert(frame);assert(frame.url().includes('lang=de'));assert(await page.locator('#error').isHidden());
 await frame.waitForFunction(()=>window.gridcraft,{},{timeout:90000});
 await waitFor(async()=>{const v=await req('document.inspect');return v&&JSON.stringify(v).includes('xlsx')},'workbook actually opened');
}
async function entry(address,input,formula,value){
 await cmd('selection.set',{range:address});
 await req('ui.text',{text:input});await req('ui.key',{key:'Enter'});
 const got=await waitFor(async()=>{const v=await get(address);return v?.formula===formula&& (typeof value==='number'?typeof v.value==='number'&&Math.abs(v.value-value)<1e-8:v.value===value)?v:null},address+' '+input);
 report.push({address,input,formula:got.formula,value:got.value});
}
try{
 await open('?mint=m9&grade=9');
 assert.equal((await get('B2')).value,3);
 assert(Math.abs((await get('B3')).value-19/6)<1e-8);
 assert((await page.locator('#mint-task').innerText()).includes('Heron-Verfahren'));
 await page.locator('#mint-task > summary').click();
 await entry('J1','=SUMME(1;2)','=SUM(1,2)',3);
 await entry('J2','=20+0,3*10','=20+0.3*10',23);
 await entry('J3','=WENN(WAHR;MITTELWERT(2;4);0)','=IF(TRUE,AVERAGE(2,4),0)',3);
 await entry('J4','=ZÄHLENWENN(J1:J3;3)','=COUNTIF(J1:J3,3)',2);
 await entry('J5','=RUNDEN(WURZEL(10);3)','=ROUND(SQRT(10),3)',3.162);
 await entry('J6','=WENN(UND(1<2;3>2);"a,b;c";"nein")','=IF(AND(1<2,3>2),"a,b;c","nein")','a,b;c');
 await entry('J7','=SUMME($J$1:J3)','=SUM($J$1:J3)',29);
 {
   await cmd('cell.set',{cell:'K1',input:'1'});await cmd('cell.set',{cell:'L1',input:'7'});
   await cmd('cell.set',{cell:'K2',input:'2'});await cmd('cell.set',{cell:'L2',input:'8'});
   await entry('J8','=SVERWEIS(2;K1:L2;2;FALSCH)','=VLOOKUP(2,K1:L2,2,FALSE)',8);
 }
 // Test the actual native HTML entry field with real keyboard input.
 for(const [i,input,formula,value] of [
 [1,'=SUMME(1;2)','=SUM(1,2)',3],
 [2,'=TEXT(DATUM(2026;12;6);"TTTT")','=TEXT(DATE(2026,12,6),"[$-407]dddd")','Sonntag'],
 [3,'=TEXT(1,5;"0,00")','=TEXT(1.5,"[$-407]0.00")','1,50'],
 [4,'=LÄNGE("abc")','=LEN("abc")',3],
 [5,'=IDENTISCH("a";"A")','=EXACT("a","A")',false],
 [6,'=FEHLER.TYP(1/0)','=ERROR.TYPE(1/0)',2],
 [7,'=ZELLE("row";B3)','=CELL("row",B3)',3],
 [8,'=20+0,3*10','=20+0.3*10',23]
 ]){
   const address='M'+i;
   await page.locator('#safe-cell').fill(address);
   await page.locator('#safe-input').fill('');
   await page.locator('#safe-input').pressSequentially(input,{delay:0});
   assert.equal(await page.locator('#safe-input').inputValue(),input);
   await page.locator('#safe-apply').click();
   await waitFor(async()=>{const v=await get(address);return v?.formula===formula&&v.value===value},'safe entry '+input);
   report.push({test:'verified native formula entry',address,input,formula,value,passed:true});
 }
 // Overwrite a formula through the same safe entry path.
 await page.locator('#safe-cell').fill('M1');
 await page.locator('#safe-input').fill('=SUMME(3;4)');
 await page.locator('#safe-apply').click();
 await waitFor(async()=>{const v=await get('M1');return v?.formula==='=SUM(3,4)'&&v.value===7},'safe entry overwrite');
 report.push({test:'safe entry overwrite',passed:true});
 await cmd('selection.set',{range:'J3'});await req('ui.edit.begin');
 assert.equal((await req('ui.inspect')).editor?.text,'=WENN(WAHR;MITTELWERT(2;4);0)');
 await req('ui.edit.cancel');
 await cmd('file.save',{format:'xlsx'});
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Arbeitsstand lokal gespeichert'),{},{timeout:30000});
 const savedDownload=page.waitForEvent('download');await page.locator('#download').click();
 const dl=await savedDownload;assert.match(dl.suggestedFilename(),/\.xlsx$/i);
 await dl.saveAs('tks-de-report/heron-saved.xlsx');
 await open('?mint=m9&grade=9');
 await waitFor(async()=>(await get('J5')).value===3.162,'saved work restored');
 await page.locator('#restart').click();
 await waitFor(async()=>{const v=await get('J5');return v.type==='blank'||v.value===null||v.value==='' },'restart removes edits');
 assert(Math.abs((await get('B3')).value-19/6)<1e-8);
 report.push({test:'real TKS save, download, restore, reset',passed:true});
 await page.screenshot({path:'tks-de-report/heron.png'});
 // Every generated MINT module, every original lesson family, using the real wrapper.
 const modules=JSON.parse(await fs.readFile('assets/lehrplan-module.json','utf8'));
 for(const m of modules){
   if(m.id==='m9')continue;
   await open('?mint='+encodeURIComponent(m.id)+'&grade='+m.klasse);
   for(const address of Object.keys(m.formeln||{})){
      const v=await get(address);assert(v.formula,'missing formula '+m.id+' '+address);
      assert.notEqual(v.type,'error',m.id+' '+address+' '+JSON.stringify(v));
   }
   report.push({module:m.id,formulaCells:Object.keys(m.formeln||{}).length,passed:true});
 }
 const files=JSON.parse(await fs.readFile('downloads/xlsx-manifest.json','utf8')).files;
 const families=new Map();
 for(const file of files){const family=file.match(/^(k[89]-\d+|x\d+)/)?.[1];if(family&&!families.has(family)&&!file.includes('LOESUNG')&&!file.includes('BEISPIEL'))families.set(family,file)}
 for(const file of families.values()){
   await open('?file='+encodeURIComponent(file));
   report.push({workbook:file,passed:true});
 }
 assert.deepEqual(errors,[]);
 console.log('TKS German integration passed:',report.length,'checks');
}finally{
 await fs.writeFile('tks-de-report/results.json',JSON.stringify({report,errors},null,2));
 await browser.close();
}
