/* Favorite flavors and berries by nature, held-berry and Shop marks, and the Treats view on Contests (Update 116). */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+(JSON.stringify(a)===JSON.stringify(b)?'':' '+JSON.stringify(a)));
const W=(p,n)=>p.waitForTimeout(n||400);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const SHOP=process.env.BF_SHOTS;
const seedFn=S=>{
  const mon=(o,x)=>Object.assign({nick:'',types:['Normal',''],size:'Small',weight:'Light',die:'d6',slot:'party',createdAt:1,hp:{cur:24,max:24},base:{atk:7,def:4,spa:4,spd:6,spe:9},bonus:{atk:0,def:0,spa:0,spd:0,spe:0},up:'',down:'',natureName:'',moves:[],passives:[]},o,x);
  ['p1','p2','p3'].forEach(k=>delete S['trainers/u1/pokemon/'+k]);
  S['trainers/u1/pokemon/p1']=mon({species:'Buneary',nick:'Clover',order:1,natureName:'jolly',up:'spe',down:'spa',item:'Mago Berry',cs:{cute:3}});
  S['trainers/u1/pokemon/p2']=mon({species:'Eevee',nick:'Pip',order:2,natureName:'Modest',up:'spa',down:'atk',item:'Cheri Berry',cs:{beauty:5,cute:3}});
  S['trainers/u1/pokemon/p3']=mon({species:'Pikachu',nick:'Bolt',order:3,types:['Electric','']});
  S['trainers/u1'].stats={atk:4,def:4,spa:6,spd:8,spe:4};S['trainers/u1'].talents={perform:1};S['trainers/u1'].credits=5000;
  S['trainers/u1'].items=[{name:'Pecha Berry',qty:3,note:''},{name:'Magost Berry',qty:1,note:''},{name:'nanab berries',qty:2,note:'from Bea'},{name:'Potion',qty:2,note:''}];
  S['meta/shops']={shops:{s1:{o:true,n:'Berry Row',it:[{k:'a',n:'Pecha Berry',c:'Berries',p:120,s:null,d:'Cures Poisoned'},{k:'b',n:'Potion',c:'Potions',p:25,s:null,d:'Heals'}]}}};
  return S;};
