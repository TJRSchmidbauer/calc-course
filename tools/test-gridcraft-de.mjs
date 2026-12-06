import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({locale:'en-US',viewport:{width:1440,height:1000}});
 page.on('pageerror',e=>console.error(e));
 await page.goto('http://127.0.0.1:8765/index.html?lang=de',{timeout:90000});
 await page.waitForFunction(()=>window.gridcraft && !document.getElementById('gridcraft_loading'),{},{timeout:120000}).catch(async()=>{await page.waitForFunction(()=>window.gridcraft,{},{timeout:30000})});
 const request=(method,params={})=>page.evaluate(([m,p])=>window.gridcraft.request(m,p),[method,params]);
 const execute=(command,params={})=>page.evaluate(([c,p])=>window.gridcraft.execute(c,p),[command,params]);
 const check=async(cell,input,expected)=>{
   await execute('selection.set',{range:cell});
   await request('ui.text',{text:input});
   await request('ui.key',{key:'Enter'});
   let got;
   for(let i=0;i<30;i++){
      got=await request('cell.get',{cell});
      if(JSON.stringify(got).includes(expected))break;
      await page.waitForTimeout(100);
   }
   assert(JSON.stringify(got).includes(expected),JSON.stringify({cell,input,expected,got}));
   console.log(cell,input,got);
 };
 await check('A1','=SUMME(1;2)','SUM(1,2)');
 await check('A2','=20+0,3*10','20+0.3*10');
 await check('A3','=WENN(WAHR;SUMME(1,5;2,25);0)','IF(TRUE,SUM(1.5,2.25),0)');
 await check('A4','=ZÄHLENWENN(A1:A3;3)','COUNTIF(A1:A3,3)');
 const saved=await execute('file.save',{format:'xlsx'});
 assert(saved.base64);
 await execute('file.open',{name:'de-roundtrip.xlsx',base64:saved.base64});
 assert(JSON.stringify(await request('cell.get',{cell:'A3'})).includes('IF(TRUE,SUM(1.5,2.25),0)'));
 await page.screenshot({path:'gridcraft-de-browser.png'});
 console.log('German web UI input and XLSX roundtrip passed');
}finally{await browser.close()}
