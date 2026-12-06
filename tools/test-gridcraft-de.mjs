import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({locale:'en-US',viewport:{width:1440,height:1000}});
 page.on('pageerror',e=>console.error(e));
 // Use the very same parent file bridge as werkstatt.html. In the web UI file.save
 // is a side effect, not the native/headless API's base64-returning command.
 await page.route('http://127.0.0.1:8765/host-test.html',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><style>html,body,iframe{margin:0;width:100%;height:100%;border:0}</style><script>
 window.events=[];window.saved=null;
 addEventListener('message',e=>{
   if(e.origin!==location.origin||e.source!==document.getElementById('editor').contentWindow)return;
   const m=e.data;if(!m||typeof m.type!=='string')return;
   events.push(m.type);
   if(m.type==='gridcraft:save'){saved=m; e.source.postMessage({type:'gridcraft:saved',name:m.name},location.origin);}
 });
 </script><iframe id="editor" src="/index.html?host=parent&lang=de"></iframe>`}));
 await page.goto('http://127.0.0.1:8765/host-test.html',{timeout:90000});
 await page.waitForFunction(()=>window.events.includes('gridcraft:ready'),{},{timeout:120000});
 const frame=page.frames().find(f=>f.url().includes('host=parent'));
 assert(frame,'editor iframe missing');
 const request=(method,params={})=>frame.evaluate(([m,p])=>window.gridcraft.request(m,p),[method,params]);
 const execute=(command,params={})=>frame.evaluate(([c,p])=>window.gridcraft.execute(c,p),[command,params]);
 const cell=async(address,formula,value)=>{
   let got;
   for(let i=0;i<60;i++){
      got=await request('cell.get',{cell:address});
      if(got?.formula===formula&&got?.value===value)return got;
      await page.waitForTimeout(100);
   }
   assert.equal(got?.formula,formula,JSON.stringify(got));
   assert.equal(got?.value,value);
 };
 const check=async(address,input,formula,value)=>{
   await execute('selection.set',{range:address});
   await request('ui.text',{text:input});
   await request('ui.key',{key:'Enter'});
   await cell(address,formula,value);
   console.log(address,input,'=>',formula,'=',value);
 };
 await check('A1','=SUMME(1;2)','=SUM(1,2)',3);
 await check('A2','=20+0,3*10','=20+0.3*10',23);
 await check('A3','=WENN(WAHR;SUMME(1,5;2,25);0)','=IF(TRUE,SUM(1.5,2.25),0)',3.75);
 await check('A4','=ZÄHLENWENN(A1:A3;3)','=COUNTIF(A1:A3,3)',1);
 // Real browser keyboard events, one character at a time, with no delay.
 for(const delay of [0,5,20]){
   for(let i=0;i<5;i++){
     const address='B'+(1+i+5*[0,5,20].indexOf(delay));
     await execute('selection.set',{range:address});
     await request('ui.cell.click',{cell:address});
     await page.waitForTimeout(100);
     await page.keyboard.type('=SUMME(1;2)',{delay});
     await page.keyboard.press('Enter');
     await cell(address,'=SUM(1,2)',3);
   }
 }
 console.log('Rapid keyboard typing: 15 repetitions passed');
 await check('C1','=TEXT(DATUM(2026;12;6);"TTTT")','=TEXT(DATE(2026,12,6),"[$-407]dddd")','Sonntag');
 await check('C2','=TEXT(1,5;"0,00")','=TEXT(1.5,"[$-407]0.00")','1,50');
 await check('C3','=TEXT(1234,5;"#.##0,00")','=TEXT(1234.5,"[$-407]#,##0.00")','1.234,50');
 await check('C4','=TEXT(DATUM(2026;12;6);"TT.MM.JJJJ")','=TEXT(DATE(2026,12,6),"[$-407]dd.mm.yyyy")','06.12.2026');
 await check('C5','=IDENTISCH("a";"A")','=EXACT("a","A")',false);
 await check('C6','=FEHLER.TYP(1/0)','=ERROR.TYPE(1/0)',2);
 await check('C7','=ZELLE("row";B3)','=CELL("row",B3)',3);
 await check('C8','=SUM(1,2)','=SUM(1.2)',1.2);
 await execute('selection.set',{range:'A3'});
 await request('ui.edit.begin');
 const editing=await request('ui.inspect');
 assert.equal(editing.editor?.text,'=WENN(WAHR;SUMME(1,5;2,25);0)');
 await request('ui.edit.cancel');
 await execute('file.save',{format:'xlsx'});
 await page.waitForFunction(()=>window.saved?.bytes?.byteLength>0,{},{timeout:30000});
 const info=await page.evaluate(()=>({name:saved.name,size:saved.bytes.byteLength,signature:Array.from(new Uint8Array(saved.bytes).slice(0,4))}));
 assert.deepEqual(info.signature,[80,75,3,4]);assert.match(info.name,/\.xlsx$/i);
 // Change the current cell, then reopen the actual bytes captured from the host.
 await execute('cell.set',{cell:'A3',input:'=999'});
 await cell('A3','=999',999);
 await page.evaluate(()=>{const bytes=saved.bytes.slice(0);document.getElementById('editor').contentWindow.postMessage({type:'gridcraft:open',name:'de-roundtrip.xlsx',bytes},location.origin,[bytes]);});
 await cell('A3','=IF(TRUE,SUM(1.5,2.25),0)',3.75);
 await cell('A4','=COUNTIF(A1:A3,3)',1);
 await page.screenshot({path:'gridcraft-de-browser.png'});
 console.log('German web UI input, localized display, parent save and reopen passed',info);
}finally{await browser.close()}
