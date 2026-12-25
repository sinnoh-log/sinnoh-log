'use strict';
/* Sinnoh Trainer Log · 08b-battlemap-more. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Battle map, part four (Update 75): skills and movement, movement per turn, riders and mounts, hazards from moves ----------
   Where the new things live (all in documents the existing rules already cover, so there is no rules change):
     where a token stands (bpos on a Pokémon's or a trainer's sheet, f.<cid> and tn.<id> in gm/bmap) gains
       tm    {k, n, hz}  this turn's movement: k says which turn it was (battle, round, whose turn), n the squares used,
                          hz the hazards it set off on the way
       ride  (trainers only) the token of the Pokémon they are riding; while it is set, they stand where it stands
     gm/bmap   gains  hz (hazards, one string per row: s Spikes, t Toxic Spikes, w Sticky Web, r Stealth Rock; lower case is set by
                      the party and hurts the foes, upper case is set by the foes and hurts the party) and hzs (show them to the players)
     meta/bmap gains  hz (what the GM shows, outside the fog) and, for an NPC trainer, r (the foe they ride)
   Part five (Update 76) adds light, terrain stages, themed blank grids and the GM's undo: see further down. */
S.ui.bm=Object.assign({hzk:'s',hzs:'f',hzz:1,tcv:'s',stn:''},S.ui.bm);
S.bmUndo=S.bmUndo||[];

/* ===== skills: what a token's skills do to its movement =====
   The handbook gives every species its skills (Swimmer, Flight, Hover, Flopper, Sinker…). A Pokémon's are on its sheet (Skills),
   a foe's come from its species. Trainers have none: they walk and they can swim, slowly. */
function bmSkillSet(t){
  const s=new Set();
  if(!t||!t.v)return s;
  const txt=t.side==='a'?String((t.v.m&&t.v.m.skills)||''):t.side==='f'?String((t.v.f&&t.v.f.sk)||''):'';
  txt.split(',').forEach(p=>{const k=String(p).split('(')[0].replace(/\[.*$/,'').trim().toLowerCase().replace(/[^a-z]/g,'');if(k)s.add(k);});
  return s;
}
function bmMoveKind(t){
  const s=bmSkillSet(t),fly=s.has('flight'),hov=s.has('hover'),air=fly||hov,swim=s.has('swimmer');
  return {s,fly,hov,air,swim,sink:!air&&!swim&&s.has('sinker'),flop:s.has('flopper')};
}
/* what is under a token's whole body at (x,y) */
function bmFootTer(cfg,fp,x,y){
  const o={w:false,d:false,land:false};
  for(let a=0;a<fp;a++)for(let b=0;b<fp;b++){const c=bmTerAt(cfg,x+a,y+b);if(c==='W')o.w=true;else{o.land=true;if(c==='D')o.d=true;}}
  return o;
}
/* the cost of stepping onto (x,y): 1, 2 for special terrain, 0 when it cannot go there at all.
   Rough ground costs two squares; water costs two for anyone who cannot swim; dry land costs two for a Flopper;
   Flight and Hover pass over both; a Sinker cannot go into water. Walls are checked separately. */
function bmStepCost(cfg,t,mk,x,y){
  if(mk.air)return 1;
  const f=bmFootTer(cfg,t.fp,x,y);
  if(f.w&&mk.sink)return 0;
  let c=1;
  if(f.w&&!mk.swim)c=2;
  if(f.d)c=2;
  if(mk.flop&&f.land)c=2;
  return c;
}
/* the cheapest cost to every square a token could reach from (fx,fy) within n squares of movement (a bucket queue: steps cost 1 or 2) */
function bmCostMap(cfg,t,fx,fy,n){
  const walls=bmWallsOn(cfg),mk=bmMoveKind(t),cost=new Map(),B=[[[fx,fy]]];
  cost.set(fx+','+fy,0);
  for(let c=0;c<=n;c++){
    const L=B[c];
    if(!L)continue;
    for(let i=0;i<L.length;i++){
      const x=L[i][0],y=L[i][1];
      if(cost.get(x+','+y)!==c)continue;
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
        if(!dx&&!dy)continue;
        const nx=x+dx,ny=y+dy;
        if(nx<0||ny<0||nx+t.fp>cfg.cols||ny+t.fp>cfg.rows)continue;
        if(walls&&!bmStepOk(cfg,t.fp,x,y,nx,ny))continue;
        const sc=bmStepCost(cfg,t,mk,nx,ny);
        if(!sc)continue;
        const nc=c+sc;
        if(nc>n)continue;
        const k=nx+','+ny,o=cost.get(k);
        if(o==null||nc<o){cost.set(k,nc);(B[nc]||(B[nc]=[])).push([nx,ny]);}
      }
    }
  }
  return cost;
}
/* how many squares of movement a move from one square to another used: the cheapest way round, or the straight count if there is none */
function bmPathCost(cfg,t,from,to){
  const ch=Math.max(Math.abs(to.x-from.x),Math.abs(to.y-from.y));
  if(!ch)return 0;
  const c=bmCostMap(cfg,t,from.x,from.y,Math.min(2*ch+2,400)).get(to.x+','+to.y);
  return c==null?ch:c;
}
/* the squares a straight move passes over, one step at a time, not counting where it started */
function bmLinePath(from,to){
  const out=[],n=Math.max(Math.abs(to.x-from.x),Math.abs(to.y-from.y));
  for(let i=1;i<=n;i++)out.push([from.x+bmRs((to.x-from.x)*i/n),from.y+bmRs((to.y-from.y)*i/n)]);
  return out;
}
/* one line for under the map: how this token's skills change where it can go */
function bmMoveKindText(t){
  if(t.side==='t'||t.side==='n')return 'Water and rough ground cost two squares each.';
  const mk=bmMoveKind(t),out=[];
  if(mk.fly)out.push('Flight: water and rough ground cost nothing extra');
  else if(mk.hov)out.push('Hover: water and rough ground cost nothing extra');
  else{
    if(mk.swim)out.push('Swimmer: water costs nothing extra');
    else if(mk.sink)out.push('Sinker: it cannot go into water');
    else out.push('Water costs two squares');
    if(mk.flop)out.push('Flopper: dry land costs two squares');
    out.push('rough ground costs two');
  }
  return out.join('; ')+'.';
}

/* ===== movement per turn =====
   On a token's own turn, every move it makes is counted against its movement. The count belongs to that turn only: the next turn
   starts again at nothing. Moving it at any other time (the GM tidying up) is not counted. */
function bmTurnKey(){
  const b=BT();
  return b.on&&b.turn?(num(b.bid)||0)+'|'+(num(b.round)||1)+'|'+b.turn:'';
}
function bmActing(t){
  const b=BT();
  if(!b.on||!b.turn||!t)return false;
  if(b.turn===t.cid)return true;
  if(t.side==='t'){const c=btC(b.turn);return !!c&&c.s==='t'&&'tr_'+c.u===t.cid;}
  if(t.side==='n')return b.turn===ntTrCid(t.cid.slice(3));
  return false;
}
const bmTmNow=t=>{const k=bmTurnKey();return t&&t.tm&&k&&t.tm.k===k?t.tm:null;};
const bmUsed=t=>{const m=bmTmNow(t);return m?Math.max(0,num(m.n)):0;};
/* its movement for this turn: worked out where it stood when it first moved this turn (Swift Swim in water counts from there) */
function bmAllow(t,cfg){
  const u=S.ui.bm,m=bmTmNow(t);
  return (m&&m.b!=null?Math.max(1,num(m.b)):bmMoveSq(t,cfg))+(u.dash&&u.sel===t.cid?6:0);
}
/* what the pill and the turn bar say, e.g. "moved 4 of 7 squares" */
function bmUsedText(t,cfg){
  const used=bmUsed(t),al=bmAllow(t,cfg);
  return 'moved '+used+' of '+al+(al===1?' square':' squares')+(used>al?', '+(used-al)+' over':'');
}

/* ===== riders and mounts =====
   A trainer can climb onto a Large or bigger Pokémon standing next to them: a Large one carries one rider, a Huge one three,
   a Gigantic one four. While they ride they stand where it stands, and they move when it moves. A player rides any of the party's
   Pokémon; the GM can put anyone on anything. */
