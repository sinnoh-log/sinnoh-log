/* NPC trainers in the turn order (Update 103): added with or without their team, hidden from the table, HP, formats, the map token, removal. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();setTimeout(()=>b.remove(),50);},a);
const get=(p,path)=>p.evaluate(a=>window.__store.get(a),path);
const W=(p,n)=>p.waitForTimeout(n||800);
const mon=(id,sp,ty)=>({id,nick:'',sp,ty,die:'d8',hp:{cur:30,max:30},base:{atk:5,def:5,spa:5,spd:5,spe:4},bonus:{},ps:[],mv:[],sh:{}});
const seedFn=S=>{
  S['gm/nt_n1']={name:'Gardenia',role:'Gym Leader',cls:'Ranger',level:5,hp:{cur:32,max:32},stats:{atk:3,def:4,spa:5,spd:4,spe:7},features:[{name:'Green Thumb',text:'Grass moves hit harder.'}],items:[],rev:{on:false},team:[mon('m1','Roserade',['Grass','Poison']),mon('m2','Cherrim',['Grass',''])],order:1,createdAt:1};
  S['gm/nt_n2']={name:'Kenji',role:'Rival',hp:{cur:18,max:18},stats:{atk:2,def:2,spa:2,spd:2,spe:9},rev:{on:true},team:[mon('k1','Luxio',['Electric',''])],order:2,createdAt:2};
  S['meta/npcs']={n:{n2:{n:'Kenji',m:[]}}};
  return S;};
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle',seedFn});
  const txt=()=>p.evaluate(()=>document.body.innerText);
  ok(/Gardenia \(trainer\)/.test(await txt())&&/Add trainer and team/.test(await txt()),'Who is fighting offers the NPC trainer, alone or with the team');
  await click(p,{act:'nt_all',id:'n1'});await W(p);
  await click(p,{act:'nt_trainer',id:'n1'});await W(p);   // twice: ignored
  await click(p,{act:'nt_trainer',id:'n2'});await W(p);
  await click(p,{act:'b_addally',uid:'u1',pid:'p1'});await W(p);
  let bt=await get(p,'meta/battle'),fo=(await get(p,'gm/battle')).foes;
  const T=id=>Object.keys(fo).find(k=>fo[k].tr&&fo[k].nt===id),g=T('n1'),k=T('n2');
  ok(Object.keys(fo).length===4&&Object.values(fo).filter(f=>f.tr).length===2,'the trainer and both Pokémon joined, nobody doubled');
  ok(bt.c[g].tr===1&&bt.c[g].pub.n==='Trainer A'&&bt.c[g].pub.hp===null&&!JSON.stringify(bt).includes('Gardenia'),'a hidden NPC is “Trainer A” to the table, with no name or health');
  ok(bt.c[k].pub.n==='Kenji','an NPC the table knows keeps their name');
  await click(p,{act:'b_init'});await W(p,1200);
  bt=await get(p,'meta/battle');
  ok(bt.order[0]===k&&bt.order[1]===g,'they act by their own Speed (9, then 7)');
  await click(p,{act:'b_open',cid:g});await W(p);
  await p.fill('[data-u="bt.amt"]','12');await click(p,{act:'b_dmg',cid:g});await W(p);
  fo=(await get(p,'gm/battle')).foes;
  ok(fo[g].hp.cur===20&&(await get(p,'gm/nt_n1')).hp.cur===32,'damage lowers their HP here, not on the NPC sheet');
  const body=await p.evaluate(()=>document.querySelector('.fsheet').innerText);
  ok(/Green Thumb/.test(body)&&/Open the NPC sheet/.test(body)&&!/Give to trainer|Roll attack|Capture/.test(body),'the opened row has features and no Pokémon controls');
  await p.locator('[data-cid="'+g+'"] .bbody').scrollIntoViewIfNeeded();
  await p.screenshot({path:__dirname+'/out/npctrainer.png'});
  // show name and health through the real boxes
  await p.locator('.fsheet .rdsee input[type=checkbox]').first().click();await W(p);
  await p.locator('.fsheet .rdsee select').selectOption('2');await W(p);
  bt=await get(p,'meta/battle');
  ok(bt.c[g].pub.n==='Gardenia'&&bt.c[g].pub.hp&&bt.c[g].pub.hp.c===20,'ticking Name and Health shows them to the table '+JSON.stringify(bt.c[g].pub));
  // formats: no slot used, never benched
  await click(p,{act:'b_fmt',v:'single'});await W(p,1200);
  bt=await get(p,'meta/battle');
  const on=Object.keys(bt.c).filter(c=>!bt.c[c].bn);
  ok(!bt.c[g].bn&&!bt.c[k].bn&&on.filter(c=>bt.c[c].g==='n:n1'&&!bt.c[c].tr).length===1,'Singles: the trainer stays in the order and takes no slot');
  await click(p,{act:'nt_foe',id:'n2',mid:'k1'});await W(p);
  bt=await get(p,'meta/battle');fo=(await get(p,'gm/battle')).foes;
  const kp=Object.keys(fo).find(c=>fo[c].ni==='k1');
  ok(kp&&!bt.c[kp].bn,'a trainer already in does not push their first Pokémon to the bench');
  const toks=await p.evaluate(()=>bmTokens({v:'x',cols:10,rows:10,gx:10,w:100,h:100,ox:0,oy:0}).map(t=>({cid:t.cid,hp:t.v.hp&&t.v.hp.cur})));
  ok(!toks.some(t=>t.cid===g)&&toks.filter(t=>t.cid==='nt_n1').length===1&&toks.find(t=>t.cid==='nt_n1').hp===20,'on the map: one token per trainer, with their HP');
  await click(p,{act:'b_turn',cid:g});await W(p);
  ok(await p.evaluate(()=>bmActing({cid:'nt_n1',side:'n'})&&!bmActing({cid:'nt_n2',side:'n'})),'their token counts as acting on their turn');
  // down: skipped
  await click(p,{act:'b_turn',cid:k});await W(p);
  await p.evaluate(g=>{S.ui.bt.amt='50';},g);await click(p,{act:'b_dmg',cid:g});await W(p);
  await click(p,{act:'b_next'});await W(p);
  ok((await get(p,'meta/battle')).turn!==g,'a trainer at 0 HP is skipped');
  await click(p,{act:'b_rm',cid:g});await W(p,400);await click(p,{act:'b_rm',cid:g});await W(p,1000);
  bt=await get(p,'meta/battle');fo=(await get(p,'gm/battle')).foes;
  ok(!bt.c[g]&&!fo[g]&&!bt.order.includes(g),'removed from the battle');
  await click(p,{act:'b_ntal',v:'1'});await click(p,{act:'nt_trainer',id:'n1'});await W(p,1000);
  ok(/Allied trainer/.test(await txt()),'an NPC trainer can join as an ally');
  await click(p,{act:'b_iniopen'});await W(p);
  ok(/Allied trainer · Speed 7/.test(await txt()),'the initiative form lists them');
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  const r=await open({admin:false,uid:'u1',tab:'battle',seedFn:S=>{S['meta/battle']={on:true,round:1,turn:'x1',order:['x1','x2'],c:{x1:{s:'f',tr:1,g:'n:n1',pub:{n:'Trainer A',sp:'',ty:[],hp:null,st:null,sg:null,down:false}},x2:{s:'a',r:'u1/p1',ini:3,tb:1}}};return S;}});
  const t=await r.p.evaluate(()=>document.querySelector('.bord').innerText);
  ok(/Trainer A/.test(t)&&/Opposing trainer/.test(t)&&!/Types unknown/.test(t),'player view: “Trainer A”, an opposing trainer');
  ok(await r.p.evaluate(()=>btTargets('').some(x=>x.name==='Trainer A')),'a player can target them');
  ok(!r.errs.length,'no errors for the player '+JSON.stringify(r.errs.slice(0,2)));
  await r.b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
