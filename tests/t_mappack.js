/* Battle map packs: importing ready-made maps into the library, and terrain that is not drawn over the picture (Update 119). */
const {open}=require('./lib');const seedB=require('./bmseed');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||500);
const file=(name,d)=>({name,mimeType:'application/json',buffer:Buffer.from(typeof d==='string'?d:JSON.stringify(d))});
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle',seedFn:seedB,cfg:true});
  await p.evaluate(()=>{S.ui.bt.view='map';S.ui.bm.setup=true;render();});await W(p,700);
  const img=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=384;const x=c.getContext('2d');for(let i=0;i<6000;i++){x.fillStyle='hsl('+(i*47%360)+',70%,50%)';x.fillRect(i*37%640,i*91%384,9,9);}return c.toDataURL('image/jpeg',.95);});
  const map=(n,o)=>Object.assign({name:n,w:640,h:384,gx:64,tq:true,img,ter:['BB........','','..D.x'],mk:{a:{x:3,y:2,k:'start',l:'Rook <b>starts</b> here',vis:0}}},o||{});
  const pack=maps=>({format:'sinnoh-map-pack',v:1,maps});
  const lib=()=>p.evaluate(()=>Object.values(S.bmLib).map(m=>m.name).sort());
  const put=async d=>{await p.setInputFiles('#bmpackfile',file('pack.json',d));await W(p,700);};
  ok(await p.getByRole('button',{name:'Import a map pack'}).count()===1,'the library has an import button');
  await put('not json');ok((await lib()).length===0,'a file that is not a pack adds nothing');
  await put(pack([map('Bad',{img:'data:image/svg+xml,<svg/>'}),map('No size',{w:0})]));ok((await lib()).length===0,'a map without a real picture or size is left out');
  await put(pack([map('Farm'),map('Ruins')]));ok((await lib()).join()==='Farm,Ruins','both maps are in the library');
  ok(await p.evaluate(()=>[...window.__store.keys()].filter(k=>k.startsWith('config/bsi_')).every(k=>window.__store.get(k).d.length<=150000)),'pictures are stored in chunks');
  await put(pack([map('Farm',{ter:['W']})]));ok((await lib()).length===2&&await p.evaluate(()=>Object.values(S.bmLib).find(m=>m.name==='Farm').ter[0]==='W'),'the same name is replaced, not doubled');
  await put(pack(Array.from({length:11},(_,i)=>map('Extra '+i))));ok((await lib()).length===2,'a pack that does not fit is refused whole');
  // use one
  await p.evaluate(async()=>{await bmSceneUse(Object.keys(S.bmLib).find(k=>S.bmLib[k].name==='Ruins'));});await W(p,900);
  const c=await p.evaluate(()=>{const c=bmCfg();return {n:c.name,cols:c.cols,rows:c.rows,src:!!c.src,tq:c.tq,ter:c.ter,wall:bmWalls(c).has('0,0'),mk:Object.values(c.mk)[0]};});
  ok(c.n==='Ruins'&&c.cols===10&&c.rows===6&&c.src,'using it brings the picture and the grid');
  ok(c.wall&&c.ter[2]==='..D..'&&c.mk.k==='start'&&!c.mk.vis,'walls and hidden markers come along, unknown terrain does not');
  ok(await p.locator('#bmmap .bmter').count()===0,'the terrain is not drawn over the picture');
  await p.evaluate(()=>{S.ui.bm.tool='paint';render();});await W(p,300);ok(await p.locator('#bmmap .bmter').count()===1,'but it is while the GM paints');
  await p.evaluate(()=>{S.ui.bm.tool='';render();});
  await p.evaluate(async()=>{await bmLive(true);});await W(p,700);
  const pub=await p.evaluate(()=>window.__store.get('meta/bmap'));
  ok(pub.tq===true&&pub.ter[0].startsWith('BB')&&!Object.keys(pub.mk).length,'the players get the walls and the setting, not the hidden markers');
  await p.getByRole('checkbox',{name:/picture already shows the terrain/}).uncheck();await W(p,500);
  ok(await p.locator('#bmmap .bmter').count()===1&&await p.evaluate(()=>window.__store.get('meta/bmap').tq)===false,'the setting can be turned off');
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  console.log(fails?'FAILED '+fails:'ok');process.exit(fails?1:0);
})();