const BM_CAP={2:1,3:3,4:4};
const bmCap=fp=>BM_CAP[Math.min(4,fp)]||0;
/* called at the end of bmTokens: put every rider where their mount is, or off the map if the mount is not there */
function bmRideResolve(out){
  out.forEach(t=>{
    if(!t.ride)return;
    const m=out.find(k=>k.cid===t.ride);
    if(m&&m.placed&&m.fp>=2&&!m.ride){t.x=m.x;t.y=m.y;t.placed=true;t.riding=m.cid;if(!m.vis)t.vis=false;}
    else{t.placed=false;t.riding='';}
  });
}
const bmRidersOf=(toks,mcid)=>toks.filter(k=>k.riding===mcid);
const bmNext=(a,b)=>!(b.x>a.x+a.fp||b.x+b.fp<a.x||b.y>a.y+a.fp||b.y+b.fp<a.y);
/* the Pokémon a trainer token could climb onto from where it stands */
function bmMountsFor(cfg,toks,r){
  const gm=cfg.adm;
  if(!r||(r.side!=='t'&&r.side!=='n')||!r.mine||!r.placed||r.riding)return [];
  return toks.filter(m=>m.placed&&!m.riding&&m.fp>=2&&!m.v.down&&(m.vis||gm)&&(gm||m.side==='a')&&bmRidersOf(toks,m.cid).length<bmCap(m.fp)&&(gm||bmNext(r,m)));
}
function bmMount(rcid,mcid){
  const cfg=bmCfg();
  if(!cfg)return;
  const toks=bmTokens(cfg),r=toks.find(k=>k.cid===rcid),m=toks.find(k=>k.cid===mcid);
  if(!r||!m||!bmMountsFor(cfg,toks,r).some(k=>k.cid===mcid)){toast('It cannot climb on from here.');return;}
  const snaps=[bmPosSnap(r)];
  if(r.side==='t')edit('t',rcid.slice(3),'bpos',{v:cfg.v,x:m.x,y:m.y,ride:mcid});
  else{const id=rcid.slice(3),old=(bmG().tn||{})[id]||{};edit('bg','bmap','tn.'+id,{x:m.x,y:m.y,vis:num(old.vis)>0?1:0,ride:mcid});bmSync();}
  bmUndoPush(r.v.name+' climbs on '+m.v.name,snaps);
  bmFogSoon();
  toast(r.v.name+' is riding '+m.v.name+'.',true);
}
/* off again, onto the first free square beside the mount (dry land first) */
function bmDismount(rcid){
  const cfg=bmCfg();
  if(!cfg)return;
  const toks=bmTokens(cfg),r=toks.find(k=>k.cid===rcid);
  if(!r||!r.mine||!r.riding)return;
  const m=toks.find(k=>k.cid===r.riding);
  if(!m)return;
  const taken=new Set();
  toks.forEach(k=>{if(k.placed&&!k.riding&&k.cid!==m.cid)for(let a=0;a<k.fp;a++)for(let b=0;b<k.fp;b++)taken.add((k.x+a)+','+(k.y+b));});
  const ring=[];
  for(let y=m.y-1;y<=m.y+m.fp;y++)for(let x=m.x-1;x<=m.x+m.fp;x++){
    if(x>=m.x&&x<m.x+m.fp&&y>=m.y&&y<m.y+m.fp)continue;
    if(x<0||y<0||x>=cfg.cols||y>=cfg.rows||taken.has(x+','+y))continue;
    if(bmHasWalls(cfg)&&bmWalls(cfg).has(x+','+y))continue;
    ring.push([x,y,bmTerAt(cfg,x,y)==='W'?1:0]);
  }
  ring.sort((a,b)=>a[2]-b[2]);
  if(!ring.length){toast('There is no free square next to '+m.v.name+'.');return;}
  const snaps=[bmPosSnap(r)],x=ring[0][0],y=ring[0][1];
  if(r.side==='t')edit('t',rcid.slice(3),'bpos',{v:cfg.v,x,y});
  else{const id=rcid.slice(3),old=(bmG().tn||{})[id]||{};edit('bg','bmap','tn.'+id,{x,y,vis:num(old.vis)>0?1:0});bmSync();}
  bmUndoPush(r.v.name+' gets off '+m.v.name,snaps);
  bmFogSoon();
  toast(r.v.name+' got off '+m.v.name+'.',true);
}
/* a rider is drawn as a small picture on the corner of the Pokémon they ride */
function bmRiderEl(cfg,r,i){
  const u=S.ui.bm,sel=u.sel===r.cid,s=0.9;
  const cls=['bmt','rider',r.side==='t'?'ally tr':'foe tr',r.vis?'':'hid',sel?'sel':'',r.mine?'mine':''].filter(Boolean).join(' ');
  const pic=r.side==='t'?pimg((r.v.tr&&r.v.tr.img)||'',r.v.name,'thumb'):ntPicFor(r.cid.slice(3),r.v.name);
  const x=cfg.ox+(r.x+i*0.72)*cfg.gx-cfg.gx*0.2,y=cfg.oy+r.y*cfg.gx-cfg.gx*0.25;
  return h`<button type="button" class="${cls}" data-bmt="${r.cid}" data-act="bm_sel" data-cid="${r.cid}" aria-pressed="${String(sel)}" aria-label="${r.v.name}, riding${r.vis?'':', hidden from players'}" title="${r.v.name} (riding)" style="left:${bmPct(x,cfg.w)};top:${bmPct(y,cfg.h)};width:${bmPct(s*cfg.gx,cfg.w)};height:${bmPct(s*cfg.gx,cfg.h)};--c:${(cfg.gx/cfg.w*100).toFixed(4)}cqw"><span class="bmt-pic">${pic}</span><span class="bmt-nm">${bmShort(r.v.name)}</span></button>`;
}
function bmRiderEls(cfg,toks,gm){
  const out=[];
  toks.forEach(m=>{const rs=bmRidersOf(toks,m.cid).filter(r=>r.vis||gm);rs.forEach((r,i)=>out.push(bmRiderEl(cfg,r,i)));});
  return out;
}

/* ===== hazards from moves =====
   Spikes, Toxic Spikes and Sticky Web cover squares; Stealth Rock is single rocks. A hazard hurts the side that did not set it, and
   only on that side's own turn (the handbook: "Enemies who move through or onto the Hazard on their turn"). Pokémon with Flight or
   Hover pass over Spikes, Toxic Spikes and Sticky Web, as in the games; Stealth Rock still gets them. */
const BM_HZ=[['s','Spikes','Spikes','Enemies who move through or onto it on their turn make a Defense check (15) or lose 2d8 HP.'],
  ['t','Toxic Spikes','Toxic Spikes','Enemies who move through or onto it are Poisoned; if they are already Poisoned, they become Toxified.'],
  ['w','Sticky Web','Sticky Web','Enemies who move through or onto it get Speed▼ and must stop moving that action unless they pass an Attack check (15).'],
  ['r','Stealth Rock','Stealth Rock','When an enemy moves next to a rock, the rock breaks and deals 2d8 Physical Melee Rock-type damage to them. A rock has 5 HP.']];
