/* Eggs players can see (Update 78): the GM gives an egg from the GM Desk, the player sees it on their Pokémon page and in
   the feed (a Mystery egg unless the GM tells them what's inside), and the GM hatches it with its gender. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||500);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const txt=p=>p.evaluate(()=>document.getElementById('main').innerText);
const seedFn=S=>{S['meta/conditions']={date:'2026-07-11',t:'day',x:'clear',s:'summer'};return S;};
(async()=>{
  /* ----- the GM gives two eggs from the GM Desk ----- */
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'gm',seedFn});
  await W(p,2500);
  let t=await txt(p);
  ok(/Give a Pokémon/.test(t)&&/Give it as an egg/.test(t),'Give a Pokémon has a “Give it as an egg” switch');
  await p.locator('input[data-u="give.egg"]').check();await W(p,400);
  t=await txt(p);
  ok(/Give the egg/.test(t)&&/Hatches into/.test(t)&&/Tell them what’s inside/.test(t)&&await p.locator('select[data-u="give.gender"]').count()===1,'egg mode shows hatch days, gender, from, looks and the reveal switch');
  await p.evaluate(()=>Object.assign(S.ui.give,{uid:'u1',sp:'Elekid',gender:'Female',efrom:'A gift from home',enote:'Crackles faintly',eshow:false}));
  await click(p,{act:'eg_give'});await W(p,800);
  await p.evaluate(()=>Object.assign(S.ui.give,{uid:'u2',sp:'Buneary',gender:'Female',edays:'3',efrom:'Gardenia, Eterna Gym',eshow:true}));
  await click(p,{act:'eg_give'});await W(p,800);
  const dash=await p.evaluate(()=>JSON.parse(JSON.stringify(S.dashGm.eggs||[])));
  const hr=await p.evaluate(()=>parseInt((pxRec('Elekid')||{}).hr,10)||10);
  const ek=dash.find(e=>e.sp==='Elekid'),bn=dash.find(e=>e.sp==='Buneary');
  ok(ek&&ek.uid==='u1'&&ek.gender==='Female'&&ek.days===hr&&ek.from==='A gift from home'&&!ek.show,'the Elekid egg is on the GM’s list, female, '+hr+' days from the Pokédex');
  ok(bn&&bn.uid==='u2'&&bn.days===3&&bn.due==='2026-07-14'&&bn.show===true,'the Buneary egg takes the typed 3 days and its due date');
  let pub=(await get(p,'meta/eggs')||{}).eggs||[];
  const pe=pub.find(e=>e.uid==='u1'),pb=pub.find(e=>e.uid==='u2');
  ok(pub.length===2&&pe&&!('sp' in pe)&&!('gender' in pe)&&pe.note==='Crackles faintly','the table’s copy hides the secret egg’s species and gender');
  ok(pb&&pb.sp==='Buneary'&&pb.gender==='Female'&&pb.from==='Gardenia, Eterna Gym','the table’s copy shows the revealed egg');
  ok(!JSON.stringify(pub).includes('Elekid'),'“Elekid” is nowhere in the table’s copy');
  // the GM sees both on the trainer's Pokémon page
  await p.evaluate(()=>{S.viewUid='u1';setTab('pokemon');});await W(p,600);
  t=await txt(p);
  ok(/Eggs/.test(t)&&/Mystery egg/.test(t)&&/Hatches into female Elekid/.test(t)&&/Hatch now/.test(t),'the GM sees the egg on Mira’s page, with what it hatches into');
  // reveal, then hide again
  await click(p,{act:'eg_show',k:ek.k});await W(p,600);
  ok(((await get(p,'meta/eggs')).eggs.find(e=>e.uid==='u1')||{}).sp==='Elekid','“Tell them what’s inside” publishes the species');
  await click(p,{act:'eg_show',k:ek.k});await W(p,600);
  ok(!('sp' in ((await get(p,'meta/eggs')).eggs.find(e=>e.uid==='u1')||{})),'hiding it again takes the species back');
  // a day sooner
  await click(p,{act:'eg_day',k:bn.k,d:'-1'});await W(p,900);
  ok(((await get(p,'meta/eggs')).eggs.find(e=>e.uid==='u2')||{}).due==='2026-07-13','−1 day moves the due date for the player too');
  /* ----- Update 80: each species has its own egg ----- */
  const looks=await p.evaluate(()=>{pxLoad();return ['Elekid','Buneary','Tinkatink','Cherubi','Shellos','Gible','Bidoof'].map(n=>eggLook(n));});
  ok(looks[0].k==='zigzag'&&looks[0].s==='#F8DC48'&&looks[2].k==='stars','the starting eggs use their hand-tuned designs');
  ok(looks[3]&&looks[3].k==='stars'&&looks[4].k==='waves'&&looks[6].k==='waves','other eggs take their pattern from the egg group ('+looks.slice(3).map(x=>x&&x.k).join(',')+')');
  ok(new Set(looks.map(x=>JSON.stringify(x))).size===looks.length,'every species gets a different egg');
  ok(await p.evaluate(()=>{const a=eggSvg(eggLook('Shinx'),false),b=eggSvg({s:'#123456"/><script>',p:'red',k:'evil',v:1},false);return /clip-path/.test(a)&&!/script/.test(b)&&/#FFF6E0/.test(b);}),'the drawing never trusts what it is given');
  pub=(await get(p,'meta/eggs')).eggs;
  ok(pub.find(e=>e.uid==='u2').look&&pub.find(e=>e.uid==='u2').look.k&&!pub.find(e=>e.uid==='u1').look,'a revealed egg carries its design to the table; a mystery egg does not');
  await click(p,{act:'eg_hint',k:ek.k});await W(p,1000);
  pub=(await get(p,'meta/eggs')).eggs;
  ok(pub.find(e=>e.uid==='u1').look&&pub.find(e=>e.uid==='u1').look.k==='zigzag'&&!('sp' in pub.find(e=>e.uid==='u1')),'“Let the shell hint at it” shows the Elekid egg’s look but still not its name');
  await click(p,{act:'eg_hint',k:ek.k});await W(p,1000);
  ok(!(await get(p,'meta/eggs')).eggs.find(e=>e.uid==='u1').look,'and a plain shell takes it back');
  ok(!errs.length,'no page errors (GM) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  /* ----- the players see their own egg ----- */
  const both=S=>{seedFn(S);S['meta/eggs']={eggs:[
    {k:'e1',uid:'u1',due:'2026-07-21',days:10,at:'2026-07-11',ts:Date.now()-1000,from:'A gift from home',note:'Crackles faintly'},
    {k:'e2',uid:'u2',due:'2026-07-11',days:3,at:'2026-07-08',ts:Date.now()-2000,from:'Gardenia, Eterna Gym',note:'',sp:'Buneary',gender:'Female',look:{s:'#B98A5E',p:'#F6E7C8',x:'',k:'band',v:5}}]};
    S['gm/dash']={eggs:[{k:'e1',uid:'u1',sp:'Elekid',gender:'Female',days:10,due:'2026-07-21'}]};return S;};
  ({b,p,errs}=await open({admin:false,uid:'u1',tab:'pokemon',seedFn:both}));
  await W(p,1500);
  t=await txt(p);
  ok(/Eggs/.test(t)&&/Mystery egg/.test(t)&&/From A gift from home/.test(t)&&/Crackles faintly/.test(t)&&/10 days to go/.test(t),'Mira sees her Mystery egg, who it is from, how it looks and the days left');
  ok(!/Elekid/.test(t)&&!/Hatch now|Take it back/.test(t),'she cannot see the species or the GM’s buttons');
  ok(await p.evaluate(()=>!S.dashGm||!S.dashGm.eggs),'the GM’s list never reaches a player');
  await p.evaluate(()=>{S.viewUid='u2';render();});await W(p,500);
  t=await txt(p);
  ok(/Buneary egg/.test(t)&&/Female/.test(t)&&/Ready to hatch!/.test(t)&&/The GM will hatch it/.test(t),'Jonas’s revealed Buneary egg shows its gender and that it is ready');
  ok(await p.evaluate(()=>!!document.querySelector('.egg.ready .eggart.ready')),'a ready egg is marked (it wobbles)');
  ok(await p.evaluate(()=>document.querySelector('.egg.ready .eggart > path').getAttribute('fill')==='#B98A5E'),'Jonas sees the Buneary egg’s own shell');
  await p.evaluate(()=>setTab('overview'));await W(p,600);
  t=await txt(p);
  ok(/Mira received an egg from A gift from home/.test(t)||/received an egg/.test(t),'the Overview feed says an egg was received');
  ok(!errs.length,'no page errors (player) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  /* ----- the GM hatches it: the Pokémon keeps its gender, and the egg is gone for everyone ----- */
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'pokemon',seedFn:S=>{seedFn(S);S['gm/dash']={eggs:[{k:'e1',uid:'u1',sp:'Elekid',gender:'Female',days:10,due:'2026-07-21',from:'A gift from home',show:false}]};return S;}}));
  await W(p,2000);
  ok(((await get(p,'meta/eggs'))||{}).eggs&&(await get(p,'meta/eggs')).eggs.length===1,'the GM’s page publishes an egg that was not published yet');
  await click(p,{act:'gd_hatch',k:'e1'});await W(p,1500);
  const m=await p.evaluate(()=>monsOf('u1').find(x=>x.species==='Elekid'));
  ok(m&&m.gender==='Female'&&/Hatched from an egg from A gift from home/.test(m.caught||''),'Hatch gives Mira a female Elekid, noted as hatched from the gift ('+(m&&m.caught)+')');
  ok((await get(p,'meta/eggs')).eggs.length===0,'the egg leaves the table’s copy');
  t=await txt(p);
  ok(!/Mystery egg/.test(t),'and her page no longer shows it');
  /* ----- Update 79: nature and moves it hatches with ----- */
  await p.evaluate(()=>Object.assign(S.ui.give,{egg:true,uid:'u1',sp:'Tinkatink',gender:'Female',efrom:'Start',eshow:true}));
  await p.evaluate(()=>giveEgg());await W(p,600);
  let tk=await p.evaluate(()=>S.dashGm.eggs[0].k);
  await click(p,{act:'eg_edit',k:tk});await W(p,500);
  ok(await p.evaluate(()=>!!document.querySelector('.egg.editing .egged input[list="dl-natures"]')&&document.querySelectorAll('.egg.editing input[list="dl-moves"]').length===6),'Set nature and moves opens a nature box and six move boxes on the egg');
  await p.evaluate(()=>Object.assign(S.ui.ege,{n:'jolly',m0:'Fairy Wind',m1:'Covet',fill:true}));
  await click(p,{act:'eg_esave'});await W(p,800);
  let e0=await p.evaluate(()=>JSON.parse(JSON.stringify(S.dashGm.eggs[0])));
  ok(e0.nat&&e0.nat.n==='Jolly'&&e0.nat.up==='spe'&&e0.nat.down==='spa'&&e0.mv.join()==='Fairy Wind,Covet'&&e0.fill===true,'a known nature fills in what it raises and lowers ('+JSON.stringify(e0.nat)+')');
  let pubT=(await get(p,'meta/eggs')).eggs.find(x=>x.k===tk)||{};
  ok(!('nat' in pubT)&&!('mv' in pubT)&&!JSON.stringify(pubT).includes('Covet'),'the nature and moves are never published to the table');
  t=await txt(p);
  ok(/Hatches with a Jolly \(\+Speed, −Sp\. Attack\) nature and Fairy Wind, Covet \(plus its usual moves\)/.test(t),'the GM sees what it will hatch with');
  // reopen: change the nature; the stats follow the new one
  await click(p,{act:'eg_edit',k:tk});await W(p,400);
  ok(await p.evaluate(()=>S.ui.ege.up===''&&S.ui.ege.m1==='Covet'),'reopening keeps the moves, and stats that only follow the nature stay blank');
  await p.evaluate(()=>Object.assign(S.ui.ege,{n:'Modest'}));await click(p,{act:'eg_esave'});await W(p,600);
  e0=await p.evaluate(()=>JSON.parse(JSON.stringify(S.dashGm.eggs[0])));
  ok(e0.nat.n==='Modest'&&e0.nat.up==='spa'&&e0.nat.down==='atk','a new nature brings its own stats');
  await click(p,{act:'gd_hatch',k:tk});await W(p,1800);
  const tm=await p.evaluate(()=>monsOf('u1').find(x=>x.species==='Tinkatink'));
  const names=(tm&&tm.moves||[]).map(x=>x.name);
  ok(tm&&tm.natureName==='Modest'&&tm.up==='spa'&&tm.down==='atk'&&tm.gender==='Female','the hatched Tinkatink is a female with a Modest nature');
  ok(names[0]==='Fairy Wind'&&names[1]==='Covet'&&names.length<=6&&new Set(names).size===names.length,'its moves start with the chosen two ('+names.join(', ')+')');
  /* the test table has no handbook species pages, so check the fill on a Pokémon that already has its usual moves */
  const filled=await p.evaluate(async()=>{
    newDoc('p','u1/fx',{owner:'u1',species:'Pichu',slot:'box',order:99,createdAt:1,hp:{cur:10,max:10},moves:['Thunder Shock','Covet','Growl','Charm','Sweet Kiss','Nasty Plot'].map(n=>({name:n,freq:'At-Will',used:1}))});
    await eggHatchExtras('u1','fx',{mv:['Fairy Wind','Covet'],fill:true});
    return getLocal('p','u1/fx').moves.map(x=>x.name+':'+x.used).join(',');});
  ok(filled==='Fairy Wind:0,Covet:0,Thunder Shock:0,Growl:0,Charm:0,Sweet Kiss:0','its usual moves fill the free slots, up to six, without doubles ('+filled+')');
  ok(tm&&tm.moves[0].type&&tm.moves[0].text!==undefined&&tm.moves[0].used===0,'the chosen moves are filled in from the handbook ('+(tm&&tm.moves[0].type)+')');
  // no fill: exactly the chosen moves
  await p.evaluate(()=>Object.assign(S.ui.give,{egg:true,uid:'u1',sp:'Buneary',eshow:false}));
  await p.evaluate(()=>giveEgg());await W(p,600);
  tk=await p.evaluate(()=>S.dashGm.eggs[0].k);
  await click(p,{act:'eg_edit',k:tk});await W(p,300);
  await p.evaluate(()=>Object.assign(S.ui.ege,{n:'',up:'def',down:'def',m0:'Pound'}));await click(p,{act:'eg_esave'});await W(p,400);
  ok(await p.evaluate(()=>!S.dashGm.eggs[0].nat),'a nature that raises and lowers the same stat is refused');
  await p.evaluate(()=>Object.assign(S.ui.ege,{up:'',down:'',fill:false}));await click(p,{act:'eg_esave'});await W(p,600);
  await click(p,{act:'gd_hatch',k:tk});await W(p,1800);
  const bm=await p.evaluate(()=>monsOf('u1').find(x=>x.species==='Buneary'));
  ok(bm&&(bm.moves||[]).map(x=>x.name).join()==='Pound'&&!bm.natureName,'with the fill switched off it hatches knowing only the chosen move');
  // the Dashboard's button takes the GM to the egg, editor open
  await p.evaluate(()=>Object.assign(S.ui.give,{egg:true,uid:'u2',sp:'Elekid',eshow:false}));
  await p.evaluate(()=>giveEgg());await W(p,600);
  tk=await p.evaluate(()=>S.dashGm.eggs[0].k);
  await p.evaluate(()=>{S.viewUid='u1';setTab('dash');});await W(p,500);
  await click(p,{act:'eg_edit',k:tk,go:'1'});await W(p,600);
  ok(await p.evaluate(k=>S.viewUid==='u2'&&!!document.querySelector('[data-egg="'+k+'"].editing'),tk),'Nature and moves on the Dashboard opens the editor on Jonas’s page');
  await click(p,{act:'eg_eclose'});await W(p,300);
  await click(p,{act:'eg_del',k:tk});await W(p,200);await click(p,{act:'eg_del',k:tk});await W(p,600);
  // take back: two taps
  await p.evaluate(()=>{S.viewUid='u1';setTab('pokemon');});await W(p,400);
  await p.evaluate(()=>Object.assign(S.ui.give,{egg:true,uid:'u1',sp:'Tinkatink',gender:'Female',efrom:'',eshow:true}));
  await p.evaluate(()=>giveEgg());await W(p,600);
  tk=await p.evaluate(()=>S.dashGm.eggs[0].k);
  await click(p,{act:'eg_del',k:tk});await W(p,300);
  ok(await p.evaluate(()=>S.dashGm.eggs.length===1&&/Tap again to take it back/.test(document.getElementById('main').innerText)),'the first tap on Take it back only arms it');
  await click(p,{act:'eg_del',k:tk});await W(p,600);
  ok(await p.evaluate(()=>S.dashGm.eggs.length===0),'the second tap takes the egg back');
  ok(!errs.length,'no page errors (hatch) '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
