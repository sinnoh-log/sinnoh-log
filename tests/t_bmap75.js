/* Battle map, Update 75: skills change movement, movement per turn, riders and mounts, hazards from moves, the GM's undo.
   The seed (bmseed.js): a 20 × 15 blank grid, water in columns 7–10, rough ground in columns 15–16 (rows 1–8), a wall in column 18.
   Tide the Gyarados (Huge, Swimmer + Hover, Swift Swim), Flop the Magikarp (Flopper + Swimmer), trainer Mira; foes Ponyta (Sinker,
   Firestarter) and Chinchou (Glow). */
const {open}=require('./lib');
const seedB=require('./bmseed');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||300);
const tok=(p,cid)=>p.evaluate(cid=>{const t=bmTokens(bmCfg()).find(k=>k.cid===cid);return t?{x:t.x,y:t.y,placed:t.placed,riding:t.riding||'',tm:t.tm,used:bmUsed(t),al:bmAllow(t,bmCfg())}:null;},cid);
const hzRows=(cells)=>{const rows=[];for(let y=0;y<15;y++)rows.push('.'.repeat(20));cells.forEach(([x,y,c])=>{rows[y]=rows[y].slice(0,x)+c+rows[y].slice(x+1);});return rows;};
(async()=>{
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle',seedFn:S=>seedB(S)});
  await p.evaluate(()=>{S.ui.bt.view='map';render();});await W(p,600);

  /* ----- skills ----- */
  let r=await p.evaluate(()=>{
    const cfg=bmCfg(),T=bmTokens(cfg),g=id=>T.find(k=>k.cid===id);
    const flop=g('cA2'),tide=g('cA1'),pony=g('cF1'),mira=g('tr_u1');
    const reachW=t=>Object.keys(bmReach(cfg,t,20)).some(k=>{const [x,y]=k.split(',').map(Number);return bmTerAt(cfg,x,y)==='W';});
    return {tideKind:bmMoveKindText(tide),tideWater:bmPathCost(cfg,tide,{x:2,y:3},{x:7,y:3}),tideRough:bmPathCost(cfg,tide,{x:11,y:0},{x:13,y:0}),
      flopWater:bmPathCost(cfg,flop,{x:7,y:9},{x:7,y:5}),flopLand:bmPathCost(cfg,flop,{x:7,y:9},{x:3,y:9}),
      ponyWater:reachW(pony),ponyKind:bmMoveKindText(pony),miraWater:bmPathCost(cfg,mira,{x:5,y:4},{x:8,y:4}),miraKind:bmMoveKindText(mira),
      ponyRough:bmPathCost(cfg,pony,{x:12,y:4},{x:15,y:4})};
  });
  ok(/Hover/.test(r.tideKind)&&r.tideWater===5&&r.tideRough===2,'Hover: water and rough ground cost one square each ('+r.tideWater+', '+r.tideRough+')');
  ok(r.flopWater===4&&r.flopLand===7,'Flopper + Swimmer: 4 squares through water cost 4; 1 in water and 3 on land cost 7');
  ok(!r.ponyWater&&/Sinker/.test(r.ponyKind),'Sinker: Ponyta’s movement never reaches water');
  ok(r.ponyRough===5,'rough ground costs Ponyta two squares a step (1 plain + 2 rough = '+r.ponyRough+')');
  ok(r.miraWater===6&&/two squares/.test(r.miraKind),'a trainer pays two squares a step in water (three steps = '+r.miraWater+')');

  /* ----- movement per turn ----- */
  await p.evaluate(()=>{bmSetPos('cA1',6,3);render();});await W(p);
  let t=await tok(p,'cA1');
  ok(t.x===6&&t.y===3&&t.used===4&&t.tm&&t.tm.k==='7|1|cA1','on its turn, Tide’s 4-square move is counted ('+t.used+')');
  ok(t.al===8,'its movement stays what it was where it started the turn (8), though it now stands in water (Swift Swim)');
  let txt=await p.evaluate(()=>document.querySelector('.bmturn').innerText);
  ok(/moved 4 of 8 squares/.test(txt),'the turn bar says "moved 4 of 8 squares"');
  await p.evaluate(()=>{bmSetPos('cA2',8,9);});
  t=await tok(p,'cA2');
  ok(t.x===8&&!t.used&&!t.tm,'moving someone else (not their turn) is not counted');
  await p.evaluate(()=>{bmSetPos('cA1',6,10);});
  t=await tok(p,'cA1');
  ok(t.used===11,'a second move adds up: 11 of 8');
  txt=await p.evaluate(()=>{S.ui.bm.sel='cA1';render();return document.querySelector('.bmused').innerText;});
  ok(/moved 11 of 8 squares, 3 over/.test(txt)&&await p.evaluate(()=>document.querySelector('.bmused').classList.contains('over')),'the details say it is 3 over, in red');
  ok(await p.evaluate(()=>!!document.querySelector('[data-act="bm_tmreset"]')),'the GM gets Reset the count');
  await click(p,{act:'bm_tmreset',cid:'cA1'});await W(p);
  t=await tok(p,'cA1');ok(t.used===0,'Reset the count sets it back to nothing');
  await p.evaluate(()=>{bmSetPos('cA1',6,7,{gmFree:true,free:true});});
  t=await tok(p,'cA1');ok(t.y===7&&t.used===0,'a GM move with Shift held is not counted');
  await click(p,{act:'b_next'});await W(p);
  await p.evaluate(()=>{edit('bt','battle','turn','cA1');edit('bt','battle','round',2);render();});
  await p.evaluate(()=>{bmSetPos('cA1',6,5);});
  t=await tok(p,'cA1');
  ok(t.used===2&&t.tm.k==='7|2|cA1'&&t.al===10,'a new turn starts the count again, and from the water Swift Swim gives 10 ('+t.al+')');

  /* ----- riders and mounts ----- */
  r=await p.evaluate(()=>{const cfg=bmCfg(),T=bmTokens(cfg),m=T.find(k=>k.cid==='tr_u1');return {near:bmMountsFor(cfg,T,m).map(k=>k.cid),cap:[bmCap(1),bmCap(2),bmCap(3),bmCap(4)]};});
  ok(r.near.indexOf('cA1')>=0&&r.near.indexOf('cA2')<0,'Mira (next to Tide) can ride Tide (Huge), not Flop (Small)');
  ok(JSON.stringify(r.cap)==='[0,1,3,4]','a Large Pokémon carries one rider, Huge three, Gigantic four');
  await p.evaluate(()=>{S.ui.bm.sel='tr_u1';render();});await W(p);
  ok(await p.evaluate(()=>!!document.querySelector('[data-act="bm_ride"][data-m="cA1"]')),'her details offer Ride Tide');
  await click(p,{act:'bm_ride',cid:'tr_u1',m:'cA1'});await W(p);
  t=await tok(p,'tr_u1');
  ok(t.riding==='cA1'&&t.x===6&&t.y===5,'Mira rides Tide and stands where it stands');
  ok(await p.evaluate(()=>!!document.querySelector('.bmt.rider[data-cid="tr_u1"]')&&!document.querySelector('.bmt:not(.rider)[data-cid="tr_u1"]')),'she is drawn as a small rider on Tide’s corner, not as her own token');
  ok(await p.evaluate(()=>{S.ui.bm.sel='cA1';render();return /Carrying Mira/.test(document.querySelector('.bminfo').innerText)&&/1 of 3 riders/.test(document.querySelector('.bminfo').innerText);}),'Tide’s details say "Carrying Mira", 1 of 3 riders');
  await p.evaluate(()=>{bmSetPos('cA1',2,9);});
  t=await tok(p,'tr_u1');ok(t.x===2&&t.y===9,'when Tide moves, Mira goes with it');
  await click(p,{act:'bm_unride',cid:'tr_u1'});await W(p);
  r=await p.evaluate(()=>{const cfg=bmCfg(),t=bmTokens(cfg).find(k=>k.cid==='tr_u1');return {riding:t.riding,x:t.x,y:t.y,ter:bmTerAt(cfg,t.x,t.y),beside:t.x>=1&&t.x<=5&&t.y>=8&&t.y<=12&&!(t.x>=2&&t.x<=4&&t.y>=9&&t.y<=11)};});
  ok(!r.riding&&r.beside&&r.ter!=='W','Get off puts her on a free square beside Tide, on dry land ('+r.x+','+r.y+')');

  /* ----- hazards ----- */
  await p.evaluate(rows=>{edit('bg','bmap','hz',bmTerPack(rows));edit('bt','battle','turn','cF1');S.ui.bm.sel='';render();},hzRows([[11,4,'s'],[11,6,'S'],[11,8,'w'],[14,11,'r']]));
  await p.evaluate(()=>{bmSetPos('cF1',10,4);});
  t=await tok(p,'cF1');
  ok(t.tm&&t.tm.hz.length===1&&t.tm.hz[0].k==='s','Ponyta (a foe) walking over the party’s Spikes on its turn sets them off');
  await p.evaluate(()=>{bmSetPos('cF1',12,7);});
  t=await tok(p,'cF1');
  ok(t.tm.hz.length===1,'the foes’ own Spikes (upper case) on the way do not hurt a foe');
  await p.evaluate(()=>{bmSetPos('cF1',10,9);});
  t=await tok(p,'cF1');
  ok(t.x===11&&t.y===8&&t.tm.hz.some(z=>z.k==='w'),'Sticky Web stops it on the web square (11,8 instead of 10,9)');
  await p.evaluate(()=>{bmSetPos('cF1',13,10);});
  t=await tok(p,'cF1');
  ok(t.tm.hz.some(z=>z.k==='r'&&z.x===14&&z.y===11),'moving next to a Stealth Rock sets it off');
  await p.evaluate(()=>{S.ui.bm.sel='cF1';render();});await W(p);
  txt=await p.evaluate(()=>document.querySelector('.bmhzlist').innerText);
  ok(/Spikes/.test(txt)&&/Sticky Web/.test(txt)&&/Stealth Rock/.test(txt),'its details list the three hazards it set off');
  await click(p,{act:'bm_hzroll',cid:'cF1',k:'s'});await W(p);
  r=await p.evaluate(()=>(BT().rolls||[])[0]);
  ok(r&&/^Spikes: Ponyta$/.test(r.label)&&r.total>=2&&r.total<=16&&r.gm,'Roll 2d8 damage logs "Spikes: Ponyta" as a GM roll ('+(r&&r.total)+')');
  await click(p,{act:'bm_hzslow',cid:'cF1'});await W(p);
  ok(await p.evaluate(()=>num(foeOf('cF1').stages.spe))===-1,'Speed ▼ lowers its Speed stage');
  await click(p,{act:'bm_hzrm',x:'14',y:'11'});await W(p);
  ok(await p.evaluate(()=>bmHzAt(bmCfg(),14,11))==='.','Break the rock removes it');
  await p.evaluate(()=>{const rows=bmTerGrid(bmCfg()).map(()=>[]);const cur=bmCfg().hz;const g=[];for(let y=0;y<15;y++){let r=(cur[y]||'').padEnd(20,'.');if(y===4)r=r.slice(0,13)+'t'+r.slice(14);g.push(r);}edit('bg','bmap','hz',bmTerPack(g));});
  await p.evaluate(()=>{bmSetPos('cF1',13,4);});
  t=await tok(p,'cF1');
  ok(t.tm.hz.some(z=>z.k==='t'),'stepping onto Toxic Spikes sets them off');
  await click(p,{act:'bm_hzpois',cid:'cF1'});await W(p);
  ok(await p.evaluate(()=>afflHas(foeOf('cF1').st,'Poisoned')),'Toxic Spikes: Make it Poisoned');
  await click(p,{act:'bm_hzpois',cid:'cF1'});await W(p);
  ok(await p.evaluate(()=>afflHas(foeOf('cF1').st,'Toxified')&&!afflHas(foeOf('cF1').st,'Poisoned')),'a second time it becomes Toxified');
  /* Flight and Hover pass over Spikes; nothing goes off out of turn */
  await p.evaluate(()=>{edit('bg','bmap','hz',bmTerPack(['','','','','','..SSSS']));edit('bt','battle','turn','cA1');edit('bt','battle','round',3);bmSetPos('cA1',1,5);});
  t=await tok(p,'cA1');
  ok(t.tm&&t.tm.n>0&&!t.tm.hz.length,'Tide (Hover) passes over the foes’ Spikes on its turn: nothing goes off');
  await p.evaluate(()=>{edit('bg','bmap','hz',bmTerPack(['','','','','','..SSSS']));bmSetPos('cA2',3,5);});
  t=await tok(p,'cA2');
  ok(!t.tm,'Flop moving when it is not its turn sets nothing off and is not counted');

  /* ----- a shape becomes a hazard ----- */
  await p.evaluate(()=>{edit('bg','bmap','hz',[]);S.ui.bm.tshare=false;bmTplAdd({k:'blast',x:4,y:12,n:3,d:0,w:1,b:1});S.ui.bm.tcv='t';S.ui.bm.hzs='f';render();});
  const tid=await p.evaluate(()=>Object.keys(bmG().tp)[0]);
  ok(await p.evaluate(()=>!!document.querySelector('[data-act="bm_tpconv"]')),'a GM’s shape has Turn it into… Make it');
  await click(p,{act:'bm_tpconv',id:tid});await W(p);
  r=await p.evaluate(()=>({n:bmCfg().hz.join('').split('T').length-1,tp:Object.keys(bmG().tp||{}).length}));
  ok(r.n===9&&r.tp===0,'a 3 by 3 Blast becomes 9 squares of the foes’ Toxic Spikes, and the shape goes');
  await p.evaluate(()=>{bmTplAdd({k:'burst',x:2,y:1,n:1,d:0,w:1,b:1});S.ui.bm.tcv='D';});
  await click(p,{act:'bm_tpconv',id:await p.evaluate(()=>Object.keys(bmG().tp)[0])});await W(p);
  ok(await p.evaluate(()=>bmTerAt(bmCfg(),2,1)==='D'&&bmTerAt(bmCfg(),1,0)==='D'),'"Rough ground (Earthquake)" paints the shape as rough ground');

  /* ----- the Hazards tool ----- */
  await click(p,{act:'bm_tool',tool:'hz'});await W(p);
  ok(await p.evaluate(()=>!!document.querySelector('.bmopts[aria-label="Hazards"]')&&/Show hazards to the players/.test(document.querySelector('.bmopts[aria-label="Hazards"]').innerText)),'the Hazards tool: kinds, who set it, brush, Clear all, Show to the players');
  await p.evaluate(()=>document.getElementById('bmmap').scrollIntoView({block:'center'}));await W(p);
  const box=await p.evaluate(()=>{const r=document.getElementById('bmmap').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};});
  const at=(cx,cy)=>({x:box.x+(cx+0.5)*box.w/20,y:box.y+(cy+0.5)*box.h/15});
  await click(p,{act:'bm_hzk',v:'w'});await click(p,{act:'bm_hzs',v:'a'});await W(p);
  let a1=at(15,13),a2=at(17,13);
  await p.mouse.move(a1.x,a1.y);await p.mouse.down();await p.mouse.move(a2.x,a2.y,{steps:4});await p.mouse.up();await W(p);
  ok(await p.evaluate(()=>bmCfg().hz[13].slice(15,18))==='www','dragging lays the party’s Sticky Web (lower case w) along the stroke');
  await click(p,{act:'bm_undo'});await W(p);
  ok(await p.evaluate(()=>(bmCfg().hz[13]||'').indexOf('w')<0),'Undo takes the stroke back');

  /* ----- undo ----- */
  const before=await tok(p,'cF2');
  await p.evaluate(()=>{bmSetPos('cF2',2,13);});
  await click(p,{act:'bm_undo'});await W(p);
  t=await tok(p,'cF2');ok(t.x===before.x&&t.y===before.y,'Undo puts a moved foe back');
  await p.evaluate(()=>{bmOff('cF2');});
  await p.keyboard.press('Control+z');await W(p);
  t=await tok(p,'cF2');ok(t.placed&&t.x===before.x,'Ctrl+Z puts back a foe taken off the map');
  await p.evaluate(()=>{S.ui.bm.mk='note';bmMkAdd(4,4);});
  await click(p,{act:'bm_undo'});await W(p);
  ok(await p.evaluate(()=>Object.keys(bmG().mk||{}).length)===0,'Undo removes a marker just added');
  ok(await p.evaluate(()=>document.querySelector('[data-act="bm_undo"]').title.indexOf('Undo:')===0),'the Undo button says what it will undo');

  /* ----- end of battle, and what the table gets ----- */
  await p.evaluate(()=>{edit('bg','bmap','hz',bmTerPack(['','','','','','..ss']));edit('bg','bmap','live',true);bmSync();});await W(p);
  ok(await p.evaluate(()=>JSON.stringify(S.bmap.hz)==='["","","","","","..ss"]'&&S.bmap.th==='grass'),'the table gets the hazards and the grid’s look');
  await p.evaluate(()=>{edit('bg','bmap','hzs',false);bmSync();});
  ok(await p.evaluate(()=>S.bmap.hz.length===0),'Show hazards to the players off: the table gets none');
  await p.evaluate(()=>{bmClearTokens();});
  ok(await p.evaluate(()=>!(bmG().hz||[]).length),'clearing the battle clears the hazards');
  ok(!errs.length,'no page errors ('+errs.join(' | ')+')');
  await b.close();

  /* ----- a player ----- */
  ({b,p,errs}=await open({admin:false,uid:'u1',tab:'battle',seedFn:S=>{seedB(S);S['trainers/u1'].bpos={x:5,y:4,v:5,ride:'cA1'};
    S['meta/bmap']={on:true,v:5,w:1000,h:750,blank:true,gx:50,ox:0,oy:0,grid:true,name:'Test field',f:{cF1:{x:12,y:4,s:1}},tn:{},ter:['......WWWW'],wt:true,mk:{},tp:{},fg:false,fr:[],hz:['','','','','..........s'],th:'grass',lt:'b'};
    delete S['gm/bmap'];delete S['gm/battle'];return S;}}));
  await p.evaluate(()=>{S.ui.bt.view='map';S.ui.bm.sel='tr_u1';render();});await W(p,800);
  r=await p.evaluate(()=>({rider:!!document.querySelector('.bmt.rider[data-cid="tr_u1"]'),info:document.querySelector('.bminfo').innerText,undo:!!document.querySelector('[data-act="bm_undo"]'),hzTool:!!document.querySelector('[data-tool="hz"]'),hz:!!document.querySelector('.bmhz'),bg:getComputedStyle(document.querySelector('.bmbg.blank')).backgroundImage.indexOf('data:image/svg')>=0}));
  ok(r.rider&&/Riding Tide/.test(r.info)&&/Get off/.test(r.info),'a player riding sees herself on Tide with Get off');
  ok(!r.undo&&!r.hzTool,'players get no Undo and no Hazards tool');
  ok(r.hz&&r.bg,'players see the hazards and the grass');
  await p.evaluate(()=>{bmSetPos('tr_u1',9,9);});
  t=await tok(p,'tr_u1');ok(t.riding==='cA1','a rider cannot be dragged off: she gets off first');
  ok(!errs.length,'no page errors for the player ('+errs.join(' | ')+')');
  await b.close();
  console.log(fails?'FAILED '+fails:'ALL PASSED');
  process.exit(fails?1:0);
})();
