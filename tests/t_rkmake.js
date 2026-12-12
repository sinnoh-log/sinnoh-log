/* NPC sheets made from the rankings (Update 86): for a rival without a sheet and for a field trainer (who becomes a rival first),
   on the Contest and Gym rankings: category, Quick NPC rank from the standing, a team from their field team topped up by rank,
   contest stats for coordinators, the link to the rival, and the bulk "Make NPC sheets for the top N". */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||400);
const seedFn=S=>{
  S['meta/conditions']={date:'2026-07-14',rkc:{npc:[{k:'x1',n:'Rory Pendleton',p:320,s:'Cool',h:'Veilstone'},{k:'x2',n:'Lena Okabe',p:20,s:'Cute',h:'Floaroma'}]},rkcb:{seed:7,n:20,wk:2},
    rk:{npc:[{k:'g1',n:'Barry Vance',p:120,s:'Aggressor',h:'Twinleaf'}]},rkb:{seed:5,n:20,wk:2}};
  return S;};
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'rank',seedFn});
  const main=()=>p.evaluate(()=>document.getElementById('main').innerText);
  await click(p,{act:'rk_c',v:'con'});await W(p,600);
  let t=await main();
  ok(/Make an NPC sheet/.test(t)&&/Make NPC sheets for the top/.test(t),'the Contest rankings offer Make an NPC sheet and the bulk button');
  ok(await p.evaluate(()=>rkmRank('con',{pts:320})==='4'&&rkmRank('con',{pts:220})==='3'&&rkmRank('con',{pts:60})==='2'&&rkmRank('con',{pts:10})==='1'),'Contest points give the rank: Top 10 Ace, Top 50 Experienced, Ranked Skilled, rookie Novice');

  // a rival without a sheet
  await click(p,{act:'rk_mk',id:'n_x1'});await W(p,2500);
  let R=await p.evaluate(()=>{const id=Object.keys(S.gmNt).find(k=>S.gmNt[k].name==='Rory Pendleton');const nt=S.gmNt[id];const link=(S.cond.rkc.npc.find(x=>x.k==='x1')||{}).nt;
    return id?{id,cat:nt.cat,q:nt.q,n:nt.team.length,place:nt.place,cs:nt.team.map(m=>ctStatTotal(ctStatsOf(m))),cool:nt.team.map(m=>ctStatsOf(m).Cool),link,mv:nt.team.map(m=>(m.mv||[]).length)}:null;});
  ok(R&&R.cat==='coord'&&R.q.on&&R.q.r==='4'&&R.q.cls==='performer'&&R.place==='Veilstone','Rory gets a Coordinator sheet: Ace Performer from Veilstone ('+JSON.stringify(R&&R.q)+')');
  ok(R&&R.n===6&&R.cs.every(x=>x===10)&&R.cool.every(x=>x>=5),'an Ace brings six Pokémon, each with 10 contest stats leaning to his Cool Specialty ('+(R&&R.cool)+')');
  ok(R&&R.link===R.id,'the sheet is linked to his rival entry');
  ok(R&&R.mv.every(x=>x>0),'his Pokémon have moves ('+(R&&R.mv)+')');
  t=await main();
  await click(p,{act:'rk_mk',id:'n_x1'});await W(p,800);
  ok(await p.evaluate(()=>Object.values(S.gmNt).filter(n=>n.name==='Rory Pendleton').length===1),'a second press makes no second sheet');

  // a field trainer
  const f=await p.evaluate(()=>{const r=rkRows().find(x=>x.kind==='bg');return {id:r.id,i:r.i,name:r.name,pts:r.pts};});
  await click(p,{act:'rk_mk',id:f.id});await W(p,2500);
  const F=await p.evaluate(f=>{const id=Object.keys(S.gmNt).find(k=>S.gmNt[k].name===f.name);const riv=S.cond.rkc.npc.find(x=>x.b===f.i);const nt=S.gmNt[id]||{};
    return {id,riv:riv&&riv.nt,gone:!!(S.cond.rkcb.gone||{})[f.i],n:(nt.team||[]).length,r:(nt.q||{}).r};},f);
  ok(F.id&&F.riv===F.id&&F.gone,'a field trainer ('+f.name+', '+f.pts+' CP) becomes a tracked rival with a linked sheet ('+F.n+' Pokémon, rank '+F.r+')');

  // bulk
  const before=await p.evaluate(()=>Object.keys(S.gmNt).length);
  await p.evaluate(()=>{S.ui.rk.mkn='3';});
  await click(p,{act:'rk_mkn'});await W(p,6000);
  const after=await p.evaluate(()=>Object.keys(S.gmNt).length);
  ok(after-before===3,'Make NPC sheets for the top 3 makes three more ('+before+' → '+after+')');
  ok(await p.evaluate(()=>{const rows=rkRows().filter(r=>r.kind!=='pc');return rows.slice(0,3+2).every(r=>rkmHasSheet(r));}),'the top of the board now all have sheets');

  // Gym rankings
  await click(p,{act:'rk_c',v:'gym'});await W(p,600);
  await click(p,{act:'rk_mk',id:'n_g1'});await W(p,2500);
  const G=await p.evaluate(()=>{const nt=Object.values(S.gmNt).find(n=>n.name==='Barry Vance');return nt?{cat:nt.cat,q:nt.q,n:nt.team.length,cs:nt.team.some(m=>ctStatTotal(ctStatsOf(m)))}:null;});
  ok(G&&G.cat==='rival'&&G.q.cls==='typeace'&&G.q.ty&&!G.cs&&G.n>=2,'a Gym rival gets a Rival sheet: Type Ace in their type, no contest stats ('+JSON.stringify(G&&G.q)+', '+(G&&G.n)+' Pokémon)');
  // players see nothing
  await p.evaluate(()=>{S.me.admin=false;render();});await W(p);
  ok(!/Make an NPC sheet|Make NPC sheets/.test(await main()),'players see no Make buttons');
  ok(errs.length===0,'no page errors ('+errs.slice(0,3).join(' | ')+')');
  await b.close();
  console.log(fails?fails+' FAILED':'ALL PASSED');
})();
