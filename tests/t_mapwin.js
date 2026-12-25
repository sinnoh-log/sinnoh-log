/* Battle map zoom and the map window's tracker (Update 106). */
const {open}=require('./lib');const seedB=require('./bmseed');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||500);
const seedFn=S=>{seedB(S);S['meta/battle'].c.cF1.pub={n:'Foe A',hp:{p:.5},ty:[]};
  S['meta/bmap']={on:true,v:5,w:1000,h:750,blank:true,n:0,gx:50,ox:0,oy:0,grid:true,th:'grass',f:{cF1:{x:12,y:4,s:1}}};S['gm/bmap'].live=true;return S;};
const box=p=>p.evaluate(()=>{const m=document.getElementById('bmmap').getBoundingClientRect(),v=document.getElementById('bmview').getBoundingClientRect();return {x:m.x,y:m.y,w:m.width,h:m.height,vx:v.x,vy:v.y,vw:v.width,vh:v.height};});
const near=(a,b,t)=>Math.abs(a-b)<=(t||3);
(async()=>{
  // the map page
  {const {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle',seedFn});
  await p.evaluate(()=>{S.ui.bt.view='map';render();});await W(p,800);
  await p.locator('#bmview').scrollIntoViewIfNeeded();
  const a=await box(p);
  await p.getByRole('button',{name:'Zoom in'}).click();await W(p);
  let c=await box(p);ok(near(c.w,a.w*1.25),'+ zooms to 125%');
  await p.mouse.move(c.vx+200,c.vy+150);const f=[(c.vx+200-c.x)/c.w,(c.vy+150-c.y)/c.h];
  await p.keyboard.down('Control');for(let i=0;i<5;i++)await p.mouse.wheel(0,-60);await p.keyboard.up('Control');await W(p);
  c=await box(p);ok(c.w>a.w*2&&near(c.x+f[0]*c.w,c.vx+200)&&near(c.y+f[1]*c.h,c.vy+150),'Ctrl and the wheel zoom on the pointer');
  const z=await p.evaluate(()=>S.ui.bm.zoom);
  ok(await p.evaluate(()=>{const o=S.ui.bm.zoom;bmSetZoom(1);bmSetZoom(1.01);const r=S.ui.bm.zoom>1;bmSetZoom(o);return r;}),'a slow pinch can leave Fit');
  // pan by dragging the ground: nothing is placed, and a redraw keeps the spot
  const pos=()=>p.evaluate(()=>JSON.stringify([window.__store.get('trainers/u1/pokemon/p1').bpos,window.__store.get('gm/bmap').f]));
  await p.evaluate(()=>{const v=document.getElementById('bmview');v.scrollLeft=100;v.scrollTop=60;});const pre=await pos();
  await p.evaluate(()=>{S.ui.bm.sel='cA1';render();});await W(p,300);
  const g=await p.evaluate(()=>{const v=document.getElementById('bmview').getBoundingClientRect();for(let y=v.top+120;y<v.bottom-20;y+=15)for(let x=v.left+160;x<v.right-40;x+=15){const e=document.elementFromPoint(x,y);if(e&&e.closest('#bmmap')&&!e.closest('.bmt,.bmk'))return [x,y];}});
  const c0=await box(p);
  await p.mouse.move(g[0],g[1]);await p.mouse.down();await p.mouse.move(g[0]-50,g[1]-40,{steps:4});await p.mouse.up();await W(p);
  let c1=await box(p);ok(near(c1.x,c0.x-50)&&near(c1.y,c0.y-40),'dragging the ground slides the map');
  ok(await pos()===pre,'and moves nobody');
  await p.evaluate(()=>render());c0.x=c1.x;c1=await box(p);ok(near(c1.x,c0.x)&&await p.evaluate(()=>S.ui.bm.zoom)===z,'a redraw keeps zoom and place');
  // a token still drags by whole squares while zoomed
  await p.evaluate(()=>{bmSetZoom(2);const v=document.getElementById('bmview');v.scrollLeft=0;v.scrollTop=0;});
  const t=await p.locator('[data-bmt="cA1"]').boundingBox(),sq=(await box(p)).w/20;
  await p.mouse.move(t.x+t.width/2,t.y+t.height/2);await p.mouse.down();await p.mouse.move(t.x+t.width/2,t.y+t.height/2+sq,{steps:5});await p.mouse.up();await W(p,800);
  ok(await p.evaluate(()=>window.__store.get('trainers/u1/pokemon/p1').bpos.y)===4,'a zoomed token moves one square');
  await p.getByRole('button',{name:'Fit the whole map'}).click();c=await box(p);ok(near(c.w,a.w)&&await p.getByRole('button',{name:'Zoom out'}).isDisabled(),'Fit goes back to the whole map');
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));await b.close();}
  // the window
  {const {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle',seedFn});
  await p.evaluate(()=>{location.hash='mapwin';});await W(p,900);
  const trk=()=>p.locator('#bmwtrk').innerText();
  let t=await trk();
  ok(/Round 1/.test(t)&&/Tide/.test(t)&&/30\/30/.test(t)&&/Acting/.test(t)&&/Foe A/.test(t),'player view: round, order, health, who acts');
  ok(!/Ponyta|Chinchou|Next turn/.test(t)&&/Health hidden/.test(t)&&await p.locator('#bmwtrk li[data-cid="cF1"] .mono').count()===0,'player view: hidden foes stay hidden, a bar shows no numbers');
  ok(await p.locator('#bmwtrk li.turn').getAttribute('data-cid')==='cA1','the one acting is marked');
  let c=await box(p);ok(c.w<=c.vw+1&&c.h<=c.vh+1&&c.vx+c.vw<=1280-230,'the map fits beside the tracker');
  await p.screenshot({path:__dirname+'/out/mapwin.png'});
  await p.mouse.move(c.vx+c.vw/2,c.vy+c.vh/2);
  for(let i=0;i<4;i++)await p.getByRole('button',{name:'Zoom in'}).click();
  let d=await box(p);ok(near(d.w,c.w*2.5,4),'the window zooms (250%)');
  await p.mouse.move(400,400);await p.mouse.down();await p.mouse.move(300,350,{steps:4});await p.mouse.up();
  let e=await box(p);ok(near(e.x,d.x-100)&&near(e.y,d.y-50),'and slides by dragging, tokens included');
  await p.evaluate(()=>{btHp('cA1',-12);});await W(p);ok(/18\/30/.test(await trk()),'health follows the battle');
  await p.evaluate(()=>btNext());await W(p);ok(await p.locator('#bmwtrk li.turn').getAttribute('data-cid')==='cF1','so does the turn');
  await p.getByRole('button',{name:'Switch to GM view'}).click();await W(p,700);
  ok(/Ponyta/.test(await trk())&&/Next turn/.test(await trk()),'GM view: real names and Next turn');
  await p.locator('#bmwtrk [data-act="b_next"]').click();await W(p);ok(await p.locator('#bmwtrk li.turn').getAttribute('data-cid')==='cA2','Next turn works there');
  await p.getByRole('button',{name:'Hide tracker'}).click();await W(p);
  ok(await p.locator('#bmwtrk').count()===0&&await p.locator('.bmwturn').count()===1,'Hide tracker leaves the map and the turn line');
  await p.getByRole('button',{name:'Show tracker'}).click();await W(p);
  await p.setViewportSize({width:420,height:800});await W(p);
  ok(await p.evaluate(()=>{const t=document.getElementById('bmwtrk').getBoundingClientRect(),v=document.getElementById('bmview').getBoundingClientRect();return t.top>=v.bottom-1&&t.bottom<=innerHeight+1;}),'a narrow window puts the tracker underneath');
  ok(!errs.length,'no window errors '+JSON.stringify(errs.slice(0,2)));await b.close();}
  // pinch, and a player's own window
  {const {b,p,errs}=await open({admin:false,uid:'u1',tab:'battle',seedFn});
  await p.evaluate(()=>{location.hash='mapwin';});await W(p,900);
  const z=await p.evaluate(()=>{const v=document.getElementById('bmview'),T=(x,i)=>new Touch({identifier:i,target:v,clientX:x,clientY:300});
    const go=(k,a,b)=>v.dispatchEvent(new TouchEvent(k,{bubbles:true,cancelable:true,touches:a==null?[]:[T(a,1),T(b,2)]}));
    go('touchstart',400,500);go('touchmove',350,550);go('touchend');return S.ui.bm.zoom;});
  ok(near(z,2,.05),'a two-finger pinch zooms ('+z+')');
  ok(await p.locator('.btmoves').count()===0,'no move lists over the window');
  ok(!errs.length,'no player errors '+JSON.stringify(errs.slice(0,2)));await b.close();}
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
