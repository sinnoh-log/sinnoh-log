/* Update 124: big moments. A full-screen reveal plays once for the player whose egg hatched, whose Pokémon evolved, or who won a
   badge or a ribbon; the rest of the table can watch it from the Overview once that player has seen it. Taking a badge back, or
   undoing an evolution, takes the reveal back too. */
const {open}=require('./lib');
const path=require('path');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||500);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const act=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const box=p=>p.evaluate(()=>{const d=document.getElementById('moment');return d&&d.open?d.querySelector('.mmbox').innerText:'';});
const next=async p=>{await p.locator('#moment .mmbox [data-act="mm_next"]').click();await W(p,250);};
const shown=p=>p.waitForFunction(()=>{const d=document.getElementById('moment');return d&&d.open;},null,{timeout:8000}).then(()=>true,()=>false);
const shot=(p,n)=>p.screenshot({path:path.join(__dirname,'out',n+'.png')});
(async()=>{
  /* ----- the GM hatches an egg, awards a badge and a ribbon: nothing pops up for the GM ----- */
  let {b,p,errs}=await open({admin:true,uid:'gm1',tab:'gm',seedFn:S=>{S['meta/conditions']={date:'2026-07-15',t:'day',x:'clear',s:'summer'};
    S['gm/dash']={eggs:[{k:'e1',uid:'u1',sp:'Buneary',gender:'Female',days:3,due:'2026-07-15',nat:{n:'Timid',up:'spe',down:'atk'}}]};return S;}});
  p.setDefaultTimeout(6000);await W(p,1500);
  await act(p,{act:'gd_hatch',k:'e1'});await W(p,1500);
  let t=await get(p,'trainers/u1');
  const h0=(t.mm||[])[0]||{};
  ok((t.mm||[]).length===1&&h0.t==='hatch'&&h0.sp==='Buneary'&&h0.nat==='Timid'&&h0.d==='2026-07-15'&&!!h0.pid,'Hatch records the moment on the trainer sheet ('+JSON.stringify(h0)+')');
  await p.evaluate(()=>{Object.assign(S.ui.award,{type:'Gym Badge',badge:'relic',uids:{u1:true},title:''});giveAwards();});await W(p,900);
  await p.evaluate(()=>{Object.assign(S.ui.award,{type:'Gym Badge',badge:'relic',uids:{u1:true},title:''});giveAwards();});await W(p,900);
  t=await get(p,'trainers/u1');
  ok(t.mm.filter(x=>x.t==='badge').length===1&&t.mm[1].b==='relic'&&t.mm[1].own.length===1,'awarding a badge records it once, also when it is awarded twice');
  await p.evaluate(()=>{S.tab='trainer';S.viewUid='u1';render();});
  await act(p,{act:'rb_toggle',uid:'u1',key:'solaceon'});await W(p,900);
  t=await get(p,'trainers/u1');
  ok(t.mm.length===3&&t.mm[2].t==='rib'&&t.mm[2].hn==='Solaceon'&&t.mm[2].n===1&&!!t.mm[2].sp,'ticking a ribbon records it with the lead Pokémon');
  await act(p,{act:'badge',uid:'u1',key:'coal'});await W(p,700);
  ok((await get(p,'trainers/u1')).mm.length===4,'ticking a badge records it');
  await act(p,{act:'badge',uid:'u1',key:'coal'});await W(p,700);
  t=await get(p,'trainers/u1');
  ok(t.mm.length===3&&!t.mm.some(x=>x.b==='coal'),'taking the badge back takes the reveal back');
  ok(!(await box(p)),'no reveal opens on the GM’s screen');
  await p.evaluate(()=>setTab('overview'));await W(p,400);
  let o=await p.evaluate(()=>(document.getElementById('moments')||{}).innerText||'');
  ok(/egg hatched into Buneary/.test(o)&&/not watched by their player yet/.test(o),'the GM’s Overview lists the moments');
  /* Update 125: Remove, and Undo */
  const relic=t.mm.find(x=>x.b==='relic').k,rm=()=>p.locator('#moments [data-act="mm_remove"][data-k="'+relic+'"]');
  await p.evaluate(k=>edit('t','u1','mmsn',[k]),relic);await W(p,600);
  await rm().click();await W(p,700);
  let g=await get(p,'trainers/u1');
  ok(g.mm.length===2&&!g.mm.some(x=>x.k===relic)&&g.badges.relic===true,'Remove takes the moment off the list and leaves the badge');
  ok(/Removed: .*Relic Badge/.test(await p.locator('#moments .mmgone').innerText()),'the panel offers Undo');
  await shot(p,'mm_removed');
  await p.evaluate(()=>edit('t','u1','mmsn',[]));await W(p,300);
  await p.locator('#moments [data-act="mm_restore"]').click();await W(p,700);
  g=await get(p,'trainers/u1');
  ok(g.mm.length===3&&g.mm[1].k===relic&&g.mmsn.includes(relic)&&await p.locator('#moments .mmgone').count()===0,'Undo puts it back in its place, still marked as watched');
  await p.setViewportSize({width:390,height:780});await W(p,400);
  ok(await p.evaluate(()=>{const s=document.getElementById('moments').getBoundingClientRect();return [...document.querySelectorAll('#moments button')].every(b=>{const r=b.getBoundingClientRect();return r.right<=s.right&&r.width>0;});}),'the buttons fit on a phone');
  await p.locator('#moments').screenshot({path:path.join(__dirname,'out','mm_panel_phone.png')});
  while(await p.locator('#moments [data-act="mm_remove"]').count()){await p.locator('#moments [data-act="mm_remove"]').first().click();await W(p,400);}
  ok(await p.locator('#moments [data-act="mm_restore"]').count()===1,'with the list empty, Undo is still there');
  ok(!errs.length,'no page errors (GM) '+JSON.stringify(errs.slice(0,2)));
  const mm=t.mm,mon=await get(p,'trainers/u1/pokemon/'+h0.pid);
  await b.close();

  /* ----- its player opens the app: the three play in order, once ----- */
  const seeded=S=>{Object.assign(S['trainers/u1'],{mm,badges:{relic:true},ribbons:{solaceon:true}});S['trainers/u1/pokemon/'+h0.pid]=mon;return S;};
  ({b,p,errs}=await open({uid:'u1',tab:'overview',seedFn:seeded}));
  ok(await shown(p),'the reveal opens by itself');
  ok(/Mira’s egg is moving/.test(await box(p)),'the egg comes first');
  await shot(p,'mm_egg');
  await p.locator('#moment .mmegg').click();await W(p,250);
  ok(/A crack/.test(await box(p))&&await p.locator('#moment .mmcrack').count()===1,'tapping the egg cracks it');
  await next(p);await next(p);await W(p,1000);
  let x=await box(p);
  ok(/Buneary hatched/.test(x)&&/Normal type, Timid nature/.test(x)&&/15 Jul/.test(x)&&/Give her a name/.test(x),'the third tap hatches it, with its type, nature and birthday ('+x.replace(/\n/g,' | ')+')');
  await shot(p,'mm_hatched');
  ok(!((await get(p,'trainers/u1')).mmsn||[]).length,'not marked as seen before the end');
  await p.fill('#mmname','Clover');await p.keyboard.press('Enter');await W(p,900);
  ok(/Welcome, Clover/.test(await box(p))&&(await get(p,'trainers/u1/pokemon/'+h0.pid)).nick==='Clover','the name is saved as its nickname');
  await next(p);await W(p,900);
  ok(/something for you/.test(await box(p)),'then the badge');
  await shot(p,'mm_badge0');
  await next(p);await W(p,1500);
  ok(/won the Relic Badge/.test(await box(p))&&/Badge 1 of 8/.test(await box(p))&&await p.locator('#moment .mmcase .bpin.on').count()===1,'the badge lights up in the case');
  await shot(p,'mm_badge');
  await next(p);await W(p,900);
  ok(/judges have decided/.test(await box(p)),'then the ribbon');
  await next(p);await W(p,1700);
  ok(/win the Solaceon Ribbon/.test(await box(p))&&/1 of 5 ribbons/.test(await box(p)),'the ribbon drops, with the count toward the Grand Festival');
  await shot(p,'mm_ribbon');
  await next(p);await W(p,900);
  t=await get(p,'trainers/u1');
  ok(!(await box(p))&&t.mmsn.length===3,'all three are marked as seen and nothing is left to play');
  await p.evaluate(()=>render());await W(p,500);
  ok(!(await box(p)),'a redraw does not play them again');
  await p.locator('#moments [data-act="mm_watch"]').first().click();
  ok(await shown(p),'Watch plays one again');
  await p.keyboard.press('Escape');await W(p,400);
  ok(!(await box(p)),'Escape closes it');
  /* the player ticks a badge while typing nowhere: it plays at once; while typing: it waits */
  await p.evaluate(()=>{S.tab='trainer';render();});
  await act(p,{act:'badge',uid:'u1',key:'mine'});
  ok(await shown(p),'a badge the player ticks plays at once');
  await p.locator('#moment [data-act="mm_close"]').click();await W(p,700);
  ok((await get(p,'trainers/u1')).mmsn.length===4,'Skip counts as seen');
  ok(await p.evaluate(()=>{const f=[...document.querySelectorAll('#main textarea,#main input')].find(x=>x.tagName==='TEXTAREA'||!/^(checkbox|radio|button|file)$/.test(x.type));if(f)f.focus();return !!f&&document.activeElement===f;}),'(a field on the sheet has the cursor)');
  await p.evaluate(()=>{mmBadge('u1','coal');render();});await W(p,900);
  ok(!(await box(p)),'it does not interrupt someone who is typing');
  await p.evaluate(()=>document.activeElement.blur());
  ok(await shown(p),'and plays when they stop');
  await p.keyboard.press('Escape');await W(p,400);
  /* evolution, from the player's own button; undo takes it back */
  await p.evaluate(async()=>{
    edit('p','u1/p2','nick','Splashy');
    PTA.chunks[ptaLetter(ptaKey('Gyarados'))]={[ptaKey('Gyarados')]:{n:'Gyarados'}};evoOk=()=>true;   /* the handbook data is not in the tests */
    const F={types:['Water','Flying'],base:{},die:'d8',hp:40,size:'Huge',weight:'5',skills:'',passives:[],moves:[]};
    S.ui.evo={uid:'u1',pid:'p2',to:'Gyarados',F,cands:[],skills:'',passives:[],stone:null};
    await evoGo('u1','p2');});
  ok(await shown(p),'the Evolve button plays the evolution');
  ok(/What\? Splashy is evolving/.test(await box(p)),'it opens on the old form');
  await next(p);await W(p,1300);await shot(p,'mm_evo1');
  ok(/changing/.test(await box(p)),'the shape changes');
  await W(p,3200);
  ok(/Splashy evolved into Gyarados/.test(await box(p)),'and the new form shows by itself');
  await shot(p,'mm_evo2');
  await p.keyboard.press('Escape');await W(p,400);
  await p.evaluate(()=>evoUndo('u1','p2'));await W(p,700);
  ok(!(await get(p,'trainers/u1')).mm.some(x=>x.t==='evo'),'undoing the evolution takes the reveal back');
  ok(!errs.length,'no page errors (player) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  /* ----- another player: no pop-up, no spoiler until the owner has seen it, then Watch ----- */
  ({b,p,errs}=await open({uid:'u2',tab:'overview',w:390,h:780,seedFn:S=>{seeded(S);S['trainers/u1'].mmsn=[mm[0].k];return S;}}));
  await W(p,800);
  ok(!(await box(p)),'nothing pops up for another player');
  o=await p.evaluate(()=>(document.getElementById('moments')||{}).innerText||'');
  ok(/egg hatched into Buneary/.test(o)&&/has a big moment waiting/.test(o)&&!/Relic|Solaceon/.test(o),'they can watch the one Mira has seen; the others are not given away');
  ok(await p.locator('#moments [data-act="mm_remove"]').count()===0,'players have no Remove button');
  await p.locator('#moments [data-act="mm_watch"]').click();
  ok(await shown(p),'Watch opens it');
  await shot(p,'mm_phone_egg');
  await next(p);await next(p);await next(p);await W(p,1000);
  x=await box(p);
  ok(/Buneary hatched/.test(x)&&await p.locator('#mmname').count()===0,'a watcher cannot name it');
  const fit=await p.evaluate(()=>{const r=document.querySelector('.mmbox').getBoundingClientRect(),f=document.querySelector('.mmfig').getBoundingClientRect();return r.bottom<=innerHeight&&r.right<=innerWidth&&f.bottom<=r.top&&f.top>=0;});
  ok(fit,'on a phone the picture and the box both fit without covering each other');
  await shot(p,'mm_phone');
  await next(p);await W(p,600);
  ok(!(await box(p))&&!(await get(p,'trainers/u2')).mmsn&&(await get(p,'trainers/u1')).mmsn.length===1,'watching changes nothing on either sheet');
  ok(!errs.length,'no page errors (watcher) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  /* reduced motion: straight to the new form */
  ({b,p,errs}=await open({uid:'u1',tab:'overview'}));
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(()=>{mmEvo('u1','p1','Magikarp','Gyarados','Water Stone');render();});await shown(p);
  await next(p);
  ok(/evolved into Gyarados/.test(await box(p))&&/Water Stone is used up/.test(await box(p)),'with reduced motion the change is skipped');
  await b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
