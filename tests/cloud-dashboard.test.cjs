const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const app = fs.readFileSync(path.join(__dirname,'../dashboard/app.js'),'utf8');
class Element {
  constructor(){this.children=[];this.value='';this.textContent='';this.hidden=false;this.elements=[];}
  append(...x){this.children.push(...x);}
  replaceChildren(...x){this.children=x;}
  showModal(){this.open=true;}
  close(){this.open=false;}
}
const makeRow=(id,name,kind='business',revision=1)=>({id,kind,revision,payload:{name,category:'Manufacturer',country:'India',addedAt:'2026-12-25T20:00:00Z'}});
function setup(){
  const nodes=new Map(), data={business:[makeRow('1','Existing')],candidates:[makeRow('2','Candidate','candidates')],jobs:[]};
  const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
  let callback,access=true,fail=false,seq=10,storageReads=0,storageWrites=0,confirmations=0;
  const cloud={
    subscribe(fn){callback=fn;},
    hasAccess:async()=>access,
    list:async kind=>{if(fail)throw Error('Network failure');return structuredClone(data[kind]);},
    insert:async(kind,items)=>{if(fail)throw Error('Network failure');const added=items.map(i=>({id:String(seq++),kind,revision:1,payload:i.payload}));data[kind].push(...added);return structuredClone(added);},
    update:async(kind,id,revision,payload)=>{if(fail)throw Error('Network failure');const i=data[kind].findIndex(r=>r.id===id&&r.revision===revision);if(i<0)throw Error('Changed on another device');data[kind][i]={...data[kind][i],revision:revision+1,payload};return structuredClone(data[kind][i]);},
    remove:async(kind,id,revision)=>{if(fail)throw Error('Network failure');const i=data[kind].findIndex(r=>r.id===id&&r.revision===revision);if(i<0)throw Error('Changed on another device');data[kind].splice(i,1);},
    signOut:async()=>callback('SIGNED_OUT',null)
  };
  const context={document:{documentElement:{dataset:{cloud:'true'}},getElementById:get,createElement:()=>new Element()},window:{visionCloud:cloud},localStorage:{getItem(){storageReads++;throw Error('Forbidden local reads');},setItem(){storageWrites++;throw Error('Forbidden local writes');}},URL,Blob,setTimeout:fn=>fn(),console,confirm:()=>{confirmations++;return true;},prompt:()=> 'Manufacturer'};
  vm.createContext(context);vm.runInContext(app,context);
  return {get,data,run:code=>vm.runInContext(code,context),setAccess:v=>access=v,setFail:v=>fail=v,counts:()=>({storageReads,storageWrites,confirmations}),emit:(event,session)=>callback(event,session)};
}
(async()=>{
 const s=setup(),session={user:{id:'user-1',email:'owner@example.test'}};
 assert.equal(s.get('workspace').hidden,true);
 s.setAccess(false);
 await s.run('acceptCloudSession('+JSON.stringify(session)+')');
 assert.equal(s.get('workspace').hidden,true);
 assert.match(s.get('loginStatus').textContent,/not approved/);
 s.setAccess(true);
 await s.run('acceptCloudSession('+JSON.stringify(session)+')');
 assert.equal(s.get('workspace').hidden,false);
 assert.equal(s.run('leads[0].name'),'Existing');
 await s.run("switchView('candidates')");
 assert.equal(s.run('leads[0].name'),'Candidate');
 await s.run("switchView('business')");
 const file={files:[{name:'restore.json',text:async()=>JSON.stringify([{name:'New',website:'https://test.example',category:'Retailer',country:'India',addedAt:'2026-12-25T20:00:00Z'},{name:'New',website:'https://test.example'}])}],value:'restore.json'};
 await s.get('import').onchange({target:file});
 assert.equal(s.run('leads.length'),2);
 assert.equal(s.run("leads[1].category"),'Manufacturer');
 assert.equal(s.run("istDate(leads[1].addedAt)"),'2026-12-26');
 assert.equal(s.counts().confirmations,1);
 assert.equal(s.data.business.length,2);
 // Verify status change, failed write, and optimistic conflict handling.
 let tr=s.get('rows').children[0],select=tr.children[3].children[0];
 select.value='Qualified';await select.onchange();
 assert.equal(s.data.business[0].payload.status,'Qualified');
 s.setFail(true);tr=s.get('rows').children[0];select=tr.children[3].children[0];
 select.value='Closed';await select.onchange();
 assert.equal(s.run('leads[0].status'),'Qualified');
 assert.match(s.get('syncStatus').textContent,/Not saved/);
 s.setFail(false);
 s.data.business[0].revision++;
 tr=s.get('rows').children[0];select=tr.children[3].children[0];select.value='Closed';await select.onchange();
 assert.match(s.get('syncStatus').textContent,/Changed on another device/);
 await s.get('refreshCloud').onclick();
 tr=s.get('rows').children[0];await tr.children[4].children[1].onclick();
 assert.equal(s.data.business.length,1);
 assert.equal(s.run('leads.length'),1);
 assert.equal(s.run("csvParse('name,addedAt,googleRating,outreachEnglishSummary\\r\\nA,2026-12-26,4,hello')[0].outreachEnglishSummary"),'hello');
 assert.equal(s.run("payload(leads[0])._id"),undefined);
 await s.get('logout').onclick();
 assert.equal(s.get('workspace').hidden,true);
 assert.equal(s.run('leads.length'),0);
 assert.equal(s.counts().storageReads,0);
 assert.equal(s.counts().storageWrites,0);
 console.log('PASS: cloud auth guard, separate views, import approval, IST, deduplication, edits, conflict and failure handling, deletion, logout, no local record storage');
})().catch(error=>{console.error(error);process.exitCode=1;});
