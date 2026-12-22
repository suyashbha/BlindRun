(() => {
  const id='blindrun-company-curated-entry';
  const supported=()=>location.pathname==='/' || /^\/problemset(?:\/|$)/.test(location.pathname);
  let pending=false,lastUrl=location.href,retry=0,watched=null;
  const resize=typeof ResizeObserver==='function' ? new ResizeObserver(()=>schedule()) : null;
  function sidebarLink(){
    return Array.from(document.querySelectorAll('a[href]')).find(a=>{
      try{
        const url=new URL(a.href,location.href), rect=a.getBoundingClientRect();
        const name=(a.getAttribute('aria-label') || a.getAttribute('title') || a.textContent).trim();
        return url.origin===location.origin && /^\/problemset\/?$/.test(url.pathname)
          && rect.width>0 && rect.height>0 && (name==='Problems' || (!name && rect.left<160));
      }catch{return false;}
    });
  }
  function update(){
    pending=false;lastUrl=location.href;
    let button=document.getElementById(id);
    if(!supported()){button?.remove();resize?.disconnect();watched=null;return;}
    if(!document.body)return;
    if(!button){
      button=document.createElement('button');button.id=id;button.type='button';
      button.title='Company Curated';button.setAttribute('aria-label','Company Curated');
      const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
      for(const [key,value] of Object.entries({viewBox:'0 0 24 24',width:'22',height:'22',fill:'none',stroke:'currentColor','stroke-width':'1.7','aria-hidden':'true'}))icon.setAttribute(key,value);
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d','M3 21h18M5 21V7l8-4v18M13 9h6v12M8 9v2m0 3v2m8-4v2m0 3v2');
      path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');icon.append(path);
      const label=document.createElement('span');label.textContent='Company Curated';button.append(icon,label);
      button.addEventListener('click',()=>document.dispatchEvent(new Event('blindrun:open-curated')));
    }
    const anchor=sidebarLink();
    if(anchor!==watched){
      resize?.disconnect();watched=anchor;
      if(anchor){resize?.observe(anchor);if(anchor.parentElement)resize?.observe(anchor.parentElement);}
    }
    const heading=!anchor && /^\/problemset(?:\/|$)/.test(location.pathname)
      ? Array.from(document.querySelectorAll('h1,h2')).find(h=>/^(problems|problem set|problemset|problem list)$/i.test(h.textContent.trim()) && h.getClientRects().length>0)
      : null;
    const base='display:flex!important;align-items:center!important;cursor:pointer!important;visibility:visible!important;opacity:1!important;box-sizing:border-box!important;font:600 15px/22px system-ui,sans-serif!important;text-align:left!important;border-radius:8px!important;';
    let placement,style;
    if(anchor){
      let item=anchor;
      while(item.parentElement && item.parentElement.children.length===1 && item.parentElement!==document.body)item=item.parentElement;
      const compact=anchor.getBoundingClientRect().width<=110 || (anchor.parentElement?.getBoundingClientRect().width>0 && anchor.parentElement.getBoundingClientRect().width<=110);
      placement=compact?'compact':'sidebar';
      style=base+'position:static!important;width:100%!important;gap:12px!important;color:inherit!important;border:0!important;'
        +(compact?'flex-direction:column!important;justify-content:center!important;gap:5px!important;padding:8px 2px!important;':'padding:10px 12px!important;');
      if(item.nextElementSibling!==button)item.after(button);
    }else if(heading){
      placement='heading';style=base+'position:static!important;width:max-content!important;margin:10px 0!important;gap:12px!important;background:#34363b!important;color:#fff!important;border:1px solid #8888!important;padding:9px 14px!important;';
      if(heading.nextElementSibling!==button)heading.after(button);
    }else{
      placement='floating';style=base+'position:fixed!important;right:24px!important;top:76px!important;z-index:2147483647!important;gap:12px!important;background:#34363b!important;color:#fff!important;border:1px solid #8888!important;padding:10px 15px!important;box-shadow:0 4px 18px #0004!important;';
      if(button.parentElement!==document.body)document.body.append(button);
    }
    if(button.dataset.placement!==placement){
      button.style.cssText=style;
      button.dataset.placement=placement;
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
  function init(){
    update();
    const observer=new MutationObserver(()=>{
      if(typeof document==='undefined' || !document.defaultView?.location){observer.disconnect();resize?.disconnect();return;}
      if(location.href!==lastUrl){schedule();return;}
      if(!supported())return;
      const button=document.getElementById(id);
      if(!button){schedule();return;}
      if(['floating','heading'].includes(button.dataset.placement)){
        clearTimeout(retry);retry=setTimeout(schedule,500);
      }
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.addEventListener('popstate',schedule);
  window.navigation?.addEventListener('currententrychange',schedule);
  window.addEventListener('pageshow',schedule);
  window.addEventListener('resize',schedule);
})();
