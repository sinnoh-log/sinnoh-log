/* Shared docs are saved whole from the page's copy (Update 92). Until that copy has come from the database, a save merges
   instead, so an early click can't wipe the calendar's own events or the rankings board; the yearly-calendar button waits. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||700);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
(async()=>{
  const seedFn=S=>{S['meta/conditions']={date:'2026-07-10',ev:[{k:'mine',n:'Iris birthday',d:'2026-08-02',to:'',y:true,pl:'',c:'other'}],rk:{npc:[{k:'kenji',n:'Kenji Alvarez',p:40}]},rkb:{seed:12345,n:300,wk:2}};return S;};
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn});
  await W(p,2000);
  ok(await p.evaluate(()=>LOADED.has('cd|conditions')),'the calendar copy counts as loaded once it arrives');
  // pretend the page's copy never arrived: an empty copy, then a GM click
  await p.evaluate(()=>{LOADED.delete('cd|conditions');S.cond={};});
  await click(p,{act:'cl_preset'});await W(p);
  let c=await get(p,'meta/conditions');
  ok(c.ev.length===1&&c.ev[0].k==='mine','the yearly-calendar button waits while the calendar is loading');
  await p.evaluate(()=>edit('cd','conditions','x','rain'));await W(p,900);
  c=await get(p,'meta/conditions');
  ok(c.x==='rain','an early save still lands');
  ok(c.ev&&c.ev[0].k==='mine'&&c.rk&&c.rk.npc.length===1&&c.rkb&&c.rkb.seed===12345,'and keeps the events, rivals and field that were already saved');
  // once loaded, a save replaces the doc as before (so a removed field stays removed)
  await p.evaluate(()=>{LOADED.add('cd|conditions');S.cond=JSON.parse(JSON.stringify(window.__store.get('meta/conditions')));delete S.cond.x;edit('cd','conditions','f',true);});await W(p,900);
  c=await get(p,'meta/conditions');
  ok(c.f===true&&!('x' in c)&&c.rkb.seed===12345,'after loading, a save replaces the doc whole as before');
  ok(!errs.length,'no page errors: '+errs.join(' | '));
  await b.close();
  if(fails){console.log(fails+' FAILED');process.exit(1);}
})();
