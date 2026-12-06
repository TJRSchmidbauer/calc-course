import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1,colorScheme:'light',reducedMotion:'reduce'});
await page.route('**/*',route=>{const u=new URL(route.request().url());return ['http:','https:'].includes(u.protocol)&&u.hostname!=='127.0.0.1'?route.abort():route.continue()});
await fs.mkdir('docs/screenshots',{recursive:true});
try {
 for(const [name,url,selector] of [
 ['startseite','index.html#j8','#jg-j8:not([hidden])'],
 ['regression','extra/11-regression.html','#plot circle'],
 ['physik-kurvenlabor','extra/12-physik-regression.html','#plot polyline'],
 ['lektion','k8/06-diagramme.html#fachtransfer','#fachtransfer'],
 ['heron','werkstatt.html?mint=m9&grade=9','#mint-task'],
 ['gridcraft','werkstatt.html?mint=ph12-entladung&grade=12','#editor']
 ]){
 await page.goto('http://127.0.0.1:8765/'+url,{waitUntil:'networkidle',timeout:90000});
 await page.locator(selector).first().waitFor({state:'visible',timeout:60000});
 if(name==='gridcraft'||name==='heron'){
 const frame=page.frameLocator('#editor');await frame.locator('canvas').first().waitFor({state:'visible',timeout:90000});
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent?.includes('übergeben')||document.querySelector('#status')?.textContent?.includes('bereit'),{},{timeout:90000});
 await page.waitForTimeout(2500);
 }
 await page.screenshot({path:'docs/screenshots/'+name+'.png',fullPage:name==='lektion',animations:'disabled'});
 }
}finally{await browser.close()}