const BM_HZK={};BM_HZ.forEach(z=>{BM_HZK[z[0]]=z;});
const bmHzOf=ch=>BM_HZK[String(ch||'').toLowerCase()]||null;
const bmHzBy=ch=>ch&&ch===ch.toUpperCase()?'f':'a';
/* the handbook's own words for the move, when the handbook is loaded */
function bmHzText(k){
  const z=BM_HZK[k];
  if(!z)return '';
  const def=typeof pxMove==='function'?pxMove(z[2]):null;
  return def&&def.x?String(def.x):z[3];
}
function bmHzAt(cfg,x,y){return (cfg.hz[y]||'')[x]||'.';}
/* which side a token fights on: the party (their Pokémon, trainers, allies) or the foes */
const bmTeam=t=>t.side==='a'||t.side==='t'||(t.side==='f'&&t.al)?'a':'f';
const bmHzHurts=(ch,t)=>{const z=bmHzOf(ch);return !!z&&bmHzBy(ch)!==bmTeam(t);};
/* the hazards a token sets off by moving along a path (the squares it enters, in order), and where Sticky Web stops it */
function bmHzHits(cfg,t,path){
  const out=[],seen=new Set(),air=bmMoveKind(t).air;
  let stop=-1;
  if(!cfg.hz.length)return {hits:out,stop};
  path.forEach((p,i)=>{
    if(stop>=0)return;
    const x=p[0],y=p[1];
    for(let a=0;a<t.fp;a++)for(let b=0;b<t.fp;b++){
      const ch=bmHzAt(cfg,x+a,y+b),z=bmHzOf(ch);
      if(!z||z[0]==='r'||air||!bmHzHurts(ch,t))continue;
      const key=z[0];
      if(!seen.has(key)){seen.add(key);out.push({k:z[0],x:x+a,y:y+b});}
      if(z[0]==='w'&&stop<0)stop=i;
    }
    for(let yy=y-1;yy<=y+t.fp;yy++)for(let xx=x-1;xx<=x+t.fp;xx++){
      const ch=bmHzAt(cfg,xx,yy);
      if(String(ch).toLowerCase()!=='r'||!bmHzHurts(ch,t))continue;
      const key='r'+xx+','+yy;
      if(!seen.has(key)){seen.add(key);out.push({k:'r',x:xx,y:yy});}
    }
  });
  return {hits:out,stop};
}
function bmHzHitText(name,hits){
  return name+' set off '+hits.map(x=>BM_HZK[x.k][1]).filter((v,i,a)=>a.indexOf(v)===i).join(' and ')+'.';
}
/* what is under a token right now, for the line under the map */
function bmHzUnder(cfg,t){
  const seen=[];
  for(let a=0;a<t.fp;a++)for(let b=0;b<t.fp;b++){const ch=bmHzAt(cfg,t.x+a,t.y+b),z=bmHzOf(ch);if(z){const s=z[1]+' (set by the '+(bmHzBy(ch)==='a'?'party':'foes')+')';if(seen.indexOf(s)<0)seen.push(s);}}
  return seen;
}
function bmHzDefs(cfg){
  const g=cfg.gx,f=n=>+(g*n).toFixed(3),sw=f(0.05);
  const p=(id,inner)=>'<pattern id="bmh'+id+'" patternUnits="userSpaceOnUse" x="'+cfg.ox+'" y="'+cfg.oy+'" width="'+g+'" height="'+g+'">'+inner+'</pattern>';
  const tint=up=>'<rect x="'+f(.04)+'" y="'+f(.04)+'" width="'+f(.92)+'" height="'+f(.92)+'" fill="none" stroke="'+(up?'#e5483a':'#2f80ed')+'" stroke-width="'+f(.07)+'" stroke-dasharray="'+f(.18)+' '+f(.1)+'" rx="'+f(.08)+'"/>';
  const spike=(cx,cy,s,col)=>'<path d="M'+f(cx-s)+' '+f(cy+s*.7)+'L'+f(cx)+' '+f(cy-s)+'L'+f(cx+s)+' '+f(cy+s*.7)+'Z" fill="'+col+'" stroke="#1d1d1d" stroke-width="'+sw+'" stroke-linejoin="round"/>';
  const spikes=col=>spike(.3,.32,.13,col)+spike(.7,.3,.13,col)+spike(.5,.7,.14,col)+spike(.22,.75,.1,col)+spike(.8,.72,.1,col);
  const web='<g fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="'+sw+'"><path d="M'+f(.5)+' '+f(.05)+'V'+f(.95)+'M'+f(.05)+' '+f(.5)+'H'+f(.95)+'M'+f(.15)+' '+f(.15)+'L'+f(.85)+' '+f(.85)+'M'+f(.85)+' '+f(.15)+'L'+f(.15)+' '+f(.85)+'"/><circle cx="'+f(.5)+'" cy="'+f(.5)+'" r="'+f(.14)+'"/><circle cx="'+f(.5)+'" cy="'+f(.5)+'" r="'+f(.28)+'"/><circle cx="'+f(.5)+'" cy="'+f(.5)+'" r="'+f(.41)+'"/></g>';
  const rock='<path d="M'+f(.22)+' '+f(.72)+'L'+f(.3)+' '+f(.34)+'L'+f(.52)+' '+f(.16)+'L'+f(.74)+' '+f(.3)+'L'+f(.8)+' '+f(.66)+'L'+f(.56)+' '+f(.84)+'Z" fill="#9c7a4a" stroke="#2b1d0c" stroke-width="'+f(.06)+'" stroke-linejoin="round"/><path d="M'+f(.38)+' '+f(.4)+'L'+f(.52)+' '+f(.3)+'L'+f(.62)+' '+f(.42)+'" fill="none" stroke="#e8d3a8" stroke-width="'+sw+'"/>';
  let s='<defs>';
  [false,true].forEach(up=>{
    const c=k=>up?k.toUpperCase():k;
    s+=p(c('s'),'<rect width="'+g+'" height="'+g+'" fill="#7a7f87" fill-opacity=".22"/>'+spikes('#c9ced6')+tint(up));
    s+=p(c('t'),'<rect width="'+g+'" height="'+g+'" fill="#8e44ad" fill-opacity=".22"/>'+spikes('#b05cd6')+tint(up));
    s+=p(c('w'),'<rect width="'+g+'" height="'+g+'" fill="#9aa5b1" fill-opacity=".28"/>'+web+tint(up));
    s+=p(c('r'),rock+tint(up));
  });
  return s+'</defs>';
}
function bmHzRuns(cfg,rows){
  let s='';
  const g=cfg.gx;
  for(let y=0;y<cfg.rows;y++){
    const r=rows[y]||'';
    let x=0;
    while(x<cfg.cols){
      const ch=r[x]||'.';
      let x2=x+1;
      while(x2<cfg.cols&&(r[x2]||'.')===ch)x2++;
      if(bmHzOf(ch))s+='<rect x="'+(cfg.ox+x*g)+'" y="'+(cfg.oy+y*g)+'" width="'+((x2-x)*g)+'" height="'+g+'" fill="url(#bmh'+ch+')"/>';
      x=x2;
    }
  }
  return s;
}
function bmHzSvg(cfg){
  if(!cfg.hz.length&&!(cfg.adm&&S.ui.bm.tool==='hz'))return '';
  return h`<svg class="bmhz" viewBox="0 0 ${cfg.w} ${cfg.h}" preserveAspectRatio="none" aria-hidden="true">${raw(bmHzDefs(cfg))}<g id="bmhzg">${raw(bmHzRuns(cfg,cfg.hz))}</g></svg>`;
}
function bmHzLegend(cfg){
  const present=new Set();
  cfg.hz.forEach(r=>{for(const ch of r)if(bmHzOf(ch))present.add(ch);});
  if(!present.size)return [];
  const g=cfg.gx;
  return [...present].sort().map(ch=>h`<li><svg class="bmswatch" viewBox="${cfg.ox} ${cfg.oy} ${g} ${g}" aria-hidden="true"><rect x="${cfg.ox}" y="${cfg.oy}" width="${g}" height="${g}" fill="url(#bmh${ch})"/></svg>${bmHzOf(ch)[1]}, set by the ${bmHzBy(ch)==='a'?'party':'foes'}</li>`);
}
/* the GM paints hazards like terrain; Stealth Rock goes down one rock at a time */
let bmHp=null;
function bmHzGrid(cfg){
  const g=[];
  for(let y=0;y<cfg.rows;y++){const r=cfg.hz[y]||'',a=[];for(let x=0;x<cfg.cols;x++)a.push(r[x]||'.');g.push(a);}
  return g;
}
function bmHzChar(){
  const u=S.ui.bm;
  if(u.hzk==='.')return '.';
  const k=BM_HZK[u.hzk]?u.hzk:'s';
  return u.hzs==='a'?k:k.toUpperCase();
}
function bmHzStamp(cfg,c){
  const d=bmHp,rock=String(d.ch).toLowerCase()==='r';
  const s=rock?1:clamp(Math.round(num(S.ui.bm.hzz))||1,1,3),lo=-Math.floor((s-1)/2);
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const xx=c.x+lo+x,yy=c.y+lo+y;
    if(xx>=0&&yy>=0&&xx<cfg.cols&&yy<cfg.rows&&d.rows[yy][xx]!==d.ch){d.rows[yy][xx]=d.ch;d.n++;}
  }
}
function bmHzDraw(){
  const cfg=bmCfg(),g=document.getElementById('bmhzg');
  if(g&&cfg&&bmHp)g.innerHTML=bmHzRuns(cfg,bmHp.rows.map(a=>a.join('')));
}
function bmHzStart(e){
  const cfg=bmCfg(),p=bmPoint(e);
  if(!cfg||!p||!cfg.adm)return;
  const c=bmCellOf(cfg,p);
  bmHp={rows:bmHzGrid(cfg),last:c,ch:bmHzChar(),n:0,old:cfg.hz.slice()};
  bmBusy=true;
  try{bmMapEl().setPointerCapture(e.pointerId);}catch(err){}
  bmHzStamp(cfg,c);bmHzDraw();
  e.preventDefault();
}
function bmHzMove(e){
  const d=bmHp,cfg=bmCfg(),p=bmPoint(e);
  if(!d||!cfg||!p)return;
  const c=bmCellOf(cfg,p);
  if(c.x===d.last.x&&c.y===d.last.y)return;
  if(String(d.ch).toLowerCase()==='r'){d.last=c;return;}   /* a rock is one tap, not a stroke */
  const steps=Math.max(Math.abs(c.x-d.last.x),Math.abs(c.y-d.last.y));
  for(let i=1;i<=steps;i++)bmHzStamp(cfg,{x:Math.round(d.last.x+(c.x-d.last.x)*i/steps),y:Math.round(d.last.y+(c.y-d.last.y)*i/steps)});
  d.last=c;bmHzDraw();
}
function bmHzEnd(){
  const d=bmHp;
  bmHp=null;bmBusy=false;
  if(d&&d.n){bmUndoPush(d.ch==='.'?'Erase hazards':'Place '+bmHzOf(d.ch)[1],[{sc:'bg',id:'bmap',path:'hz',old:d.old}]);edit('bg','bmap','hz',bmTerPack(d.rows));bmSync();}
  bmQueued=false;
  render();
}
/* a range shape the GM drew becomes a hazard (Toxic Spikes over a Blast area, Sticky Web over a Burst…) or rough ground (Earthquake) */
function bmTplConvert(id,kind){
  const cfg=bmCfg(),t=cfg&&(bmG().tp||{})[id];
  if(!cfg||!cfg.adm||!t)return;
  const cells=bmTplCells(cfg,Object.assign({},t));
  if(!cells.length)return;
  const tp=Object.assign({},bmG().tp||{});delete tp[id];
  if(kind==='D'){
    const rows=bmTerGrid(cfg);
    cells.forEach(c=>{if(rows[c[1]][c[0]]!=='B')rows[c[1]][c[0]]='D';});
    bmUndoPush('Make rough ground',[{sc:'bg',id:'bmap',path:'ter',old:cfg.ter.slice()},{sc:'bg',id:'bmap',path:'tp',old:JSON.parse(JSON.stringify(bmG().tp||{}))}]);
    edit('bg','bmap','ter',bmTerPack(rows));
  }else{
    const z=BM_HZK[kind];
    if(!z)return;
    const ch=S.ui.bm.hzs==='a'?z[0]:z[0].toUpperCase(),rows=bmHzGrid(cfg);
    cells.forEach(c=>{rows[c[1]][c[0]]=ch;});
    bmUndoPush('Make '+z[1],[{sc:'bg',id:'bmap',path:'hz',old:cfg.hz.slice()},{sc:'bg',id:'bmap',path:'tp',old:JSON.parse(JSON.stringify(bmG().tp||{}))}]);
    edit('bg','bmap','hz',bmTerPack(rows));
  }
  edit('bg','bmap','tp',tp);
  if(S.ui.bm.tsel===id)S.ui.bm.tsel='';
  bmSync();
}
function bmHzRemoveAt(x,y){
  const cfg=bmCfg();
  if(!cfg||!cfg.adm||!bmHzOf(bmHzAt(cfg,x,y)))return;
  const rows=bmHzGrid(cfg);
  bmUndoPush('Remove '+bmHzOf(rows[y][x])[1],[{sc:'bg',id:'bmap',path:'hz',old:cfg.hz.slice()}]);
  rows[y][x]='.';
  edit('bg','bmap','hz',bmTerPack(rows));bmSync();
}
/* the quick buttons beside a hazard a token set off: roll the damage, poison it, slow it, break the rock */
function bmHzRoll(t,k){
  const z=BM_HZK[k];
  if(!z)return;
  const a=rnd(8),b=rnd(8);
  const e=chkEntry(z[1]+(k==='r'?' (Rock-type, Physical)':'')+': '+t.v.name,a+b,'2d8 ['+a+', '+b+']');
  if(t.side==='f'&&S.me.admin)e.gm=true;
  logRoll(e);
}
function bmHzDocOf(t){
  if(t.side==='a'){const c=btC(t.cid);return c?{sc:'p',id:c.r,st:'status',sg:'stages',cid:''}:null;}
  if(t.side==='f')return {sc:'gb',id:'battle',st:'foes.'+t.cid+'.st',sg:'foes.'+t.cid+'.stages',cid:t.cid};
  return null;
}
function bmHzPoison(t){
  const d=bmHzDocOf(t);
  if(!d||!canTouch(d.sc,d.id))return;
  const doc=getLocal(d.sc,d.id);
  if(!doc)return;
  let s=getIn(doc,d.st)||'';
  if(afflHas(s,'Toxified'))return;
  if(afflHas(s,'Poisoned')){s=afflToggle(s,'Poisoned');s=afflToggle(s,'Toxified');}
  else s=afflToggle(s,'Poisoned');
  edit(d.sc,d.id,d.st,s);
  if(d.cid)foePublish(d.cid);
}
function bmHzSlow(t){
  const d=bmHzDocOf(t);
  if(d)btStage(d.sc,d.id,d.sg,'spe',-1,d.cid);
}
/* the list under a selected token of what it set off this turn, with the buttons to deal with each */
function bmHzBar(cfg,t){
  const m=bmTmNow(t),list=m&&Array.isArray(m.hz)?m.hz:[];
  if(!list.length)return '';
  const gm=cfg.adm,act=gm||(t.side==='a'&&t.mine);
  const doc=bmHzDocOf(t),st=doc?String(getIn(getLocal(doc.sc,doc.id)||{},doc.st)||''):'';
  return h`<ul class="bmhzlist" aria-label="Hazards set off this turn">${list.map(x=>{const z=BM_HZK[x.k];if(!z)return '';
    return h`<li><b>${z[1]}</b> <span class="sub">${bmHzText(x.k)}</span>
      ${act?h`<span class="row">${x.k==='s'||x.k==='r'?h`<button type="button" class="btn sm" data-act="bm_hzroll" data-cid="${t.cid}" data-k="${x.k}">Roll 2d8 damage</button>`:''}
        ${x.k==='t'&&doc?h`<button type="button" class="btn sm" data-act="bm_hzpois" data-cid="${t.cid}" ${afflHas(st,'Toxified')?raw('disabled'):''}>${afflHas(st,'Poisoned')?'Make it Toxified':afflHas(st,'Toxified')?'Already Toxified':'Make it Poisoned'}</button>`:''}
        ${x.k==='w'&&doc?h`<button type="button" class="btn sm" data-act="bm_hzslow" data-cid="${t.cid}">Speed ▼</button>`:''}
        ${x.k==='r'&&gm&&bmHzOf(bmHzAt(cfg,num(x.x),num(x.y)))?h`<button type="button" class="btn sm ghost" data-act="bm_hzrm" data-x="${x.x}" data-y="${x.y}">Break the rock (remove it)</button>`:''}</span>`:''}</li>`;})}</ul>`;
}
function bmHzOpts(cfg){
  const u=S.ui.bm,rock=u.hzk==='r';
  return h`<div class="bmopts" role="group" aria-label="Hazards">
    <div class="row"><span class="seg" role="group" aria-label="Hazard">${BM_HZ.map(z=>h`<button type="button" data-act="bm_hzk" data-v="${z[0]}" aria-pressed="${String(u.hzk===z[0])}">${z[1]}</button>`)}<button type="button" data-act="bm_hzk" data-v="." aria-pressed="${String(u.hzk==='.')}">Erase</button></span>
      ${u.hzk==='.'?'':h`<span class="seg" role="group" aria-label="Set by">${[['a','Set by the party'],['f','Set by the foes']].map(s=>h`<button type="button" data-act="bm_hzs" data-v="${s[0]}" aria-pressed="${String(u.hzs===s[0])}">${s[1]}</button>`)}</span>`}
      ${rock?'':h`<span class="seg" role="group" aria-label="Brush size">${[1,2,3].map(n=>h`<button type="button" data-act="bm_hzz" data-v="${n}" aria-pressed="${String(num(u.hzz)===n)}" aria-label="Brush ${n} by ${n}">${n}×${n}</button>`)}</span>`}
      <button type="button" class="btn sm ${S.ui.confirm==='bm|hzclr'?'armed':''}" data-act="bm_hzclr">${S.ui.confirm==='bm|hzclr'?'Tap again to clear all hazards':'Clear all hazards'}</button></div>
    <p class="sub">${u.hzk==='.'?'Drag across hazards to erase them.':rock?'Tap a square for each rock (Stealth Rock places four). ':'Drag across the map to lay it. '}${u.hzk!=='.'?bmHzText(u.hzk):''}</p>
    <p class="sub">A hazard hurts the side that did not set it, and only on that side's own turn: when one of them moves through or onto it (or next to a rock), the app says so and keeps a note of it. Flight and Hover pass over all but Stealth Rock. A range shape can become a hazard too: draw it, then use <b>Make it</b> in the list of shapes. Hazards are cleared at the end of the battle.</p>
    <label class="row"><input type="checkbox" ${bd('bg','bmap','hzs')} ${cfg.hzs?raw('checked'):''}><span>Show hazards to the players</span></label></div>`;
}

