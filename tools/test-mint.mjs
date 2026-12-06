import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import path from 'node:path';
const context={window:{},TextEncoder,Uint8Array,DataView};
vm.createContext(context);
vm.runInContext(await fs.readFile('assets/mint-xlsx.js','utf8'),context);
const modules=JSON.parse(await fs.readFile('assets/lehrplan-module.json','utf8'));
await fs.mkdir('mint-test-output',{recursive:true});
for(const m of modules){
  assert(m.id&&m.auftrag&&m.loesung,'Missing instructions/solution: '+m.id);
  const bytes=context.window.mintWorkbook(m.daten,{formulas:m.formeln||{}});
  assert(bytes.byteLength>0);
  await fs.writeFile(path.join('mint-test-output',m.id+'.xlsx'),Buffer.from(bytes));
}
console.log('Generated '+modules.length+' MINT workbooks.');
