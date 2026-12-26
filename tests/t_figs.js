/* Clearer battle pictures: trimmed artwork, cut-outs on coloured bases (Update 112). Pictures are served by the test, not the network. */
const zlib=require('zlib');
const {open}=require('./lib');const seedB=require('./bmseed');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||350);
/* an n × n clear PNG with one solid box */
function png(n,[x0,y0,x1,y1],rgb){
  const crc=b=>{let c=~0;for(const v of b){c^=v;for(let k=0;k<8;k++)c=c&1?(c>>>1)^0xEDB88320:c>>>1;}return ~c>>>0;};
  const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c]);};
  const h=Buffer.alloc(13);h.writeUInt32BE(n,0);h.writeUInt32BE(n,4);h[8]=8;h[9]=6;
  const r=Buffer.alloc(n*(n*4+1));
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*(n*4+1)+1+x*4;r[i]=rgb[0];r[i+1]=rgb[1];r[i+2]=rgb[2];r[i+3]=255;}
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',h),ch('IDAT',zlib.deflateSync(r)),ch('IEND',Buffer.alloc(0))]);
}
const ART=png(512,[100,200,300,500],[200,60,60]),SPR=png(80,[30,30,50,60],[60,60,200]);
const seedFn=S=>{seedB(S);const g=S['gm/battle'].foes,c=S['meta/battle'].c;
  g.cF1.sh={hp:1,pic:1};g.cF2.sh={hp:0};g.cF2.pn='Foe B';
  c.cF1.pub={n:'Ponyta',sp:'Ponyta',pic:1,hp:{p:1},ty:[]};c.cF2.pub={n:'Foe B',hp:null,ty:[]};
  S['meta/bmap']={on:true,v:5,w:1000,h:750,blank:true,n:0,gx:50,ox:0,oy:0,grid:true,th:'grass',f:{cF1:{x:12,y:4,s:1},cF2:{x:11,y:11,s:1}}};S['gm/bmap'].live=true;return S;};
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'overview',seedFn});
  const asked=[];let art=true;
  await p.context().route('https://raw.githubusercontent.com/**',r=>{
    const u=r.request().url();asked.push(u);
    const home=u.includes('/other/home/');
    if(home&&(!art||/\/129\.png$/.test(u)))return r.fulfill({status:404,headers:{'access-control-allow-origin':'*','cache-control':'no-store'},body:''});
    return r.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':'*','cache-control':'no-store'},body:home?ART:SPR});
  });
  const go=()=>p.evaluate(()=>{figCache.clear();SPR_BAD.clear();S.tab='battle';S.ui.bt.view='map';render();});
  const tok=id=>p.evaluate(id=>{const e=document.querySelector('#bmmap [data-bmt="'+id+'"]'),i=e.querySelector('.bmt-pic img'),r=e.getBoundingClientRect(),q=i&&i.getBoundingClientRect();
    return {cut:e.classList.contains('cut'),fig:!!i&&i.classList.contains('fig'),pix:!!i&&i.classList.contains('pix'),nw:i&&i.naturalWidth,nh:i&&i.naturalHeight,rel:q&&q.height/r.height,base:getComputedStyle(e.querySelector('.bmt-pic'),'::before').borderTopColor};},id);
  await go();await W(p,1200);
  let t=await tok('cA1');
  ok(t.cut&&t.fig&&!t.pix&&t.nw===100&&t.nh===150,'artwork is used, shrunk and trimmed to the Pokémon ('+t.nw+' × '+t.nh+')');
  ok(t.rel>1.1&&t.rel<1.2,'and stands a little taller than its square');
  t=await tok('cA2');ok(t.cut&&t.fig&&t.pix&&t.nw===20&&t.nh===30,'no artwork: the old sprite, trimmed too');
  t=await tok('cF1');ok(t.cut&&t.fig,'a foe gets one as well');
  const col=await p.evaluate(()=>['cA2','cF1'].map(id=>getComputedStyle(document.querySelector('[data-bmt="'+id+'"]')).getPropertyValue('--ring').trim()));
  ok(col[0]==='#2F6FE0'&&col[0]!==col[1],'the party’s base is blue, a foe’s is not ('+col.join(', ')+')');
  ok(!await p.evaluate(()=>document.querySelector('[data-bmt="tr_u1"]').classList.contains('cut')),'a trainer keeps the frame');
  const n=asked.length;await p.evaluate(()=>{render();render();});await W(p);
  ok(asked.length===n&&(await tok('cA1')).fig,'a redraw loads nothing again');
  const ys=await p.evaluate(()=>[...document.querySelectorAll('#bmmap .bmt:not(.rider)')].map(e=>parseFloat(e.style.top)+parseFloat(e.style.height)));
  ok(ys.every((y,i)=>!i||y>=ys[i-1]),'drawn back to front');
  const z=await p.evaluate(()=>{const e=document.querySelector('[data-bmt="cF1"]'),g=s=>+getComputedStyle(e.querySelector(s)).zIndex;return [getComputedStyle(e).zIndex,g('.bmt-hp')>g('.bmt-pic')];});
  ok(z[0]==='auto'&&z[1],'a neighbour’s picture can’t cover a health bar');
  await p.locator('#bmmap [data-bmt="cA2"]').click();await W(p);
  ok(await p.evaluate(()=>S.ui.bm.sel==='cA2'),'clicking a token still selects it');
  await p.evaluate(()=>{S.ui.bt.view='order';render();});await W(p);
  ok(await p.locator('.brow .spr.bs img.fig').count()===4,'the turn order uses the same pictures');
  await p.evaluate(()=>{location.hash='mapwin';});await W(p,2500);
  ok(await p.locator('#bmwtrk img.fig').count()===3,'so does the tracker, and a hidden foe has none');
  ok(!await p.evaluate(()=>document.querySelector('#bmmap [data-bmt="cF2"]').matches('.cut')||/Chinchou|\/170\.png/.test(document.querySelector('.bmwin').innerHTML)),'nothing gives the hidden foe away');
  await p.evaluate(()=>{location.hash='';});await W(p,800);
  art=false;await p.reload();await W(p,2500);await go();await W(p,1200);
  t=await tok('cA1');ok(t.cut&&t.fig&&t.pix,'artwork site trouble: sprites still show');
  await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=40;c.getContext('2d').fillRect(0,0,40,40);S.pokemon.u1.p1.img=c.toDataURL('image/jpeg');render();});await W(p);
  const own=await p.evaluate(()=>{const e=document.querySelector('#bmmap [data-bmt="cA1"]');return [e.classList.contains('cut'),!!e.querySelector('img.pimg')];});
  ok(!own[0]&&own[1],'an uploaded picture keeps the round frame');
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
