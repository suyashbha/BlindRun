const fs=require('fs'),assert=require('assert'),{JSDOM}=require('jsdom');
let saved={},listener;
async function openPage(record){
const w=new JSDOM(`<body><nav><button id="run">Run</button><button>Submit</button><a href="/accounts/login/">Login</a></nav><header><div><svg></svg><span>Editorial</span></div><div>Solutions</div><div>Submissions</div></header>
<div class="flexlayout__tab"><h1>1. Two Sum</h1><div><span class="text-difficulty-easy">Easy</span><div><svg></svg>Topics</div><button>Hint</button></div><div data-track-load="description_content"><pre><strong>Input:</strong> x = 2
<strong>Output:</strong> 3</pre><p>Constraints</p></div><div id="poll">Seen this question?</div><hr></div>
<div class="flexlayout__tab"><div id="cases">Case 1</div><button id="src"><svg></svg>Source</button></div></body>`,{url:'https://leetcode.com/problems/two-sum/',runScripts:'outside-only'}).window;
w.Element.prototype.getClientRects=function(){return this.hidden?[]:[1]};

let frame;w.requestAnimationFrame=f=>{frame=f;return 1};
const d=w.document,pre=d.querySelector('pre').outerHTML,h=d.querySelector('h1').outerHTML;
w.src.onclick=()=>w.cases.hidden=!w.cases.hidden;
const code=fs.readFileSync('extension/practice.js','utf8');
assert(!/setInterval|fetch\(|cookie/i.test(code));
w.chrome={storage:{local:{get:async()=>({...saved}),set:async data=>{saved={...data}}},onChanged:{addListener:fn=>listener=fn}}};
if(record)w.sessionStorage.setItem("blindrun:timer:v1",record);
w.eval(fs.readFileSync('extension/companies.js','utf8')+'\n'+code);
await new Promise(resolve=>setImmediate(resolve));
const host=w.run.previousElementSibling,r=host.shadowRoot,b=r.querySelector('button');
const go=path=>{w.history.pushState({},'',path);w.dispatchEvent(new w.Event('popstate'));frame()};
return {w,b,go,d,host,r,flush:async()=>{await new Promise(resolve=>setImmediate(resolve));if(frame)frame()}}
}
(async()=>{
let {w,b,go,d,host,r,flush}=await openPage();
const pre=d.querySelector('pre').outerHTML,h=d.querySelector('h1').outerHTML;
assert.equal(r.querySelector('a').target,'_blank');
const box=d.querySelector('.text-difficulty-easy').nextElementSibling;
const ui=box.shadowRoot;assert(ui.querySelector('section').hidden);
ui.querySelector('button').click();assert(!ui.querySelector('section').hidden);assert(ui.querySelectorAll('a').length===18);
ui.querySelector('header button').click();assert(ui.querySelector('section').hidden);
b.click();assert(w.cases.hidden);assert(w.poll.hasAttribute('data-br-hide'));
assert.equal(d.querySelector('pre').outerHTML,pre);assert.equal(d.querySelector('h1').outerHTML,h);
assert(!box.isConnected);
b.click();assert(!w.cases.hidden);assert(!d.querySelector('[data-br-hide]'));
let now=100000;w.Date.now=()=>now;
b.click();await flush();
const clock=r.querySelector('time');
assert.equal(clock.textContent,'00:00');
const status=d.createElement('div');status.dataset.e2eLocator='submission-result';status.textContent='Accepted';d.body.append(status);
go('/problems/two-sum/submissions/111/');assert(!clock.textContent.includes('✓'));
w.run.click();await flush();assert(!clock.textContent.includes('✓'));
const submit=w.run.nextElementSibling;
submit.click();status.textContent='Pending';await flush();now+=6000;
status.textContent='Wrong Answer';await flush();assert(!clock.textContent.includes('✓'));
submit.click();status.textContent='Pending';await flush();now+=65000;
status.textContent='Accepted';go('/problems/two-sum/submissions/222/');
assert.equal(clock.textContent,'✓ 01:11');
now+=65000;go('/problems/two-sum/description/');assert.equal(clock.textContent,'✓ 01:11');
assert(JSON.parse(w.sessionStorage.getItem('blindrun:timer:v1')).end);
const restored=await openPage(w.sessionStorage.getItem('blindrun:timer:v1'));
assert.equal(restored.r.querySelector('time').textContent,'✓ 01:11');
restored.go('/problems/3sum/');assert.equal(restored.r.querySelector('time').textContent,'00:00');
restored.w.close();
b.click();assert(clock.hidden);assert.equal(w.sessionStorage.length,0);status.remove();
b.click();
await flush();
go('/problems/two-sum/submissions/456/?envId=weekly-contest-99');
assert(host.isConnected);
const result=d.createElement('section');result.innerHTML='<p>Wrong Answer</p><a href="/contest/weekly-contest-99/ranking/">Past contest</a><button>Case 1</button>';
d.body.append(result);
const orig=w.src;let calls=0;
orig.onclick=()=>{calls++;w.cases.hidden=!w.cases.hidden};
w.cases.hidden=false;
d.head.replaceChildren();
d.querySelector('nav').innerHTML='<button id="run">Run</button><button>Submit</button>';
await flush();
assert(w.cases.hidden);assert.equal(calls,1);assert(host.isConnected);assert(d.head.querySelector('style'));
assert(!result.closest('[data-br-hide]'));
await flush();assert.equal(calls,1);
result.remove();
go('/problems/two-sum/description/');
w.cases.hidden=false;await flush();assert(w.cases.hidden);assert.equal(calls,2);
const fresh=orig.cloneNode(true);orig.replaceWith(fresh);fresh.onclick=()=>{calls++;w.cases.hidden=!w.cases.hidden};
fresh.disabled=true;w.cases.hidden=false;await flush();assert.equal(calls,2);
fresh.disabled=false;await flush();assert.equal(calls,3);assert(w.cases.hidden);
go('/submissions/detail/456/');assert.equal(b.getAttribute('aria-pressed'),'true');
go('/problems/two-sum/?contestSlug=weekly-contest-99');assert(!host.isConnected);
go('/problems/two-sum/');assert(host.isConnected);assert(saved.contestMode);
const timer=d.createElement('div');timer.dataset.cy='contest-countdown';d.body.append(timer);await flush();assert(!host.isConnected);
timer.remove();await flush();assert(host.isConnected);
for(const path of ['submissions/','submissions/123/','description/']){
 go('/problems/two-sum/'+path);
 assert(host.isConnected);assert.equal(b.getAttribute('aria-pressed'),'true');assert(w.cases.hidden);
}
w.close();
({w,b,go,d,host,r}=await openPage());
assert(w.cases.hidden);assert.equal(b.getAttribute('aria-pressed'),'true');
go('/problems/3sum/');assert.equal(b.getAttribute('aria-pressed'),'true');
go('/contest/weekly-contest-1/problems/3sum/');assert(!host.isConnected);assert(saved.contestMode);
go('/problems/two-sum/submissions/');assert.equal(b.getAttribute('aria-pressed'),'true');
b.click();assert(!saved.contestMode);w.close();
({w,b,go,d,host,r}=await openPage());
assert.equal(b.getAttribute('aria-pressed'),'false');
listener({contestMode:{newValue:true}},'local');assert(w.cases.hidden);
listener({contestMode:{newValue:false}},'local');assert(!w.cases.hidden);
b.click();w.history.pushState({},'','/contest/weekly-contest-1/problems/two-sum/');w.dispatchEvent(new w.Event('popstate'));go(w.location.pathname);
assert(!host.isConnected);assert(!d.querySelector('[data-br-hide]'));console.log('PASS');w.close();

})();