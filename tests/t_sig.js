/* Custom Poké Balls and seals (Update 90): the famous gallery everyone sees (Table > Balls & seals), the GM editing it,
   the GM Desk giving a custom ball and seal to a Pokémon, the card showing the perk to the player, and the seal's
   +1 Heart Point in a contest's introduction. */
const {open,data}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||500);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const txt=p=>p.evaluate(()=>document.getElementById('main').innerText);
const phb=data.moves.filter(m=>m.ph).map(m=>m.n);
const mv=i=>({name:phb[i],freq:'At-Will',kind:'Physical',range:'Melee',type:'Water',dice:'2d6',text:'',used:0});
(async()=>{
  /* ----- players get no gallery page (Marquise: GM only) ----- */
  let {b,p,errs}=await open({admin:false,uid:'u1',tab:'sig'});
  await W(p,1500);
  let t=await txt(p);
  ok(!(await p.evaluate(()=>[...document.querySelectorAll('.nv')].some(x=>x.textContent.includes('Balls & seals')))),'a player has no “Balls & seals” in the menu');
  ok(/Only the GM can open this page/.test(t)&&!/Cynthia|Wrenworks/.test(t),'and opening it anyway shows nothing of the gallery');
  ok(await p.evaluate(()=>!S.dashGm||!S.dashGm.sig),'the gallery data never reaches a player');
  await b.close();

  /* ----- the GM's gallery: the starting list ----- */
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'sig'}));
  await W(p,1500);
  t=await txt(p);
  ok(await p.evaluate(()=>[...document.querySelectorAll('.nv')].some(x=>x.textContent.includes('Balls & seals'))),'the GM has “Balls & seals” in the menu');
  ok(/Custom balls and seals/.test(t)&&/Wrenworks/.test(t)&&/Atelier Amaranth/.test(t)&&/Poketch Signature Series/.test(t),'the gallery explains the two houses and the knockoffs');
  ok(/Cynthia/.test(t)&&/Fantina/.test(t)&&/Simone Terano/.test(t)&&/Klevin/.test(t)&&/Marina/.test(t)&&!/Crasher Wake/.test(t)&&/14 in the gallery/.test(t),'fourteen famous trainers to start');
  ok(/Steady Shell:/.test(t)&&/Showpiece:/.test(t),'each card shows its perk');
  ok(await p.evaluate(()=>new Set(SIG_SEED.filter(x=>x.h).map(x=>sigPixels(x))).size===SIG_SEED.filter(x=>x.h).length),'every famous ball is drawn differently');
  ok(await p.evaluate(()=>SIG_SEED.filter(x=>x.h).every(x=>sigTpl(x.tpl)&&sigLook(x).tpl===x.tpl)),'every famous ball is built on a template from the art');
  ok(await p.evaluate(()=>['poke','timer','great','ultra','tessa','zazu'].every(k=>{const g=sigFacetGrid(k),bi=SIG_FACET[k].f.findIndex(f=>f[0]==='Band');let r=0;for(let y=33;y<45;y++)for(let x=43;x<56;x++)if(g[y][x]===bi)r++;return bi>=0&&r>=4;})),'the band runs on past the right of the button, so recolouring it changes both sides');
  ok(await p.evaluate(()=>{const old=SIG_SEED.map(x=>{const y=Object.assign({},x);delete y.tpl;delete y.fc;return y;});old[1].c='#123456';
    const r=old.map(sigRestyle);return r[0].tpl==='ultra'&&r[0].fc[0]==='#E8C14A'&&!r[1].tpl;}),'a saved gallery takes the new looks, but keeps a ball the GM recoloured');
  await p.fill('input[data-u="sig.q"]','amaranth');await W(p,300);
  const vis=await p.evaluate(()=>[...document.querySelectorAll('.sigcard')].filter(x=>!x.hidden).map(x=>x.querySelector('h3').textContent));
  ok(vis.includes('Fantina')&&vis.includes('Volkner')&&!vis.includes('Flint'),'search finds the Amaranth clients ('+vis.join(', ')+')');
  ok(await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.u==='sig.q'),'typing in the search keeps focus');
  ok(!errs.length,'no page errors (GM gallery) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  /* ----- the GM edits the gallery and gives Mira's Gyarados a ball and a seal ----- */
  const seedFn=S=>{
    S['trainers/u1/pokemon/p1'].moves=[mv(1),mv(0),mv(6)];
    S['trainers/u3']=Object.assign(S['trainers/u3'],{noCon:false});
    S['trainers/u3/pokemon/c1']={species:'Cherubi',nick:'',types:['Grass'],slot:'party',order:1,createdAt:1,hp:{cur:24,max:24},moves:[mv(6),mv(11)]};
    S['meta/conditions']={date:'2026-07-14'};
    return S;};
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'sig',seedFn}));
  await W(p,1500);
  await click(p,{act:'sig_new'});await W(p);
  await p.evaluate(()=>Object.assign(S.ui.sige,{n:'Roark',who:'Oreburgh Gym Leader',sp:'Rampardos',h:'amaranth',perk:'home',ball:'Grey lacquer, fossil inlay',sh:'wren',seal:'<b>Sparks</b>'}));
  await click(p,{act:'sig_save'});await W(p,800);
  let sig=(await get(p,'gm/dash')||{}).sig||[];
  const ro=sig.find(x=>x.n==='Roark');
  ok(sig.length===15&&sig[0].n==='Roark','adding saves the whole list to gm/dash with Roark first');
  ok(ro&&ro.h==='amaranth'&&ro.perk==='','an Amaranth ball cannot carry Homecoming (a Wrenworks perk), so it is dropped');
  t=await txt(p);
  ok(/Roark/.test(t)&&/<b>Sparks<\/b>/.test(t),'Roark shows, and typed HTML shows as text');
  await click(p,{act:'sig_edit',k:'flint'});await W(p);
  await p.evaluate(()=>Object.assign(S.ui.sige,{perk:'crowd',c:'#123456'}));
  await click(p,{act:'sig_save'});await W(p,800);
  sig=(await get(p,'gm/dash')).sig;
  ok(sig.find(x=>x.k==='flint').perk==='crowd'&&sig.find(x=>x.k==='flint').c==='#123456','editing Flint changes his perk and shell colour');
  await click(p,{act:'sig_rm',k:'cap'});await W(p);
  await click(p,{act:'sig_rm',k:'cap'});await W(p,800);
  ok(!(await get(p,'gm/dash')).sig.some(x=>x.k==='cap'),'Remove (tapped twice) takes Cap off the gallery');
  await click(p,{act:'sig_reset'});await W(p);
  await click(p,{act:'sig_reset'});await W(p,800);
  ok((await get(p,'gm/dash')).sig==null&&/14 in the gallery/.test(await txt(p)),'Reset brings back the starting list');

  // the GM Desk
  await p.evaluate(()=>setTab('gm'));await W(p,800);
  t=await txt(p);
  ok(/Custom balls and seals/.test(t)&&/Nobody at the table has a custom piece yet/.test(t),'the GM Desk has the Custom balls and seals panel');
  await p.evaluate(()=>{Object.assign(S.ui.sig,{uid:'u1',pid:'p1',what:'both',h:'amaranth'});render();});await W(p);
  const opts=await p.evaluate(()=>[...document.querySelectorAll('select[data-u="sig.perk"] option')].map(o=>o.value));
  ok(opts.join()==='crowd,show','an Amaranth ball offers only the two show perks');
  await p.evaluate(()=>{Object.assign(S.ui.sig,{h:'wren'});render();});await W(p);
  ok((await p.evaluate(()=>document.querySelectorAll('select[data-u="sig.perk"] option').length))===6,'a Wrenworks ball offers all six perks');
  await p.evaluate(()=>Object.assign(S.ui.sig,{perk:'home',d:'Sea-blue Apricorn',sh:'amaranth',sd:'Spray that rises into a wave',how:'prize',from:'Lake Verity Summer Open'}));
  ok(await p.locator('#sigprev-desk svg').count()===1&&await p.locator('select[data-u="sig.tpl"]').count()===1&&await p.locator('select[data-u="sig.pat"]').count()===0,'the GM Desk builds a ball from a template ball, with a live preview (no pattern fields)');
  const pv0=await p.evaluate(()=>document.getElementById('sigprev-desk').innerHTML);
  await p.selectOption('select[data-u="sig.tpl"]','timer');await W(p,400);
  const parts=await p.evaluate(()=>[...document.querySelectorAll('input[data-u^="sig.f"]')].filter(x=>/^sig\.f\d+$/.test(x.dataset.u)).map(x=>x.closest('label').innerText.trim()));
  ok(parts.length===6&&parts.includes('Band')&&parts.includes('Button')&&parts.some(x=>/Top: red/.test(x)),'picking the Timer Ball lists a colour for each of its parts ('+parts.join(', ')+')');
  const pv1=await p.evaluate(()=>document.getElementById('sigprev-desk').innerHTML);
  ok(pv1!==pv0,'and the preview shows the Timer Ball');
  const ri=parts.findIndex(x=>/Top: red/.test(x));
  await p.fill('input[data-u="sig.f'+ri+'"]','#2f5fa8');await W(p,300);
  ok(await p.evaluate(()=>document.getElementById('sigprev-desk').innerHTML)!==pv1,'changing a part’s colour redraws the preview at once');
  await click(p,{act:'sig_give'});await W(p,900);
  const gy=await get(p,'trainers/u1/pokemon/p1');
  ok(gy.cball&&gy.cball.h==='wren'&&gy.cball.perk==='home'&&gy.cball.d==='Sea-blue Apricorn'&&gy.cball.how==='prize'&&gy.cball.at==='2026-07-14','the Gyarados has a Wrenworks ball with Homecoming, from a prize, dated by the calendar');
  ok(gy.cball.tpl==='timer'&&gy.cball.fc.length===6&&gy.cball.fc[ri].toLowerCase()==='#2f5fa8'&&gy.cball.fc.filter(Boolean).length===1,'the ball keeps its template and the one part recoloured');
  ok(gy.cseal&&gy.cseal.h==='amaranth'&&gy.cseal.d==='Spray that rises into a wave','and an Amaranth seal');
  t=await txt(p);
  ok(/Mira’s Gyarados: Wrenworks ball \(Homecoming\) and Atelier Amaranth seal/.test(t),'the panel lists it '+(t.match(/Mira’s.{0,80}/)||[''])[0]);
  // a folk ball carries no perk
  await p.evaluate(()=>Object.assign(S.ui.sig,{uid:'u3',pid:'c1',what:'ball',h:'folk',perk:'home',d:'Carved by the rangers'}));
  await click(p,{act:'sig_give'});await W(p,900);
  ok((await get(p,'trainers/u3/pokemon/c1')).cball.perk==='','a folk ball gets no perk');
  // the card on the Pokémon page
  await p.evaluate(()=>{S.viewUid='u1';setTab('pokemon');});await W(p,700);
  t=await txt(p);
  ok(/Custom ball/.test(t)&&/Homecoming:/.test(t)&&/heals 5 HP/.test(t)&&/Custom seal/.test(t)&&/Contest entrance: \+1 Heart Point, once per contest, and 1 box of the crowd meter/.test(t),'the GM sees the ball, its perk and the seal on the card');
  ok(/Take the ball back/.test(t),'with a button to take it back');

  /* the seal in a contest's introduction */
  await p.evaluate(()=>{setTab('contest');S.ui.ct.v='live';render();});await W(p,800);
  await click(p,{act:'cs_new'});await W(p);
  await p.evaluate(()=>{const D=S.ui.cs;D.hall='hearthome';D.type='Beauty';D.var.ap=true;D.pcs.u1={on:true,m1:'p1',m2:''};D.pcs.u3={on:true,m1:'c1',m2:''};render();});await W(p);
  await click(p,{act:'cs_open'});await W(p,800);
  t=await txt(p);
  ok(/\+1 ♥ seal/.test(t),'Mira’s entrant has a “+1 ♥ seal” button in the introduction');
  ok(await p.locator('[data-act="sig_cs"]').count()===1,'only the entrant with a seal gets one (Cora’s folk ball is not a seal)');
  const before=await p.evaluate(()=>({hp:S.contest.ents.p_u1.hp||0,crowd:S.contest.crowd||0}));
  await click(p,{act:'sig_cs',e:'p_u1'});await W(p,700);
  const after=await p.evaluate(()=>({hp:S.contest.ents.p_u1.hp||0,ihp:S.contest.ents.p_u1.ihp||0,sl:S.contest.ents.p_u1.sl,crowd:S.contest.crowd||0}));
  ok(after.hp===before.hp+1&&after.ihp>=1&&after.sl===true,'it adds 1 Heart Point to the introduction, once');
  ok(after.crowd===before.crowd+1,'the Amaranth flourish fills a box of the crowd meter');
  await click(p,{act:'sig_cs',e:'p_u1'});await W(p,500);
  ok((await p.evaluate(()=>S.contest.ents.p_u1.hp||0))===after.hp,'a second tap does nothing');
  ok(/Seal ♥ used/.test(await txt(p)),'and the button says it is used');
  ok(/Undo: Mira’s seal/.test(await txt(p)),'Undo names it');
  // take the ball back
  await p.evaluate(()=>{S.viewUid='u1';setTab('pokemon');});await W(p,600);
  await click(p,{act:'sig_del',w:'cball',uid:'u1',p:'p1'});await W(p);
  await click(p,{act:'sig_del',w:'cball',uid:'u1',p:'p1'});await W(p,900);
  const gy2=await get(p,'trainers/u1/pokemon/p1');
  ok(!gy2.cball&&gy2.cseal,'taking the ball back leaves the seal');
  // saved PC designs: Tessa's tusks and Iris's Growlithe plaid draw differently from every pattern, and load into the desk
  const pc=await p.evaluate(()=>{const base={h:'wren',c:'#E8782A',a:'#F6E7C8',a2:'#2A2A30',bot:'w'};
    const others=SIG_PATS.map(x=>x[0]).filter(k=>!['cherish','plaid','tusks','wings','luxury','luxball','great','ultra','timer','master','dusk','clock','heal','net','nest','repeat','quick','camo','friend','moon','level','heavy','lure','heart','sport','dream','beast'].includes(k)).map(k=>sigPixels({...base,pat:k}));
    const pl=sigPixels({...base,pat:'plaid'}),wi=sigPixels({...base,pat:'wings'}),tu=sigPixels({...base,pat:'tusks'}),tu2=sigPixels({...base,pat:'tusks',a2:'#00FF00'});
    S.ui.sig=S.ui.sig||{};S.ui.sig.pre='growlithe';{const bt=document.createElement('button');bt.dataset.act='sig_pre';sigAct(bt);};
    return {uniq:!others.includes(pl)&&!others.includes(tu)&&!others.includes(wi)&&new Set([pl,tu,wi]).size===3,tips:tu!==tu2,
      n:SIG_PRESETS.length,zz:SIG_PRESETS.filter(x=>x.tpl==='zazu'&&x.perk==='crowd'&&x.h==='amaranth').length+SIG_PRESETS.filter(x=>x.tpl==='tessa').length,gol:(()=>{const g=SIG_PRESETS.find(x=>x.k==='golett');return !!g&&g.tpl==='moon'&&g.h==='wren'&&g.perk==='steady'&&sigLook(g).tpl==='moon';})(),bun:(()=>{const g=SIG_PRESETS.find(x=>x.k==='buneary');return !!g&&g.tpl==='great'&&g.h==='wren'&&g.perk==='settled';})(),ele:(()=>{const g=SIG_PRESETS.find(x=>x.k==='elekid');return !!g&&g.tpl==='net'&&g.h==='wren'&&g.perk==='quick'&&sigLook(g).fc[2]==='#E0B020';})(),load:S.ui.sig.pat==='plaid'&&S.ui.sig.perk==='quick'&&S.ui.sig.h==='wren'};});
  ok(pc.gol,'Golett\u2019s saved design is a Wrenworks Moon Ball with Steady Shell');
  ok(pc.ele,'Elekid\u2019s saved design is a Wrenworks Net Ball with a yellow band and Quick Hinge');
  ok(pc.bun,'Buneary\u2019s saved design is a Wrenworks Great Ball with Settled In');
  ok(await p.evaluate(()=>{const g=sigFacetGrid('great'),bi=SIG_FACET.great.f.length-1;const px=sigTplPixels(sigLook({tpl:'great',f0:'#9A6A44',f1:'#F2E2C0'}));return !/#(2f43b5|3a4fc4|2236a0)/i.test(px)&&g.some(r=>r.includes(bi));}),'no blue is left on a recoloured Great Ball by the button');
  ok(pc.uniq,'the tusk, plaid and wing patterns look like no other pattern');
  const bdx=await p.evaluate(()=>({diff:sigPixels({h:'wren',bd:'#E8B830'})!==sigPixels({h:'wren'}),gold:sigPixels({h:'wren',bd:'#E8B830'}).includes('#E8B830'),
    same:sigPixels({h:'wren',bd:'#1E1E22'})===sigPixels({h:'wren'}),fld:!!document.querySelector('[data-u="sig.bd"]')||!!document.querySelector('[data-u="sige.bd"]'),cl:sigClean({n:'X',bd:'#E8B830'}).bd,bt:sigPixels({h:'wren',bt:'#F2C230'}).includes('#F2C230')&&sigPixels({h:'wren',bt:'#AEB3BC'})===sigPixels({h:'wren'})&&sigClean({n:'X',bt:'#F2C230'}).bt==='#F2C230'&&sigPixels({h:'wren',br:'#D84A30'}).includes('#D84A30')&&sigClean({n:'X',br:'#D84A30'}).br==='#D84A30'}));
  ok(bdx.diff&&bdx.gold&&bdx.same&&bdx.cl==='#E8B830','the middle band takes its own colour, black by default, and the gallery keeps it');
  ok(bdx.bt,'the button and its ring take their own colours, and the gallery keeps them');
  const flat=await p.evaluate(()=>{const b={h:'wren',c:'#3A7BD8',a:'#E03A30',a2:'#F2C230'},pl=sigPixels({...b,pat:'plain'});return SIG_PATS.filter(x=>x[0]!=='plain'&&x[0]!=='caps'&&sigPixels({...b,pat:x[0]})===pl).map(x=>x[0]);});
  ok(!flat.length,'every pattern draws something '+JSON.stringify(flat));
  ok(pc.tips,'the second colour paints the tusk tips');
  ok(pc.n===7&&pc.zz===3&&pc.load,'Zazu and both Tessa designs are template balls, and the Growlithe saved design loads its house, pattern and perk');
  ok(!errs.length,'no page errors (GM) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  /* ----- the player sees their Pokémon's seal, without the GM's buttons ----- */
  const pl=S=>{S['trainers/u1/pokemon/p1'].cball={h:'wren',d:'Sea-blue Apricorn',perk:'quick',how:'favour',from:'A favour for Tobias Wren',at:'2026-07-14'};
    S['trainers/u1/pokemon/p2'].cseal={h:'poketch',d:'Replica sparks',how:'other',from:'',at:''};return S;};
  ({b,p,errs}=await open({admin:false,uid:'u1',tab:'pokemon',seedFn:pl}));
  await W(p,1200);
  t=await txt(p);
  ok(/Quick Hinge:/.test(t)&&/Favour: A favour for Tobias Wren/.test(t),'Mira sees her ball’s perk and how she got it');
  ok(/A knockoff: no contest edge/.test(t),'a Poketch seal says it is a knockoff');
  ok(!/Take the (ball|seal) back/.test(t),'no GM buttons for a player');
  const mini=await p.evaluate(()=>({n:document.querySelectorAll('.mon svg.sigmini').length,
    st:sigStock('Great Ball')&&sigStock('Great Ball').pat==='great'&&!!sigStock('Poké Ball')&&!!sigStock('poke ball')&&sigStock('Iron Ball')===null,
    fb:String(sigBallMini({ball:'Not A Ball'}))===String(itemMini('Not A Ball'))}));
  ok(mini.n>=1,'the Pokémon tab draws the ball beside the ball name in the custom-ball style');
  ok(mini.st&&mini.fb,'shop balls are drawn by name; anything else keeps its item icon');
  const art=await p.evaluate(()=>({g:sigStock('Great Ball').spr==='great'&&sigStock('Poké Ball').spr==='poke'&&sigStock('Heal Ball').spr==='heal'&&sigStock('Strange Ball').spr==='strange'&&sigStock('Dusk Ball').spr==='dusk'&&sigStock('Nest Ball').spr==='nest'&&!sigStock('Iron Ball'),
    grid:sigSprGrid('poke').length===56&&sigSprGrid('poke').every(r=>r.length===56),
    own:sigSvgStr(sigStock('Great Ball')).includes('#f56e4c')===false&&sigSvgStr(sigStock('Great Ball'))!==sigSvgStr(sigStock('Ultra Ball')),
    base:sigPixels({h:'self',c:'#3A7BD8'}).includes('#000000')&&!sigPixels({h:'self',c:'#3A7BD8'}).includes('#f23b0d')}));
  ok(art.g&&art.grid,'shop balls with a picture in the pixel art use it ');
  ok(art.own&&art.base,'each pictured ball is its own art, and a custom ball recolours the plain ball (none of its red left)');
  ok(!errs.length,'no page errors (player) '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  if(fails){console.log(fails+' FAILED');process.exit(1);}
})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});
