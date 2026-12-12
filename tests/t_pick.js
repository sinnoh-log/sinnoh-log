/* Picking contest coordinators (Update 85): the picker in the Live stage setup filters to coordinators or the Contest rankings,
   loads the saved team that fits a coordinator's ribbons, enters their best Pokémon for the contest type, fills in contest stats
   for a Pokémon without any, and can fill the field with the ranked coordinators nearest a player. */
const {open,data}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||400);
const phb=data.moves.filter(m=>m.ph).map(m=>m.n);
const mv=i=>({name:phb[i],freq:'At-Will',kind:'Physical',range:'Melee',type:'Water',dice:'2d6',text:'',used:0});
const nmon=(id,sp,cs)=>({id,sp,ty:['Normal'],hp:{cur:30,max:30},base:{atk:5,def:5,spa:5,spd:5,spe:6},mv:[{name:phb[1],type:'Normal'},{name:phb[6],type:'Normal'}],ps:[],sh:{},cs:cs||{}});
const seedFn=S=>{
  S['trainers/u1/pokemon/p1'].moves=[mv(1),mv(0),mv(6)];
  S['gm/nt_c1']={name:'Celeste Arnaud',cat:'coord',order:1,q:{on:true,r:'4',cls:'performer'},
    team:[nmon('a','Milotic',{beauty:6,cute:2}),nmon('b','Roserade',{beauty:2,cool:5})],
    stages:[{id:'s0',bd:0,label:'Starting team',team:[nmon('a','Milotic',{beauty:6,cute:2}),nmon('b','Roserade',{beauty:2,cool:5})]},
            {id:'s1',bd:9,label:'Later team',team:[nmon('x','Glaceon',{beauty:9}),nmon('y','Togekiss',{cute:8})]}],grown:'s0'};
  S['gm/nt_c2']={name:'Rory Pendleton',cat:'coord',order:2,team:[nmon('d','Eevee'),nmon('e','Ponyta',{cool:3})]};
  S['gm/nt_c3']={name:'Jules Ferro',cat:'coord',order:3,team:[nmon('f','Pikachu',{cute:4})]};
  S['gm/nt_g1']={name:'Brock Fan',cat:'rival',order:4,team:[nmon('g','Onix')]};
  S['meta/conditions']={date:'2026-07-14',rkc:{npc:[{k:'x1',n:'Celeste Arnaud',p:250,s:'Beauty',h:'Hearthome',nt:'c1'},{k:'x2',n:'Rory Pendleton',p:160,s:'Cool',h:'Veilstone',nt:'c2'}]}};
  return S;};
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'contest',seedFn});
  const main=()=>p.evaluate(()=>document.getElementById('main').innerText);
  const pick=()=>p.evaluate(()=>(document.querySelector('.cse')||{}).innerText||'');
  await p.evaluate(()=>{S.ui.ct.v='live';render();});await W(p,800);
  await click(p,{act:'cs_new'});await W(p);
  await p.evaluate(()=>{const D=S.ui.cs;D.type='Beauty';D.var.sup=false;D.var.dbl=false;D.pcs.u1={on:true,m1:'p1',m2:''};render();});await W(p);
  let t=await pick();
  ok(/Pick coordinators/i.test(t)&&/Celeste Arnaud/.test(t)&&/Jules Ferro/.test(t)&&!/Brock Fan/.test(t),'the picker lists coordinators, not other NPCs');
  const rk=await p.evaluate(()=>cseRows().filter(r=>r.ranked).map(r=>r.name+':'+r.pos+':'+r.rb));
  ok(rk.length===2&&/Celeste Arnaud:1:\d/.test(rk[0]),'Celeste and Rory show their places on the Contest rankings ('+rk.join(', ')+')');
  await click(p,{act:'cs_ef',v:'rank'});await W(p);
  t=await pick();
  ok(/Celeste Arnaud/.test(t)&&!/Jules Ferro/.test(t),'On the Contest rankings hides coordinators who are not on the board');
  await click(p,{act:'cs_ef',v:'all'});await W(p);
  ok(/Brock Fan/.test(await pick()),'Every NPC shows everyone with a team');
  await click(p,{act:'cs_ef',v:'coord'});await W(p);
  // a saved team for her ribbons
  const st=await p.evaluate(()=>{const nt=S.gmNt.c1;return [cseStageFor(nt,0).id,cseStageFor(nt,8).id,cseStageFor(nt,9).id,cseStageFor(nt,12).id,cseStageFor(nt,null)];});
  ok(st.join()==='s0,s0,s1,s1,','the saved team that fits the ribbons: under 9 → starting, 9 or more → the later team, not ranked → current team');
  // auto stats
  const A=await p.evaluate(()=>[cseAutoStats(10,'Beauty','Beauty'),cseAutoStats(4,'','Cool'),cseAutoStats(6,'All-rounder','')]);
  const tot=o=>Object.values(o).reduce((a,b)=>a+b,0);
  ok(tot(A[0])===10&&A[0].beauty>=6&&tot(A[1])===4&&A[1].cool>=1&&tot(A[2])===6,'stats fill the budget and lean to the Specialty and type ('+JSON.stringify(A)+')');
  // add Celeste and Jules
  await click(p,{act:'cs_esel',id:'c1'});
  await p.evaluate(()=>{S.ui.cse.sel.c1=true;S.ui.cse.sel.c3=true;render();});await W(p);
  await click(p,{act:'cs_eadd'});await W(p);
  const D=await p.evaluate(()=>S.ui.cs.npcs.map(n=>({name:n.name,nt:n.nt,mon:n.mons.map(m=>m.sp+':'+JSON.stringify(m.cs)),cb:n.cb})));
  ok(D.length===2&&D[0].name==='Celeste Arnaud'&&D[0].cb===5&&/^Milotic/.test(D[0].mon[0]),'Celeste enters with her best Beauty Pokémon (Milotic) and Ace check bonus +5 ('+JSON.stringify(D[0])+')');
  ok(D[1].name==='Jules Ferro'&&/^Pikachu/.test(D[1].mon[0]),'Jules (not ranked) enters with his current team');
  t=await main();
  ok(/Entered/.test(t),'entered coordinators are marked and can’t be picked twice');
  // a Pokémon with no stats gets some; the fill button adds ranked coordinators near the player
  await click(p,{act:'cs_efill'});await W(p);
  const R=await p.evaluate(()=>S.ui.cs.npcs.find(n=>n.name==='Rory Pendleton'));
  ok(R&&R.mons[0].sp==='Ponyta'&&R.mons[0].cs.cool===3,'Add ranked coordinators adds Rory, who was not entered yet, with his best Pokémon (Ponyta, Cool 3) — no Beauty stats, so the highest total');
  await p.evaluate(()=>{S.ui.cs.npcs=S.ui.cs.npcs.filter(n=>n.name!=='Rory Pendleton');S.gmNt.c2.team=[nmon0('d','Eevee')];render();function nmon0(id,sp){return {id,sp,ty:['Normal'],hp:{cur:30,max:30},base:{spe:6},mv:[],ps:[],sh:{},cs:{}};}});
  await click(p,{act:'cs_efill'});await W(p);
  const R2=await p.evaluate(()=>S.ui.cs.npcs.find(n=>n.name==='Rory Pendleton'));
  ok(R2&&Object.values(R2.mons[0].cs).reduce((a,b)=>a+b,0)>=4&&R2.mons[0].cs.cool>=2,'a Pokémon without contest stats gets some, leaning to Rory’s Cool Specialty ('+JSON.stringify(R2&&R2.mons[0].cs)+')');
  // the later team when she has a ribbon
  await p.evaluate(()=>{S.ui.cs.npcs=S.ui.cs.npcs.filter(n=>n.name!=='Celeste Arnaud');});
  await p.evaluate(()=>{const r=cseRows().find(x=>x.id==='c1');r.rb=9;const x=cseEntrant(r,S.ui.cs);S.ui.cs.npcs.push(x.e);window._n=x.note;});
  const L=await p.evaluate(()=>({grown:S.gmNt.c1.grown,team:ntTeam(S.gmNt.c1).map(m=>m.sp).join(),mon:S.ui.cs.npcs.find(n=>n.name==='Celeste Arnaud').mons[0].sp,note:window._n}));
  ok(L.grown==='s1'&&/Glaceon/.test(L.team)&&L.mon==='Glaceon'&&/9 ribbons/.test(L.note),'with 9 ribbons, Celeste’s later team loads onto her sheet and Glaceon enters ('+JSON.stringify(L)+')');
  // opening the contest
  await click(p,{act:'cs_open'});await W(p,700);
  ok(await p.evaluate(()=>S.contest.on&&S.contest.eord.length===4),'the contest opens with the player and three coordinators');
  ok(await p.evaluate(()=>{const nt=S.gmNt.c2;return ctStatTotal(ctStatsOf(ntTeam(nt)[0]))>=4;}),'the filled-in stats are saved on Rory’s sheet when the contest opens');
  ok(errs.length===0,'no page errors ('+errs.slice(0,3).join(' | ')+')');
  await b.close();
  console.log(fails?fails+' FAILED':'ALL PASSED');
})();
