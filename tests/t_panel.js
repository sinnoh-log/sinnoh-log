/* The GM's contest panel (Update 84): the scoreboard with Heart Points per round and live Star Points, the turn order now and
   next round, round controls with an Undo for every step, the Player view, showing Star Points to the table, and the crowd's
   excitement meter with the GM's nudges. */
const {open,data}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||400);
const phb=data.moves.filter(m=>m.ph).map(m=>m.n);
const mv=i=>({name:phb[i],freq:'At-Will',kind:'Physical',range:'Melee',type:'Water',dice:'2d6',text:'',used:0});
const seedFn=S=>{
  S['trainers/u1/pokemon/p1'].moves=[mv(1),mv(0),mv(6)];
  S['trainers/u3']=Object.assign(S['trainers/u3'],{noCon:false});
  S['trainers/u3/pokemon/c1']={species:'Cherubi',nick:'',types:['Grass'],slot:'party',order:1,createdAt:1,hp:{cur:24,max:24},moves:[mv(6),mv(11)]};
  S['gm/nt_r1']={name:'Rosa Vint',cat:'rival',order:1,team:[{id:'a',sp:'Altaria',ty:['Dragon','Flying'],hp:{cur:30,max:30},base:{atk:5,def:5,spa:5,spd:5,spe:7},mv:[{name:phb[16],type:'Dragon'},{name:phb[21],type:'Flying'}],ps:[],sh:{}}]};
  for(let i=2;i<=7;i++)S['gm/nt_r'+i]=JSON.parse(JSON.stringify(Object.assign({},S['gm/nt_r1'],{name:'Rival '+i,order:i})));
  S['meta/conditions']={date:'2026-07-14'};
  return S;};
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'contest',seedFn});
  const C=()=>p.evaluate(()=>JSON.parse(JSON.stringify(S.contest||{})));
  const main=()=>p.evaluate(()=>document.getElementById('main').innerText);
  await p.evaluate(()=>{S.ui.ct.v='live';render();});await W(p,800);
  await click(p,{act:'cs_new'});await W(p);
  await p.evaluate(()=>{const D=S.ui.cs;D.hall='hearthome';D.type='Beauty';D.var.ap=true;
    D.judges[0].goals=[{k:'ct',t:'Beauty'},{k:'hp',t:''},{k:'cnt',t:''}];
    D.judges[1].goals=[{k:'one',t:''},{k:'el',t:''},{k:'var',t:''}];
    D.judges[2].goals=[{k:'intro',t:''},{k:'ty',t:'Water'},{k:'fin',t:''}];
    D.pcs.u1={on:true,m1:'p1',m2:''};D.pcs.u3={on:true,m1:'c1',m2:''};D.nnt='r1';render();});await W(p);
  await click(p,{act:'cs_npcadd'});await W(p,800);
  await click(p,{act:'cs_open'});await W(p,700);
  let t=await main();
  ok(/Scoreboard/i.test(t)&&/R1/.test(t)&&/R5/.test(t)&&/★ now/.test(t)&&/Leading/.test(t),'the GM sees a scoreboard with a column per round, ★ now and Leading');
  ok(/Turn order/i.test(t)&&/in any order as they step up/.test(t),'the turn order gives the handbook’s rule');
  ok(!/Crowd excitement/i.test(t)&&/Crowd/.test(t)&&/0\/10/.test(t),'no excitement bar; the Audience Participation crowd meter shows');
  ok(/GM panel/.test(t)&&/Player view/.test(t)&&/Start the appeals/.test(t),'the GM panel and Player view switch, and the round controls at the top');

  // an introduction bonus shows in Before, and Undo takes it back by name
  await click(p,{act:'cs_bonus',e:'p_u3'});await W(p);
  t=await main();
  ok(/Before/.test(t)&&/Undo: Cora’s introduction bonus/.test(t),'an introduction bonus adds a Before column, and Undo names it');
  await click(p,{act:'cs_undo'});await W(p);
  ok(await p.evaluate(()=>num(S.contest.ents.p_u3.hp)===0),'Undo takes the introduction bonus back');

  // typed introduction Heart Points for everyone
  await p.evaluate(()=>{const set=(e,v)=>{const el=document.querySelector('[data-csx="ih"][data-e="'+e+'"]');el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};set('p_u1','3');set('p_u3','5');});
  ok(await p.evaluate(()=>num(S.contest.ents.p_u1.hp)===0),'typing in the Intro ♥ boxes changes nothing yet');
  await click(p,{act:'cs_ihset'});await W(p);
  ok(await p.evaluate(()=>S.contest.ents.p_u1.hp===3&&S.contest.ents.p_u3.hp===5&&S.contest.ents.p_u3.ihp===5),'Set the typed intro Heart Points gives Mira 3 and Cora 5');
  await p.evaluate(()=>{const el=document.querySelector('[data-csx="ih"][data-e="p_u3"]');el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await click(p,{act:'cs_ihset'});await W(p);
  ok(await p.evaluate(()=>S.contest.ents.p_u3.hp===2),'a new typed number replaces the old one (Cora 5 → 2)');
  await click(p,{act:'cs_undo'});await W(p);await click(p,{act:'cs_undo'});await W(p);
  ok(await p.evaluate(()=>S.contest.ents.p_u1.hp===0&&S.contest.ents.p_u3.hp===0),'Undo takes them back');

  // appeals
  await click(p,{act:'cs_start'});await W(p);
  await p.evaluate(n=>{S.ui.csa={e:'p_u1',j:'0',m0:n,m1:'',tf:'0',any:'',st:'',real:false,sum:''};},phb[1]);
  await click(p,{act:'cs_go',e:'p_u1'});await W(p);
  let c=await C();
  const hp1=c.ents.p_u1.hp;
  const row=await p.evaluate(()=>{const r=[...document.querySelectorAll('.cssbt tbody tr')].find(tr=>/Mira/.test(tr.innerText));return r?[...r.cells].map(x=>x.innerText.trim()):[];});
  ok(row[0]==='1'&&row.indexOf(String(hp1))>=2&&row.some(x=>x==='♥ '+hp1),'Mira leads the scoreboard with '+hp1+' ♥ in round 1 ('+row.slice(0,8).join(' | ')+')');
  const live=await p.evaluate(()=>csLive(S.contest));
  ok(live.stars.p_u1>=3&&(live.lead.p_u1||[]).some(l=>/Beauty moves/.test(l.t)),'★ now: Mira leads '+live.stars.p_u1+' goals, Most Heart Points with Beauty moves among them');
  t=await main();

  // who has gone and who is still to go
  ok(/Round 1 so far/.test(t)&&/Still to appeal/.test(t)&&await p.evaluate(()=>document.querySelectorAll('.cswait li').length===2),'the turn order shows Mira done and two still to appeal');

  // the GM nudges a judge and the crowd; Undo names each
  ok(await p.evaluate(()=>document.querySelectorAll('.judge [data-act="cs_pv"]').length===6),'each judge’s card has − and + for the GM');
  await click(p,{act:'cs_pv',j:'1',d:'1'});await W(p);
  c=await C();
  t=await main();
  ok(c.judges[1].v===1&&/Undo: .*Voltage 0 → 1/.test(t),'the GM raises a judge’s Voltage by hand, and Undo names it');
  await click(p,{act:'cs_undo'});await W(p);
  c=await C();
  ok(c.judges[1].v===0&&c.log.length===1,'Undo puts the Voltage back and keeps the appeal');
  const cr0=await p.evaluate(()=>num(S.contest.crowd));
  await click(p,{act:'cs_pcr',d:'1'});await W(p);
  ok(await p.evaluate(c=>S.contest.crowd===c+1,cr0),'the GM nudges the crowd ('+cr0+' → '+(cr0+1)+')');
  await click(p,{act:'cs_undo'});await W(p);
  ok(await p.evaluate(c=>S.contest.crowd===c,cr0),'and Undo takes it back');

  // the others appeal (skip), then the next round, and Undo the round start
  for(let i=0;i<2;i++){await click(p,{act:'cs_next'});await W(p,250);await click(p,{act:'cs_skip'});await W(p,250);}
  await click(p,{act:'cs_round'});await W(p);
  c=await C();
  ok(c.round===2&&!c.cur&&c.done.length===0,'round 2 starts open, with nobody called');
  t=await main();
  ok(/Undo: starting round 2/.test(t),'Undo names the round start');
  await click(p,{act:'cs_undo'});await W(p);
  c=await C();
  ok(c.round===1&&c.done.length===3&&c.log.length===1,'Undo takes the round start back to the end of round 1');
  await click(p,{act:'cs_round'});await W(p);

  // Star Points for the table
  await click(p,{act:'cs_sst'});await W(p);
  c=await C();
  ok(c.sst&&c.sst.r===2&&c.sst.stars.p_u1===live.stars.p_u1&&JSON.stringify(c.sst).indexOf('Beauty')<0,'Show Star Points to the table sends the tally, not the goals');

  // the judges' goals stay in sight for the GM, and a judge without goals can have them rolled
  t=await main();
  ok(/Star Points so far, by judge and goal/i.test(t)&&/Most Heart Points with Beauty moves/.test(t)&&/Most appeals made to this judge/.test(t),'the GM sees every judge’s Star Point goals on the stage, not folded away');
  await p.evaluate(()=>{const g=(S.contestGm.goals||[]).slice();g[1]=[];edit('cg','contest','goals',g);render();});await W(p);
  ok(/This judge has no goals saved/.test(await main()),'a judge without goals says so');
  await click(p,{act:'cs_jroll',j:'1'});await W(p);
  ok(await p.evaluate(()=>(S.contestGm.goals[1]||[]).length===3&&S.contestGm.goals[0].length===3&&JSON.stringify(S.contest).indexOf('Most appeals')<0),'Roll goals gives that judge three goals, kept in the GM’s document');

  // the Player view
  await click(p,{act:'cs_pview',v:'1'});await W(p);
  t=await main();
  ok(/This is what the players see/.test(t)&&!/★ now/.test(t)&&!/Leading/.test(t)&&/★ after round 2/.test(t)&&!/Most Heart Points with Beauty/.test(t)&&!/Start round|Skip/.test(t),'Player view hides the goals, ★ now and the controls, and shows the shown Star Points');
  await click(p,{act:'cs_pview',v:'0'});await W(p);
  ok(/★ now/.test(await main()),'GM panel brings them back');

  // a real player
  await p.evaluate(()=>{S.me.admin=false;S.me.id='u3';render();});await W(p);
  t=await main();
  ok(/Scoreboard/i.test(t)&&/★ after round 2/.test(t)&&!/★ now/.test(t)&&!/GM panel/.test(t)&&/Turn order/i.test(t)&&!/Lower .*Voltage/.test(await p.evaluate(()=>[...document.querySelectorAll('[aria-label]')].map(x=>x.getAttribute('aria-label')).join(' '))),'a player sees the scoreboard, the shown Star Points and the turn order, but no GM panel or nudges');
  await p.evaluate(()=>{S.me.admin=true;S.me.id='u1';render();});await W(p);
  await click(p,{act:'cs_ssth'});await W(p);
  ok(await p.evaluate(()=>S.contest.sst==null),'Hide them takes the Star Points back off the table');

  // eight contestants: the two players and six NPC coordinators
  await click(p,{act:'cs_close'});await click(p,{act:'cs_close'});await W(p);
  await click(p,{act:'cs_new'});await W(p);
  await p.evaluate(()=>{const D=S.ui.cs;D.pcs.u1={on:true,m1:'p1',m2:''};D.pcs.u3={on:true,m1:'c1',m2:''};});
  for(let i=2;i<=7;i++){await p.evaluate(i=>{S.ui.cs.nnt='r'+i;},i);await click(p,{act:'cs_npcadd'});await W(p,300);}
  await click(p,{act:'cs_open'});await W(p,700);
  await click(p,{act:'cs_start'});await W(p);
  const n8=await p.evaluate(()=>({e:S.contest.eord.length,rows:document.querySelectorAll('.cssbt tbody tr').length,ord:document.querySelectorAll('.cswait li').length}));
  ok(n8.e===8&&n8.rows===8&&n8.ord===8,'eight contestants: eight scoreboard rows, and eight still to appeal ('+JSON.stringify(n8)+')');
  if(process.env.SHOT){
    for(let i=0;i<3;i++){await click(p,{act:'cs_next'});await W(p);await p.evaluate(()=>{const e=S.contest.cur,E=S.contest.ents[e];S.ui.csa={e,j:String(Math.floor(Math.random()*3)),m0:csMonMoves(E,0)[0].n,m1:'',tf:'0',any:'',st:'',real:false,sum:''};});await p.evaluate(()=>document.querySelector('[data-act="cs_go"]').click());await W(p);}
    await p.evaluate(()=>S.contest.eord.filter(e=>S.contest.done.indexOf(e)<0).slice(0,2).forEach(e=>csAct({dataset:{act:'cs_vol',e}})));
    await p.setViewportSize({width:1280,height:2200});await W(p);await p.screenshot({path:process.env.SHOT,fullPage:false});
  }
  ok(errs.length===0,'no page errors ('+errs.slice(0,3).join(' | ')+')');
  await b.close();
  console.log(fails?fails+' FAILED':'ALL PASSED');
})();
