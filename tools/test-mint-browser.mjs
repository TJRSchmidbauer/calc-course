import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/werkstatt.html?mint=m9&grade=9');
 await page.locator('#mint-task[open]').waitFor();
 assert((await page.locator('#mint-task').innerText()).includes('Heron-Verfahren'));
 const step=page.locator('#mint-task .work-step');
 await step.waitFor();
 for(let i=1;i<=5;i++){
  assert.equal(await step.locator('strong').innerText(),'Schritt '+i+' von 5');
  assert((await step.locator('p').innerText()).trim().length>0);
  if(i<5)await step.locator('button').last().click();
 }
 assert(await step.locator('button').last().isDisabled());
 await page.getByText('Musterlösung / Selbstkontrolle',{exact:true}).click();
 await page.getByText(/3,1622776602/).first().waitFor({state:'visible'});
 await page.getByText('Musterlösung / Selbstkontrolle',{exact:true}).click();
 await page.frameLocator('#editor').locator('canvas').first().waitFor({state:'visible',timeout:90000});
 await page.waitForFunction(()=>!document.querySelector('#restart').disabled,{},{timeout:90000});
 assert(await page.locator('#error').isHidden());
 assert.deepEqual(errors,[]);
 await page.screenshot({path:'mint-test-output/heron-browser.png'});
 console.log('Heron instruction panel, solution toggle and editor startup passed.');
}finally{await browser.close()}
