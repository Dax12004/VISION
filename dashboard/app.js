'use strict';
const $ = id => document.getElementById(id);
const fields = ['name','niche','city','website','contact','evidence','opportunity','source','checked','status','country','category','addedAt','budget','currentTools','phone','email','googleRating','googleProfile','instagram','facebook','reddit','xProfile','threads','otherProfiles','directoryListings','possibleGaps','outreachMessage','outreachEnglishSummary'];
const statuses = ['New','Reviewed','Contacted','Qualified','Closed'];
const demoMode=location.pathname.endsWith('/lead-demo.html');
const keys = {business:'vision-leads-v1',candidates:'vision-candidates-v1',jobs:'vision-jobs-v1'};
const hosted = document.documentElement?.dataset?.cloud === 'true';
const cloud = hosted ? window.visionCloud : null;
const viewNames = {business:'Business Leads',candidates:'Candidates',jobs:'Job Search'};
let cloudUser = null, cloudEpoch = 0, cloudBusy = false, cloudReady = false;
let view='business';
if(demoMode) for(const kind in keys)keys[kind]='demo-only-'+kind;
let key=keys[view];
function istDate(value) { if(!value || !Number.isFinite(Date.parse(value))) return ''; const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(value)).map(p=>[p.type,p.value])); return parts.year+'-'+parts.month+'-'+parts.day; }
function istTime(value) { if(!istDate(value)) return 'Added date unknown'; return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(new Date(value))+' IST'; }
const demoLists={};
let leads = [], editing = -1;
const samples = [
 {name:'Cedar Peak Roofing (Demo)',email:'alex@example.com',phone:'+1 214-555-0142',city:'Dallas',country:'USA',category:'Roofing',status:'New',opportunity:'Automate estimate reminders.'},
 {name:'Bluebird Air (Demo)',email:'maya@example.org',phone:'+1 512-555-0167',city:'Austin',country:'USA',category:'HVAC',status:'Contacted',opportunity:'Schedule service follow-ups.'}
];
samples.forEach((l,i)=>{
 const url=i?'https://bluebird.example':'https://cedar.example';
 Object.assign(l,{website:url,contact:i?'Maya Ellis':'Alex Reed',niche:i?'AC maintenance':'Roof replacement',checked:'2026-12-25',addedAt:'2026-12-25T10:00:00Z',budget:i?'$900':'$1,200',currentTools:i?'Google Calendar':'Excel',googleRating:i?'4.3 / 5':'4.6 / 5',directoryListings:'BBB | '+url+'/bbb',evidence:i?'Sample booking form lists phone only.':'Sample quotes are tracked in a spreadsheet.',possibleGaps:i?'Missed service reminders':'Manual follow-up may delay quotes',outreachMessage:i?'Hi Maya, would automatic reminders help your team manage AC service visits?':'Hi Alex, could I show you how to follow up on roofing quotes automatically?',outreachEnglishSummary:i?'Offer service reminders.':'Offer quote follow-up automation.'});
 for(const key of ['source','googleProfile','instagram','facebook','reddit','xProfile','threads','otherProfiles']) l[key]=url+'/'+key;
});
function readPreview(viewName){
 const fallback=viewName==='business'?samples:[];
 try{
  const saved=JSON.parse(localStorage.getItem(keys[viewName])??'null');
  if(Array.isArray(saved))return saved.map(normalize);
 }catch(_){}
 return fallback.map(normalize);
}
if(!hosted) leads=demoMode?samples.map(normalize):readPreview(view);
function normalize(item) {
 const out = {};
 for (const f of fields) out[f] = String(item?.[f] ?? '').trim();
 if (!statuses.includes(out.status)) out.status = 'New';
 return out;
}
function save() { if(demoMode)return; if(hosted) throw Error('Local storage is disabled in cloud mode.'); try { localStorage.setItem(key,JSON.stringify(leads)); } catch (_) { $('notice').textContent = 'Browser storage unavailable. Export a backup to keep your changes.'; } }
function element(tag, text) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; }
function safeUrl(s) { try { const u = new URL(s); return ['http:','https:'].includes(u.protocol) ? u.href : ''; } catch (_) { return ''; } }
const groups={
 'Business':{name:'Company name',niche:'Business niche',category:'Business category',city:'Location',country:'Country',website:'Website',status:'Lead status',addedAt:'Added (IST)'},
 'Contact':{contact:'Contact person',phone:'Phone number',email:'Email address'},
 'Research':{evidence:'Research evidence',source:'Source links',checked:'Verification date',budget:'Budget',currentTools:'Software and tools',possibleGaps:'Weaknesses and gaps',opportunity:'Improvement opportunities'},
 'Online presence':{googleRating:'Google rating',googleProfile:'Google Business profile',instagram:'Instagram',facebook:'Facebook',reddit:'Reddit',xProfile:'X (Twitter)',threads:'Threads',otherProfiles:'Other profiles',directoryListings:'Directory listings'},
 'Outreach':{outreachMessage:'Personalized message',outreachEnglishSummary:'English summary'}
};
function showLead(lead){
 const panel=$('profile'),body=$('profileBody');
 $('profileTitle').textContent=lead.name || 'Business lead';
 body.replaceChildren();
 if(lead.name.endsWith('(Demo)'))body.append(element('p','Sample data · Links are placeholders'));
 for(const [title,items] of Object.entries(groups)){
  const list=element('dl');
  body.append(element('h3',title),list);
  for(const [key,label] of Object.entries(items)){
   const value=element('dd'),raw=lead[key];
   list.append(element('dt',label),value);
   if(!raw){value.textContent='Not provided';value.className='missing';continue;}
   if(key==='addedAt'){value.textContent=istTime(raw);continue;}
   for(const part of raw.split(/(https?:\/\/[^\s|,]+)/gi)){
    if(/^https?:/i.test(part)&&safeUrl(part)){
     const link=element('a',part);link.href=part;link.target='_blank';link.rel='noopener noreferrer';value.append(link);
    }else value.append(part);
   }
  }
 }
 panel.showModal();panel.scrollTop=0;
}
function render() {
 const business=view==='business';
 for(const [kind,id] of Object.entries({business:'businessView',jobs:'jobView',candidates:'candidateView'})){
  const button=$(id);
  button.classList.toggle('secondary',kind!==view);
  button.setAttribute('aria-pressed',String(kind===view));
 }
 $('leadHint').hidden=!business;
 $('add').textContent=business?'Add lead':view==='jobs'?'Add job':'Add candidate';
 $('search').placeholder=view==='jobs'?'Search saved jobs by title, city or niche':'Company, city or niche';
 const heads=document.querySelectorAll('.table th');
 heads[0].textContent=business?'Business':view==='jobs'?'Job title':'Candidate';
 heads[1].textContent=business?'Category / location':'Category / location / added (IST)';
 heads[2].textContent=business?'Contact':'Evidence / opportunity';
 $('rows').replaceChildren(); $('stats').replaceChildren();
 for (const s of ['All',...statuses]) {
  const n = s === 'All' ? leads.length : leads.filter(l=>l.status===s).length;
  const box = element('span',s+' '+n); box.className='stat'; $('stats').append(box);
 }
 const q=$('search').value.toLowerCase(), filter=$('filter').value;
 const country=$('countryFilter').value, category=$('categoryFilter').value.toLowerCase(), from=$('dateFrom').value, to=$('dateTo').value;
 const ordered=leads.map((lead,index)=>({lead,index})).sort((a,b)=>{const x=Date.parse(a.lead.addedAt),y=Date.parse(b.lead.addedAt); if(!Number.isFinite(x)) return Number.isFinite(y)?1:0; if(!Number.isFinite(y)) return -1; return $('dateSort').value==='oldest'?x-y:y-x;});
 ordered.forEach(({lead:l,index:i})=>{
  const date=istDate(l.addedAt); if(country && l.country!==country || category && !l.category.toLowerCase().includes(category) || (from && (!date || date<from)) || (to && (!date || date>to))) return;
  if (filter && l.status!==filter || ![l.name,l.niche,l.city].join(' ').toLowerCase().includes(q)) return;
  const tr=element('tr'), a=element('td'), b=element('td'), c=element('td'), d=element('td'), e=element('td');
  if(business){
   const open=element('button',l.name||'View lead');
   open.className='openLead';open.onclick=()=>showLead(l);
   a.append(open,element('small','View all 29 details'));
   b.append(element('strong',l.category||l.niche),element('p',[l.city,l.country].filter(Boolean).join(', ')));
   c.append(element('p',l.email),element('p',l.phone));
   tr.className='lead';
   tr.onclick=event=>{if(!event.target.closest('button,select,a,input,label,option'))showLead(l);};
  }else{
  a.append(element('strong',l.name));
  for (const f of ['website','source','googleProfile','instagram','facebook','reddit','xProfile','threads','otherProfiles']) { const url=safeUrl(l[f]); if(url) { const link=element('a',f); link.href=url; link.target='_blank'; link.rel='noopener noreferrer'; a.append(element('br'),link); } }
  for(const line of l.directoryListings.split('\n')) { const parts=line.split('|'); const url=safeUrl((parts[1]||'').trim()); if(url){const link=element('a',parts[0].trim()||'Directory');link.href=url;link.target='_blank';link.rel='noopener noreferrer';a.append(element('br'),link);} }
  if(l.contact) a.append(element('p',l.contact)); if(l.phone) a.append(element('p','Phone: '+l.phone)); if(l.email) a.append(element('p','Email: '+l.email)); if(l.googleRating) a.append(element('p','Google rating: '+l.googleRating));
  b.textContent=[l.category,l.niche,l.city,l.country,istTime(l.addedAt)].filter(Boolean).join(' / ');
  if(l.outreachMessage)c.append(element('p','Outreach message: '+l.outreachMessage)); if(l.outreachEnglishSummary)c.append(element('p','English summary: '+l.outreachEnglishSummary)); if(l.possibleGaps)c.append(element('p','Possible gaps (verify): '+l.possibleGaps)); c.append(element('p',l.evidence),element('p',l.opportunity)); if(l.budget)c.append(element('p','Budget: '+l.budget)); if(l.currentTools)c.append(element('p','Current tools: '+l.currentTools)); if(l.checked) c.append(element('small',l.checked));
  }
  const select=element('select'); statuses.forEach(s=>{const o=element('option',s);o.selected=s===l.status;select.append(o);});
  select.onchange=async()=>{const next={...l,status:select.value};if(hosted){const ok=await cloudOperation(async epoch=>{const row=await cloud.update(view,l._id,l._revision,payload(next),identity(next)); if(epoch===cloudEpoch){leads[i]=cloudRecord(row);render();}});if(!ok)render();}else{l.status=select.value;save();render();}};d.append(select);
  const edit=element('button','Edit');edit.className='secondary';edit.onclick=()=>openEditor(i);
  const del=element('button','Delete');del.className='secondary';del.onclick=async()=>{if(!confirm('Delete this lead?'))return;if(hosted){await cloudOperation(async epoch=>{await cloud.remove(view,l._id,l._revision);if(epoch===cloudEpoch){leads.splice(i,1);render();}});}else{leads.splice(i,1);save();render();}};
  e.append(edit,del);tr.append(a,b,c,d,e);$('rows').append(tr);
 });
 if (!$('rows').children.length) {const tr=element('tr'),td=element('td',view==='jobs'?'No matching jobs. Import a file or add a job.':'No matching leads. Import a file or add a lead.');td.colSpan=5;tr.append(td);$('rows').append(tr);}
}
function openEditor(i) {
 if(hosted && (!cloudReady || cloudBusy))return; editing=i;$('editorNotice').textContent=''; const l=leads[i] || normalize({niche:$('niche').value,city:$('location').value});
 $('editFields').replaceChildren();
 for(const f of fields) {
  if(f==='addedAt') continue;
  const label=element('label',f[0].toUpperCase()+f.slice(1));
  const input=element(['directoryListings','outreachMessage','outreachEnglishSummary'].includes(f)?'textarea':(['status','country'].includes(f)?'select':'input'));input.name=f;input.value=l[f];
  if(f==='status') {statuses.forEach(s=>{const o=element('option',s);o.selected=s===l[f];input.append(o);});}
  if(f==='country') {['','India','USA'].forEach(s=>{const o=element('option',s||'Choose country');o.value=s;o.selected=s===l.country;input.append(o);});}
  if(f==='outreachEnglishSummary') input.placeholder='Brief English summary of the outreach message';
  if(f==='outreachMessage') input.placeholder='Write or paste a personalized outreach message';
  if(f==='possibleGaps') input.placeholder='Possible need; distinguish evidence from assumptions';
  if(f==='directoryListings') input.placeholder='One per line: Platform | https://listing-url';
  if(f==='category') input.placeholder='Manufacturer, retailer, wholesaler, or another category';
  if(f==='name' || (view==='business' && (f==='category' || f==='country'))) input.required=true;
  label.append(input);$('editFields').append(label);
 }
 $('editor').showModal();
}
$('form').onsubmit=async e=>{
 e.preventDefault();const l=normalize(Object.fromEntries(new FormData(e.target)));
 const previous=editing<0?null:leads[editing];l.addedAt=previous?previous.addedAt:new Date().toISOString();
 if(!l.name || (view==='business' && (!l.category || !['India','USA'].includes(l.country))))return;
 if(editing<0 && !confirm('Add '+l.name+' to '+viewNames[view]+'?'))return;
 if(hosted){
  const index=editing;
  const ok=await cloudOperation(async epoch=>{
   const row=previous?await cloud.update(view,previous._id,previous._revision,l,identity(l)):
     (await cloud.insert(view,[{payload:l,identity:identity(l)}]))[0];
   if(epoch!==cloudEpoch)return;
   if(index<0)leads.push(cloudRecord(row));else leads[index]=cloudRecord(row);
   render();
  });
  if(ok)$('editor').close();else $('editorNotice').textContent=$('syncStatus').textContent;
 }else{if(editing<0)leads.push(l);else leads[editing]=l;save();render();$('editor').close();}
};
$('cancel').onclick=()=>$('editor').close();$('add').onclick=()=>openEditor(-1);
$('search').oninput=render;$('filter').onchange=render;['countryFilter','categoryFilter','dateFrom','dateTo','dateSort'].forEach(id=>$(id).onchange=render);
function showView(next,items){
 view=next;key=keys[view];leads=items;
 $('pipelineTitle').textContent=viewNames[view];$('research').hidden=view!=='business';
 $('countryFilter').value='';$('categoryFilter').value='';$('dateFrom').value='';$('dateTo').value='';$('search').value='';$('filter').value='';render();
}
function switchView(next){
 if(!Object.hasOwn(keys,next))return;
 if(hosted)return cloudOperation(async epoch=>{const rows=await cloud.list(next);if(epoch===cloudEpoch)showView(next,rows.map(cloudRecord));});
 if(demoMode){demoLists[view]=leads;showView(next,demoLists[next]||[]);return;}
 showView(next,readPreview(next));
}
$('businessView').onclick=()=>switchView('business');$('candidateView').onclick=()=>switchView('candidates');$('jobView').onclick=()=>switchView('jobs');
function promptText() {
 const niche=$('niche').value.trim(), city=$('location').value.trim(), count=Number($('count').value);
 if(!niche||!city||!Number.isInteger(count)||count<1||count>100) { $('notice').textContent='Enter a niche, location and a count from 1 to 100.'; return ''; }
 return 'Find '+count+' '+niche+' leads in '+city+'. Check each applicable directory by default: US: BBB, Angi, Houzz, Yelp, Google Maps, Thumbtack, Hotfrog, Yellow Pages, ChamberofCommerce.com, HomeAdvisor, Porch; India: IndiaMART, TradeIndia, Justdial, ExportersIndia, Google Maps, Sulekha, Mappls, Dial4Trade. For other countries use Google Maps and relevant local directories. Check business websites and public Facebook business pages and LinkedIn company profiles when accessible. Then search the wider web and cross-check each candidate against its official website and another independent source when available. Match name and location; compare contact and business activity, flag conflicting or unverified details, cite sources and never invent confirmation. Report sources checked and unavailable; never claim an inaccessible source was checked. Respect site restrictions. Discovery channels: check applicable directories first, then Google Search/Maps, official sites and public social profiles. Check relevant advertising signals via Meta Ads Library, Google Ads Transparency Center, LinkedIn, Instagram, Facebook and TikTok public pages or ad libraries where accessible. Search relevant open project listings on Upwork, Fiverr (buyer requests only where available, not seller gigs), Freelancer, PeoplePerHour, Guru and Contra. Verify listing date, open status, scope, stated budget and buyer history where public. Cross-check explicitly disclosed company identities using BBB, other directories and official sites; never guess hidden buyer identities or circumvent platform contact/payment rules. Use permitted on-platform contact for marketplace opportunities. Classify as cold (fit only), warm (credible need), hot (verified need and timely buying signals, no missing must-haves, score >=80), or active project (verified open relevant request; independent of score). Record type, listing URL, date and evidence in existing evidence/source fields; deduplicate projects by listing URL, businesses by domain/name and city. Ads indicate activity, not proven budget. Search only relevant channels, report inaccessible sources, and stop when enough qualified results are found. Customer review analysis: prioritize recent (prefer last 12 months) public reviews and complaints on applicable Google Maps, BBB, Yelp, Angi, Trustpilot, Facebook and niche directories. Record rating/count when available, review dates, recurring operational themes, source URLs and sample size; inspect positive reviews and business replies for context or resolution. Cross-check independent platforms when accessible; deduplicate syndicated reviews. Distinguish reported allegations from confirmed facts. Prioritize repeated unresolved issues involving response times, missed enquiries, scheduling, quotes, billing or communication that the offered service can address. Map each theme to a specific solution and plausible impact; use corroborated patterns as indirect Need/Urgency evidence, not proof of budget or buying intent. Do not equate low ratings with opportunity or assume missing reviews mean no problems. Keep summaries short and flag sparse, stale or inaccessible evidence. Qualify exact niche, location, size and market, proven pain, buying intent, urgency, budget, decision-maker access, recent activity, competitor gap, measurable ROI and a personalized pitch. Reject confirmed must-have failures; mark missing evidence pending. Distinguish sourced facts from assumptions; never infer budget or intent from hiring alone. Score the five pillars (Need, Budget, Authority, Urgency, Buying Intent) independently: 0=no positive evidence, 10=credible indirect evidence, 20=direct verified evidence. Sum to 100; unknown earns 0 but is labeled unknown, not disproven. Rank descending: 80–100 high priority, 60–79 medium, below 60 low. Mandatory failures are rejected; missing must-haves remain pending regardless of score. Score is evidence strength, not conversion probability. Include pillar scores and total in evidence; cite supporting URLs in the concise report. Give a concise factor-by-factor report with sources and ROI assumptions outside the JSON; use evidence and opportunity fields for a brief summary. Use targeted public searches; verify, cite URLs, label assumptions and never invent. Return a deduplicated JSON array: name, niche, city, website, contact, evidence, opportunity, source, checked (date), status (New). Keep fields brief. Put the source-check report outside the JSON array so it remains importable. If browsing is unavailable, say so.';
}
function download(name,content,type) {const url=URL.createObjectURL(new Blob([content],{type}));const a=element('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('copy').onclick=async()=>{const p=promptText();if(!p)return;try {await navigator.clipboard.writeText(p);$('notice').textContent='Research prompt copied.';}catch(_){download('vision-prompt.txt',p,'text/plain');$('notice').textContent='Clipboard unavailable. Prompt saved as a text file.';}};
$('downloadPrompt').onclick=()=>{const p=promptText();if(p)download('vision-prompt.txt',p,'text/plain');};
function csvParse(s) {
 const rows=[];let row=[],v='',quoted=false;
 for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(v);v='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&s[i+1]==='\n')i++;row.push(v);rows.push(row);row=[];v='';}else v+=c;}
 if(quoted)throw Error('Unclosed CSV quote');if(v||row.length){row.push(v);rows.push(row);}const head=(rows.shift()||[]).map(x=>fields.find(f=>f.toLowerCase()===x.trim().toLowerCase())||x.trim().toLowerCase());return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]||''])));
}
function identity(l,kind=view){
 const url=safeUrl(l.website), source=safeUrl(l.source);
 if(kind==='jobs')return 'job:'+(source||url||[l.name,l.city,l.niche].join('|').toLowerCase());
 if(kind==='candidates')return 'candidate:'+(url||source||[l.name,l.city,l.contact].join('|').toLowerCase());
 if(/\bactive project\b/i.test(l.evidence)&&source)return 'project:'+source;
 return url?new URL(url).hostname.toLowerCase().replace(/^www\./,''):(l.name.toLowerCase()+'|'+l.city.toLowerCase());
}
function prepareImport(raw,kind,existing){
 if(!Array.isArray(raw))throw Error('Expected an array of leads');
 const seen=new Set(existing.map(l=>identity(l,kind))), accepted=[];
 for(const item of raw){
  if(!item||typeof item!=='object')continue;
  const l=normalize(item),id=identity(l,kind);if(!l.name||seen.has(id))continue;
  if(!confirm('Add '+l.name+' to '+viewNames[kind]+'?'))continue;
  if(kind==='business'){
   const category=prompt('Choose a category for '+l.name+' (for example, manufacturer, retailer, or wholesaler):',l.category);
   if(category===null || !category.trim())continue;l.category=category.trim();
  }
  if(!l.addedAt)l.addedAt=new Date().toISOString();
  accepted.push({payload:l,identity:id});seen.add(id);
 }
 return accepted;
}
$('import').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;const kind=view;
 const read=async()=>{const s=(await f.text()).replace(/^\uFEFF/,'');return f.name.toLowerCase().endsWith('.csv')?csvParse(s):JSON.parse(s);};
 try{
  if(hosted){
   await cloudOperation(async epoch=>{
    const raw=await read();if(epoch!==cloudEpoch)return;
    if(!Array.isArray(raw)||raw.length>500)throw Error('Import a JSON or CSV array with at most 500 records at a time.');
    const accepted=prepareImport(raw,kind,leads);
    if(accepted.length){
     const rows=await cloud.insert(kind,accepted);if(epoch!==cloudEpoch)return;leads.push(...rows.map(cloudRecord));render();
    }
    $('syncStatus').textContent='Imported '+accepted.length+' new records. Duplicate or declined records were skipped.';
   },false);
  }else{
   const raw=await read();if(view!==kind)throw Error('The view changed during import. Select the intended view and try again.');
   const accepted=prepareImport(raw,kind,leads);leads.push(...accepted.map(r=>r.payload));save();render();
   $('notice').textContent='Imported '+accepted.length+' new leads. Duplicate entries were skipped.';
  }
 }catch(err){(hosted?$('syncStatus'):$('notice')).textContent='Import failed: '+err.message;}finally{e.target.value='';}
};
$('json').onclick=()=>download('leads.json',JSON.stringify(leads.map(payload),null,2),'application/json');
function cell(s){s=String(s??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
$('csv').onclick=()=>download('leads.csv',[fields.join(','),...leads.map(l=>fields.map(f=>cell(l[f])).join(','))].join('\r\n'),'text/csv');
// Cloud data never falls back to localStorage and is never visible before a verified session.
function payload(record){return normalize(record);}
function cloudRecord(row){return {...normalize(row.payload),_id:row.id,_revision:row.revision};}
function setCloudBusy(value){
 cloudBusy=value;$('workspace').inert=value||!cloudReady;
 $('refreshCloud').disabled=value;$('logout').disabled=value;
 const form=$('form');for(const control of form.elements||[])control.disabled=value;
}
function resetCloud(message='Sign in with your approved account.'){
 cloudEpoch++;cloudUser=null;cloudReady=false;leads=[];editing=-1;
 $('editor').close();$('workspace').hidden=true;$('workspace').inert=true;
 $('cloudBar').hidden=true;$('accountEmail').textContent='';
 $('loginPassword').value='';$('authPanel').hidden=false;$('loginStatus').textContent=message;
 $('loginButton').disabled=false;setCloudBusy(false);render();
}
async function cloudOperation(action,showDefault=true){
 if(!cloudReady||cloudBusy||!cloudUser)return false;
 const epoch=cloudEpoch;setCloudBusy(true);$('syncStatus').textContent='Syncing…';
 try{
  await action(epoch);
  if(epoch!==cloudEpoch)return false;
  if(showDefault)$('syncStatus').textContent='Cloud data current · '+istTime(new Date().toISOString());
  return true;
 }catch(error){
  if(epoch===cloudEpoch)$('syncStatus').textContent='Not saved or refreshed: '+error.message;
  return false;
 }finally{if(epoch===cloudEpoch)setCloudBusy(false);}
}
async function acceptCloudSession(session){
 const id=session?.user?.id;
 if(!id){resetCloud();return;}
 if(id===cloudUser)return;
 resetCloud('Verifying access…');const epoch=cloudEpoch;cloudUser=id;$('loginButton').disabled=true;
 try{
  if(!await cloud.hasAccess())throw Error('This account is not approved for VISION. Contact the workspace owner.');
  if(epoch!==cloudEpoch)return;
  const rows=await cloud.list('business');
  if(epoch!==cloudEpoch)return;
  cloudReady=true;showView('business',rows.map(cloudRecord));
  $('accountEmail').textContent=session.user.email||'Signed in';
  $('authPanel').hidden=true;$('cloudBar').hidden=false;$('workspace').hidden=false;
  $('syncStatus').textContent='Cloud data current · '+istTime(new Date().toISOString());setCloudBusy(false);
 }catch(error){
  if(epoch!==cloudEpoch)return;
  // Unverified/unauthorized sessions cannot reveal or modify any cloud data.
  try{await cloud.signOut();}catch(_){}
  resetCloud('Unable to open workspace: '+error.message);
 }
}
function initializeCloud(){
 resetCloud('Checking your session…');
 if(!cloud){$('loginStatus').textContent='Cloud configuration failed. Contact the workspace owner.';$('loginButton').disabled=true;return;}
 $('loginForm').onsubmit=async e=>{
  e.preventDefault();const email=$('loginEmail').value.trim(),password=$('loginPassword').value;
  $('loginButton').disabled=true;$('loginStatus').textContent='Signing in…';$('loginPassword').value='';
  try{const result=await cloud.signIn(email,password);await acceptCloudSession(result.session);}
  catch(error){$('loginStatus').textContent='Sign-in failed: '+error.message;}
  finally{if(!cloudUser)$('loginButton').disabled=false;}
 };
 $('refreshCloud').onclick=()=>cloudOperation(async epoch=>{
  const rows=await cloud.list(view);if(epoch===cloudEpoch){leads=rows.map(cloudRecord);render();}
 });
 $('logout').onclick=async()=>{
  if(cloudBusy)return;setCloudBusy(true);
  try{await cloud.signOut();resetCloud('Signed out.');}
  catch(error){$('syncStatus').textContent='Sign-out failed: '+error.message;setCloudBusy(false);}
 };
 cloud.subscribe((event,session)=>{
  // On sign-out, immediately clear in-memory data. On sign-in, defer calls out of
  // the SDK's auth callback lock. Token refresh events need no data reload.
  if(event==='SIGNED_OUT'){resetCloud('Signed out.');return;}
  if(event==='INITIAL_SESSION'||event==='SIGNED_IN')setTimeout(()=>acceptCloudSession(session),0);
 });
}
if(hosted)initializeCloud();else {
 render();
 if(demoMode)showLead(leads[0]);
}
// Voice recognition is started only by an explicit click.
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
$('voice').onclick = () => {
 if (!SpeechRecognition) { $('notice').textContent='Voice input is unavailable in this browser. Try a supported browser or type your brief.'; return; }
 if (recognition) { recognition.stop(); return; }
 const r = new SpeechRecognition(); recognition=r; r.lang='en-IN'; r.interimResults=false; r.maxAlternatives=1;
 $('voice').textContent='Stop voice input';
 $('notice').textContent='Listening. Say “Vision start”, “niche roofing”, or “location Dallas Texas USA”. Your browser may use an online speech service.';
 r.onresult = e => {
  const text=e.results[e.resultIndex][0].transcript.trim();
  if (/^(vision\s+)?(activate|start)[.!]?$/i.test(text)) $('notice').textContent='Vision is ready. Enter your niche and location, then copy or save the prompt.';
  else if (/^niche\s+/i.test(text)) { $('niche').value=text.replace(/^niche\s+/i,''); $('notice').textContent='Niche entered. Review the text before continuing.'; }
  else if (/^location\s+/i.test(text)) { $('location').value=text.replace(/^location\s+/i,''); $('notice').textContent='Location entered. Review the text before continuing.'; }
  else $('notice').textContent='Heard: '+text+'. Use “niche …”, “location …”, or “Vision start”.';
 };
 r.onerror = e => { $('notice').textContent='Voice input failed: '+e.error+'. You can type your brief instead.'; };
 r.onend = () => { recognition=null; $('voice').textContent='Voice input'; };
 try { r.start(); } catch (e) { recognition=null; $('voice').textContent='Voice input'; $('notice').textContent='Could not start microphone: '+e.message; }
};

$('sidebarToggle').onclick=()=>{const collapsed=document.body.classList.toggle('sidebar-collapsed');$('sidebarToggle').setAttribute('aria-expanded',String(!collapsed));$('sidebarToggle').setAttribute('aria-label',collapsed?'Expand sidebar':'Collapse sidebar');};
