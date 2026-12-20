(() => {
 const all = (s,p=document)=>Array.from(p.querySelectorAll(s));
 const host=document.createElement('div'), root=host.attachShadow({mode:'open'});

 host.style.cssText='display:inline-flex;align-items:center;flex:0 0 auto;margin-inline-end:5px;vertical-align:middle';
 root.innerHTML='<style>button,a{font:500 12px/26px system-ui;white-space:nowrap;border:0;border-radius:6px;padding:0 8px;background:#8882;color:inherit;cursor:pointer}button:hover,a:hover{background:#8884}button[aria-pressed=true]{color:#b66b00;background:#ffac2726}@media(prefers-color-scheme:dark){button[aria-pressed=true]{color:#ffc45e}}a{margin-left:4px}</style><button type="button" aria-pressed="false" title="Toggle contest practice (Alt+Shift+B)">Contest</button>';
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
  if(desc){
    for(const p of all('p',desc))if(/^Follow[- ]?up\s*:/i.test(txt(p)))mark(p);
    // Remove complete sections after the statement, including their separators.
    const boundary=pane || desc.closest('[class*=overflow-y-auto]');
    if(boundary)for(let n=desc;n && n!==boundary;n=n.parentElement){
      for(let e=n.nextElementSibling;e;e=e.nextElementSibling){
        if(!e.querySelector('.monaco-editor,[data-track-load="description_content"]') && !/Copyright/.test(txt(e)))mark(e);
      }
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
   if(active || tags.isConnected || !blindRunIndex[slug]?.length)return;
   const difficulty=document.querySelector('[class*="text-difficulty-"],[data-cy="question-difficulty"]');
   if(difficulty)difficulty.after(tags);
 }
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
   clock.textContent=(timer.end?'✓ ':'')+(seconds>=3600?Math.floor(seconds/3600)+':':'')+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60);
   clock.style.color=timer.end?'#16a36a':'inherit';
   clock.title=timer.end?'Accepted · Final time':'Elapsed time on this problem';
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
     timer={slug,start:Date.now(),end:0};
     previous.clear();saveTime();
   }
   paint();
 }
 function verdicts(){
   const route=/\/submissions\/(?:detail\/)?\d+\/?$/.test(location.pathname);
   const specific='[data-e2e-locator="submission-result"],[data-cy="submission-result"],[data-e2e-locator="submission-status"],[data-cy="submission-status"]';
   return all(route?specific+',h1,h2,h3,span,div':specific).filter(e=>
     (e.matches(specific)||e.childElementCount===0) &&
     /^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Runtime Error|Compile Error|Output Limit Exceeded|Internal Error)$/i.test(txt(e)) &&
     !e.closest('pre,code,.monaco-editor,[data-track-load="description_content"],[role=row],tr,[data-e2e-locator="console-result"]') && visible(e)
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
   if(/^Accepted$/i.test(txt(result)))timer.end=Date.now();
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
   if(e.key==='Enter' && (e.ctrlKey||e.metaKey) && e.shiftKey && !e.repeat)submit();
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
 </style><button aria-expanded="false" aria-controls="reports"><svg viewBox="0 0 16 16"><path d="M2 14V2h8v12M10 6h4v8M1 14h14M4 5h1m2 0h1M4 8h1m2 0h1M4 11h1m2 0h1"/></svg><span></span>⌄</button>
 <section id="reports" popover="auto" hidden><header>Company matches<button aria-label="Close">×</button></header><div></div><small>Interview reports · TrueInterview (CC BY 4.0)<br>Prep lists · GeeksforGeeks</small></section>`;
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
   if(!links.childElementCount)for(const [name,id] of blindRunIndex[slug]){
     const prep=id.startsWith('prep/'),a=document.createElement('a');
     a.textContent=name+(prep?' · prep':'');
     a.href=prep?'https://www.geeksforgeeks.org/'+id.slice(5)+'/':'https://trueinterview.io/questions/'+id;
     a.title=prep?'Open preparation list':'Open interview report';
     a.target='_blank';a.rel='noopener noreferrer';links.append(a);
   }
   const rgb=getComputedStyle(tags).color.match(/\d+/g);
   pop.classList.toggle('dark',rgb?Number(rgb[0])>145:window.matchMedia?.('(prefers-color-scheme:dark)')?.matches);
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
     if(active)reset(false);
     closeList();host.remove();tags.remove();links.replaceChildren();slug=ok?problem:'';
     if(!ok)return;
     const count=blindRunIndex[slug]?.length;
     chips.querySelector('span').textContent=count===1?'1 company':count+' companies';
   }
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
   extras();
   if(active){
     if(!css.isConnected && document.head)document.head.append(css);
     checkResult();mask();syncSource();
   }
   return true;
 }
 toggle.onclick=()=>{
   if(!refresh())return;
   revision++;
   enabled=!enabled;
   refresh();
   chrome.storage.local.set({contestMode:enabled}).catch(()=>{
     toggle.title='Could not save contest preference. Reload the page and try again.';
   });
 };
 chrome.storage.onChanged.addListener((changes,area)=>{
   if(area!=='local' || !changes.contestMode)return;
   revision++;
   enabled=changes.contestMode.newValue===true;
   refresh();
 });
 function loadPreference(){
   const token=revision;
   chrome.storage.local.get('contestMode').then(value=>{
     if(token!==revision)return;
     enabled=value.contestMode===true;
     refresh();
   }).catch(()=>{toggle.title='Unable to load contest preference'});
 }
 window.addEventListener('pageshow',event=>{if(event.persisted)loadPreference()});
 loadPreference();
 function schedule(){
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()});
 }
 const observer=new MutationObserver(records=>{
   if(!document?.body)return;
   if(active && pendingCase && records.some(r=>r.target===pendingCase && r.attributeName==='hidden' && r.oldValue!==null))clearAttempt();
   if(records.some(r=>!(r.target.parentElement && (r.target.nodeType===1?r.target:r.target.parentElement).closest('.monaco-editor,.view-lines,.monaco-scrollable-element')) &&
     (active || !host.isConnected || (blindRunIndex[slug]?.length && !tags.isConnected) ||
      r.target.closest?.('nav,header') || Array.from(r.addedNodes).some(e=>e.nodeType===1 && (e.matches('nav,header,[data-cy="contest-countdown"],a[href*="/accounts/login"]') || e.querySelector('nav,header,[data-cy="contest-countdown"],a[href*="/accounts/login"]'))))))schedule();
 });
 observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,
   attributes:true,attributeOldValue:true,attributeFilter:['hidden','aria-hidden','disabled','aria-disabled','aria-pressed','data-cy']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
 document.addEventListener('click',event=>{
   if(active && event.target.closest?.('button,[role=tab],.flexlayout__tab_button,a'))schedule();
 },true);
 window.navigation?.addEventListener('currententrychange',schedule);
 window.addEventListener('popstate',schedule);
 document.addEventListener('keydown',e=>{
   if(e.altKey && e.shiftKey && e.code==='KeyB' && !e.repeat && refresh())toggle.click();
 });
 refresh();
})();
