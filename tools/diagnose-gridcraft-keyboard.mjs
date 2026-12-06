import {chromium,firefox,webkit} from 'playwright';
import fs from 'node:fs/promises';
const engine=process.env.BROWSER||'chromium';
const version=process.env.VERSION||'candidate';
const count=Number(process.env.REPETITIONS||500);
const folder={original:'editor/gridcraft-web-0.20.0',production:'editor/gridcraft-web-0.20.0-de',candidate:'diagnostic-candidate'}[version];
const root='http://127.0.0.1:8765';
const browser=await ({chromium,firefox,webkit}[engine]).launch(engine==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:engine==='firefox'?{firefoxUserPrefs:{'webgl.force-enabled':true,'webgl.disabled':false}}:{});
const results=[];
let fatal=null;
const locale=version==='original'?'en':'de';
const cases=locale==='en'?[
 ['=SUM(1,2)','=SUM(1,2)',3],
 ['=20+0.3*10','=20+0.3*10',23],
 ['=IF(TRUE,SUM(1.5,2.25),0)','=IF(TRUE,SUM(1.5,2.25),0)',3.75],
 ['=LEN("abc")','=LEN("abc")',3]
]:[
 ['=SUMME(1;2)','=SUM(1,2)',3],
 ['=20+0,3*10','=20+0.3*10',23],
 ['=WENN(WAHR;SUMME(1,5;2,25);0)','=IF(TRUE,SUM(1.5,2.25),0)',3.75],
 ['=LÄNGE("abc")','=LEN("abc")',3]
];
try{
 const page=await browser.newPage({locale:locale==='en'?'en-US':'de-DE',viewport:{width:1440,height:1000}});
 await page.addInitScript(()=>{
   window.__keyTrace=[];
   for(const kind of ['keydown','keyup','beforeinput','input','compositionstart','compositionend','focusin','focusout']){
     addEventListener(kind,e=>{
       const list=window.__keyTrace;
       list.push({kind,key:e.key,data:e.data,inputType:e.inputType,target:e.target?.tagName,time:performance.now()});
       if(list.length>300)list.shift();
     },true);
   }
 });
 const pageErrors=[];
 page.on('pageerror',e=>pageErrors.push(String(e)));
 await page.goto(root+'/'+folder+'/index.html?lang='+locale,{timeout:90000});
 await page.waitForFunction(()=>window.gridcraft,{},{timeout:120000});
 const req=(m,p={})=>page.evaluate(([m,p])=>window.gridcraft.request(m,p),[m,p]);
 const cmd=(m,p={})=>page.evaluate(([m,p])=>window.gridcraft.execute(m,p),[m,p]);
 const pause=ms=>page.waitForTimeout(ms);
 await page.locator('canvas').first().waitFor({state:'visible',timeout:90000});
 for(let i=0;i<count;i++){
   const [input,formula,value]=cases[i%cases.length];
   const delay=[0,5,20,50][Math.floor(i/cases.length)%4];
   const mode=['immediate-enter','settled-enter','observed-before-enter'][Math.floor(i/(cases.length*4))%3];
   const address='B'+(i+1);
   let before=null,after=null,error=null;
   try{
     await cmd('selection.set',{range:address});
     await req('ui.cell.click',{cell:address});
     await pause(80);
     await page.evaluate(()=>{window.__keyTrace=[]});
     await page.keyboard.type(input,{delay});
     if(mode==='settled-enter')await pause(150);
     if(mode==='observed-before-enter')before=(await req('ui.inspect')).editor?.text??null;
     await page.keyboard.press('Enter');
     for(let attempt=0;attempt<8;attempt++){
       after=await req('cell.get',{cell:address});
       if(after?.formula)break;
       await pause(50);
     }
   }catch(e){error=String(e)}
   const pass=!error&&after?.formula===formula&&after?.value===value;
   const record={i,address,input,formula,value,delay,mode,before,actualFormula:after?.formula,actualValue:after?.value,pass,error};
   if(!pass){
     record.trace=await page.evaluate(()=>window.__keyTrace).catch(()=>[]);
     record.afterEditor=await req('ui.inspect').then(x=>x.editor?.text??null).catch(()=>null);
     console.log('FAIL',JSON.stringify(record));
     await req('ui.edit.cancel').catch(()=>{});
     await page.keyboard.press('Escape').catch(()=>{});
   }
   results.push(record);
   if((i+1)%25===0)console.log(engine,version,i+1,'/',count,'failures',results.filter(x=>!x.pass).length);
 }
 if(pageErrors.length)fatal=pageErrors.join('\n');
}catch(e){fatal=String(e)}
finally{
 await fs.mkdir('keyboard-report',{recursive:true});
 await fs.writeFile('keyboard-report/'+engine+'-'+version+'.json',JSON.stringify({engine,version,count,completed:results.length,failures:results.filter(x=>!x.pass).length,fatal,results},null,2));
 await browser.close();
}
if(fatal||results.length!==count||results.some(x=>!x.pass))process.exitCode=1;
