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
  ok(!errs.length,'no page errors (GM) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  /* ----- the players see their own egg ----- */
  const both=S=>{seedFn(S);S['meta/eggs']={eggs:[
    {k:'e1',uid:'u1',due:'2026-07-21',days:10,at:'2026-07-11',ts:Date.now()-1000,from:'A gift from home',note:'Crackles faintly'},
    {k:'e2',uid:'u2',due:'2026-07-11',days:3,at:'2026-07-08',ts:Date.now()-2000,from:'Gardenia, Eterna Gym',note:'',sp:'Buneary',gender:'Female'}]};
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
  // take back: two taps
  await p.evaluate(()=>Object.assign(S.ui.give,{egg:true,uid:'u1',sp:'Tinkatink',gender:'Female',efrom:'',eshow:true}));
  await p.evaluate(()=>giveEgg());await W(p,600);
  const tk=await p.evaluate(()=>S.dashGm.eggs[0].k);
  await click(p,{act:'eg_del',k:tk});await W(p,300);
  ok(await p.evaluate(()=>S.dashGm.eggs.length===1&&/Tap again to take it back/.test(document.getElementById('main').innerText)),'the first tap on Take it back only arms it');
  await click(p,{act:'eg_del',k:tk});await W(p,600);
  ok(await p.evaluate(()=>S.dashGm.eggs.length===0),'the second tap takes the egg back');
  ok(!errs.length,'no page errors (hatch) '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
