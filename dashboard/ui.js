/* Presentation only. Record persistence and authentication remain in app.js/cloud-entry.js. */
'use strict';
(() => {
 let activePage='overview', lastView=view;
 const pageNames={overview:'Overview',business:'Business Leads Pipeline',candidates:'Candidates',jobs:'Job Search',research:'Research Brief'};
 const navIds={overview:'overviewView',business:'businessView',candidates:'candidateView',jobs:'jobView',research:'researchView'};
 const descriptions={overview:'Your current pipeline summary and outreach activity · Asia/Kolkata (IST)',business:'Research-backed opportunities, organized for your next conversation.',candidates:'Your saved candidate profiles and recruiting research.',jobs:'Your saved opportunities, mandates, and job research.',research:'Build a verified research brief for Codex or your preferred assistant.'};
 const icons={
 moon:'<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 eyeOff:'<path d="m3 3 18 18M10.6 5.1A11 11 0 0 1 22 12s-3.5 7-10 7S2 12 2 12a16 16 0 0 1 4-4.8"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 settings:'<path d="m9 3-1 3-3 1-2 4 2 2v3l3 2 1 3h6l1-3 3-2v-3l2-2-2-4-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
 building:'<path d="M4 21V7h6V3h10v18ZM8 11h1m-1 4h1m5-8h2m-2 4h2m-2 4h2M10 21v-4h4v4"/>',
 verified:'<path d="m12 2 3 2 4 1 1 4 2 3-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-3 1-4 4-1Z"/><path d="m8 12 3 3 5-6"/>',
 send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
 trend:'<path d="m3 17 6-6 4 4 8-10M15 5h6v6"/>'
 };
 function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';}
 $('settingsButton').innerHTML=icon('settings');$('sidebarToggle').innerHTML=icon('menu');$('togglePassword').innerHTML=icon('eye');
 document.querySelectorAll('.metric-icon').forEach((node,i)=>node.innerHTML=icon(['building','verified','send','trend'][i]));
 const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');
 function preference(name,fallback){try{return localStorage.getItem('vision-ui-'+name)||fallback;}catch(_){return fallback;}}
 function persistPreference(name,value){try{localStorage.setItem('vision-ui-'+name,value);}catch(_){}}
 function setTheme(value){if(!['light','dark','system'].includes(value))value='light';$('themePreference').value=value;document.documentElement.dataset.theme=value==='system'?(systemTheme.matches?'dark':'light'):value;$('themeToggle').setAttribute('aria-label',document.documentElement.dataset.theme==='dark'?'Switch to light theme':'Switch to dark theme');$('themeToggle').innerHTML=icon(document.documentElement.dataset.theme==='dark'?'sun':'moon');persistPreference('theme',value);}
 function setDensity(value){value=value==='compact'?'compact':'comfortable';document.body.dataset.density=value;$('densityPreference').value=value;persistPreference('density',value);}
 $('themeToggle').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
 $('themePreference').onchange=e=>setTheme(e.target.value);
 $('densityPreference').onchange=e=>setDensity(e.target.value);
 systemTheme.addEventListener('change',()=>{if($('themePreference').value==='system')setTheme('system');});
 setTheme(preference('theme','light'));setDensity(preference('density','comfortable'));
 $('workspaceMode').textContent=demoMode?'Sample workspace':hosted?'Cloud workspace':'Local workspace';
 $('storageDescription').textContent=hosted?'Cloud mode: your approved Supabase account controls access. Use Refresh data to retrieve updates from other devices. Records are never cached in browser storage.':'Local mode: records are stored in this browser. Export each view before moving to another browser or device.';
 $('settingsButton').onclick=()=>$('settingsDialog').showModal();
 $('passwordHelp').onclick=()=>$('passwordDialog').showModal();
 $('togglePassword').onclick=()=>{const input=$('loginPassword'),show=input.type==='password';input.type=show?'text':'password';$('togglePassword').innerHTML=icon(show?'eyeOff':'eye');$('togglePassword').setAttribute('aria-pressed',String(show));$('togglePassword').setAttribute('aria-label',show?'Hide password':'Show password');};
 function resetFilters(){for(const id of ['search','filter','countryFilter','categoryFilter','dateFrom','dateTo'])$(id).value='';$('dateSort').value='newest';render();}
 $('clearFilters').onclick=resetFilters;
 async function navigate(page){
  const target=['overview','research'].includes(page)?'business':page;
  if(target!==view){await switchView(target);if(view!==target)return;}
  if(hosted&&!cloudReady)return;
  activePage=page;refresh(leads,view);
  if(page==='research'){$('researchDetails').open=true;$('niche').focus();}
 }
 for(const [page,id] of Object.entries(navIds))$(id).onclick=()=>navigate(page);
 $('sidebarToggle').onclick=()=>{const collapsed=document.body.classList.toggle('sidebar-collapsed');$('sidebarToggle').setAttribute('aria-expanded',String(!collapsed));$('sidebarToggle').setAttribute('aria-label',collapsed?'Expand navigation':'Collapse navigation');};
 function fmt(n){return new Intl.NumberFormat('en-IN').format(n);}
 function percentage(n,total){return total?(n*100/total).toFixed(1).replace(/\.0$/,'')+'%':'0%';}
 function metrics(records){
  const total=records.length,qualified=records.filter(r=>r.status==='Qualified').length;
  $('totalMetric').textContent=fmt(total);$('qualifiedMetric').textContent=fmt(qualified);
  $('qualifiedNote').textContent=percentage(qualified,total)+' of saved leads';
  $('outreachMetric').textContent=fmt(records.filter(r=>r.status==='Contacted').length);
  $('conversionMetric').textContent=percentage(records.filter(r=>r.status==='Closed').length,total);
  $('reviewedMetric').textContent=fmt(records.filter(r=>r.status==='Reviewed').length);
  $('newMetric').textContent=fmt(records.filter(r=>r.status==='New').length);
  $('healthRate').textContent=percentage(qualified,total);
  $('gaugeTitle').textContent=percentage(qualified,total)+' of leads currently Qualified';
  $('gaugeMask').style.strokeDasharray=(total?qualified*100/total:0)+' 100';
  const regions=new Map();
  records.forEach(r=>{const country=r.country||'Unassigned';regions.set(country,(regions.get(country)||0)+1);});
  const regionRoot=$('regionBreakdown');regionRoot.replaceChildren();
  const title=element('strong','Top regions');regionRoot.append(title);
  if(!regions.size)regionRoot.append(element('span','Import or add leads to see regional coverage.'));
  [...regions].sort((a,b)=>b[1]-a[1]).slice(0,3).forEach(([country,count])=>{const row=element('div'),meter=element('meter');meter.min=0;meter.max=total;meter.value=count;meter.setAttribute('aria-label',country+': '+count+' of '+total);row.append(element('span',country),meter,element('strong',fmt(count)));regionRoot.append(row);});
  renderChart(records);
 }
 function chartBuckets(records,period,now=new Date()){
  // Work with IST date strings so bucket boundaries agree with existing date filters.
  const today=new Date(istDate(now.toISOString())+'T00:00:00Z');
  const buckets=[];const n=period==='days'?14:8;
  for(let i=n-1;i>=0;i--){
   let start,end,label,full;
   if(period==='months'){
    start=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth()-i,1));end=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth()-i+1,1));
    label=new Intl.DateTimeFormat('en',{month:'short',timeZone:'UTC'}).format(start);full=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(start);
   }else{
    const days=period==='weeks'?7:1;
    start=new Date(today.getTime()-(i*days+days-1)*86400000);end=new Date(start.getTime()+days*86400000);
    label=new Intl.DateTimeFormat('en',{day:'numeric',month:period==='weeks'?'short':undefined,timeZone:'UTC'}).format(start);full=label+(period==='weeks'?' · 7 days':'');
   }
   const startKey=start.toISOString().slice(0,10),endKey=end.toISOString().slice(0,10);
   const items=records.filter(r=>{const date=istDate(r.addedAt);return date&&date>=startKey&&date<endKey;});
   buckets.push({label,full,captured:items.length,qualified:items.filter(r=>r.status==='Qualified').length});
  }
  return buckets;
 }
 function renderChart(records){
  const buckets=chartBuckets(records,$('chartPeriod').value);
  const root=$('velocityBars');root.replaceChildren();root.style.setProperty('--bar-count',buckets.length);
  const max=Math.max(1,...buckets.map(b=>b.captured));
  const select=(bucket)=>{$('chartSummary').textContent=bucket.full+' · '+bucket.captured+' captured · '+bucket.qualified+' currently qualified';};
  buckets.forEach(bucket=>{
   const bar=element('button');bar.type='button';bar.className='chart-bar';bar.setAttribute('aria-label',bucket.full+': '+bucket.captured+' captured, '+bucket.qualified+' qualified');
   const pair=element('span');pair.className='bar-pair';
   const captured=element('i'),qualified=element('i');captured.style.height=(bucket.captured*100/max)+'%';qualified.style.height=(bucket.qualified*100/max)+'%';pair.append(captured,qualified);bar.append(pair,element('span',bucket.label));
   bar.onmouseenter=bar.onfocus=bar.onclick=()=>select(bucket);root.append(bar);
  });
  const captured=buckets.reduce((n,b)=>n+b.captured,0);$('chartSummary').textContent=captured?'Select a period to inspect captured and qualified leads.':'No dated leads in this period. Add or import records to populate this chart.';
 }
 $('chartPeriod').onchange=()=>renderChart(leads);
 function refresh(records,kind){
  if(kind!==lastView){activePage=kind;lastView=kind;}
  const authenticated=!hosted||cloudReady;
  $('overviewPanel').hidden=activePage!=='overview';
  $('pipelinePanel').hidden=activePage==='research';
  $('research').hidden=kind!=='business';
  $('pageTitle').textContent=pageNames[activePage];
  $('pageSubtitle').textContent=descriptions[activePage];
  for(const [page,id] of Object.entries(navIds)){const button=$(id);if(page===activePage)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');}
  const realRows=[...$('rows').children].filter(row=>row.classList.contains('lead')).length;
  $('recordCount').textContent=fmt(records.length)+(records.length===1?' record':' records');
  $('visibleCount').textContent='Showing '+fmt(realRows)+' of '+fmt(records.length)+' records · All times IST';
  if(kind==='business'||!authenticated)metrics(authenticated?records:[]);
  if(!authenticated){$('profile').close();$('settingsDialog').close();}

 }
 document.querySelectorAll('.export-options button').forEach(button=>button.addEventListener('click',()=>button.closest('details').removeAttribute('open')));
 window.visionUI={refresh,chartBuckets};
 refresh(leads,view);
})();
