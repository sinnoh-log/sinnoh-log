/* Phone menu drawer: it must fit the screen and scroll inside itself, so every item can be reached (Update 87). */
const {open}=require('./lib');
(async()=>{
  let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++;};
  for(const [w,h] of [[390,664],[360,640]]){
    const {b,p,errs}=await open({admin:true,uid:'u1',tab:'overview',w,h});
    await p.evaluate(()=>window.scrollTo(0,600));
    await p.click('.menu-btn');await p.waitForTimeout(300);
    const a=await p.evaluate(()=>{const s=document.getElementById('side');return {h:s.getBoundingClientRect().height,sh:s.scrollHeight,ch:s.clientHeight,lock:document.documentElement.classList.contains('nav-lock')};});
    ok(Math.abs(a.h-h)<2,w+'px: drawer is as tall as the screen ('+a.h+')');
    ok(a.sh>a.ch,w+'px: the GM menu is longer than the screen, so it scrolls');
    ok(a.lock,w+'px: the page behind is locked while the menu is open');
    await p.mouse.move(100,h/2);await p.mouse.wheel(0,3000);await p.waitForTimeout(300);
    const r=await p.evaluate(()=>({st:document.getElementById('side').scrollTop,wy:scrollY}));
    ok(r.st>0&&r.wy===600,w+'px: scrolling moves the menu, not the page');
    const last=p.locator('.side .nv').last();
    ok(await last.evaluate(e=>{const q=e.getBoundingClientRect();return q.bottom<=innerHeight+1&&q.top>=0;}),w+'px: last item is reachable');
    await last.click();await p.waitForTimeout(300);
    ok(await p.evaluate(()=>!document.documentElement.classList.contains('nav-lock')&&!document.getElementById('shell').classList.contains('nav-open')),w+'px: picking an item closes the menu and unlocks the page');
    ok(!errs.length,w+'px: no errors '+errs.slice(0,2));
    await b.close();
  }
  console.log(bad?bad+' FAILED':'menu drawer ok');process.exit(bad?1:0);
})();
