'use strict';
const $ = id => document.getElementById(id);
const fields = ['name','niche','city','website','contact','evidence','opportunity','source','checked','status','country','category','addedAt','budget','currentTools','phone','email','googleRating','googleProfile','instagram','facebook','reddit','xProfile','threads','otherProfiles','directoryListings','possibleGaps','outreachMessage','outreachEnglishSummary'];
const statuses = ['New','Reviewed','Contacted','Qualified','Closed'];
const keys = {business:'vision-leads-v1',candidates:'vision-candidates-v1',jobs:'vision-jobs-v1'};
let view='business';
let key=keys[view];
function istDate(value) { if(!value || !Number.isFinite(Date.parse(value))) return ''; return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value)); }
function istTime(value) { if(!istDate(value)) return 'Added date unknown'; return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(new Date(value))+' IST'; }
let leads = [], editing = -1;
try { const saved = JSON.parse(localStorage.getItem(key) || '[]'); if (Array.isArray(saved)) leads = saved.map(normalize); } catch (_) {}
function normalize(item) {
 const out = {};
 for (const f of fields) out[f] = String(item?.[f] ?? '').trim();
 if (!statuses.includes(out.status)) out.status = 'New';
 return out;
}
function save() { try { localStorage.setItem(key,JSON.stringify(leads)); } catch (_) { $('notice').textContent = 'Browser storage unavailable. Export a backup to keep your changes.'; } }
function element(tag, text) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; }
function safeUrl(s) { try { const u = new URL(s); return ['http:','https:'].includes(u.protocol) ? u.href : ''; } catch (_) { return ''; } }
function render() {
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
  a.append(element('strong',l.name));
  for (const f of ['website','source','googleProfile','instagram','facebook','reddit','xProfile','threads','otherProfiles']) { const url=safeUrl(l[f]); if(url) { const link=element('a',f); link.href=url; link.target='_blank'; link.rel='noopener noreferrer'; a.append(element('br'),link); } }
  for(const line of l.directoryListings.split('\n')) { const parts=line.split('|'); const url=safeUrl((parts[1]||'').trim()); if(url){const link=element('a',parts[0].trim()||'Directory');link.href=url;link.target='_blank';link.rel='noopener noreferrer';a.append(element('br'),link);} }
  if(l.contact) a.append(element('p',l.contact)); if(l.phone) a.append(element('p','Phone: '+l.phone)); if(l.email) a.append(element('p','Email: '+l.email)); if(l.googleRating) a.append(element('p','Google rating: '+l.googleRating));
  b.textContent=[l.category,l.niche,l.city,l.country,istTime(l.addedAt)].filter(Boolean).join(' / ');
  if(l.outreachMessage)c.append(element('p','Outreach message: '+l.outreachMessage)); if(l.outreachEnglishSummary)c.append(element('p','English summary: '+l.outreachEnglishSummary)); if(l.possibleGaps)c.append(element('p','Possible gaps (verify): '+l.possibleGaps)); c.append(element('p',l.evidence),element('p',l.opportunity)); if(l.budget)c.append(element('p','Budget: '+l.budget)); if(l.currentTools)c.append(element('p','Current tools: '+l.currentTools)); if(l.checked) c.append(element('small',l.checked));
  const select=element('select'); statuses.forEach(s=>{const o=element('option',s);o.selected=s===l.status;select.append(o);});
  select.onchange=()=>{l.status=select.value;save();render();};d.append(select);
  const edit=element('button','Edit');edit.className='secondary';edit.onclick=()=>openEditor(i);
  const del=element('button','Delete');del.className='secondary';del.onclick=()=>{if(confirm('Delete this lead?')){leads.splice(i,1);save();render();}};
  e.append(edit,del);tr.append(a,b,c,d,e);$('rows').append(tr);
 });
 if (!$('rows').children.length) {const tr=element('tr'),td=element('td','No matching leads. Import a file or add a lead.');td.colSpan=5;tr.append(td);$('rows').append(tr);}
}
function openEditor(i) {
 editing=i; const l=leads[i] || normalize({niche:$('niche').value,city:$('location').value});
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
$('form').onsubmit=e=>{e.preventDefault();const l=normalize(Object.fromEntries(new FormData(e.target)));l.addedAt=editing<0 ? new Date().toISOString() : leads[editing].addedAt;if(!l.name)return;if(editing<0 && !confirm('Add '+l.name+' to '+({business:'Business Leads',candidates:'Candidates',jobs:'Job Search'}[view])+'?'))return;if(editing<0)leads.push(l);else leads[editing]=l;save();render();$('editor').close();};
$('cancel').onclick=()=>$('editor').close();$('add').onclick=()=>openEditor(-1);
$('search').oninput=render;$('filter').onchange=render;['countryFilter','categoryFilter','dateFrom','dateTo','dateSort'].forEach(id=>$(id).onchange=render);
function switchView(next){view=next;key=keys[view]; try{const saved=JSON.parse(localStorage.getItem(key)||'[]');leads=Array.isArray(saved)?saved.map(normalize):[];}catch(_){leads=[];} $('pipelineTitle').textContent={business:'Business Leads',candidates:'Candidates',jobs:'Job Search'}[view]; $('research').hidden=view!=='business'; $('countryFilter').value='';$('categoryFilter').value='';$('dateFrom').value='';$('dateTo').value='';$('search').value='';$('filter').value=''; render();}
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
 if(quoted)throw Error('Unclosed CSV quote');if(v||row.length){row.push(v);rows.push(row);}const head=(rows.shift()||[]).map(x=>x.trim().toLowerCase());return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]||''])));
}
function identity(l) {if(/\bactive project\b/i.test(l.evidence)&&safeUrl(l.source))return 'project:'+safeUrl(l.source);let url=safeUrl(l.website);return url ? new URL(url).hostname.toLowerCase().replace(/^www\./,'') : (l.name.toLowerCase()+'|'+l.city.toLowerCase());}
$('import').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try {const s=(await f.text()).replace(/^\uFEFF/,'');const raw=f.name.toLowerCase().endsWith('.csv')?csvParse(s):JSON.parse(s);
 if(!Array.isArray(raw))throw Error('Expected an array of leads');
 const seen=new Set(leads.map(identity));let added=0;
 for(const item of raw){if(!item||typeof item!=='object')continue;const l=normalize(item),id=identity(l);if(!l.name||seen.has(id))continue; if(!confirm('Add '+l.name+' to '+({business:'Business Leads',candidates:'Candidates',jobs:'Job Search'}[view])+'?'))continue; if(view==='business'){const category=prompt('Choose a category for '+l.name+' (for example, manufacturer, retailer, or wholesaler):',l.category); if(category===null || !category.trim())continue; l.category=category.trim();} if(!l.addedAt)l.addedAt=new Date().toISOString();leads.push(l);seen.add(id);added++;}
 save();render();$('notice').textContent='Imported '+added+' new leads. Duplicate entries were skipped.';
 }catch(err){$('notice').textContent='Import failed: '+err.message;}finally{e.target.value='';}
};
$('json').onclick=()=>download('leads.json',JSON.stringify(leads,null,2),'application/json');
function cell(s){s=String(s??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
$('csv').onclick=()=>download('leads.csv',[fields.join(','),...leads.map(l=>fields.map(f=>cell(l[f])).join(','))].join('\r\n'),'text/csv');
render();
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
