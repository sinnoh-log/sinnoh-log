/* Battle map, Update 76: light and darkness, lamp markers, terrain stages, themed blank grids, and saving them with a map.
   Uses the same seed as t_bmap75 (bmseed.js). */
const {open}=require('./lib');
const seedB=require('./bmseed');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||300);
(async()=>{
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle',seedFn:S=>seedB(S)});
  await p.evaluate(()=>{S.ui.bt.view='map';S.ui.bm.setup=true;render();});await W(p,600);

  /* ----- light ----- */
  ok(await p.evaluate(()=>/Light/.test(document.querySelector('.bmsetup').innerText)&&!!document.querySelector('[data-act="bm_lt"][data-v="k"]')),'Settings has Light: Bright, Dim, Dark, Follow the time of day');
  ok(await p.evaluate(()=>bmG().fg!==true),'fog of war starts off');
  await click(p,{act:'bm_lt',v:'k'});await W(p);
  ok(await p.evaluate(()=>bmG().lt==='k'&&bmG().fg===true),'choosing Dark turns fog of war on');
  const seen=await p.evaluate(()=>{
    const cnt=()=>{S.bmFogC=null;return bmFogEff(bmCfg()).rows.join('').split('').filter(c=>c==='v').length;};
    const o={};
    edit('bg','bmap','lt','b');o.b=cnt();edit('bg','bmap','lt','d');o.d=cnt();edit('bg','bmap','lt','k');o.k=cnt();
    o.src=bmLightSources(bmCfg()).map(l=>l.cid+':'+l.r).sort();
    edit('bg','bmap','ltt',true);o.kt=cnt();
    S.ui.bm.mk='lamp';bmMkAdd(3,12);o.kl=cnt();
    o.lamp=bmMkList(bmCfg()).find(m=>m.k==='lamp');
    return o;});
  ok(seen.b>seen.d&&seen.d>seen.k&&seen.k>0,'the players see less in the dim and less again in the dark ('+seen.b+' > '+seen.d+' > '+seen.k+' squares)');
  ok(JSON.stringify(seen.src)==='["cF1:3","cF2:4"]','Ponyta (Firestarter) lights 3 squares, Chinchou (Glow) 4');
  ok(seen.kt>seen.k,'Each trainer carries a light: more squares seen ('+seen.kt+')');
  ok(seen.kl>seen.kt&&seen.lamp&&seen.lamp.r===4,'a Lamp marker lights 4 squares round it, even hidden ('+seen.kl+')');
  await p.evaluate(()=>{S.ui.bm.msel=Object.keys(bmG().mk)[0];render();});await W(p);
  ok(await p.evaluate(()=>!!document.querySelector('.bminfo input[data-b="bg|bmap|mk.'+S.ui.bm.msel+'.r"]')),'a selected lamp has a Light (squares) box');
  ok(await p.evaluate(()=>!!document.querySelector('.bmlt circle')),'the lights glow on the map');
  /* follow the time of day: night is dim */
  const tod=await p.evaluate(()=>{edit('bg','bmap','lt','t');const o={};S.cond=Object.assign({},S.cond,{t:'day'});o.day=bmLtNow(bmCfg());S.cond.t='night';o.night=bmLtNow(bmCfg());return o;});
  ok(tod.day==='b'&&tod.night==='d','Follow the time of day: bright by day, dim at night');
  await p.evaluate(()=>{edit('bg','bmap','lt','b');render();});

  /* ----- terrain stages ----- */
  await click(p,{act:'bm_tool',tool:'paint'});await W(p);
  ok(await p.evaluate(()=>/Terrain stages/.test(document.querySelector('.bmopts').innerText)),'Paint terrain has Terrain stages');
  const st=await p.evaluate(()=>{
    S.ui.bm.stn='Dry';bmStageSave(false);
    edit('bg','bmap','ter',bmCfg().ter.map(r=>r.replace(/\./g,'W')));
    S.ui.bm.stn='Flooded';bmStageSave(false);
    const L=bmStages(bmCfg());
    return {names:L.map(s=>s.n),ids:L.map(s=>s.id),cur:bmCfg().stc};});
  ok(st.names.join(',')==='Dry,Flooded'&&st.ids[0]!==st.ids[1]&&st.cur===st.ids[1],'two stages saved, in order; the last one is on the map');
  const wet=()=>p.evaluate(()=>bmCfg().ter.join('').split('W').length-1);
  const nWet=await wet();
  await click(p,{act:'bm_stuse',id:st.ids[0]});await W(p);
  const nDry=await wet();
  ok(nDry<nWet&&await p.evaluate(id=>bmCfg().stc===id,st.ids[0]),'Use this stage puts the Dry terrain back ('+nDry+' water squares, from '+nWet+')');
  ok(await p.evaluate(()=>/Dry → Flooded/.test(document.querySelector('.bmtools').innerText)),'the tools row has a quick "Dry → Flooded ▸" button');
  await click(p,{act:'bm_stnext'});await W(p);
  ok(await wet()===nWet,'it switches to the next stage');
  await click(p,{act:'bm_undo'});await W(p);
  ok(await wet()===nDry,'Undo switches back');
  await p.evaluate(()=>{const r=bmCfg().ter.slice();r[0]='BBBB'+r[0].slice(4);edit('bg','bmap','ter',r);render();});await W(p);
  ok(await p.evaluate(()=>/Painted over since/.test(document.querySelector('.bmstages').innerText)&&!!document.querySelector('[data-act="bm_stupd"]')),'painting over a stage says so and offers to save it into the stage');
  await click(p,{act:'bm_stupd'});await W(p);
  ok(await p.evaluate(id=>(bmCfg().st[id].ter[0]||'').indexOf('BBBB')===0,st.ids[0]),'Save the painted terrain into “Dry”');
  await click(p,{act:'bm_stdel',id:st.ids[1]});await click(p,{act:'bm_stdel',id:st.ids[1]});await W(p);
  ok(await p.evaluate(()=>bmStages(bmCfg()).length)===1,'Delete takes two taps');

  /* ----- themed blank grids ----- */
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.bmbg.blank')).backgroundImage.indexOf('data:image/svg')>=0),'the seeded blank grid is grass, drawn by the page');
  ok(await p.evaluate(()=>!!document.querySelector('select[data-b="bg|bmap|th"]')&&!!document.querySelector('select[data-u="bm.th"]')),'Settings can change this grid’s look, and choose the look of a new one');
  await p.evaluate(()=>{edit('bg','bmap','th','gym');render();});await W(p);
  ok(await p.evaluate(()=>!!document.querySelector('.bmthm circle')),'a gym floor gets its battle lines and centre circle');
  await p.evaluate(()=>{S.ui.bm.cols='12';S.ui.bm.rows='8';S.ui.bm.th='snow';});
  await click(p,{act:'bm_blank'});await W(p,800);
  ok(await p.evaluate(()=>bmG().th==='snow'&&bmG().name==='Snow'&&bmCfg().cols===12),'a new blank grid takes the chosen look and is named after it');

  /* ----- a tool left on does not swallow the tap that places a token (fix after Update 76) ----- */
  for(const tool of ['hz','paint','mark']){
    await p.evaluate(()=>{edit('bg','bmap','f',{});edit('bg','bmap','mk',{});S.ui.bm.sel='';S.ui.bm.setup=false;render();});await W(p);
    await click(p,{act:'bm_tool',tool});await W(p);
    await p.click('.bmtray [data-cid="cF1"]');await W(p);
    const st=await p.evaluate(()=>({tool:S.ui.bm.tool,sel:S.ui.bm.sel,say:(document.getElementById('savestate')||{}).textContent||''}));
    await p.evaluate(()=>document.getElementById('bmmap').scrollIntoView({block:'center'}));await W(p,200);
    const bx=await p.evaluate(()=>{const r=document.getElementById('bmmap').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};});
    await p.mouse.click(bx.x+bx.w*0.3,bx.y+bx.h*0.3);await W(p);
    const after=await p.evaluate(()=>({f:(bmG().f||{}).cF1||null,mk:Object.keys(bmG().mk||{}).length,hz:(bmCfg().hz||[]).join('').replace(/\./g,'').length}));
    ok(st.tool===''&&st.sel==='cF1'&&/is off now/.test(st.say),'with '+tool+' on, picking a foe from “Not on the map yet” turns the tool off and says so ("'+st.say+'")');
    ok(!!after.f&&!after.mk&&!after.hz,'and the next tap puts the foe on the map ('+JSON.stringify(after)+')');
  }

  /* ----- the library keeps light, stages and the look -----
     (the library needs the standalone build's sign-in, which the test page does not have, so this checks the code that copies them) */
  const src=require('fs').readFileSync(require('path').join(__dirname,'..','js','08-battlemap.js'),'utf8');
  const saveTxt=src.slice(src.indexOf('async function bmSceneSave'),src.indexOf('async function bmSceneUse'));
  const useTxt=src.slice(src.indexOf('async function bmSceneUse'),src.indexOf('async function bmSceneDel'));
  ok(['lt:','ltt:','th:','st:','stc:'].every(k=>saveTxt.indexOf(k)>=0),'Save to the library copies the light, the look and the stages');
  ok(['lt:','ltt:','th:','st:','stc:','hz:[]'].every(k=>useTxt.indexOf(k)>=0),'Use this map brings them back, with no hazards');
  ok(!errs.length,'no page errors ('+errs.join(' | ')+')');
  await b.close();

  /* ----- a player in the dark ----- */
  ({b,p,errs}=await open({admin:false,uid:'u1',tab:'battle',seedFn:S=>{seedB(S);
    S['meta/bmap']={on:true,v:5,w:1000,h:750,blank:true,gx:50,ox:0,oy:0,grid:true,name:'Cave',f:{},tn:{},ter:[],wt:true,mk:{l1:{x:4,y:4,k:'lamp',l:'',r:3}},tp:{},fg:true,fr:['','','..vvv','..vvv','..vvv'],hz:[],th:'cave',lt:'k'};
    delete S['gm/bmap'];delete S['gm/battle'];return S;}}));
  await p.evaluate(()=>{S.ui.bt.view='map';render();});await W(p,800);
  const pl=await p.evaluate(()=>({fog:!!document.querySelector('.bmfog .fg-hid rect'),glow:!!document.querySelector('.bmlt circle'),light:!!document.querySelector('[data-act="bm_lt"]'),cave:getComputedStyle(document.querySelector('.bmbg.blank')).backgroundImage.indexOf('data:image/svg')>=0}));
  ok(pl.fog&&pl.glow&&pl.cave,'a player sees the dark, the lamp’s glow and the cave floor');
  ok(!pl.light,'and no light controls');
  ok(!errs.length,'no page errors for the player ('+errs.join(' | ')+')');
  await b.close();
  console.log(fails?'FAILED '+fails:'ALL PASSED');
  process.exit(fails?1:0);
})();
