(() => {
 // Curated order for interview practice. Unlisted employers sort alphabetically.
 const companyPriority=['Google','Amazon','Microsoft','Meta','Apple','NVIDIA','Netflix',
   'OpenAI','Anthropic','ByteDance','Bloomberg','Uber','Airbnb','LinkedIn','Salesforce',
   'Adobe','Oracle','Stripe','Databricks','Snowflake','Atlassian','IBM','Intuit',
   'JPMorgan','Goldman Sachs','Morgan Stanley','Citadel','Citadel Securities',
   'Two Sigma','Jane Street','HRT','Hudson River Trading','DE Shaw','D. E. Shaw',
   'PayPal','Shopify','Datadog','Cisco','AMD','Qualcomm','Tesla','Walmart'];
 const aliases=new Map([['facebook','meta'],['facebook (meta)','meta'],['google inc','google'],
   ['amazon.com','amazon'],['nvidia corporation','nvidia'],['jpmorgan chase','jpmorgan']]);
 const companyKey=name=>aliases.get(name.toLowerCase())||name.toLowerCase();
 const priority=new Map(companyPriority.map((name,i)=>[companyKey(name),i]));
 let cachedSlug='', cachedMatches=[];
 function matchesFor(s){
   if(!s)return [];
   if(s===cachedSlug)return cachedMatches;
   const reports=Object.hasOwn(blindRunIndex,s)?blindRunIndex[s]:[];
   const tags=typeof blindRunCommunityTags!=='undefined' && Object.hasOwn(blindRunCommunityTags,s)?blindRunCommunityTags[s]:[];
   const merged=new Map();
   for(const row of reports)if(!merged.has(companyKey(row[0])))merged.set(companyKey(row[0]),row);
   for(const name of tags)if(!merged.has(companyKey(name)))merged.set(companyKey(name),[name,'',{source:'community'}]);
   cachedSlug=s;
   cachedMatches=[...merged.values()].sort((a,b)=>
     (priority.get(companyKey(a[0]))??1000)-(priority.get(companyKey(b[0]))??1000) ||
     a[0].localeCompare(b[0]));
   return cachedMatches;
 }
 const hintStyle=document.createElement('style');
 try{
   if(document.documentElement && /^\/problems\/[a-z0-9-]+\/(?:description\/?)?$/.test(location.pathname) &&
      !location.search && localStorage.getItem('blindrun:contestHint')==='1'){
     hintStyle.textContent='[data-cy="question-difficulty"],[class*="text-difficulty-"]{display:none!important}';
     document.documentElement.append(hintStyle);
   }
 }catch{}
 const all = (s,p=document)=>Array.from(p.querySelectorAll(s));
 const host=document.createElement('div'), root=host.attachShadow({mode:'open'});

 host.style.cssText='display:inline-flex;align-items:center;flex:0 0 auto;margin-inline-end:5px;vertical-align:middle';
 root.innerHTML='<style>button,a{font:500 12px/26px system-ui;white-space:nowrap;border:0;border-radius:6px;padding:0 8px;background:#8882;color:inherit;cursor:pointer}button:hover,a:hover{background:#8884}button[aria-pressed=true]{color:#b66b00;background:#ffac2726}:host([data-theme=dark]) button[aria-pressed=true]{color:#ffc45e}a{margin-left:4px}</style><button type="button" aria-pressed="false" title="Toggle contest practice (Alt+Shift+B)">Contest</button>';
 const toggle=root.querySelector('button');
 const css=document.createElement('style');
 css.textContent='[data-br-hide]{display:none!important}';
 let slug='',active=false,switched=false,frame=0;
 const tags=document.createElement('span');
 tags.style.cssText='display:inline-flex;gap:6px;flex-wrap:wrap;margin-inline-start:6px';
 const panelSel='.flexlayout__tab,[role=tabpanel]';
 const visible=e=>!e.closest('[hidden],[aria-hidden=true],[data-br-hide]') && e.getClientRects().length>0;
 const txt=e=>e.textContent.trim();
 const mark=(e,k='hide',v='')=>{if(e && e.getAttribute('data-br-'+k)!==v)e.setAttribute('data-br-'+k,v)};
 // A submission can restore the Case tabs without replacing the Source button.
 // Track the visible case/control pair only until the transition completes.
 let pendingCase, pendingButton, retry=0, retries=0;
 function clearAttempt(){
   clearTimeout(retry);
   retry=0; retries=0; pendingCase=pendingButton=null;
 }
 function source(){
   const controls=all('button,[role=button],.cursor-pointer,span,div').filter(e=>
     e.childElementCount<4 && e.lastChild && txt(e)==='Source' && !e.closest('.monaco-editor,pre,[data-track-load="description_content"]') &&
     visible(e));
   for(const e of controls){
     const button=e.closest('button,[role=button],.cursor-pointer')||e;
     const pane=button.closest(panelSel);
     if((pane && /Case\s*1|testcases|Testcase/i.test(txt(pane))) || button.matches('button,[role=button],.cursor-pointer'))return button;
   }
 }
 function caseTab(button){
   const area=button.closest(panelSel)||document;
   return all('button,[role=tab],span,div',area).find(e=>
     e.childElementCount<4 && e.firstChild && /^Case\s*1$/.test(txt(e)) &&
     !e.closest('pre,.monaco-editor,[data-track-load="description_content"]') && visible(e));
 }
 function syncSource(){
   if(!/^\/problems\//.test(location.pathname))return;
   const el=source();
   const tab=el && caseTab(el);
   if(!tab || el.matches(':disabled,[aria-disabled=true],[aria-pressed=true]')){
     clearAttempt();return;
   }
   if(pendingCase===tab && pendingButton===el)return;
   clearAttempt();
   pendingCase=tab;pendingButton=el;switched=true;
   // One bounded retry for a control mounted before its click handler.
   const check=()=>{
     retry=0;
     if(!active || !slug || !/^\/problems\//.test(location.pathname) || !el.isConnected || !visible(el) || !tab.isConnected || !visible(tab)){
       clearAttempt();return;
     }
     if(el.matches(':disabled,[aria-disabled=true],[aria-pressed=true]'))return;
     if(retries++===0 && caseTab(el)===tab)el.click();
   };
   retry=setTimeout(check,650);
   el.click();
   if(!tab.isConnected || !visible(tab))clearAttempt();
 }
 function mask(){
  const desc=document.querySelector('[data-track-load="description_content"],.elfjS,[class*="question-content"]');
  const pane=desc?.closest(panelSel);
  if(pane)for(const e of all('div,p,button',pane)){
    if(e.childElementCount<3 && /^Seen this question in a real interview before\?/i.test(txt(e)))mark(e);
  }
  if(desc){
    for(const p of all('p',desc))if(/^Follow[- ]?up\s*:/i.test(txt(p)))mark(p);
    for(const p of all('p',desc))if(/^Follow[- ]?up\s*:/i.test(txt(p))){
      for(let n=p.nextElementSibling;n && n.matches('p,ul,ol,pre,code');n=n.nextElementSibling)mark(n);
    }
  }
  // Hide empty separators left behind by hidden metadata sections.
  // Preserve separators inside the actual statement and around visible content.
  if(pane && desc){
    for(const e of all('hr,[role=separator],div[class*="border-b"],div[class*="border-t"]',pane)){
      if(desc.contains(e) || e.contains(desc) || e.closest('[data-br-hide]'))continue;
      if(txt(e) || e.querySelector('button,a,input,textarea,svg,img,video,pre'))continue;
      const afterStatement=!!(desc.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
      const nearHidden=e.previousElementSibling?.matches('[data-br-hide]') || e.nextElementSibling?.matches('[data-br-hide]');
      if(afterStatement || nearHidden)mark(e);
    }
  }
  for(const e of all('div,span,button,a,[role=tab],summary')){
    if(e.childElementCount>4 || !e.firstChild || !/^(Editorial|Solutions|Topics|Companies|Hint|Solved|Attempted|Similar Questions|Related Topics|Discussion)/i.test(txt(e)) || e.closest('.monaco-editor,[data-br-hide],pre,code') || desc?.contains(e))continue;
    if(!Array.from(e.childNodes).some(n=>n.nodeType===3 && n.nodeValue.trim()))continue;
    const t=txt(e);
    if(/^(Editorial|Solutions)(\s*\([\d.KM]+\))?$/.test(t)){
      let tab=e.closest('.flexlayout__tab_button,[role=tab],button,a')||e;
      while(tab.parentElement && txt(tab.parentElement)===t && !tab.parentElement.matches(panelSel))tab=tab.parentElement;
      mark(tab);
    } else if((!pane || pane.contains(e)) && /^(Topics|Companies|Hints?(\s*\d+)?|Solved|Attempted|Similar Questions|Related Topics|Discussion(\s*\(.*\))?)$/i.test(t)){
      let chip=e;
      while(chip.parentElement && txt(chip.parentElement)===t && !chip.parentElement.matches(panelSel))chip=chip.parentElement;
      mark(chip);
    }
  }
 }

 function reset(restore){
   active=false;paint();
   clearAttempt();
   const el=restore && switched && source();
   if(el && !caseTab(el) && !el.matches('[aria-pressed=false]'))el.click();
   switched=false;
   for(const e of all('[data-br-hide]'))e.removeAttribute('data-br-hide');
   for(const e of all('[data-br-difficulty],[data-br-number],[data-br-rate]')){
     e.removeAttribute('data-br-difficulty');e.removeAttribute('data-br-number');e.removeAttribute('data-br-rate');e.removeAttribute('data-br-title');
     e.style.removeProperty('--br-title-font');
   }
   css.remove();
   toggle.textContent='Contest';toggle.removeAttribute('aria-label');
   toggle.setAttribute('aria-pressed','false');
 }
 function mount(){
   if(host.isConnected && visible(host))return;
   const run=all('[data-e2e-locator="run-button"],[data-cy="run-code-btn"],button[aria-label="Run"],button[title^="Run"]').find(visible);
   const submit=all('[data-e2e-locator="submit-button"],[data-cy="submit-code-btn"]').find(visible);
   const target=run || all('nav button,header button,[role=toolbar] button').find(b=>visible(b) && /^Run$/.test(txt(b))) || submit || all('button').find(b=>visible(b) && txt(b)==='Submit');
   if(!target)return;
   let anchor=target.closest('button,[role=button]')||target;
   const nav=anchor.closest('nav,header,[role=toolbar]');
   // Keep tooltip wrappers intact and insert a sibling in the toolbar flow.
   while(anchor.parentElement && anchor.parentElement!==nav && anchor.parentElement.childElementCount===1 && anchor.parentElement!==document.body && !anchor.parentElement.matches('main,#__next')){
     if(!nav && anchor.parentElement.parentElement===document.body)break;
     anchor=anchor.parentElement;
   }
   if(anchor.previousElementSibling!==host)anchor.before(host);
 }
 function extras(){
   const login=document.querySelector('a[href^="/accounts/login"],a[href^="https://leetcode.com/accounts/login"]');
   const link=root.querySelector('a');
   if(!login)link?.remove();
   else if(!link && visible(login)){
     const a=document.createElement('a');
     a.href='https://leetcode.com/accounts/login/';a.target='_blank';a.rel='noopener noreferrer';
     a.textContent='Sign in';a.title='Keep this editor open and sign in in another tab';root.append(a);
   }
   if(active || tags.isConnected || !matchesFor(slug).length)return;
   const difficulty=document.querySelector('[class*="text-difficulty-"],[data-cy="question-difficulty"]');
   if(difficulty)difficulty.after(tags);
 }
 function isDarkTheme(){
   const el=document.documentElement;
   const theme=el.dataset.theme || (el.classList.contains('dark')?'dark':el.classList.contains('light')?'light':'');
   if(theme)return theme==='dark';
   for(const node of [document.body,el]){
     if(!node)continue;
     const rgb=getComputedStyle(node).backgroundColor.match(/[\d.]+/g)?.map(Number);
     if(rgb && rgb.length>=3 && (rgb.length<4 || rgb[3]>0.5))
       return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]<140;
   }
   return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches || false;
 }
 const settingsKey='blindrun:settings:v1', statsKey='blindrun:stats:v1', casesKey='blindrun:testcases:v1';
 const defaults={hideDifficulty:true,hideProblemNumber:false,hideAcceptanceRate:true,autoRedirectSpoilers:true,hideAutocomplete:false,timerMode:'up',countdownMinutes:35};
 let settings={...defaults}, stats={}, casesData={};
 const settingButton=document.createElement('button');
 settingButton.textContent='⚙';settingButton.title='BlindRun settings';settingButton.setAttribute('aria-label','BlindRun settings');root.append(settingButton);
 const settingsHost=document.createElement('div'), ui=settingsHost.attachShadow({mode:'open'});
 root.append(settingsHost);
 ui.innerHTML=`<style>
 section{position:fixed;z-index:2147483647;right:16px;top:48px;width:290px;max-height:75vh;overflow:auto;padding:14px;background:#fff;color:#242629;border:1px solid #8885;border-radius:12px;box-shadow:0 8px 32px #0004;font:13px/1.5 system-ui;white-space:normal}
 section.dark{background:#28292c;color:#eee}
 label{display:flex;justify-content:space-between;gap:8px;margin:6px 0;align-items:center}
 button,input,select,textarea{font:inherit;color:inherit;border:1px solid #8886;background:#8881;border-radius:5px;padding:4px}
 textarea{box-sizing:border-box;width:100%} h3{margin:0 0 8px} hr{border:0;border-top:1px solid #8885}
 </style><section hidden><h3>BlindRun settings</h3><div id="options"></div>
 <label>Timer <select id="mode"><option value="up">Count up</option><option value="down">Countdown</option></select></label>
 <label>Minutes <input id="minutes" type="number" min="1" max="180" style="width:55px"></label>
 <small>Hiding autocomplete can leave keyboard acceptance enabled in LeetCode.</small>
 <hr><div id="records"></div><hr><h3>Saved cases</h3><div id="cases"></div>
 <input id="caseLabel" placeholder="Label"><textarea id="caseInput" placeholder="Raw input"></textarea><button id="add">Add case</button>
 <hr><h3>Practice log</h3><label><input id="revisitOnly" type="checkbox"> Revisit only</label>
 <select id="sortLog"><option value="lastSolvedAt">Recently solved</option><option value="wrongSubmits">Most wrong submissions</option></select><div id="logList"></div>
 <hr><button id="export">Export stats JSON</button><button id="close">Close</button><small id="message"></small></section>`;
 const panel=ui.querySelector('section'), q=s=>ui.querySelector(s);
 function store(key,value){try{return chrome.storage.local.set({[key]:value}).catch(()=>{})}catch{return Promise.resolve()}}
 function message(text){q('#message').textContent=text}
 const options={hideDifficulty:'Hide difficulty',hideProblemNumber:'Hide problem number',hideAcceptanceRate:'Hide acceptance rate',autoRedirectSpoilers:'Return from solutions',hideAutocomplete:'Hide autocomplete popups'};
 for(const [key,label] of Object.entries(options)){
   const row=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.dataset.option=key;row.append(label,input);q('#options').append(row);
   input.onchange=()=>{settings[key]=input.checked;store(settingsKey,settings);applyOptions()};
 }
 function syncSettings(){
   for(const input of ui.querySelectorAll('[data-option]'))input.checked=settings[input.dataset.option];
   q('#mode').value=settings.timerMode;q('#minutes').value=settings.countdownMinutes;
 }
 q('#mode').onchange=()=>{settings.timerMode=q('#mode').value;store(settingsKey,settings)};
 q('#minutes').onchange=()=>{settings.countdownMinutes=Math.max(1,Math.min(180,Number(q('#minutes').value)||35));syncSettings();store(settingsKey,settings)};
 function applyOptions(){
   const nextCss='[data-br-hide]{display:none!important}[data-br-number]{font-size:0!important}[data-br-number]::before{content:attr(data-br-title);font:var(--br-title-font,inherit)}'+
     (active && settings.hideAutocomplete?'.monaco-editor .suggest-widget,.monaco-editor .suggest-details{display:none!important}':'');
   if(css.textContent!==nextCss)css.textContent=nextCss;
 }
 settingButton.onclick=()=>{panel.hidden=!panel.hidden;panel.classList.toggle('dark',isDarkTheme());syncSettings();renderRecords();renderCases()};
 q('#close').onclick=()=>panel.hidden=true;
 function dismissSettingsOutside(event){
   if(panel.hidden)return;
   const path=event.composedPath();
   if(!path.includes(settingsHost) && !path.includes(settingButton))panel.hidden=true;
 }
 document.addEventListener('pointerdown',dismissSettingsOutside,true);
 document.addEventListener('click',dismissSettingsOutside,true);
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape' && !panel.hidden){panel.hidden=true;settingButton.focus();}
 });
 function renderRecords(){
   const area=q('#records');area.replaceChildren();
   if(!slug || slug==='@submission' || (active && !timer?.end))return;
   const entry=stats[slug]||{};
   const title=document.createElement('h3');title.textContent='Post-mortem';area.append(title);
   for(const [key,label] of [['timeComplexity','Time complexity'],['spaceComplexity','Space complexity'],['note','Takeaway']]){
     const input=document.createElement('input');input.placeholder=label;input.value=entry[key]||'';input.maxLength=200;area.append(input);
     let debounce;
     input.oninput=()=>{entry[key]=input.value;stats[slug]=entry;clearTimeout(debounce);debounce=setTimeout(()=>{store(statsKey,stats);message('Saved')},350)};
   }
   const revisit=document.createElement('button');revisit.textContent=entry.revisit?'Unmark revisit':'Mark revisit';
   revisit.onclick=()=>{entry.revisit=!entry.revisit;stats[slug]=entry;store(statsKey,stats);renderRecords()};area.append(revisit);
   if(entry.bestTimeMs!=null){const summary=document.createElement('p');summary.textContent='Best '+Math.floor(entry.bestTimeMs/60000)+':'+String(Math.floor(entry.bestTimeMs/1000)%60).padStart(2,'0')+' · '+(entry.wrongSubmits||0)+' WA';area.prepend(summary)}
 }
 function renderCases(){
   const area=q('#cases');area.replaceChildren();
   for(const item of casesData[slug]||[]){
     const row=document.createElement('p'),copy=document.createElement('button'),del=document.createElement('button');
     copy.textContent='Copy '+(item.label||'case');del.textContent='Delete';
     copy.onclick=async()=>{try{await navigator.clipboard.writeText(item.input);message('Copied')}catch{message('Clipboard unavailable')}};
     del.onclick=()=>{casesData[slug]=casesData[slug].filter(x=>x.id!==item.id);store(casesKey,casesData);renderCases()};
     row.append(copy,del);area.append(row);
   }
 }
 q('#add').onclick=()=>{
   if(!slug || slug==='@submission' || !q('#caseInput').value)return;
   (casesData[slug]||=[]).push({id:crypto.randomUUID(),label:q('#caseLabel').value.slice(0,80),input:q('#caseInput').value});
   store(casesKey,casesData);q('#caseInput').value='';q('#caseLabel').value='';renderCases();
 };
 function renderLog(){
   const list=q('#logList');list.replaceChildren();
   const field=q('#sortLog').value;
   const rows=Object.entries(stats).filter(([,v])=>!q('#revisitOnly').checked || v.revisit)
     .sort((a,b)=>field==='wrongSubmits'?(b[1].wrongSubmits||0)-(a[1].wrongSubmits||0):String(b[1].lastSolvedAt||'').localeCompare(String(a[1].lastSolvedAt||'')));
   for(const [id,v] of rows){
     const link=document.createElement('a');link.textContent=id+' - '+(v.wrongSubmits||0)+' WA';
     link.href='https://leetcode.com/problems/'+id+'/';list.append(link);
   }
   if(!rows.length)list.textContent='No saved attempts';
 }
 q('#revisitOnly').onchange=renderLog;q('#sortLog').onchange=renderLog;
 settingButton.addEventListener('click',renderLog);
 q('#export').onclick=()=>{
   const url=URL.createObjectURL(new Blob([JSON.stringify(stats,null,2)],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='blindrun-stats-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 const clock=document.createElement('time');
 clock.style.cssText='font:600 13px/26px ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums;white-space:nowrap;padding:0 7px';
 clock.hidden=true;
 root.prepend(clock);
 const key='blindrun:timer:v1';
 let timer=null, wake=0, previous=new Map();
 function saveTime(){
   try{
     if(timer)sessionStorage.setItem(key,JSON.stringify(timer));
     else sessionStorage.removeItem(key);
   }catch{} // Restricted storage still allows the in-memory stopwatch.
 }
 function paint(){
   clearTimeout(wake);
   clock.hidden=!active || !timer;
   if(clock.hidden)return;
   const elapsed=Math.max(0,(timer.end||Date.now())-timer.start);
   const seconds=Math.floor(elapsed/1000);
   const pad=n=>String(n).padStart(2,'0');
   clock.textContent=(timer.end?'\u2713 ':'')+(seconds>=3600?Math.floor(seconds/3600)+':':'')+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60);
   if(timer.mode==='down'){
     const remaining=timer.countdownMs-elapsed, sec=Math.ceil(Math.abs(remaining)/1000);
     clock.textContent=(timer.end?'\u2713 ':'')+(remaining<0?'-':'')+pad(Math.floor(sec/60))+':'+pad(sec%60);
     clock.style.color=remaining<0?'#d44':remaining<=300000?'#c88719':'inherit';
   }else clock.style.color=timer.end?'#16a36a':'inherit';
   clock.title=timer.end?'Accepted - Final time':'Elapsed time on this problem';
   if(!timer.end && !document.hidden)wake=setTimeout(paint,1000-elapsed%1000);
 }
 function getTimer(){
   if(!timer){
     try{
       const t=JSON.parse(sessionStorage.getItem(key));
       if(t && typeof t.slug==='string' && Number.isFinite(t.start) && Number.isFinite(t.end))timer=t;
     }catch{}
   }
   if(slug!=='@submission' && timer?.slug!==slug){
     timer={slug,start:Date.now(),end:0,wrongSubmits:0,mode:settings.timerMode,countdownMs:settings.countdownMinutes*60000};
     previous.clear();saveTime();
   }
   paint();
 }
 function verdicts(){
   const route=/^\/submissions\/detail\/\d+\/?$/.test(location.pathname);
   const specific='[data-e2e-locator="submission-result"],[data-cy="submission-result"],[data-e2e-locator="submission-status"],[data-cy="submission-status"]';
   const direct=all(specific);
   const candidates=direct.length?direct:route?all('h1,h2,h3,header span'):[];
   return candidates.filter(e=>
     (e.matches(specific)||e.childElementCount===0) &&
     /^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Runtime Error|Compile Error|Output Limit Exceeded|Internal Error)$/i.test(txt(e)) &&
     !e.closest('pre,code,.monaco-editor,[data-track-load="description_content"],[role=row],tr,table,li,[role=list],a[href*="/submissions/"],[data-e2e-locator="console-result"]') && visible(e)
   );
 }
 function submit(){
   if(!active || !timer || timer.end || slug!==timer.slug)return;
   previous=new Map(verdicts().map(el=>[el,txt(el)]));
   timer.pending=Date.now();saveTime();
 }
 function checkResult(){
   if(!timer?.pending || timer.end)return;
   if(Date.now()-timer.pending>300000){timer.pending=0;saveTime();return}
   const current=verdicts();
   for(const el of previous.keys())if(!current.includes(el))previous.delete(el);
   const result=current.find(el=>previous.get(el)!==txt(el));
   if(!result)return;
   if(/^Accepted$/i.test(txt(result))){
     timer.end=Date.now();
     const entry=stats[timer.slug]||{}, ms=timer.end-timer.start;
     entry.bestTimeMs=Math.min(entry.bestTimeMs??ms,ms);entry.lastTimeMs=ms;
     entry.attempts=(entry.attempts||0)+1;entry.lastSolvedAt=new Date().toISOString();
     stats[timer.slug]=entry;store(statsKey,stats);
   }else{
     timer.wrongSubmits=(timer.wrongSubmits||0)+1;
     const entry=stats[timer.slug]||={};entry.wrongSubmits=(entry.wrongSubmits||0)+1;store(statsKey,stats);
   }
   timer.pending=0;previous.clear();saveTime();paint();
 }
 document.addEventListener('click',e=>{
   if(!active || !timer || timer.end)return;
   const btn=e.target.closest?.('button,[role=button],[data-e2e-locator="submit-button"],[data-cy="submit-code-btn"]');
   if(e.target.closest?.('[data-e2e-locator="submit-button"],[data-cy="submit-code-btn"]') || (btn && (btn.matches('[data-e2e-locator="submit-button"],[data-cy="submit-code-btn"],[aria-label="Submit"]') || /^Submit$/i.test(txt(btn)))))submit();
   else if(timer.pending && (e.target.closest?.('a[href*="/submissions/"],[role=row],tr') || (btn && /^(Run|Submissions)$/i.test(txt(btn))))){
     timer.pending=0;saveTime();
   }
 },true);
 document.addEventListener('keydown',e=>{
   const target=e.composedPath()[0];
   if(e.key==='Enter' && (e.ctrlKey||e.metaKey) && !e.altKey && !e.repeat &&
      (!target?.closest?.('input,textarea,select,[contenteditable=true]') || target.closest('.monaco-editor')))submit();
 },true);
 document.addEventListener('visibilitychange',paint);
 window.addEventListener('pagehide',()=>clearTimeout(wake));
 window.addEventListener('pageshow',e=>{if(e.persisted){timer=null;if(active)getTimer()}});
 const chips=tags.attachShadow({mode:'open'});
 chips.innerHTML=`<style>
 :host{display:inline-flex;align-self:center;flex:none}
 button{display:flex;gap:5px;align-items:center;border:0;cursor:pointer;font:500 12px/24px system-ui;color:inherit;background:#8883;border-radius:15px;padding:0 9px}
 button:hover,button[aria-expanded=true]{background:#8885}
 svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.6}
 section{position:fixed;inset:auto;margin:0;box-sizing:border-box;width:min(360px,calc(100vw - 24px));padding:16px;border:1px solid #8884;background:#fff;color:#242629;border-radius:14px;box-shadow:0 12px 40px #0003;font:13px/1.5 system-ui;overflow:auto;overscroll-behavior:contain;z-index:2147483646}
 section.dark{background:#28292c;color:#eee}
 header{display:flex;align-items:center;justify-content:space-between;font-weight:600;margin-bottom:12px}
 header button{background:transparent;font-size:18px}
 div{display:flex;flex-wrap:wrap;gap:6px}
 a{color:inherit;text-decoration:none;border-radius:7px;padding:4px 9px;background:#8882;border:1px solid #8882;font-size:12px}
 a:hover,a:focus-visible{background:#e6a32526;border-color:#ce952a}
 small{display:block;font-size:11px;opacity:.75;border-top:1px solid #8884;margin-top:14px;padding-top:10px}
 </style><button aria-expanded="false" aria-controls="reports"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 14V2h8v12M10 6h4v8M1 14h14M4 5h1m2 0h1M4 8h1m2 0h1M4 11h1"/></svg><span></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button>
 <section id="reports" popover="auto" hidden><header>Company matches<button aria-label="Close">&times;</button></header><div></div><small>Interview reports &middot; TrueInterview (CC BY 4.0)<br>Prep lists &middot; GeeksforGeeks<br>Tags &middot; liquidslr snapshot</small></section>`;
 const trigger=chips.querySelector('button'), pop=chips.querySelector('section'), links=chips.querySelector('div');
 function closeList(){
   if(pop.hidePopover && pop.matches(':popover-open'))pop.hidePopover();
   pop.hidden=true;trigger.setAttribute('aria-expanded','false');
 }
 function position(){
   if(pop.hidden)return;
   const rect=trigger.getBoundingClientRect();
   const below=innerHeight-rect.bottom-18;
   const above=rect.top-18;
   const up=below<260 && above>below;
   pop.style.maxHeight=Math.min(420,Math.max(100,up?above:below))+'px';
   pop.style.left=Math.max(12,Math.min(rect.left,innerWidth-pop.offsetWidth-12))+'px';
   pop.style.top=(up?rect.top-pop.offsetHeight-6:rect.bottom+6)+'px';
 }
 trigger.onclick=()=>{
   if(!pop.hidden)return closeList();
   if(!links.childElementCount)for(const [name,id,meta] of matchesFor(slug)){
     const community=meta?.source==='community',prep=id.startsWith('prep/'),a=document.createElement('a');
     a.textContent=name+(prep?' - prep':'')+(meta?.variant?' - related':'')+(meta?.format?' - '+meta.format:'')+(meta?.round?' - '+meta.round:'')+(meta?.platform?' - '+meta.platform:'')+(meta?.lastReported?' - '+meta.lastReported:'');
     a.href=community?'https://github.com/liquidslr/leetcode-company-wise-problems/tree/main/'+encodeURIComponent(name):prep?'https://www.geeksforgeeks.org/'+id.slice(5)+'/':'https://trueinterview.io/questions/'+id;
     a.title=community?'LeetCode company-tag snapshot from liquidslr':meta?.variant?'Related problem report':prep?'Open preparation list':'Open interview report';
     a.target='_blank';a.rel='noopener noreferrer';links.append(a);
   }
   pop.classList.toggle('dark',isDarkTheme());
   host.dataset.theme=isDarkTheme()?'dark':'light';
   pop.hidden=false;
   pop.showPopover?.();
   trigger.setAttribute('aria-expanded','true');position();
 };
 pop.addEventListener('toggle',e=>{if(e.newState==='closed'){pop.hidden=true;trigger.setAttribute('aria-expanded','false')}});
 chips.querySelector('header button').onclick=()=>{closeList();trigger.focus()};
 window.addEventListener('resize',position);
 document.addEventListener('scroll',()=>{if(!pop.hidden)closeList()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden)closeList()});
 document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!e.composedPath().includes(tags))closeList()},true);
 let enabled=false, revision=0;
 function refresh(){
   if(!document.body || !document.head)return false;
   const next=/^\/problems\/([a-z0-9-]+)(?:\/.*)?$/.exec(location.pathname)?.[1];
   const detail=/^\/submissions\/detail\/\d+\/?$/.test(location.pathname);
   const problem=next || (detail?'@submission':'');
   const contestParam=Array.from(new URLSearchParams(location.search)).some(([k,v])=>
     (/^(contest|contestSlug|contestId|contestType|contest_slug|contest_id|isContest)$/i.test(k) && !/^(false|0|null)$/i.test(v)) ||
     /^(envType|context|source)$/i.test(k) && /contest/i.test(v));
   const ok=problem && !contestParam && !/^#\/?contest(?:\/|$)/i.test(location.hash) &&
     !document.querySelector('[data-cy="contest-countdown"]') &&
     !all('nav a[href*="/contest/"][href*="/ranking"],header a[href*="/contest/"][href*="/ranking"]').some(visible);
   if(!ok || problem!==slug){
     if(!ok)hintStyle.remove();
     if(active)reset(false);
     panel.hidden=true;closeList();host.remove();tags.remove();links.replaceChildren();slug=ok?problem:'';
     if(!ok)return;
     const count=matchesFor(slug).length;
     chips.querySelector('span').textContent=count===1?'1 company':count+' companies';
   }
   if(enabled && next && /^\/problems\/[^/]+\/(solutions|editorial)(?:\/|$)/i.test(location.pathname) && settings.autoRedirectSpoilers){
     location.replace('/problems/'+next+'/description/');return false;
   }
   hintStyle.remove();
   const theme=isDarkTheme()?'dark':'light';
   if(host.dataset.theme!==theme)host.dataset.theme=theme;
   mount();
   if(enabled && !active){
     active=true;
     closeList();getTimer();
     tags.remove();
     document.head.append(css);
     toggle.textContent='Exit';toggle.setAttribute('aria-label','Exit contest mode');
     toggle.setAttribute('aria-pressed','true');
   }else if(!enabled && active)reset(true);
   if(!enabled && timer){timer=null;previous.clear();saveTime();paint()}
   if(!active || timer?.end){}else if(!panel.hidden){renderRecords()}
   extras();
   if(active){
     if(!css.isConnected && document.head)document.head.append(css);
     applyOptions();checkResult();mask();syncSource();
     if(!settings.hideDifficulty)for(const e of all('[data-br-difficulty]')){e.removeAttribute('data-br-hide');e.removeAttribute('data-br-difficulty')}
     if(settings.hideDifficulty)for(const e of all('[class*="text-difficulty-"],[data-cy="question-difficulty"]')){mark(e);mark(e,'difficulty')}
     if(settings.hideProblemNumber){
       const title=all('h1,a[href*="/problems/"]').find(e=>/^\d+\.\s+/.test(txt(e)) && !e.closest('[data-track-load="description_content"],pre,code'));
       if(title){
         const name=txt(title).replace(/^\d+\.\s+/,'');
         if(title.getAttribute('data-br-title')!==name){
           title.style.setProperty('--br-title-font',getComputedStyle(title).font);
           mark(title,'title',name);mark(title,'number');
         }
       }
     }else for(const e of all('[data-br-number]')){
       e.removeAttribute('data-br-number');e.removeAttribute('data-br-title');e.style.removeProperty('--br-title-font');
     }
     if(!settings.hideAcceptanceRate)for(const e of all('[data-br-rate]')){e.removeAttribute('data-br-hide');e.removeAttribute('data-br-rate')}
     if(settings.hideAcceptanceRate)for(const e of all('[data-cy="acceptance-rate"],[data-e2e-locator="acceptance-rate"],.flexlayout__tab div')){
       if(e.matches('[data-cy="acceptance-rate"],[data-e2e-locator="acceptance-rate"]') ||
          (e.childElementCount<5 && /^(?:Users Accepted|Accepted)\s*[\d,.]+[KM]?\s*(?:\/\s*[\d,.]+[KM]?)?\s*Acceptance Rate\s*[\d.]+\s*%$/i.test(txt(e)))){mark(e);mark(e,'rate')}
     }
   }
   return true;
 }
 toggle.onclick=()=>{
   if(!refresh())return;
   revision++;
   enabled=!enabled;
   try{localStorage.setItem('blindrun:contestHint',enabled?'1':'0')}catch{}
   refresh();
   store('contestMode',enabled).catch(()=>{
     toggle.title='Could not save contest preference. Reload the page and try again.';
   });
 };
 chrome.storage?.onChanged?.addListener((changes,area)=>{
   if(area==='local'){
     if(changes[settingsKey]){settings={...defaults,...changes[settingsKey].newValue};syncSettings();applyOptions();schedule()}
     if(changes[statsKey])stats=changes[statsKey].newValue||{};
     if(changes[casesKey])casesData=changes[casesKey].newValue||{};
   }

   if(area!=='local' || !changes.contestMode)return;
   revision++;
   enabled=changes.contestMode.newValue===true;
   refresh();
 });
 function loadPreference(){
   const token=revision;
   try{chrome.storage.local.get('contestMode').then(value=>{
     if(token!==revision)return;
     enabled=value.contestMode===true;
     try{localStorage.setItem('blindrun:contestHint',enabled?'1':'0')}catch{}
     if(!enabled)hintStyle.remove();
     refresh();
   }).catch(()=>{toggle.title='Unable to load contest preference'});}catch{}
 }
 window.addEventListener('pageshow',event=>{if(event.persisted)loadPreference()});
 loadPreference();
 try{chrome.storage.local.get([settingsKey,statsKey,casesKey]).then(data=>{
   settings={...defaults,...data[settingsKey]};stats=data[statsKey]||{};casesData=data[casesKey]||{};
   syncSettings();applyOptions();schedule();
 }).catch(()=>{});}catch{}
 function schedule(){
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()});
 }
 const themeObserver=new MutationObserver(()=>{host.dataset.theme=isDarkTheme()?'dark':'light';pop.classList.toggle('dark',isDarkTheme());});
 if(document.documentElement)themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']});
 const observer=new MutationObserver(records=>{
   if(!document?.body)return;
   if(!/^\/(problems\/|submissions\/detail\/)/.test(location.pathname)){if(slug)schedule();return}
   if(active && pendingCase && records.some(r=>r.target===pendingCase && r.attributeName==='hidden'))clearAttempt();
   if(records.some(r=>!(r.target.parentElement && (r.target.nodeType===1?r.target:r.target.parentElement).closest('.monaco-editor,.view-lines,.monaco-scrollable-element')) &&
     (active || !host.isConnected || (matchesFor(slug).length && !tags.isConnected) ||
      r.target.closest?.('nav,header') || Array.from(r.addedNodes).some(e=>e.nodeType===1 && (e.matches('nav,header,[data-cy="contest-countdown"],a[href*="/accounts/login"]') || e.querySelector('nav,header,[data-cy="contest-countdown"],a[href*="/accounts/login"]'))))))schedule();
 });
 observer.observe(document.documentElement || document,{childList:true,subtree:true,characterData:true,
   attributes:true,attributeFilter:['hidden','aria-hidden','disabled','aria-disabled','aria-pressed','data-cy']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
 document.addEventListener('click',event=>{
   if(active && event.target.closest?.('button,[role=tab],.flexlayout__tab_button,a'))schedule();
 },true);
 document.addEventListener('DOMContentLoaded',schedule);
 window.navigation?.addEventListener('currententrychange',schedule);
 window.addEventListener('popstate',schedule);
 document.addEventListener('keydown',e=>{
   if(e.composedPath().includes(host) || e.composedPath().includes(settingsHost))return;
   if(e.altKey && e.shiftKey && e.code==='KeyB' && !e.repeat && refresh())toggle.click();
 });
 if(document.body)refresh();
})();