/* ===== undo (GM) =====
   Every change the GM makes to the map through these tools is remembered (the last 30): moving or removing a token, a paint stroke,
   a marker, a hazard, a terrain stage, the fog brush, a formation. Undo puts back what was there before. It lives only on this
   device and is gone after a reload. */
const BM_UNDO=30;
let bmUndoing=false;
const bmClone=v=>v==null?null:JSON.parse(JSON.stringify(v));
function bmSnap(sc,id,path){return {sc,id,path,old:bmClone(getIn(getLocal(sc,id)||{},path))};}
/* where a token's position is kept, as an undo snapshot */
function bmPosSnap(t){
  if(t.side==='a')return bmSnap('p',btC(t.cid).r,'bpos');
  if(t.side==='t')return bmSnap('t',t.cid.slice(3),'bpos');
  if(t.side==='n')return bmSnap('bg','bmap','tn.'+t.cid.slice(3));
  return bmSnap('bg','bmap','f.'+t.cid);
}
function bmUndoPush(label,snaps){
  if(!S.me.admin||bmUndoing||!snaps||!snaps.length)return;
  S.bmUndo.push({label:String(label||'Change'),snaps,at:Date.now(),v:num(bmG().v)});
  if(S.bmUndo.length>BM_UNDO)S.bmUndo.shift();
}
function bmUndoRun(){
  if(!S.me.admin)return;
  const e=S.bmUndo.pop();
  if(!e){toast('Nothing to undo.');return;}
  if(e.v&&e.v!==num(bmG().v)){S.bmUndo=[];toast('That change was on a different map, so it cannot be undone.');render();return;}
  bmUndoing=true;
  try{
    e.snaps.slice().reverse().forEach(s=>{
      const parts=s.path.split('.');
      if(s.old==null&&parts.length>1){
        /* it was not there before: take the key out of its parent */
        const pp=parts.slice(0,-1).join('.'),par=Object.assign({},getIn(getLocal(s.sc,s.id)||{},pp)||{});
        delete par[parts[parts.length-1]];
        edit(s.sc,s.id,pp,par);
      }else edit(s.sc,s.id,s.path,s.old==null?null:s.old);
    });
  }finally{bmUndoing=false;}
  bmSync();bmFogSoon();
  toast('Undone: '+e.label+'.',true);
  render();
}
function bmUndoBtn(){
  if(!S.me.admin)return '';
  const e=S.bmUndo[S.bmUndo.length-1];
  return h`<button class="btn sm" data-act="bm_undo" ${e?'':raw('disabled')} title="${e?'Undo: '+e.label+' (Ctrl+Z)':'Nothing to undo'}" aria-label="${e?'Undo: '+e.label:'Undo (nothing to undo)'}">Undo</button>`;
}
function bmUndoKey(e){
  if(!S.me.admin||!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||String(e.key).toLowerCase()!=='z')return false;
  const t=e.target,tag=t&&t.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return false;
  if(!document.getElementById('bmmap')||S.mapWin)return false;
  e.preventDefault();
  bmUndoRun();
  return true;
}

