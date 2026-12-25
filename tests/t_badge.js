const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const get=(p,path)=>p.evaluate(a=>window.__store.get(a),path);
(async()=>{
  for(const [w,h] of [[1280,900],[390,800]]){
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'trainer',w,h,seedFn:S=>{S['trainers/u1']=Object.assign({},S['trainers/u1'],{badges:{coal:true,fen:true,beacon:true}});return S;}});
  await p.waitForTimeout(1200);
  if(w<600){await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='shtab';b.dataset.v='honors';b.hidden=true;document.body.appendChild(b);b.click();});await p.waitForTimeout(800);}
  const sel='.case[aria-label^="Badge case"]';
  const info=()=>p.evaluate(s=>[...document.querySelectorAll(s+' .slot')].map(x=>x.getAttribute('aria-label').split(' Badge')[0]+':'+x.getAttribute('aria-pressed')),sel);
  let r=await info();
  console.log(w,JSON.stringify(r));
  ok(r.length===8&&r.join()==='Coal:true,Forest:false,Cobble:false,Ring:true,Relic:false,Mine:false,Icicle:false,Gull:true','['+w+'] eight badges with the right names and saved state');
  ok(await p.evaluate(s=>document.querySelector(s).scrollWidth<=document.querySelector(s).clientWidth+1,sel),'['+w+'] the case does not overflow sideways');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'['+w+'] the page does not scroll sideways');
  await p.locator(sel).scrollIntoViewIfNeeded();await p.waitForTimeout(300);
  // the pins: won badges in colour, the rest as dark shapes, all loaded
  const imgs=await p.evaluate(s=>[...document.querySelectorAll(s+' .bpin')].map(i=>[i.classList.contains('on'),i.complete&&i.naturalWidth>0]),sel);
  ok(imgs.length===8&&imgs.every(x=>x[1])&&imgs.map(x=>+x[0]).join('')==='10010001','['+w+'] eight pins drawn, the won ones in colour '+JSON.stringify(imgs.map(x=>+x[0])));
  ok(await p.evaluate(()=>{const v=Object.values(BADGE_PIN);return v.length===8&&BADGES.every(b=>BADGE_PIN[b[0]])&&new Set(v.map(x=>x.won)).size===8;}),'['+w+'] every badge has its own pin');
  // a real click on the Cobble pin
  await p.locator(sel+' .slot').nth(2).click();await p.waitForTimeout(1200);
  r=await info();
  ok(r[2]==='Cobble:true','['+w+'] clicking the pin wins the Cobble badge ('+r[2]+')');
  ok((await get(p,'trainers/u1')).badges.cobble===true,'['+w+'] saved to the trainer sheet');
  await p.locator(sel).screenshot({path:'/tmp/pins_'+w+'.png'});
  ok(!errs.length,'['+w+'] no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();}
  // all eight: the case glows
  const {b,p}=await open({admin:false,uid:'u1',tab:'trainer',seedFn:S=>{S['trainers/u1']=Object.assign({},S['trainers/u1'],{badges:{coal:1,forest:1,cobble:1,fen:1,relic:1,mine:1,icicle:1,beacon:1}});return S;}});
  await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>!!document.querySelector('.case.pins.full')),'eight badges: the case is marked complete');
  ok(await p.evaluate(()=>document.querySelectorAll('.case.pins .bpin.on').length===8),'player view: all eight pins in colour');
  await b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
