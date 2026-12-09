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

for(const name of ['fach-ui','fach-animation','fach-junior','fach-junior-2','fach-junior-3','fach-kurs','fach-extra-demos','fach-extra-1','fach-extra-2','fach-extra-3','fach-extra-4']){
 const reference=JSON.parse(await fs.readFile('assets/i18n/en/'+name+'.json','utf8'));
 const keys=Object.keys(reference);
 for(const lang of langs){
  const dict=JSON.parse(await fs.readFile('assets/i18n/'+lang+'/'+name+'.json','utf8'));
  const invalid=keys.filter(k=>typeof dict[k]!=='string'||!dict[k].trim());
  const placeholders=keys.filter(k=>typeof dict[k]==='string'&&(k.match(/\{\d*\}/g)||[]).length!==(dict[k].match(/\{\d*\}/g)||[]).length);
  if(invalid.length||placeholders.length){console.error(lang,name,{invalid,placeholders});process.exitCode=1;}
 }
 console.log(name+': '+keys.length+' × '+langs.length+' checked');
}