/* ===== actions for part four ===== */
function bm4Act(b,e){
  const d=b.dataset,u=S.ui.bm,gm=!!S.me.admin;
  const tokOf=cid=>{const cfg=bmCfg();return cfg?bmTokens(cfg).find(k=>k.cid===cid):null;};
  switch(d.act){
    case 'bm_undo':bmUndoRun();break;
    case 'bm_hzk':if(gm&&(d.v==='.'||BM_HZK[d.v]))u.hzk=d.v;render();break;
    case 'bm_hzs':if(gm)u.hzs=d.v==='a'?'a':'f';render();break;
    case 'bm_hzz':u.hzz=clamp(Math.round(num(d.v))||1,1,3);render();break;
    case 'bm_hzclr':if(gm)ntTwice('bm|hzclr',()=>{const cfg=bmCfg();bmUndoPush('Clear all hazards',[{sc:'bg',id:'bmap',path:'hz',old:cfg?cfg.hz.slice():[]}]);edit('bg','bmap','hz',[]);bmSync();toast('Every hazard was cleared.',true);render();});break;
    case 'bm_hzrm':if(gm){bmHzRemoveAt(num(d.x),num(d.y));render();}break;
    case 'bm_hzroll':{const t=tokOf(d.cid);if(t&&(gm||t.mine))bmHzRoll(t,d.k);render();break;}
    case 'bm_hzpois':{const t=tokOf(d.cid);if(t)bmHzPoison(t);render();break;}
    case 'bm_hzslow':{const t=tokOf(d.cid);if(t)bmHzSlow(t);break;}
    case 'bm_tpconv':if(gm){bmTplConvert(d.id,u.tcv);render();}break;
    case 'bm_ride':bmMount(d.cid,d.m);render();break;
    case 'bm_unride':bmDismount(d.cid);render();break;
    case 'bm_tmreset':{
      if(!gm)break;
      const t=tokOf(d.cid);
      if(!t)break;
      bmUndoPush('Reset '+t.v.name+'’s movement',[bmPosSnap(t)]);
      bmWriteTm(t,null);
      render();break;}
    default:bm5Act(b,e);
  }
}
/* writes (or clears) a token's movement count, keeping where it stands */
function bmWriteTm(t,tm){
  const cfg=bmCfg();
  if(!cfg)return;
  if(t.side==='a'||t.side==='t'){
    const sc=t.side==='a'?'p':'t',id=t.side==='a'?btC(t.cid).r:t.cid.slice(3);
    const bp=Object.assign({},getIn(getLocal(sc,id)||{},'bpos')||{});
    if(tm)bp.tm=tm;else delete bp.tm;
    edit(sc,id,'bpos',bp);
  }else if(t.side==='n'){
    const id=t.cid.slice(3),e=Object.assign({},(bmG().tn||{})[id]||{});
    if(tm)e.tm=tm;else delete e.tm;
    edit('bg','bmap','tn.'+id,e);bmSync();
  }else{
    const e=Object.assign({},(bmG().f||{})[t.cid]||{});
    if(tm)e.tm=tm;else delete e.tm;
    edit('bg','bmap','f.'+t.cid,e);bmSync();
  }
}

