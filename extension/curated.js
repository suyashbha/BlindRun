(() => {
  const priority = ['Google','Amazon','Microsoft','Meta','Apple','NVIDIA','Netflix',
    'OpenAI','Anthropic','ByteDance','Bloomberg','Uber','Airbnb','LinkedIn','Salesforce',
    'Adobe','Oracle','Stripe','Databricks','Snowflake','Atlassian','IBM','Intuit',
    'JPMorgan','Goldman Sachs','Morgan Stanley','Citadel','Citadel Securities',
    'Two Sigma','Jane Street','HRT','Hudson River Trading','DE Shaw','D. E. Shaw',
    'PayPal','Shopify','Datadog','Cisco','AMD','Qualcomm','Tesla','Walmart'];
  const rank = new Map(priority.map((name, i) => [name.toLowerCase(), i]));
  let host, shadow, dialog, catalog, selected = '', page = 0, loading = null, fallback = false;
  let lastUrl = '', scheduled = false;
  let progress = null, progressRequest = null;
  const pageSize = 50;
  function home() { return location.pathname === '/' || /^\/problemset(?:\/|$)/.test(location.pathname); }
  function dark() {
    const html = document.documentElement;
    if (html.classList.contains('dark') || html.dataset.theme === 'dark') return true;
    if (html.classList.contains('light') || html.dataset.theme === 'light') return false;
    const bg = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)?.map(Number);
    return bg && bg.length >= 3 && (bg.length < 4 || bg[3] > .5)
      ? .2126*bg[0]+.7152*bg[1]+.0722*bg[2]<140
      : !!window.matchMedia?.('(prefers-color-scheme: dark)')?.matches;
  }
  function make() {
    host = document.createElement('div');
    host.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483645;display:block';
    shadow = host.attachShadow({mode:'open'});
    const el=(tag,attrs={},text='')=>{
      const node=document.createElement(tag);
      for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
      if(text)node.textContent=text;
      return node;
    };
    const style=el('style');
    style.textContent='\n      :host { font:14px/1.45 system-ui,sans-serif }\n      button,input,select { font:inherit;color:inherit }\n      button { cursor:pointer;border:0;border-radius:8px;padding:7px 11px;background:#8882;color:inherit }\n      button:hover { background:#8884 }\n      #entry { display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;\n        text-align:left;font-size:15px;font-weight:600;white-space:nowrap;background:transparent;padding:10px 12px }\n      #entry:hover { background:#8882 }\n      #entry svg { width:19px;height:19px;flex:none;stroke:currentColor;fill:none;stroke-width:1.7 }\n      dialog { --bg:#fff;--fg:#292b30;--line:#8883;--muted:#666;--accent:#b97700;\n        box-sizing:border-box;width:min(960px,96vw);height:min(680px,88vh);max-width:none;max-height:none;\n        padding:0;border:1px solid var(--line);border-radius:16px;background:var(--bg);color:var(--fg);\n        box-shadow:0 16px 60px #0004;overflow:hidden }\n      dialog.dark { --bg:#28292c;--fg:#eee;--muted:#aaa;--accent:#ffc45e }\n      dialog::backdrop { background:#0008 }\n      header { display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--line) }\n      h2,h3,p { margin:0 } h2 { font-size:21px } h3 { font-size:18px }\n      .layout { display:grid;grid-template-columns:minmax(150px,240px) minmax(0,1fr);height:calc(100% - 65px) }\n      aside,main { min-height:0;overflow:auto;padding:15px }\n      aside { border-right:1px solid var(--line) }\n      input,select { box-sizing:border-box;border:1px solid var(--line);border-radius:7px;background:#8881;padding:8px;min-width:0 }\n      input { width:100% } #companies { display:grid;gap:3px;margin-top:10px }\n      #companies button { text-align:left;background:transparent;display:flex;justify-content:space-between;gap:6px }\n      #companies button[aria-current=true] { background:#d79b2426;color:var(--accent);font-weight:600 }\n      .muted,small { color:var(--muted);font-size:12px }\n      .filters { display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 }\n      .filters input { flex:1;min-width:110px;width:auto }\n      #questions { display:grid }\n      .row { display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 4px;border-bottom:1px solid var(--line) }\n      a { color:inherit;text-decoration:none } a:hover { text-decoration:underline }\n      .easy { color:#16a085 } .medium { color:#c88719 } .hard { color:#e05252 }\n      footer { display:flex;justify-content:space-between;align-items:center;padding:10px 0 }\n      [hidden] { display:none!important }\n      @media(max-width:560px) { .layout { grid-template-columns:125px minmax(0,1fr) } aside,main{padding:8px} }\n';
    style.textContent+='\n#entry{background:#414348;color:#fff;border:1px solid #8885;border-radius:10px;padding:10px 15px;box-shadow:0 4px 18px #0005}';
    const menuStyle=el('style');
    menuStyle.textContent=`
      dialog { color-scheme:light }
      dialog.dark { color-scheme:dark }
      .filters select, .filters select option { background:#fff;color:#292b30 }
      .filters select { border:1px solid #8888 }
      dialog.dark .filters select, dialog.dark .filters select option { background:#34363b;color:#f1f1f1;border-color:#666 }
      .filters select:focus-visible, #random:focus-visible { outline:2px solid #d59a32;outline-offset:2px }
      #random { border:1px solid #8886 }
      #random:disabled { opacity:.5;cursor:not-allowed }
      #random:disabled:hover { background:#8882 }
    `;
    const entry=el('button',{id:'entry',type:'button',hidden:''},'Company Curated');
    const modal=el('dialog',{'aria-labelledby':'heading'});
    const header=el('header'), title=el('div');
    title.append(el('h2',{id:'heading'},'Company Curated'),el('p',{class:'muted'},'Company-tag snapshot - liquidslr'));
    header.append(title,el('button',{id:'close','aria-label':'Close'},'Close'));
    const layout=el('div',{class:'layout'}), aside=el('aside'), main=el('main');
    aside.append(el('input',{id:'companySearch',placeholder:'Search companies','aria-label':'Search companies'}),el('div',{id:'companies'}));
    main.append(el('h3',{id:'companyName'}),el('p',{id:'count',class:'muted'}));
    const filters=el('div',{class:'filters'});
    filters.append(el('input',{id:'questionSearch',placeholder:'Search title or number prefix','aria-label':'Search questions by title or number'}));
    const difficulty=el('select',{id:'difficulty','aria-label':'Difficulty'});
    for(const [value,label] of [['','All difficulties'],['Easy','Easy'],['Medium','Medium'],['Hard','Hard']])difficulty.append(el('option',{value},label));
    const sort=el('select',{id:'sort','aria-label':'Sort questions'});
    for(const [value,label] of [['frequency','Source frequency'],['number','Question number'],['title','Title'],['difficulty','Difficulty']])sort.append(el('option',{value},label));
    const status=el('select',{id:'status','aria-label':'Filter by solved status'});
    for(const [value,label] of [['','All statuses'],['solved','Solved'],['unsolved','Unsolved'],['attempted','Attempted']])status.append(el('option',{value},label));
    const random=el('button',{id:'random',type:'button'},'Random unsolved');
    random.disabled=true;
    filters.append(difficulty,status,sort,random);
    const footer=el('footer');
    footer.append(el('button',{id:'prev'},'Previous'),el('small',{id:'page'}),el('button',{id:'next'},'Next'));
    main.append(filters,el('p',{id:'progressNote',class:'muted'}),el('div',{id:'questions'}),footer,el('p',{class:'muted'},'Frequency reflects the bundled snapshot and may be outdated.'));
    layout.append(aside,main);modal.append(header,layout);shadow.append(style,menuStyle,entry,modal);
    const q = s => shadow.querySelector(s);
    dialog = q('dialog');
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const rect=dialog.getBoundingClientRect();
      if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)dialog.close();
    });
    q('#entry').onclick = async () => {
      dialog.classList.toggle('dark', dark());
      dialog.showModal();
      if (!catalog) {
        q('#companyName').textContent = 'Loading companies…';
        try {
          loading ||= fetch(chrome.runtime.getURL('company-catalog.json')).then(r => {
            if (!r.ok) throw new Error('Catalog unavailable');
            return r.json();
          });
          catalog = await loading;
        } catch {
          loading = null;
          q('#companyName').textContent = 'Unable to load catalog. Close and reopen to retry.';
          return;
        }
      }
      if (!selected) selected = sortedCompanies()[0];
      renderCompanies(); renderQuestions();
      loadProgress();
    };
    q('#close').onclick = () => dialog.close();
    q('#companySearch').oninput = renderCompanies;
    q('#questionSearch').oninput = q('#difficulty').onchange = q('#status').onchange = q('#sort').onchange = () => { page=0; renderQuestions(); };
    q('#random').onclick = () => {
      const candidates=filteredQuestions().filter(([slug])=>['unsolved','attempted'].includes(progress?.get(slug)));
      if(!candidates.length)return;
      const [slug]=candidates[Math.floor(Math.random()*candidates.length)];
      window.open('https://leetcode.com/problems/'+slug+'/','_blank','noopener,noreferrer');
    };
    q('#prev').onclick = () => { if(page>0)page--;renderQuestions(); };
    q('#next').onclick = () => { page++;renderQuestions(); };
  }
  function sortedCompanies() {
    return Object.keys(catalog || {}).sort((a,b) =>
      (rank.get(a.toLowerCase()) ?? 1000)-(rank.get(b.toLowerCase()) ?? 1000) || a.localeCompare(b));
  }
  function renderCompanies() {
    if (!catalog) return;
    const q = s => shadow.querySelector(s);
    const term = q('#companySearch').value.trim().toLowerCase();
    const fragment = document.createDocumentFragment();
    for (const name of sortedCompanies().filter(n => n.toLowerCase().includes(term))) {
      const button = document.createElement('button');
      button.textContent = name; button.setAttribute('aria-current', String(name === selected));
      button.onclick = () => {
        selected=name;page=0;q('#questionSearch').value='';q('#difficulty').value='';
        renderCompanies();renderQuestions();
      };
      fragment.append(button);
    }
    q('#companies').replaceChildren(fragment);
  }
  function loadProgress() {
    const note=shadow.querySelector('#progressNote');
    if(progress){note.textContent='Progress from LeetCode.';return;}
    if(progressRequest)return;
    note.textContent='Loading your progress…';
    progressRequest=fetch('/api/problems/all/',{credentials:'same-origin'}).then(r=>{
      if(!r.ok)throw new Error('Progress unavailable');
      return r.json();
    }).then(data=>{
      const pairs=data.stat_status_pairs;
      if(!Array.isArray(pairs) || !(data.user_name || pairs.some(p=>p.status==='ac' || p.status==='notac')))throw new Error('Progress unavailable');
      progress=new Map(pairs.filter(p=>p.stat?.question__title_slug).map(p=>[
        p.stat.question__title_slug,p.status==='ac'?'solved':p.status==='notac'?'attempted':'unsolved'
      ]));
      note.textContent='Progress from LeetCode.';
      renderQuestions();
    }).catch(()=>{
      note.textContent='Progress unavailable. Sign in to LeetCode and reopen to retry.';
    }).finally(()=>{progressRequest=null;});
  }
  function filteredQuestions() {
    if(!catalog || !selected)return [];
    const q=s=>shadow.querySelector(s);
    const term=q('#questionSearch').value.trim().toLowerCase(), difficulty=q('#difficulty').value;
    const status=q('#status').value;
    const numberTerm=/^#?\s*\d+$/.test(term) ? term.replace('#','').trim() : null;
    return (catalog[selected] || []).filter(([slug,title,level,frequency,number]) =>
      (!difficulty || level===difficulty) && (!status || progress?.get(slug)===status) &&
      (numberTerm!==null ? number!=null && String(number).startsWith(numberTerm) : title.toLowerCase().includes(term) || slug.includes(term)));
  }
  function renderQuestions() {
    if (!catalog || !selected) return;
    const q = s => shadow.querySelector(s);
    const order={Easy:0,Medium:1,Hard:2};
    const rows=filteredQuestions();
    const random=q('#random');
    const available=rows.some(([slug])=>['unsolved','attempted'].includes(progress?.get(slug)));
    random.disabled=!available;
    random.title=!progress?'Progress unavailable':available?'Open a random unsolved question matching the filters':'No unsolved questions match the filters';
    const sort=q('#sort').value;
    rows.sort((a,b) => sort==='number' ? (a[4]??Infinity)-(b[4]??Infinity) : sort==='title' ? a[1].localeCompare(b[1]) :
      sort==='difficulty' ? (order[a[2]]??9)-(order[b[2]]??9) || a[1].localeCompare(b[1]) :
      b[3]-a[3] || a[1].localeCompare(b[1]));
    const pages=Math.max(1,Math.ceil(rows.length/pageSize));page=Math.min(page,pages-1);
    q('#companyName').textContent=selected;
    q('#count').textContent=rows.length+' questions';
    const fragment=document.createDocumentFragment();
    for(const [slug,title,level,frequency,number] of rows.slice(page*pageSize,(page+1)*pageSize)) {
      const row=document.createElement('div'), link=document.createElement('a'), badge=document.createElement('small');
      const state=progress?.get(slug) || 'unknown';
      const indicator=document.createElement('span');
      indicator.textContent=({solved:'✓',attempted:'◐',unsolved:'○',unknown:'–'})[state];
      indicator.title=state==='unknown'?'Progress unavailable':state[0].toUpperCase()+state.slice(1);
      indicator.setAttribute('aria-label',indicator.title);
      indicator.style.cssText='display:inline-block;width:20px;flex:none;text-align:center;color:'+({solved:'#16a085',attempted:'#c88719',unsolved:'#888',unknown:'#888'})[state];
      row.className='row';link.style.flex='1';link.href='https://leetcode.com/problems/'+slug+'/';link.textContent=number!=null ? number+'. '+title : title;
      badge.textContent=level;badge.className=level.toLowerCase();row.append(indicator,link,badge);fragment.append(row);
    }
    q('#questions').replaceChildren(fragment);
    q('#page').textContent=(page+1)+' / '+pages;
    q('#prev').disabled=page===0;q('#next').disabled=page>=pages-1;
    q('main').scrollTop=0;
  }
  function mount() {
    scheduled=false;
    if (!document.body) return;
    if (!home()) { if(dialog?.open)dialog.close();host?.remove();return; }
    if(host && !host.isConnected)document.body.append(host);
  }
  document.addEventListener('blindrun:open-curated',()=>{
    if(!home() || !document.body)return;
    if(!host)make();
    if(!host.isConnected)document.body.append(host);
    shadow.querySelector('#entry').click();
  });
  function schedule() {
    if (!scheduled) {scheduled=true;requestAnimationFrame(mount);}
  }
  function route() {
    if (lastUrl!==location.href) {lastUrl=location.href;schedule();}
  }
  function init() {
    route();schedule();
    // Observe navigation changes only, and avoid scanning page content off the homepage.
    const observer=new MutationObserver(() => {
      if(typeof document==='undefined' || !document.defaultView?.location){observer.disconnect();return;}
      if(lastUrl!==location.href)route();
      else if(home() && host && !host.isConnected) schedule();
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  window.navigation?.addEventListener('currententrychange',route);
  window.addEventListener('popstate',route);
})();


