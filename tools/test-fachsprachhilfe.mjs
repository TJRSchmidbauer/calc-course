import fs from 'node:fs/promises';
const modules=JSON.parse(await fs.readFile('assets/lehrplan-module.json','utf8'));
const langs=['en','fr','es','uk','ru','tr','ar','fa','ro','sq','pl','vi','bs'];
const fields=['titel','lernziel','idee','auftrag','vorwissen','hinweis','loesung','typische_fehler','transfer','beispieltyp'];
const required=[...new Set(modules.flatMap(m=>fields.map(k=>m[k]).filter(Boolean).concat(m.schritte||[])))];
let missing=0;
for(const lang of langs){
 const dict=JSON.parse(await fs.readFile('assets/i18n/'+lang+'/fachhilfe.json','utf8'));
 const gaps=required.filter(k=>typeof dict[k]!=='string'||!dict[k].trim()||dict[k]===k);
 missing+=gaps.length;
 console.log(lang+': '+(required.length-gaps.length)+'/'+required.length);
 for(const key of gaps)console.log('  FEHLT: '+key);
}
if(missing){console.error(missing+' fehlende oder unveränderte Fachtexte');process.exitCode=1;}
