/* Damage and healing over tokens, and field conditions in the map window's tracker (Update 106). */
const {open}=require('./lib');const seedB=require('./bmseed');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||350);
const seedFn=S=>{seedB(S);
  const f=S['gm/battle'].foes;f.cF1.sh={hp:1};f.cF1.pn='Foe A';f.cF2.sh={hp:0};f.cF2.pn='Foe B';
  const c=S['meta/battle'].c;c.cF1.pub={n:'Foe A',hp:{p:1},ty:[]};c.cF2.pub={n:'Foe B',hp:null,ty:[]};
  S['meta/bmap']={on:true,v:5,w:1000,h:750,blank:true,n:0,gx:50,ox:0,oy:0,grid:true,th:'grass',f:{cF1:{x:12,y:4,s:1},cF2:{x:11,y:11,s:1}}};S['gm/bmap'].live=true;return S;};
const fl=p=>p.evaluate(()=>[...document.querySelectorAll('#bmmap .bmfl')].map(e=>e.textContent).join(' '));
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle',seedFn});
  await p.evaluate(()=>{S.ui.bt.view='map';render();});await W(p,700);
  ok(await fl(p)==='','nothing floats when the map opens');
  await p.evaluate(()=>btHp('cA1',-12));await W(p,150);
  ok(await fl(p)==='−12','damage floats over the token');
  const near=await p.evaluate(()=>{const a=document.querySelector('.bmfl').style,t=document.querySelector('#bmmap [data-bmt="cA1"]').style;return a.left===t.left&&a.top===t.top;});ok(near,'on the token itself');
  await p.evaluate(()=>{render();btHp('cA1',-3);});await W(p,150);
  ok(await fl(p)==='−15','it outlives a redraw, and quick changes add up');
  await W(p,2900);ok(await fl(p)==='','then it goes away');
  await p.evaluate(()=>btHp('cF2',-7));await W(p,150);ok(await fl(p)==='−7','the GM sees a hidden foe’s damage');
  await p.evaluate(()=>{S.ui.bt.view='order';render();btHp('cA1',9);S.ui.bt.view='map';render();});await W(p,200);
  ok(!/9/.test(await fl(p)),'changes made on another page do not replay');
  // the window, player view
  await p.evaluate(()=>{fcAdd('sand','cF1');fcAdd('grassy','');location.hash='mapwin';});await W(p,3000);
  const t=await p.locator('#bmwtrk .fclist').innerText();
  ok(/Sandstorming Weather/.test(t)&&/20 rounds left/.test(t)&&/takes 2d4 after acting/.test(t)&&/Rock attacks \+4/.test(t),'the tracker lists the conditions, what they do and the rounds left');
  ok(/around Foe A/.test(t)&&!/Ponyta/.test(t),'without giving away a hidden foe’s name');
  await p.evaluate(()=>{btHp('cA1',5);btHp('cF1',-10);btHp('cF2',-10);});await W(p,200);
  const w=await fl(p);
  ok(/\+5/.test(w)&&/Hit/.test(w)&&!/10/.test(w)&&w.split(' ').length===2,'player view: +5, “Hit” for a bar, nothing for hidden health ('+w+')');
  await p.screenshot({path:__dirname+'/out/mapfx.png'});
  await p.evaluate(()=>{btNext();fcRemove(fcList()[0].id);fcRemove(fcList()[0].id);});await W(p);
  ok(await p.locator('#bmwtrk .fclist').count()===0,'gone once removed');
  await W(p,2700);await p.getByRole('button',{name:'Switch to GM view'}).click();await W(p,500);
  ok(await fl(p)==='','switching the view is not damage');
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