/* ---------- Battle map, part five (Update 76): light and darkness, terrain stages, themed blank grids ----------
   Where they live (no rules change):
     gm/bmap   gains  lt (light: b bright, d dim, k dark, t follow the time of day), ltt (each trainer carries a light),
                      st (terrain stages: {id: {n, ter, at}}), stc (the stage in use), th (the look of a blank grid)
     meta/bmap gains  th, lt (so the table can draw the lamps' glow); the squares the players see in the dark are worked out
                      on the GM's device and sent as the fog rows, as before
     a marker  gains  r (a lamp's light, in squares) */
S.ui.bm=Object.assign({th:''},S.ui.bm);

/* ===== light =====
   In the dim, sight is halved; in the dark a trainer or Pokémon sees only the squares next to it, plus whatever is lit. Light comes
   from Pokémon with the Glow skill (4 squares) or Firestarter (3), from Lamp markers (4, or what the GM sets), and, if the GM says
   so, from a light every trainer carries (2). Walls stop light. Darkness works through fog of war, so it turns the fog on. */
const BM_LT=[['b','Bright'],['d','Dim'],['k','Dark'],['t','Follow the time of day']];
const BM_LTR={glow:4,firestarter:3,lamp:4,trainer:2};
function bmLtNow(cfg){
  const lt=cfg.lt;
  if(lt==='d'||lt==='k')return lt;
  if(lt==='t'){const c=typeof cdGet==='function'?cdGet():{t:'day'};return c.t==='night'?'d':'b';}
  return 'b';
}
/* every light on the map, as {x, y, r} squares; tokens that are down give no light */
function bmLightSources(cfg,toks){
  const out=[];
  (toks||bmTokens(cfg)).forEach(t=>{
    if(!t.placed||t.v.down)return;
    const s=bmSkillSet(t),o=Math.floor((t.fp-1)/2);
    let r=0;
    if(s.has('glow'))r=BM_LTR.glow;
    else if(s.has('firestarter'))r=BM_LTR.firestarter;
    if((t.side==='t'||t.side==='n')&&cfg.ltt)r=Math.max(r,BM_LTR.trainer);
    if(r)out.push({x:t.x+o,y:t.y+o,r:r+Math.floor(t.fp/2),cid:t.cid});
  });
  bmMkList(cfg).forEach(m=>{if(m.k==='lamp')out.push({x:num(m.x),y:num(m.y),r:clamp(Math.round(num(m.r))||BM_LTR.lamp,1,12),mk:m.id});});
  return out;
}
function bmLitSet(cfg,src){
  const lit=new Set(),walls=bmHasWalls(cfg);
  src.forEach(l=>{
    for(let y=Math.max(0,l.y-l.r);y<=Math.min(cfg.rows-1,l.y+l.r);y++)for(let x=Math.max(0,l.x-l.r);x<=Math.min(cfg.cols-1,l.x+l.r);x++){
      if(Math.hypot(x-l.x,y-l.y)>l.r+0.5)continue;
      const k=x+','+y;
      if(lit.has(k))continue;
      if(!walls||bmClearLine(cfg,l.x,l.y,x,y,true))lit.add(k);
    }
  });
  return lit;
}
/* the soft glow drawn round each light, under the fog (so a player only sees the glow where they can see) */
function bmLightSvg(cfg,toks){
  if(bmLtNow(cfg)==='b')return '';
  const src=bmLightSources(cfg,toks),g=cfg.gx;
  if(!src.length)return '';
  let s='<defs><radialGradient id="bmltg"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset=".6" stop-color="#ffd46b" stop-opacity=".22"/><stop offset="1" stop-color="#ffd46b" stop-opacity="0"/></radialGradient></defs>';
  src.forEach(l=>{s+='<circle cx="'+(cfg.ox+(l.x+0.5)*g)+'" cy="'+(cfg.oy+(l.y+0.5)*g)+'" r="'+((l.r+0.6)*g)+'" fill="url(#bmltg)"/>';});
  /* the GM sees the dark too, lightly, so the map looks like what the players get */
  const dark=cfg.adm?'<rect width="'+cfg.w+'" height="'+cfg.h+'" fill="#0b1020" fill-opacity="'+(bmLtNow(cfg)==='k'?'.28':'.14')+'"/>':'';
  return h`<svg class="bmlt" viewBox="0 0 ${cfg.w} ${cfg.h}" preserveAspectRatio="none" aria-hidden="true">${raw(dark+s)}</svg>`;
}
function bmLightSig(cfg){
  const lv=bmLtNow(cfg);
  if(lv==='b')return 'b';
  return lv+(cfg.ltt?'t':'')+':'+bmLightSources(cfg).map(l=>l.x+','+l.y+','+l.r).join(';');
}
function bmLightSettings(g,cfg){
  const lt=BM_LT.some(x=>x[0]===g.lt)?g.lt:'b',lv=cfg?bmLtNow(cfg):'b';
  return h`<div class="bmfogset"><b>Light</b>
    <div class="row"><span class="seg" role="group" aria-label="Light">${BM_LT.map(x=>h`<button type="button" data-act="bm_lt" data-v="${x[0]}" aria-pressed="${String(lt===x[0])}">${x[1]}</button>`)}</span></div>
    ${lt!=='b'?h`<label class="row"><input type="checkbox" ${bd('bg','bmap','ltt')} ${g.ltt?raw('checked'):''}><span>Each trainer carries a light (${BM_LTR.trainer} squares)</span></label>`:''}
    <p class="sub">${lt==='t'?'Night is dim; dawn, day and dusk are bright. Right now it is '+(lv==='d'?'dim':'bright')+'. ':''}In the dim, sight is halved. In the dark, a trainer or Pokémon sees only the squares next to it, plus whatever is lit: Pokémon with Glow light ${BM_LTR.glow} squares round them, Firestarter ${BM_LTR.firestarter}, and Lamp markers ${BM_LTR.lamp} (select a lamp to change it). Walls stop light. Darkness works through fog of war, so choosing Dim or Dark turns fog of war on.</p></div>`;
}

/* ===== terrain stages =====
   Versions of the painted terrain, saved by name, to switch between in the middle of a fight: the water rising step by step,
   a bridge before and after it falls. Using a stage replaces the terrain on the map; painting afterwards changes the map, not the
   stage, until you save it again. */
