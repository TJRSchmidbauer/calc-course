/* Minimal OOXML workbook generator for original MINT datasets. CC BY-SA 4.0 */
window.mintWorkbook=function(csv){
const enc=new TextEncoder(), xml=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])), ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const rows=csv.split(/\r?\n/).map((line,i)=>'<row r="'+(i+1)+'">'+line.split(";").map((v,j)=>{if(v==="")return "";const ref=String.fromCharCode(65+j)+(i+1);return i>0&&/^-?\d+(?:[.,]\d+)?$/.test(v)?'<c r="'+ref+'"><v>'+v.replace(",",".")+'</v></c>':'<c r="'+ref+'" t="inlineStr"><is><t>'+xml(v)+'</t></is></c>';}).join("")+"</row>").join("");
const files={
"[Content_Types].xml":'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
"_rels/.rels":'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
"xl/workbook.xml":'<workbook xmlns="'+ns+'" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Aufgabe" sheetId="1" r:id="rId1"/></sheets></workbook>',
"xl/_rels/workbook.xml.rels":'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
"xl/worksheets/sheet1.xml":'<worksheet xmlns="'+ns+'"><cols><col min="1" max="10" width="23" customWidth="1"/></cols><sheetData>'+rows+'</sheetData></worksheet>'};
const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
const head=(n,fields)=>{const a=new Uint8Array(n),d=new DataView(a.buffer);for(const [p,v,w] of fields)w===2?d.setUint16(p,v,true):d.setUint32(p,v,true);return a;};
let local=[],central=[],offset=0,size=0,count=0;
for(const [name,body] of Object.entries(files)){const n=enc.encode(name),b=enc.encode('<?xml version="1.0" encoding="UTF-8"?>'+body),c=crc(b);const l=head(30,[[0,0x04034b50,4],[4,20,2],[14,c,4],[18,b.length,4],[22,b.length,4],[26,n.length,2]]);const h=head(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[16,c,4],[20,b.length,4],[24,b.length,4],[28,n.length,2],[42,offset,4]]);local.push(l,n,b);central.push(h,n);offset+=l.length+n.length+b.length;size+=h.length+n.length;count++;}
const end=head(22,[[0,0x06054b50,4],[8,count,2],[10,count,2],[12,size,4],[16,offset,4]]);const out=new Uint8Array(offset+size+22);let p=0;for(const b of [...local,...central,end]){out.set(b,p);p+=b.length;}return out.buffer;
};
