/* Ribbons on the Contest rankings (Update 123): the field and rivals show last season's ribbons and contests, which add up to
   the points they started on, plus this season's; Pick coordinators and the NPC sheet use the same number. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const seedFn=S=>{S['meta/conditions']={date:'2026-07-11',rkcb:{seed:12345,n:300,wk:0},rkc:{npc:[{k:'c1',n:'Celeste Arnaud',p:250,s:'Beauty',h:'Hearthome'}]}};return S;};
const read=p=>p.evaluate(()=>rkWith('con',()=>rkRows().filter(r=>r.kind!=='pc').map(r=>({n:r.name,pos:r.pos,pts:r.pts,bd:r.bd,past:r.past,t:rkConTot(r),c:r.con||{r:0,e:0}}))));
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'rank',seedFn});
  await p.waitForTimeout(800);
  const A=await read(p);
  ok(A.length===301&&A.filter(r=>r.pts>=50).every(r=>r.t.r>=2),'week 0: everyone with 50 points or more has ribbons');
  ok(A.every(r=>{const o=r.past,out=o.e-o.f,v=15*o.r+10*o.s+5*(o.f-o.r-o.s)-5*out;return !o.e||Math.abs(v-r.pts)<=5;}),'last season’s placings add up to the points they start on');
  ok(A.every(r=>r.t.r<=r.t.f&&r.t.f<=r.t.e&&r.t.e<=78),'ribbons fit in finals, finals in contests, and no more than one contest a week (most: '+Math.max(...A.map(r=>r.t.e))+')');
  await p.evaluate(()=>{S.ui.rk.c='con';S.ui.rk.view='all';S.ui.rk.open='n_c1';render();});await p.waitForTimeout(300);
  const t=await p.evaluate(()=>document.getElementById('rklist').innerText);
  ok(!/\b0 ribbons/.test(t)&&/Last season: \d+ ribbons in \d+ contests/.test(t),'the top of the board shows no “0 ribbons”, and an open card says what is last season’s');
  await p.evaluate(()=>{edit('cd','conditions','rkcb',Object.assign({},S.cond.rkcb,{wk:6}));render();});await p.waitForTimeout(400);
  const B=await read(p),was={};A.forEach(r=>{was[r.n]=r;});
  ok(B.some(r=>r.c.r>0)&&B.every(r=>r.t.r===r.past.r+r.c.r&&r.bd===r.t.r&&r.past.r===was[r.n].past.r),'after six weeks new ribbons are added on top, and the saved-team count is the same number');
  ok(await p.evaluate(()=>/This season: \d+ ribbons? in \d+ contests?\. Last season/.test(document.getElementById('rklist').innerText)||!S.ui.rk.open),'the card splits this season from last');
  ok(await p.evaluate(()=>rkWith('gym',()=>rkRows().every(r=>r.kind==='pc'||r.bd<=8))),'badges on the Gym board are untouched');
  ok(errs.length===0,'no page errors');
  await b.close();
  console.log(fails?fails+' FAILED':'ALL PASSED');
})();