(async()=>{
  const {b,p,errs}=await open({admin:false,uid:'u1',tab:'pokemon',h:1500,seedFn});
  /* the rules, checked against the handbook's own examples (p. 170) */
  const r=await p.evaluate(()=>{const cs=o=>Object.assign({Cool:0,Beauty:0,Cute:0,Clever:0,Tough:0},o),W={like:'W',no:'D'};return {
    n:BF_LIST.length,icons:BF_LIST.filter(b=>!itemSlug(b.n)).map(b=>b.n),shop:SCAT.filter(x=>/ Berry$/.test(x[0])&&!bfBerry(x[0])).map(x=>x[0]),
    val:[bfValue(3,17),bfValue(4,20),bfValue(4,14),bfValue(1,3),bfValue(0,20)],
    fl:[bfFlavors(['Rawst','Rawst','Rawst','Pecha']).f,bfFlavors(['Chesto','Pecha']).f,bfFlavors(['Lum'],['W','D']).f],
    feed:[bfFeed(cs(),W,['W'],5,10).g,bfFeed(cs(),W,['D'],5,10).g,bfFeed(cs(),W,['D','W'],2,10).g,bfFeed(cs(),W,['D'],1,10).got,bfFeed(cs({Beauty:4,Cute:4}),null,['W'],5,10).lost],
    taste:[bfTaste({natureName:'Naïve'}),bfTaste({natureName:'Timid',up:'atk',down:'def'}),bfTaste({natureName:'Hardy'}),bfTaste({natureName:'',up:'def',down:'spd'}),bfTaste({})],
    perFl:EGG_NATURES.filter(x=>x[1]).every(x=>{const t=bfTaste({natureName:x[0]});return t&&BF_LIST.some(b=>b.r==='c'&&bfReact(t,b.f)==='like')&&BF_LIST.some(b=>b.r==='c'&&bfReact(t,b.f)==='no');})};});
  ok(r.n===67&&!r.icons.length&&!r.shop.length,'all 67 berries are known, have an icon, and cover the shop catalog '+r.icons+r.shop);
  same(r.val,[4,5,4,1,0],'treat values follow the handbook');
  same(r.fl,[['B'],['D','W'],['W','D']],'most common flavor wins, a tie gives both, a bigger tie takes the maker’s two');
  same(r.feed,[{W:6},{D:4},{D:2,W:2},0,3],'liked +1, disliked −1, both cancel, and nothing passes the cap');
  same(r.taste,[{like:'W',no:'B'},{like:'W',no:'S'},{},{like:'O',no:'B'},null],'taste comes from the nature’s name (Mints don’t change it), then from the stats');
  ok(r.perFl,'every nature has common berries on both sides');
  /* the sheet */
  await p.evaluate(()=>{S.ui.open['pu1/p1']=true;S.ui.open['pu1/p2']=true;render();});await W(p,800);
  const card=n=>p.locator('article.mon').nth(n);
  let t=await card(0).innerText();
  ok(/Likes\s*Sweet/.test(t)&&/Dislikes\s*Dry/.test(t)&&/Pecha/.test(t)&&!/Haban/.test(t),'the sheet shows liked and disliked flavors with common berries');
  ok(/Clover likes this and won’t be confused/.test(t),'a liked Mago Berry says so');
  ok(/Pip dislikes this/.test(await card(1).innerText()),'a disliked held berry says so');
  await card(0).locator('.bff .btn').click();await W(p);
  ok(/Haban/.test(await card(0).innerText())&&!/Haban/.test(await card(1).innerText()),'rarer berries open for that Pokémon only');
  ok(await p.locator('.mh .spr img[data-fig]').count()===3&&await card(0).locator('.rdtop img[data-fig]').count()===1,'the Pokémon page asks for the battle artwork');
  if(SHOP)await p.screenshot({path:SHOP+'/sheet.png',fullPage:true});
  await card(0).locator('.edbtn').first().click();await W(p);
  const nat=p.locator('select[data-b="p|u1/p1|natureName"]');
  ok(await nat.inputValue()==='Jolly','an old typed nature is picked out in the list');
  await nat.selectOption('Bold');await W(p,900);
  let m=await get(p,'trainers/u1/pokemon/p1');
  same([m.natureName,m.up,m.down],['Bold','def','atk'],'picking a nature fills in the raised and lowered stats');
  ok(/Likes\s*Sour/.test(await card(0).innerText()),'and the flavors follow at once');
  if(SHOP)await p.screenshot({path:SHOP+'/edit.png',fullPage:true});
  await p.locator('select[data-b="p|u1/p1|up"]').selectOption('spe');await W(p,900);
  ok(/Likes\s*Sour/.test(await card(0).innerText()),'changing the stats by hand, as a Mint does, leaves the taste alone');
  await nat.selectOption('');await W(p,900);m=await get(p,'trainers/u1/pokemon/p1');
  same([m.natureName,m.up,m.down],['','',''],'“Not set” clears all three');
  await nat.selectOption('Jolly');await W(p,900);
  await p.evaluate(()=>{edit('p','u1/p2','natureName','Grumpy');S.ui.open['edpu1/p2']=true;render();});await W(p);
  ok(await p.locator('select[data-b="p|u1/p2|natureName"]').inputValue()==='Grumpy','a nature of the table’s own is kept');
  await p.evaluate(()=>edit('p','u1/p2','natureName','Modest'));
  /* the Shop */
  await p.evaluate(()=>{setTab('shop');S.ui.shop.sel='s1';render();});await W(p,700);
  t=await p.evaluate(()=>[...document.querySelectorAll('.spitem')].map(e=>e.innerText));
  ok(t.length===2&&/Clover likes this/.test(t.find(x=>/Pecha/.test(x)))&&!/likes this/.test(t.find(x=>/Potion/.test(x))),'the Shop says who likes a berry, and nothing on other goods '+JSON.stringify(t).slice(0,200));
  if(SHOP)await p.screenshot({path:SHOP+'/shop.png'});
  /* Treats */
  await p.evaluate(()=>{setTab('contest');});await W(p);
  await p.locator('[data-act="ct_view"][data-v="treat"]').click();await W(p);
  const add=n=>p.locator('[data-act="bf_add"][data-v="'+n+'"]').click();
  ok(await p.locator('.bfadd').count()===67,'every berry can be added, carried or not');
  await p.locator('[data-act="bf_src"][data-v="bag"]').click();await W(p);
  ok(await p.locator('.bfadd').count()===3,'“In the bag” lists only the berries carried');
  await add('Pecha');await add('Magost');await add('Nanab');await W(p);
  await add('Magost');await W(p);ok(/Not enough Magost in the bag/.test(await p.locator('.ctbody').innerText()),'a berry the bag is short of can still go in, with a note');
  await p.locator('[data-act="bf_rm"][data-v="3"]').click();await W(p);
  ok(await p.locator('[data-act="bf_feed"]:enabled').count()===0,'nobody can be fed before the skill check');
  ok(/Perform \(\+6\)/.test(await p.locator('select[data-u="bft.skill"]').innerText()),'the skill bonus comes from the trainer sheet');
  const res=p.locator('input[data-u="bft.roll"]');await res.click();await p.keyboard.type('16');await W(p);
  ok(await res.inputValue()==='16'&&/Value 4\s*Sweet/.test(await p.locator('.bfres').innerText()),'typing 16 with three berries gives a sweet treat of 4');
  t=await p.locator('.bfpk').allInnerTexts();
  ok(/1 extra/.test(t[0])&&/3 → 8/.test(t[0])&&/2 points wasted/.test(t[1])&&/No nature set/.test(t[2]),'each Pokémon shows what it would gain');
  if(SHOP){await W(p,1500);await p.screenshot({path:SHOP+'/treats.png',fullPage:true});await p.setViewportSize({width:390,height:900});await W(p);await p.screenshot({path:SHOP+'/treats-phone.png',fullPage:true});ok(await p.evaluate(()=>document.documentElement.scrollWidth)<=390,'fits a phone');await p.setViewportSize({width:1280,height:1500});}
  await p.locator('[data-act="bf_feed"][data-v="p1"]').click();await W(p,900);
  let tr=await get(p,'trainers/u1');m=await get(p,'trainers/u1/pokemon/p1');
  ok(m.cs.cute===8,'feeding writes the contest points');
  same(tr.items.map(x=>[x.name,x.qty]),[['Pecha Berry',2],['nanab berries',1],['Potion',2]],'the berries leave the bag');
  await p.locator('[data-act="bf_undo"]').click();await W(p,900);
  tr=await get(p,'trainers/u1');m=await get(p,'trainers/u1/pokemon/p1');
  const q=n=>(tr.items.find(x=>x.name.toLowerCase().includes(n))||{}).qty;
  same([m.cs.cute,q('pecha'),q('magost'),q('nanab'),q('potion')],[3,3,1,2,2],'Undo puts the points and berries back');
  await p.locator('[data-act="bf_clear"]').click();await p.locator('[data-act="bf_src"][data-v="all"]').click();await add('Lum');await W(p);
  ok(await p.locator('[data-act="bf_tie"]').count()===4,'Lum’s four-way tie asks for two flavors');
  await p.locator('[data-act="bf_tie"][data-v="W"]').click();await W(p);
  ok(/Sweet/.test(await p.locator('.bfres').innerText()),'and takes the one picked');
  await p.locator('[data-act="bf_roll"]').click();await W(p);
  ok(+await res.inputValue()>=7,'Roll fills in the result');
  await p.evaluate(()=>{edit('t','u1','features',[{name:'Palette Pleaser',text:''},{name:'Contest Coating',text:''}]);render();});await W(p);
  ok(await p.locator('input[data-u="bft.chef"]').isChecked()&&/of 12 points/.test(await p.locator('.bfpk').first().innerText()),'Palette Pleaser and Contest Coating on the sheet are picked up');
  /* a player feeds another trainer's Pokémon */
  const cook=async()=>{await p.locator('[data-act="bf_clear"]').click();await p.locator('[data-act="bf_add"][data-v="Aspear"]').click();await p.locator('input[data-u="bft.chef"]').uncheck();await p.locator('input[data-u="bft.roll"]').fill('15');await W(p);};
  const other=p.locator('[data-act="bf_feed"][data-uid="u2"]').first();
  ok(await p.locator('[data-act="bf_feed"]').first().getAttribute('data-uid')==='u1'&&await other.count()===1,'a player sees every trainer’s Pokémon, their own first');
  await cook();
  const was=JSON.stringify(await get(p,'trainers/u2/pokemon/q1'));
  await p.evaluate(()=>{window.__rf=refFor;refFor=(a,b)=>a==='p'?{update:async()=>{const e=new Error('no');e.code='permission-denied';throw e;}}:window.__rf(a,b);});
  await other.click();await W(p,900);
  ok(/isn’t switched on yet/.test(await p.locator('.ctbody').innerText())&&JSON.stringify(await get(p,'trainers/u2/pokemon/q1'))===was&&await p.locator('.bfslot:not(.none)').count()===1,'without the new rule they are told so and nothing is used up');
  await p.evaluate(()=>{refFor=window.__rf;});
  await other.click();await W(p,900);
  const fed=await get(p,'trainers/u2/pokemon/q1'),old=JSON.parse(was);
  ok(fed.cs.tough===3,'with it, the contest points are saved');
  fed.cs=old.cs;ok(JSON.stringify(fed)===JSON.stringify(old),'and nothing else on that Pokémon changes');
  await p.locator('[data-act="bf_undo"]').click();await W(p,900);
  ok((await get(p,'trainers/u2/pokemon/q1')).cs.tough===0,'the player can undo it');
  if(SHOP){await cook();await p.screenshot({path:SHOP+'/player.png',fullPage:true});}
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  /* the GM cooks for the trainer being viewed */
  const g=await open({admin:true,uid:'u2',tab:'contest',seedFn});
  const G=g.p;await G.evaluate(()=>{S.viewUid='u1';S.ui.ct.v='treat';render();});await W(G);
  ok(await G.locator('.bfpk').count()===4,'the GM sees every trainer’s Pokémon');
  ok(await G.locator('select[data-u="bft.bag"]').inputValue()==='','and uses nobody’s bag unless they choose one');
  await G.locator('[data-act="bf_add"][data-v="Aspear"]').click();await G.locator('input[data-u="bft.roll"]').fill('15');await W(G);
  const before=JSON.stringify((await get(G,'trainers/u1')).items);
  await G.locator('[data-act="bf_feed"][data-uid="u2"]').click();await W(G,900);
  ok((await get(G,'trainers/u2/pokemon/q1')).cs.tough===3&&JSON.stringify((await get(G,'trainers/u1')).items)===before,'a berry nobody carries feeds another trainer’s Pokémon and no bag changes');
  await G.locator('[data-act="bf_undo"]').click();await W(G,900);
  ok((await get(G,'trainers/u2/pokemon/q1')).cs.tough===0&&JSON.stringify((await get(G,'trainers/u1')).items)===before,'Undo takes the points back and adds no berries');
  await G.locator('select[data-u="bft.bag"]').selectOption('u1');await G.locator('[data-act="bf_clear"]').click();await G.locator('[data-act="bf_add"][data-v="Pecha"]').click();await W(G);
  await G.locator('[data-act="bf_feed"][data-uid="u2"]').click();await W(G,900);
  ok((await get(G,'trainers/u1')).items[0].qty===2&&(await get(G,'trainers/u2/pokemon/q1')).cs.cute===3,'berries can come out of one trainer’s bag for another’s Pokémon');
  await G.evaluate(()=>{edit('p','u1/p3','slot','box');render();});await W(G);
  ok(await G.locator('.bfpk').count()===3,'boxed Pokémon stay out of the way');
  await G.locator('input[data-u="bft.box"]').check();await G.locator('select[data-u="bft.to"]').selectOption('u1');await W(G);
  ok(await G.locator('.bfpk').count()===3&&await G.locator('[data-act="bf_feed"][data-uid="u2"]').count()===0,'until asked for, and the list can be cut to one trainer');
  if(SHOP){await G.locator('select[data-u="bft.to"]').selectOption('');await G.locator('[data-act="bf_add"][data-v="Aspear"]').click();await G.locator('input[data-u="bft.roll"]').fill('15');await W(G,1200);await G.screenshot({path:SHOP+'/gm.png',fullPage:true});}
  ok(!g.errs.length,'no page errors for the GM '+JSON.stringify(g.errs.slice(0,2)));
  await g.b.close();
  console.log(fails?fails+' FAILED':'all good');process.exit(fails?1:0);
})();