const BM_STMAX=8;
function bmStages(cfg){
  const st=cfg.st||{};
  return Object.keys(st).filter(id=>st[id]&&Array.isArray(st[id].ter)).map(id=>Object.assign({id},st[id])).sort((a,b)=>num(a.at)-num(b.at));
}
const bmTerSame=(a,b)=>JSON.stringify(bmTerPack((a||[]).map(String)))===JSON.stringify(bmTerPack((b||[]).map(String)));
function bmStageSave(update){
  const cfg=bmCfg(),u=S.ui.bm;
  if(!cfg||!cfg.adm)return;
  const st=Object.assign({},bmG().st||{});
  if(update){
    const cur=st[cfg.stc];
    if(!cur)return;
    st[cfg.stc]=Object.assign({},cur,{ter:cfg.ter.slice()});
    edit('bg','bmap','st',st);
    toast('Stage “'+cur.n+'” now has the terrain painted on the map.',true);
    return;
  }
  const name=String(u.stn||'').trim().slice(0,30);
  if(!name){toast('Give the stage a name first.');return;}
  let id=Object.keys(st).find(k=>st[k]&&st[k].n===name);
  if(!id&&Object.keys(st).length>=BM_STMAX){toast('A map keeps up to '+BM_STMAX+' stages. Delete one to make room.');return;}
  id=id||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5));
  st[id]={n:name,ter:cfg.ter.slice(),at:(st[id]&&st[id].at)||Date.now()+Object.keys(st).length/1000};
  edit('bg','bmap','st',st);
  edit('bg','bmap','stc',id);
  u.stn='';
  toast('Stage “'+name+'” saved.',true);
}
function bmStageUse(id){
  const cfg=bmCfg(),s=cfg&&(cfg.st||{})[id];
  if(!cfg||!cfg.adm||!s)return;
  bmUndoPush('Switch to stage “'+s.n+'”',[{sc:'bg',id:'bmap',path:'ter',old:cfg.ter.slice()},{sc:'bg',id:'bmap',path:'stc',old:cfg.stc||''}]);
  edit('bg','bmap','ter',Array.isArray(s.ter)?s.ter.slice():[]);
  edit('bg','bmap','stc',id);
  bmSync();bmFogSoon();
  toast('Terrain: '+s.n+'.',true);
}
function bmStageNext(){
  const cfg=bmCfg();
  if(!cfg)return;
  const L=bmStages(cfg);
  if(!L.length)return;
  const i=L.findIndex(s=>s.id===cfg.stc);
  bmStageUse(L[(i+1)%L.length].id);
}
function bmStageDel(id){
  const cfg=bmCfg();
  if(!cfg||!cfg.adm)return;
  const st=Object.assign({},bmG().st||{});
  delete st[id];
  edit('bg','bmap','st',st);
  if(cfg.stc===id)edit('bg','bmap','stc','');
}
function bmStagePanel(cfg){
  const u=S.ui.bm,L=bmStages(cfg),cur=L.find(s=>s.id===cfg.stc);
  const changed=cur&&!bmTerSame(cur.ter,cfg.ter);
  return h`<div class="bmstages"><b>Terrain stages</b>
    <p class="sub">Save versions of the terrain and switch between them mid-fight (the water rising step by step, a bridge before and after it falls). Using a stage replaces the terrain on the map.</p>
    ${L.length?h`<ul class="bmlist">${L.map(s=>h`<li class="${s.id===cfg.stc?'sel':''}"><span><b>${s.n}</b>${s.id===cfg.stc?h` <span class="pill good">On the map</span>`:''}${s.id===cfg.stc&&changed?h` <span class="pill">Painted over since</span>`:''}</span>
      <span class="row">${s.id===cfg.stc&&!changed?'':h`<button type="button" class="btn sm primary" data-act="bm_stuse" data-id="${s.id}">${s.id===cfg.stc?'Put it back':'Use this stage'}</button>`}
        <button type="button" class="btn sm ghost ${S.ui.confirm==='bm|std|'+s.id?'armed':''}" data-act="bm_stdel" data-id="${s.id}">${S.ui.confirm==='bm|std|'+s.id?'Tap again to delete':'Delete'}</button></span></li>`)}</ul>`:''}
    ${changed?h`<div class="row"><button type="button" class="btn sm" data-act="bm_stupd">Save the painted terrain into “${cur.n}”</button></div>`:''}
    <div class="row"><label class="fld"><span class="fl">New stage</span><input type="text" maxlength="30" data-u="bm.stn" data-nr value="${u.stn}" placeholder="e.g. Water step 2"></label><button type="button" class="btn sm" data-act="bm_stsave">Save the terrain as a stage</button></div></div>`;
}
function bmStageBtn(cfg){
  if(!cfg.adm)return '';
  const L=bmStages(cfg);
  if(!L.length)return '';
  const i=L.findIndex(s=>s.id===cfg.stc),nx=L[(i+1)%L.length];
  return h`<button type="button" class="btn sm" data-act="bm_stnext" title="Switch the terrain to the next stage">${i>=0?L[i].n+' → ':'Stage: '}${nx.n} ▸</button>`;
}

/* ===== themed blank grids =====
   A blank grid can look like somewhere: grass, a forest floor, a marsh, sand, snow, water, a cave, paving, a wooden floor or a gym's
   battle floor. The look is drawn by the page (no picture is uploaded), in tiles six squares across. */
