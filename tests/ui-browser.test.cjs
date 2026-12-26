// Run with VISION_PLAYWRIGHT_MODULE pointing to an external Playwright installation.
// Uses an isolated browser profile and synthetic records; never touches personal browser data or Supabase.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.VISION_PLAYWRIGHT_MODULE||'playwright');
const base=process.env.VISION_PREVIEW_URL||'http://127.0.0.1:4173';
const artifacts=process.env.VISION_TEST_ARTIFACTS||path.join(require('node:os').tmpdir(),'vision-ui-tests');
fs.mkdirSync(artifacts,{recursive:true});
const checks=[];function pass(name){checks.push(name);console.log('PASS: '+name);}
const allFields=['name','niche','city','website','contact','evidence','opportunity','source','checked','status','country','category','addedAt','budget','currentTools','phone','email','googleRating','googleProfile','instagram','facebook','reddit','xProfile','threads','otherProfiles','directoryListings','possibleGaps','outreachMessage','outreachEnglishSummary'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.VISION_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1375,height:1038},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
  const fixture=Object.fromEntries(allFields.map(key=>[key,'Evidence for '+key]));
  Object.assign(fixture,{name:'Atlas Test',niche:'Roofing',city:'Dallas',country:'USA',category:'Services',status:'New',website:'https://atlas.example',source:'https://source.example',email:'qa@example.test',phone:'+1 555 0100',checked:'2026-12-25',addedAt:new Date().toISOString()});
  const second={...fixture,name:'Beacon Test',website:'https://beacon.example',city:'Mumbai',country:'India',category:'Retail',status:'Qualified',addedAt:'2026-01-01T00:00:00Z'};
  await context.addInitScript(({fixture,second})=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('vision-leads-v1',JSON.stringify([fixture,second]));localStorage.setItem('vision-candidates-v1','[]');localStorage.setItem('vision-jobs-v1','[]');sessionStorage.setItem('seeded','true');}},{fixture,second});
  const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error'&&/Content Security Policy|Refused to/.test(message.text()))errors.push(message.text());});
  const dialogHandler=dialog=>dialog.type()==='prompt'?dialog.accept('Imported category'):dialog.accept();page.on('dialog',dialogHandler);
  await page.goto(base);await page.locator('#totalMetric').filter({hasText:'2'}).waitFor();
  assert.equal(await page.locator('#qualifiedMetric').innerText(),'1');assert.equal(await page.locator('#healthRate').innerText(),'50%');
  assert.equal(await page.locator('#velocityBars button').count(),8);await page.locator('#chartPeriod').selectOption('days');assert.equal(await page.locator('#velocityBars button').count(),14);
  await page.locator('#velocityBars button').last().focus();assert.match(await page.locator('#chartSummary').innerText(),/captured/);pass('Live KPIs, qualification gauge, chart periods and keyboard tooltips');
  await page.locator('#businessView').click();assert.equal(await page.locator('#overviewPanel').isVisible(),false);
  await page.getByRole('button',{name:'Atlas Test',exact:true}).click();assert.equal(await page.locator('#profile dd').count(),29);assert.deepEqual(await page.evaluate(()=>[...fields]),allFields);assert.match(await page.locator('#profileBody').innerText(),/English summary/);await page.locator('#profile button').click();pass('Pipeline navigation and all 29 detail fields');
  await page.locator('#search').fill('Atlas');assert.equal(await page.locator('#rows tr.lead').count(),1);await page.locator('#search').fill('');
  await page.locator('#filter').selectOption('Qualified');assert.equal(await page.locator('#rows tr.lead').count(),1);await page.locator('#filter').selectOption('');
  await page.locator('#stats button').filter({hasText:'New'}).click();assert.equal(await page.locator('#rows tr.lead').count(),1);await page.locator('#stats button').first().click();
  await page.locator('.filters summary').click();await page.locator('#countryFilter').selectOption('India');assert.equal(await page.locator('#rows tr.lead').count(),1);
  await page.locator('#clearFilters').click();await page.locator('#categoryFilter').fill('Services');await page.locator('#categoryFilter').dispatchEvent('change');assert.equal(await page.locator('#rows tr.lead').count(),1);
  await page.locator('#clearFilters').click();await page.locator('#dateFrom').fill('2099-01-01');await page.locator('#dateFrom').dispatchEvent('change');assert.equal(await page.locator('#rows tr.lead').count(),0);
  await page.locator('#clearFilters').click();await page.locator('#dateTo').fill('2000-01-01');await page.locator('#dateTo').dispatchEvent('change');assert.equal(await page.locator('#rows tr.lead').count(),0);
  await page.locator('#clearFilters').click();await page.locator('#dateSort').selectOption('oldest');assert.match(await page.locator('#rows tr').first().innerText(),/Beacon/);await page.locator('#clearFilters').click();pass('Search, status chips, status/country/category/date filters, reset and sorting');
  await page.locator('#add').click();assert.equal(await page.locator('#editFields [name]').count(),28);
  await page.locator('[name=name]').fill('Created Test');await page.locator('[name=country]').selectOption('USA');await page.locator('[name=category]').fill('Services');await page.locator('#form button[type=submit]').click();assert.equal(await page.locator('#rows tr.lead').count(),3);
  await page.getByRole('button',{name:'Edit Created Test',exact:true}).click();await page.locator('[name=budget]').fill('$2000');await page.locator('#form button[type=submit]').click();
  await page.getByRole('button',{name:'Created Test',exact:true}).click();assert.match(await page.locator('#profileBody').innerText(),/\$2000/);await page.locator('#profile button').click();
  await page.getByLabel('Status for Created Test',{exact:true}).selectOption('Contacted');await page.reload();assert.equal(await page.getByLabel('Status for Created Test',{exact:true}).inputValue(),'Contacted');pass('Confirmed add, labeled editor, edit, inline status and browser persistence');
  await page.locator('#businessView').click();await page.getByRole('button',{name:'Delete Created Test',exact:true}).click();assert.equal(await page.locator('#rows tr.lead').count(),2);pass('Confirmed deletion');
  page.off('dialog',dialogHandler);page.once('dialog',dialog=>dialog.dismiss());await page.getByRole('button',{name:'Delete Atlas Test',exact:true}).click();assert.equal(await page.locator('#rows tr.lead').count(),2);page.on('dialog',dialogHandler);
  await page.locator('#add').click();await page.locator('#cancel').click();assert.equal(await page.locator('#editor').isVisible(),false);
  await page.locator('#import').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{bad json')});await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Import failed'));assert.equal(await page.locator('#rows tr.lead').count(),2);pass('Delete cancellation, editor cancellation, and invalid import without data loss');
  await page.locator('#import').setInputFiles({name:'qa.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([{...fixture,name:'Imported Test',website:'https://imported.example'},{...fixture,name:'Duplicate',website:'https://imported.example'}]))});await page.waitForFunction(()=>document.querySelector('#rows').children.length===3);
  await page.locator('#import').setInputFiles({name:'qa.csv',mimeType:'text/csv',buffer:Buffer.from('name,niche,city,website,country,category,status\r\nCSV Test,HVAC,Austin,https://csv.example,USA,Services,New')});await page.waitForFunction(()=>document.querySelector('#rows').children.length===4);pass('JSON and CSV import, per-record confirmation/category and deduplication');
  await page.locator('.export-menu summary').click();let downloadPromise=page.waitForEvent('download');await page.locator('#json').click();let download=await downloadPromise;let output=await download.path();const exported=JSON.parse(fs.readFileSync(output,'utf8'));assert.equal(exported.length,4);assert.equal(Object.keys(exported[0]).length,29);
  await page.locator('.export-menu summary').click();downloadPromise=page.waitForEvent('download');await page.locator('#csv').click();download=await downloadPromise;output=await download.path();assert.match(fs.readFileSync(output,'utf8'),/outreachEnglishSummary/);pass('Complete JSON and CSV downloads');
  await page.locator('#candidateView').click();assert.equal(await page.locator('#rows tr.lead').count(),0);assert.equal(await page.locator('#research').isVisible(),false);
  await page.locator('#add').click();await page.locator('[name=name]').fill('Candidate Test');await page.locator('#form button[type=submit]').click();assert.equal(await page.locator('#rows tr.lead').count(),1);
  await page.locator('#jobView').click();assert.equal(await page.locator('#rows tr.lead').count(),0);await page.locator('#add').click();await page.locator('[name=name]').fill('Job Test');await page.locator('#form button[type=submit]').click();await page.locator('#candidateView').click();assert.match(await page.locator('#rows').innerText(),/Candidate Test/);
  await page.locator('#businessView').click();assert.equal(await page.locator('#rows tr.lead').count(),4);pass('Business, Candidates and Job Search CRUD with separate stored lists');
  await page.locator('#researchView').click();assert.equal(await page.locator('#researchDetails').getAttribute('open'),'');assert.equal(await page.locator('#pipelinePanel').isVisible(),false);
  await page.locator('#copy').click();assert.match(await page.locator('#notice').innerText(),/Enter a niche/);
  await page.locator('#niche').fill('Roofing');await page.locator('#location').fill('Dallas, TX, USA');await page.locator('#count').fill('10');await page.locator('#copy').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('copied'));assert.match(await page.locator('#notice').innerText(),/copied/);assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/Find 10 Roofing leads in Dallas/);
  downloadPromise=page.waitForEvent('download');await page.locator('#downloadPrompt').click();download=await downloadPromise;assert.equal(download.suggestedFilename(),'vision-prompt.txt');pass('Research validation, complete prompt generation, clipboard copy and save');
  await page.locator('#themeToggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.locator('#settingsButton').click();await page.locator('#densityPreference').selectOption('compact');await page.locator('#themePreference').selectOption('system');await page.locator('#settingsDialog button').click();await page.reload();assert.equal(await page.locator('body').getAttribute('data-density'),'compact');
  await page.locator('#settingsButton').click();await page.locator('#densityPreference').selectOption('comfortable');await page.locator('#themePreference').selectOption('light');await page.locator('#settingsDialog button').click();pass('Theme, system preference, density, settings and preference persistence');
  for(const [name,width,height] of [['desktop',1375,1038],['tablet',820,1180],['mobile',390,844],['small-mobile',320,740]]){
   await page.setViewportSize({width,height});await page.locator('#overviewView').click();await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Page overflow at '+name);
   if(width<761){await page.locator('#sidebarToggle').click();assert.equal(await page.locator('#sidebar').isVisible(),false);await page.locator('#sidebarToggle').click();assert.equal(await page.locator('#sidebar').isVisible(),true);}
   await page.screenshot({path:path.join(artifacts,name+'.png'),fullPage:true});
  }pass('Desktop/tablet/390px/320px layout, navigation collapse, table scrolling and screenshots');
  await page.goto(base+'/login');assert.equal(await page.locator('#workspace').isVisible(),false);assert.equal(await page.locator('#loginButton').isDisabled(),true);
  await page.locator('#loginPassword').fill('not-a-real-password');await page.locator('#togglePassword').click();assert.equal(await page.locator('#loginPassword').getAttribute('type'),'text');await page.locator('#togglePassword').click();
  await page.locator('#passwordHelp').click();assert.match(await page.locator('#passwordDialog').innerText(),/workspace owner/);await page.locator('#passwordDialog button').click();
  await page.setViewportSize({width:1280,height:1024});await page.screenshot({path:path.join(artifacts,'login-desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(artifacts,'login-mobile.png'),fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);pass('Login styling, password visibility, reset assistance and missing-configuration gate');
  await context.close();
  const cloudContext=await browser.newContext({viewport:{width:1375,height:1038}});
  await cloudContext.addInitScript(()=>{
   let callback;const rows={business:[{id:'1',revision:1,payload:{name:'Cloud Test',category:'Services',country:'India',status:'New'}}],candidates:[],jobs:[]};
   window.visionCloud={subscribe:fn=>callback=fn,signIn:async(email)=>({session:{user:{id:'qa',email}}}),hasAccess:async()=>true,list:async kind=>structuredClone(rows[kind]),signOut:async()=>callback('SIGNED_OUT',null)};
  });
  const cloudPage=await cloudContext.newPage();cloudPage.on('pageerror',error=>errors.push(error.message));await cloudPage.goto(base+'/login');
  await cloudPage.locator('#loginEmail').fill('qa@example.test');await cloudPage.locator('#loginPassword').fill('test-only');await cloudPage.locator('#loginButton').click();await cloudPage.locator('#workspace').waitFor({state:'visible'});assert.match(await cloudPage.locator('#rows').innerText(),/Cloud Test/);
  await cloudPage.locator('#refreshCloud').click();assert.match(await cloudPage.locator('#syncStatus').innerText(),/Cloud data current/);
  await cloudPage.locator('#logout').click();assert.equal(await cloudPage.locator('#workspace').isVisible(),false);assert.equal(await cloudPage.locator('#rows tr.lead').count(),0);await cloudContext.close();pass('Rendered Supabase adapter contract: sign-in, approved access, refresh, logout and data clearing (mock service)');
  const voiceContext=await browser.newContext();
  await voiceContext.addInitScript(()=>{window.SpeechRecognition=class{start(){this.onresult({resultIndex:0,results:[[{transcript:'niche HVAC'}]]});this.onend();}stop(){this.onend();}};});
  const voicePage=await voiceContext.newPage();await voicePage.goto(base);await voicePage.locator('#researchView').click();await voicePage.locator('#voice').click();assert.equal(await voicePage.locator('#niche').inputValue(),'HVAC');assert.match(await voicePage.locator('#notice').innerText(),/Review/);await voiceContext.close();pass('Voice input handler and recognized niche (mock browser speech engine)');
  const fallbackContext=await browser.newContext({acceptDownloads:true});
  await fallbackContext.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('Test denied clipboard');}}});window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined;});
  const fallbackPage=await fallbackContext.newPage();await fallbackPage.goto(base);await fallbackPage.locator('#researchView').click();await fallbackPage.locator('#voice').click();assert.match(await fallbackPage.locator('#notice').innerText(),/unavailable/);
  await fallbackPage.locator('#niche').fill('HVAC');await fallbackPage.locator('#location').fill('Austin');const fallbackDownload=fallbackPage.waitForEvent('download');await fallbackPage.locator('#copy').click();await fallbackDownload;await fallbackPage.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Clipboard unavailable'));await fallbackContext.close();pass('Unavailable voice and denied clipboard download fallback');
  assert.deepEqual(errors,[]);pass('No browser runtime errors or Content Security Policy violations');
  console.log('Completed '+checks.length+' browser check groups. Screenshots: '+artifacts);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
