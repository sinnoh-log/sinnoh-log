/* The contest cruise and the GM's own boats (Update 102). */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||500);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const pick=(p,d)=>p.evaluate(d=>{const c=document.createElement('button');c.dataset.act='cl_sel';c.dataset.v=d;c.hidden=true;document.body.appendChild(c);c.click();c.remove();},d);
const panel=p=>p.evaluate(()=>document.getElementById('calboats').innerText);
(async()=>{
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn:S=>{S['meta/conditions']={date:'2026-07-12',ev:[{k:'ln',n:'Lantern Night',d:'2026-07-12',to:'',y:true,pl:''}]};return S;}});
  await W(p,1500);
  // the contest cruise: one button, only that event
  await p.locator('#calboats [data-act="cl_preset"]').click();await W(p);
  let ev=(await get(p,'meta/conditions')).ev;const cr=ev.find(e=>/Contest Cruise/.test(e.n));
  ok(ev.length===2&&cr&&cr.d==='2026-10-09'&&cr.to==='2026-10-12'&&cr.y&&cr.c==='contest'&&cr.pl==='sunyshore-city','the button adds the contest cruise and nothing else');
  ok(/Harrow/.test((await get(p,'gm/dash')).evn[cr.k])&&!/Harrow/.test(JSON.stringify(await get(p,'meta/conditions'))),'its secret goes to the GM note only');
  await pick(p,'2026-10-10');await W(p);
  ok(/Contest Cruise aboard the Amaranth Queen[\s\S]*Sails this day/.test(await panel(p))&&await p.locator('#calboats [data-act="cl_preset"]').count()===0,'it shows in the Boats panel on its dates and the button goes');
  // add a boat through the form
  await p.locator('#boatform [data-act="cl_btsave"]').click();await W(p,300);
  ok(!(await get(p,'meta/conditions')).boats,'an empty form adds nothing');
  await p.fill('[data-u="bt.n"]','The Moonlit: Lapras');await p.selectOption('[data-u="bt.a"]','squallville');await p.selectOption('[data-u="bt.b"]','fullmoon-island');await p.fill('[data-u="bt.h"]','6');
  await p.selectOption('[data-u="bt.r"]','days');await W(p,300);
  await p.check('[data-u="bt.w5"]');await p.check('[data-u="bt.w6"]');
  await p.fill('[data-u="bt.s"]','2026-11-01');await p.fill('[data-u="bt.e"]','2026-02-28');
  await p.locator('#boatform [data-act="cl_btsave"]').click();await W(p);
  let bt=(await get(p,'meta/conditions')).boats;
  ok(bt&&bt.length===1&&bt[0].n==='The Moonlit Lapras'&&bt[0].h===6&&bt[0].wd.join()==='5,6'&&bt[0].s==='11-01'&&bt[0].e==='02-28','the form adds a boat');
  const days=await p.evaluate(()=>['2026-10-30','2026-11-06','2026-11-07','2026-11-08','2027-01-01','2027-03-05'].map(d=>+clSailingsOn(d).some(x=>/Moonlit Lapras/.test(x))).join());
  ok(days==='0,1,1,0,1,0','it sails on its weekdays, in its season, across New Year ('+days+')');
  const r=await p.evaluate(()=>{S.cond=Object.assign({},S.cond,{date:'2026-10-20'});const s=trPath('squallville','fullmoon-island','steady',null,false),z=trPath('fullmoon-island','squallville','steady',null,false);return {n:s.length,sails:s[0].sails,back:!!z,node:trNodes().some(f=>f.id==='fullmoon-island'),und:trPath('squallville','fullmoon-island','steady',null,false,true)};});
  ok(r.n===1&&r.sails==='2026-11-06'&&r.back&&r.node&&r.und===null,'the travel planner uses it and waits for its first sailing; rivals do not');
  const roll=await p.evaluate(()=>{const o=[];for(const d of ['2026-11-05','2026-11-06']){S.cond=Object.assign({},S.cond,{date:d});Object.assign(S.ui.tp,{from:'squallville',to:'fullmoon-island',pace:'steady'});edit('cd','conditions','trip',clTripFromPlan());clRollDay();o.push(clTrip().done?'arrived':clTrip().log[0].prog);}edit('cd','conditions','trip',null);return o.join('|');});
  ok(roll==='No sailing today.|arrived','a trip waits for it and then sails ('+roll+')');
  // edit, one way
  await p.locator('[data-act="cl_btedit"]').click();await W(p,300);
  ok(await p.inputValue('[data-u="bt.n"]')==='The Moonlit Lapras'&&await p.isChecked('[data-u="bt.w5"]'),'Edit fills the form');
  await p.selectOption('[data-u="bt.r"]','alt');await W(p,300);await p.fill('[data-u="bt.s"]','');await p.fill('[data-u="bt.e"]','');await p.check('[data-u="bt.ow"]');
  await p.locator('#boatform [data-act="cl_btsave"]').click();await W(p);
  bt=(await get(p,'meta/conditions')).boats;
  const alt=await p.evaluate(()=>['2026-07-12','2026-07-13','2026-07-14'].map(d=>+clSailingsOn(d).some(x=>/Moonlit Lapras/.test(x))).join()+'|'+!!trPath('fullmoon-island','squallville','steady',null,false));
  ok(bt.length===1&&bt[0].ow&&alt==='1,0,1|false'&&/Squallville to Fullmoon Island/.test(await panel(p)),'an edited boat sails every other day, one way ('+alt+')');
  await p.locator('[data-act="cl_btdel"]').click();await W(p);
  ok((await get(p,'meta/conditions')).boats.length===0&&!/Moonlit/.test(await panel(p)),'Remove takes it away');
  ok(!errs.length,'no page errors (GM): '+errs.join(' | '));
  await b.close();
  ({b,p,errs}=await open({admin:false,uid:'u1',tab:'cal',seedFn:S=>{S['meta/conditions']={date:'2026-07-12',boats:[{k:'x',n:'Tide Runner',a:'sandgem-port',b:'sage-town',h:5,r:'daily',wd:[],s:'',e:'',ow:false}]};return S;}}));
  await W(p,1500);
  const t=await panel(p);
  ok(/Tide Runner/.test(t)&&/Sails today/.test(t)&&!/Add a boat|Remove|Add the contest cruise/.test(t),'a player sees the boat and none of the controls');
  ok(!errs.length,'no page errors (player): '+errs.join(' | '));
  await b.close();
  if(fails){console.log(fails+' FAILED');process.exit(1);}
})().catch(e=>{console.log('FAIL '+e.message);process.exit(1);});