const BM_TH=[['','Plain'],['grass','Grass'],['forest','Forest floor'],['marsh','Marsh'],['sand','Sand'],['snow','Snow'],['water','Water'],['cave','Cave'],['stone','Paving stones'],['wood','Wooden floor'],['gym','Gym floor']];
const BM_THK={};BM_TH.forEach(t=>{BM_THK[t[0]]=t[1];});
const bmThOk=v=>!!v&&BM_THK[v]!=null;
const BM_THC={};
/* a little seeded random, so a theme looks the same on every screen */
function bmRng(seed){let s=seed>>>0||1;return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function bmThemeTile(th){
  if(BM_THC[th])return BM_THC[th];
  /* one tile is six squares across (300 by 300, a square being 50) */
  const R=bmRng(th.split('').reduce((a,c)=>a*31+c.charCodeAt(0),7)),T=300,r=(a,b)=>a+R()*(b-a),f=n=>n.toFixed(1),pick=a=>a[Math.floor(R()*a.length)];
  let s='';
  const blades=(n,cols,len,w)=>{for(let i=0;i<n;i++){const x=r(0,T),y=r(0,T),c=pick(cols),l=r(len*.6,len);s+='<path d="M'+f(x)+' '+f(y)+'l'+f(r(-3,-1))+' '+f(-l)+'M'+f(x)+' '+f(y)+'l'+f(r(1,3))+' '+f(-l*.9)+'" stroke="'+c+'" stroke-width="'+(w||1.6)+'" stroke-linecap="round" fill="none"/>';}};
  const dots=(n,cols,a,b,op)=>{for(let i=0;i<n;i++)s+='<circle cx="'+f(r(0,T))+'" cy="'+f(r(0,T))+'" r="'+f(r(a,b))+'" fill="'+pick(cols)+'" fill-opacity="'+(op||1)+'"/>';};
  const blobs=(n,cols,a,b,op,stroke)=>{for(let i=0;i<n;i++){const cx=r(0,T),cy=r(0,T);s+='<ellipse cx="'+f(cx)+'" cy="'+f(cy)+'" rx="'+f(r(a,b))+'" ry="'+f(r(a*.55,b*.7))+'" transform="rotate('+f(r(0,180))+' '+f(cx)+' '+f(cy)+')" fill="'+pick(cols)+'" fill-opacity="'+(op||1)+'"'+(stroke?' stroke="'+stroke+'" stroke-width="2" stroke-opacity=".5"':'')+'/>';}};
  let bg='#9bc46f';
  if(th==='grass'){bg='#84b85a';blobs(16,['#76ab4e','#93c768','#8abf5f'],22,48,.5);blades(150,['#5b9440','#4d8634','#a6d27c'],9);dots(9,['#f4f1c1','#f7c6d9','#ffffff'],1.6,2.4);}
  else if(th==='forest'){bg='#5b7c44';blobs(24,['#6e5a3a','#4c6a37','#7a8a46','#8a6a3e'],10,26,.55);dots(60,['#3f5a2e','#8c7448','#a08552'],1,2.6,.8);for(let i=0;i<7;i++){const x=r(10,290),y=r(10,290),a=r(0,6.28),l=r(14,30);s+='<path d="M'+f(x)+' '+f(y)+'l'+f(Math.cos(a)*l)+' '+f(Math.sin(a)*l)+'" stroke="#5a4528" stroke-width="2.4" stroke-linecap="round"/>';}}
  else if(th==='marsh'){bg='#6d8a57';for(let i=0;i<6;i++){const cx=(i%3)*100+r(25,75),cy=Math.floor(i/3)*150+r(30,120),rx=r(20,40);s+='<ellipse cx="'+f(cx)+'" cy="'+f(cy)+'" rx="'+f(rx)+'" ry="'+f(rx*r(.5,.75))+'" transform="rotate('+f(r(0,180))+' '+f(cx)+' '+f(cy)+')" fill="'+pick(['#5b8b8a','#64958f'])+'" fill-opacity=".85" stroke="#b6d3c6" stroke-width="2" stroke-opacity=".5"/>';}blades(90,['#3f5f2e','#8aa25a','#55723a'],14);dots(20,['#3b5a5e','#8ca86a'],1.5,3,.6);}
  else if(th==='sand'){bg='#e6d097';blobs(10,['#ead7a4','#dcc387'],30,60,.5);dots(140,['#cfb575','#d9c084','#f2e2b4'],.8,1.8,.9);for(let i=0;i<10;i++){const y=r(0,T);s+='<path d="M0 '+f(y)+'q75 '+f(r(-9,9))+' 150 0t150 0" stroke="#d2b877" stroke-width="2" fill="none" stroke-opacity=".7"/>';}}
  else if(th==='snow'){bg='#edf2f7';blobs(9,['#ffffff'],40,80,.6);blobs(8,['#d8e2ec'],30,60,.35);dots(40,['#ffffff','#c9d6e4'],.6,1.6,.9);}
  else if(th==='water'){bg='#3f86c2';blobs(12,['#3579ae','#4b95cd','#4690c8'],30,70,.45);for(let i=0;i<26;i++){const x=r(0,T),y=r(0,T);s+='<path d="M'+f(x)+' '+f(y)+'q6 -5 12 0t12 0" stroke="#cfe8f8" stroke-width="1.8" fill="none" stroke-opacity=".65" stroke-linecap="round"/>';}}
  else if(th==='cave'){bg='#7b7268';blobs(20,['#6a6158','#8a8177','#5f574f'],12,30,.6);dots(70,['#4e4740','#9a9187'],.8,2.2,.8);for(let i=0;i<6;i++){let x=r(0,T),y=r(0,T),d='M'+f(x)+' '+f(y);for(let k=0;k<3;k++){x+=r(-22,22);y+=r(-22,22);d+='L'+f(x)+' '+f(y);}s+='<path d="'+d+'" stroke="#4a433d" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';}}
  else if(th==='stone'){bg='#8e8c86';for(let y=0;y<6;y++)for(let x=0;x<6;x++){const c=pick(['#b7b5af','#a8a69f','#bdbbb4','#a19f99','#b0aea7']),i=r(2,4);s+='<rect x="'+f(x*50+i)+'" y="'+f(y*50+r(2,4))+'" width="'+f(50-2*i)+'" height="'+f(r(43,46))+'" rx="'+f(r(4,9))+'" fill="'+c+'"/>';}dots(50,['#8d8b85','#c9c7c0'],.6,1.4,.8);}
  else if(th==='wood'){bg='#b98a57';for(let y=0;y<12;y++){const c=pick(['#c09160','#b18252','#c79a69','#a97b4c']),j=r(20,280);s+='<rect x="0" y="'+(y*25)+'" width="300" height="24" fill="'+c+'"/><path d="M'+f(j)+' '+(y*25)+'v24" stroke="#7a5532" stroke-width="1.6"/>';for(let k=0;k<2;k++){const yy=y*25+r(5,19);s+='<path d="M0 '+f(yy)+'q75 '+f(r(-2,2))+' 150 0t150 0" stroke="#8f6339" stroke-width=".8" fill="none" stroke-opacity=".55"/>';}}}
  else if(th==='gym'){bg='#d9cfb8';for(let y=0;y<6;y++)s+='<rect x="0" y="'+(y*50)+'" width="300" height="49" fill="'+(y%2?'#d3c8ae':'#ddd3bd')+'"/>';s+='<path d="M0 50H300M0 100H300M0 150H300M0 200H300M0 250H300" stroke="#bfb397" stroke-width="1.2"/>';}
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+T+'" height="'+T+'" viewBox="0 0 '+T+' '+T+'"><rect width="'+T+'" height="'+T+'" fill="'+bg+'"/>'+s+'</svg>';
  /* single quotes: this goes inside a style="…" attribute */
  return (BM_THC[th]={bg,url:"url('data:image/svg+xml,"+encodeURIComponent(svg).replace(/'/g,'%27')+"')"});
}
/* the style for a blank grid's background */
function bmThemeStyle(cfg){
  if(!cfg.blank||!bmThOk(cfg.th))return '';
  const t=bmThemeTile(cfg.th),tw=(6*cfg.gx/cfg.w*100).toFixed(4),thh=(6*cfg.gx/cfg.h*100).toFixed(4);
  return 'background-color:'+t.bg+';background-image:'+t.url+';background-size:'+tw+'% '+thh+'%;background-position:'+bmPct(cfg.ox,cfg.w)+' '+bmPct(cfg.oy,cfg.h)+';background-repeat:repeat';
}
/* a gym floor also gets its battle lines: the edge of the field, the halfway line and the centre circle */
function bmThemeSvg(cfg){
  if(!cfg.blank||cfg.th!=='gym')return '';
  const g=cfg.gx,x0=cfg.ox+g,y0=cfg.oy+g,x1=cfg.ox+(cfg.cols-1)*g,y1=cfg.oy+(cfg.rows-1)*g,cx=(x0+x1)/2,cy=(y0+y1)/2,wide=cfg.cols>=cfg.rows,sw=g*0.09;
  const half=wide?'M'+cx+' '+y0+'V'+y1:'M'+x0+' '+cy+'H'+x1;
  const rr=Math.min(2,Math.floor(Math.min(cfg.cols,cfg.rows)/5))*g||g;
  const s='<rect x="'+x0+'" y="'+y0+'" width="'+(x1-x0)+'" height="'+(y1-y0)+'" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="'+sw+'"/><path d="'+half+'" stroke="#fff" stroke-opacity=".9" stroke-width="'+sw+'"/><circle cx="'+cx+'" cy="'+cy+'" r="'+rr+'" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="'+sw+'"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(rr*0.28)+'" fill="#fff" fill-opacity=".9"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(rr*0.16)+'" fill="#d9cfb8"/>'
    +(cfg.cols>=8&&cfg.rows>=6?'<rect x="'+(wide?x0+g*1.5:cx-g*1.5)+'" y="'+(wide?cy-g*1.5:y0+g*1.5)+'" width="'+(g*3)+'" height="'+(g*3)+'" fill="none" stroke="#c0392b" stroke-opacity=".6" stroke-width="'+(sw*.8)+'"/><rect x="'+(wide?x1-g*4.5:cx-g*1.5)+'" y="'+(wide?cy-g*1.5:y1-g*4.5)+'" width="'+(g*3)+'" height="'+(g*3)+'" fill="none" stroke="#2f80ed" stroke-opacity=".6" stroke-width="'+(sw*.8)+'"/>':'');
  return h`<svg class="bmthm" viewBox="0 0 ${cfg.w} ${cfg.h}" preserveAspectRatio="none" aria-hidden="true">${raw(s)}</svg>`;
}
/* the picture under everything: the uploaded one, or a blank grid in its theme */
function bmBgHtml(cfg){
  if(cfg.blank)return h`<div class="bmbg blank ${bmThOk(cfg.th)?'th':''}" style="aspect-ratio:${cfg.w}/${cfg.h};${raw(bmThemeStyle(cfg))}"></div>${bmThemeSvg(cfg)}`;
  return cfg.src?h`<img class="bmbg" src="${cfg.src}" alt="" draggable="false" width="${cfg.w}" height="${cfg.h}" style="aspect-ratio:${cfg.w}/${cfg.h}">`:h`<div class="bmbg blank load" style="aspect-ratio:${cfg.w}/${cfg.h}"><span>Loading the map…</span></div>`;
}
function bmThemeSel(path,val,useU){
  return h`<label class="fld"><span class="fl">${useU?'Look of a new blank grid':'Look of this blank grid'}</span><select ${useU?raw('data-u="bm.th" data-nr'):bd('bg','bmap',path)}>${BM_TH.map(t=>h`<option value="${t[0]}" ${String(val||'')===t[0]?raw('selected'):''}>${t[1]}</option>`)}</select></label>`;
}

/* ===== actions for part five ===== */
function bm5Act(b,e){
  const d=b.dataset,gm=!!S.me.admin;
  switch(d.act){
    case 'bm_lt':{
      if(!gm||!BM_LT.some(x=>x[0]===d.v))break;
      edit('bg','bmap','lt',d.v);
      const g=bmG();
      if(d.v!=='b'&&g.fg!==true){edit('bg','bmap','fg',true);toast('Fog of war is on now: in the '+(d.v==='k'?'dark':'dim')+', the players see only what light and sight allow.',true);}
      bmSync();render();break;}
    case 'bm_stsave':if(gm){bmStageSave(false);render();}break;
    case 'bm_stupd':if(gm){bmStageSave(true);render();}break;
    case 'bm_stuse':if(gm){bmStageUse(d.id);render();}break;
    case 'bm_stnext':if(gm){bmStageNext();render();}break;
    case 'bm_stdel':if(gm)ntTwice('bm|std|'+d.id,()=>{bmStageDel(d.id);render();});break;
  }
}
