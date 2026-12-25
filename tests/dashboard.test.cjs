// Run with: node tests/dashboard.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
 constructor(tag='div'){this.tag=tag;this.children=[];this.value='';this.textContent='';}
 append(...x){this.children.push(...x);}
 replaceChildren(...x){this.children=x;}
 showModal(){} close(){} click(){}
}
const nodes=new Map(), storage=new Map();
const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
const context={document:{getElementById:get,createElement:t=>new Element(t)},window:{},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},URL,Blob,setTimeout:()=>{},console,confirm:()=>true,prompt:()=> 'Manufacturer'};
vm.createContext(context);
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../dashboard/app.js'),'utf8'),context);
(async()=>{
 const run=s=>vm.runInContext(s,context);
 assert.equal(run("safeUrl('javascript:alert(1)')"),'');
 context.sample = 'name,city\r\n"A, B",Dallas\r\n';
 assert.equal(run('csvParse(sample)[0].name'),'A, B');
 get('niche').value='Roofing';get('location').value='Dallas';get('count').value='10';
 assert.match(run('promptText()'),/Find 10 Roofing leads in Dallas/);
 const raw=JSON.stringify([{name:'A',website:'https://example.com'},{name:'B',website:'https://example.com'}]);
 const target={files:[{name:'test.json',text:async()=>raw}],value:'test.json'};
 await get('import').onchange({target});
 assert.equal(run('leads.length'),1);
 assert.equal(run('leads[0].category'),'Manufacturer');
 assert.equal(JSON.parse(storage.get('vision-leads-v1'))[0].name,'A');
 assert.equal(target.value,'');
 assert.equal(run("cell('=1+1')"), String.fromCharCode(34,39)+ '=1+1'+String.fromCharCode(34));
 assert.equal(run("istDate('2026-12-25T20:00:00Z')"),'2026-12-26');
 assert.equal(run("normalize({name:'Old'}).addedAt"),'');
 assert.equal(run("normalize({name:'A',instagram:'https://instagram.com/a'}).instagram"),'https://instagram.com/a');
 assert.equal(run("normalize({name:'Old',contact:'123'}).contact"),'123');
 assert.equal(run("normalize({name:'A',directoryListings:'Justdial | https://example.com'}).directoryListings"),'Justdial | https://example.com');
 assert.equal(run("normalize({name:'A',possibleGaps:'Follow-up'}).possibleGaps"),'Follow-up');
 assert.equal(run("normalize({name:'A',outreachMessage:'Hello'}).outreachMessage"),'Hello');
 assert.equal(run("normalize({name:'A',outreachEnglishSummary:'Offer follow-up help'}).outreachEnglishSummary"),'Offer follow-up help');
 run("switchView('candidates')");
 assert.equal(run('leads.length'),0);
 run("switchView('business')");
 assert.equal(run('leads[0].name'),'A');
 get('countryFilter').value='India';run('render()');
 assert.equal(get('rows').children.length,1);
 assert.equal(get('rows').children[0].children[0].textContent,'No matching leads. Import a file or add a lead.');
 console.log('PASS: prompt, URL validation, CSV parsing, JSON import and deduplication, storage, spreadsheet escaping');
})().catch(e=>{console.error(e);process.exitCode=1;});
