'use strict';
/* Sinnoh Trainer Log · 09n-moments. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Big moments (Update 124) ----------
   A full-screen reveal when an egg hatches, a Pokémon evolves, or a trainer wins a Gym badge or a contest ribbon.
   Whatever records the event (dashHatch, evoGo, the badge and ribbon cases, giveAwards, csRecord) calls mmRec, which keeps a short
   list on the trainer's own sheet: trainers/<uid>.mm [{k, t, r, at, d, ...}], newest last, MM_MAX at most.
     t: hatch | evo | badge | rib.   r: what it is about (badge:coal, rib:solaceon, evo:<pid>, hatch:<pid>), so taking a badge back or
     undoing an evolution also takes back its reveal (mmDrop).
   The trainer's player sees it by itself, at once or the next time they open the app; the keys they have seen are in
   trainers/<uid>.mmsn, a field only their page writes, so it plays once whatever device they use. Everyone else gets a Watch
   button on the Overview, for players only after its owner has seen it. Both fields are on the trainer sheet: no rules change. */
const MM_MAX=12;
const mmOf=uid=>{const L=(S.trainers[uid]||{}).mm;return Array.isArray(L)?L.filter(x=>x&&x.k&&x.t):[];};
const mmSeenOf=uid=>{const L=(S.trainers[uid]||{}).mmsn;return Array.isArray(L)?L:[];};
function mmRec(uid,o){
  if(!S.trainers[uid]||!canEditT(uid))return;
  const m=Object.assign({k:rkKey(),at:Date.now(),d:clToday()||''},o);
  edit('t',uid,'mm',mmOf(uid).filter(x=>x.r!==o.r).concat([m]).slice(-MM_MAX));
}
function mmDrop(uid,r){
  const L=mmOf(uid);
  if(canEditT(uid)&&L.some(x=>x.r===r))edit('t',uid,'mm',L.filter(x=>x.r!==r));
}
/* the picture and name of a Pokémon, as it is now, kept with the moment */
const mmMon=(pid,m)=>({pid:String(pid||''),sp:String(m.species||''),nm:mName(m),gender:String(m.gender||''),shiny:m.shiny===true});
/* ----- what records a moment ----- */
function mmHatch(uid,pid){
  const m=getLocal('p',uid+'/'+pid);if(!m)return;
  mmRec(uid,Object.assign({t:'hatch',r:'hatch:'+pid,ty:(m.types||[]).filter(Boolean),nat:String(m.natureName||'')},mmMon(pid,m)));
}
function mmEvo(uid,pid,from,name,stone){
  const m=getLocal('p',uid+'/'+pid);if(!m)return;
  mmRec(uid,Object.assign({t:'evo',r:'evo:'+pid,from:String(from||''),stone:String(stone||''),ty:(m.types||[]).filter(Boolean)},mmMon(pid,m),{nm:String(name||'')}));
}
/* call these two after the case is ticked: they count what is in it */
function mmBadge(uid,key){
  const t=S.trainers[uid];if(!t||!BADGES.some(b=>b[0]===key))return;
  mmRec(uid,{t:'badge',r:'badge:'+key,b:key,own:BADGES.map(b=>b[0]).filter(k=>t.badges&&t.badges[k])});
}
function mmRibbon(uid,key,pid){
  const t=S.trainers[uid],halls=ribHalls(),x=halls.find(q=>q.k===key);if(!t||!x)return;
  const L=monsOf(uid),m=L.find(q=>q.id===pid)||L.find(q=>q.slot!=='box'&&q.species)||null;
  mmRec(uid,Object.assign({t:'rib',r:'rib:'+key,h:key,hn:x.n,n:ribCount(t,halls),need:ribNeedEff(halls)},m?mmMon(m.id,m):{}));
}

/* ----- showing one ----- */
let MM=null,mmWait=0,mmEvoT=0;   /* MM {uid, m, own, step, name, pics} while a reveal is open */
const mmCalm=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
/* called after every redraw: opens the oldest reveal this player has not seen */
function mmCheck(){
  const uid=S.me.id;
  if(MM||S.mapWin||S.noDb||!uid||!S.me.canWrite||!S.trainers[uid])return;
  const sn=mmSeenOf(uid),m=mmOf(uid).find(x=>!sn.includes(x.k));
  if(!m)return;
  /* not in the middle of typing or of moving a token: look again shortly */
  const a=document.activeElement;
  if(bmBusy||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!/^(checkbox|radio|button)$/.test(a.type||''))){
    if(!mmWait)mmWait=setTimeout(()=>{mmWait=0;mmCheck();},1500);
    return;
  }
  mmOpen(uid,m,true);
}
async function mmOpen(uid,m,own){
  if(MM)return;
  const me=MM={uid,m,own,step:0,name:'',pics:{}};
  const mon=sp=>({species:sp,shiny:m.shiny===true});
  const want=[];
  if(m.sp)want.push(['b',mon(m.sp)]);
  if(m.t==='evo'&&m.from)want.push(['a',mon(m.from)]);
  if(m.t==='hatch'&&typeof pxLoad==='function')want.push(['egg',null]);   /* the egg groups, for its shell */
  /* the pictures first, so nothing pops in halfway; a slow connection waits four seconds at most */
  await Promise.race([Promise.all(want.map(async([k,x])=>{try{if(x)me.pics[k]=await mmPic(x);else await pxLoad();}catch(e){}})),new Promise(r=>setTimeout(r,4000))]);
  if(MM!==me)return;
  if(own&&!mmOf(uid).some(x=>x.k===m.k)){MM=null;mmCheck();return;}   /* taken back meanwhile */
  let el=$('#moment');
  if(!el){
    el=document.createElement('dialog');el.id='moment';el.className='mm';
    el.addEventListener('cancel',e=>{e.preventDefault();mmClose();});
    el.addEventListener('submit',e=>{e.preventDefault();mmSaveName();});
    document.body.appendChild(el);
  }
  el.innerHTML='<div class="mmscene" aria-hidden="true"></div><div class="mmart"></div><div class="mmbox" aria-live="polite"></div>';
  if(!el.open)el.showModal();
  document.documentElement.classList.add('mm-on');
  mmDraw();
}
/* a sharp picture with its empty edges trimmed, so every Pokémon stands on the ground; '' when none loads */
const mmPicCache=new Map();
async function mmPic(m){
  const srcs=monSprites(m);if(!srcs.length)return '';
  if(mmPicCache.has(srcs[0]))return mmPicCache.get(srcs[0]);
  for(const u of figSrcs(srcs)){
    try{
      const img=new Image();img.crossOrigin='anonymous';img.src=u;await img.decode();
      const t=await figTrim(img,512);
      if(t){mmPicCache.set(srcs[0],t);return t;}
    }catch(e){/* try the next picture */}
  }
  return '';
}
function mmClose(go){
  const x=MM;if(!x)return;
  MM=null;clearTimeout(mmEvoT);
  const el=$('#moment');if(el&&el.open)el.close();
  document.documentElement.classList.remove('mm-on');
  if(x.own){
    const keep=mmOf(x.uid).map(q=>q.k);
    edit('t',x.uid,'mmsn',mmSeenOf(x.uid).filter(k=>keep.includes(k)&&k!==x.m.k).concat([x.m.k]));
  }
  if(go){S.viewUid=x.uid;setTab(go);}else render();
}
const mmLast={hatch:4,evo:2,badge:1,rib:1};
function mmNext(){
  const x=MM;if(!x)return;
  if(x.m.t==='evo'&&x.step===1)return;   /* it moves on by itself */
  const end=x.m.t==='hatch'&&!mmCanName(x)?3:mmLast[x.m.t];
  if(x.step>=end){mmClose();return;}
  x.step++;
  if(x.m.t==='evo'&&x.step===1){
    if(mmCalm())x.step=2;
    else{clearTimeout(mmEvoT);mmEvoT=setTimeout(()=>{if(MM===x&&x.step===1){x.step=2;mmDraw();}},3200);}
  }
  mmDraw();
}
/* its own player may name a hatchling that has no nickname yet */
const mmCanName=x=>{const m=x.own&&x.m.pid?getLocal('p',x.uid+'/'+x.m.pid):null;return !!m&&(!m.nick||!!x.name);};
function mmSaveName(){
  const x=MM;if(!x||x.m.t!=='hatch'||x.step!==3)return;
  const v=String(($('#mmname')||{}).value||'').trim().slice(0,40);
  if(v){x.name=v;edit('p',x.uid+'/'+x.m.pid,'nick',v);}
  x.step=4;mmDraw();
}

/* ----- the words: [title, line, button] ----- */
function mmWords(x){
  const m=x.m,k=x.step,who=tName(S.trainers[x.uid]),it=m.gender==='Female'?'her':m.gender==='Male'?'him':'it';
  const ty=(Array.isArray(m.ty)?m.ty:[]).join(' and ');
  if(m.t==='hatch')return [
    [who+'’s egg is moving!','Tap the egg.','Tap the egg'],
    ['A crack!','Something inside is kicking. Keep going.','Tap again'],
    ['It’s coming out!','One more tap.','One more'],
    [m.sp+' hatched!',[ty?ty+' type':'',m.nat?m.nat+' nature':''].filter(Boolean).join(', ')+(ty||m.nat?'. ':'')+(clParse(m.d)?'Born '+clNice(m.d,{wd:false})+'.':''),mmCanName(x)?'':'Close','Give '+it+' a name'],
    ['Welcome, '+(x.name||m.sp)+'!',(x.name||m.sp)+' is with '+who+' now.','Done']][k];
  if(m.t==='evo')return [
    ['What? '+m.nm+' is evolving!',m.stone?'The '+m.stone+' is glowing.':m.nm+' is starting to glow.','Watch'],
    [m.nm+' is changing!','Hold your breath…',''],
    [m.nm+' evolved into '+m.sp+'!',(ty?ty+' type.':'')+(m.stone?' The '+m.stone+' is used up.':''),'Done']][k];
  if(m.t==='badge'){
    const b=BADGES.find(q=>q[0]===m.b)||['','Gym','The Gym Leader'],n=(m.own||[]).length;
    return [[b[2]+' has something for '+(x.own?'you.':who+'.'),'It catches the light.','Take the badge'],
      [who+' won the '+b[1]+' Badge!',n>=8?'All eight badges. The case is full!':'Badge '+Math.max(1,n)+' of 8.',x.own?'Pin it on':'Close']][k];
  }
  const n=num(m.n),need=num(m.need)||RIB_NEED;
  return [['The judges have decided…',m.hn+' contest. The hall goes quiet.','Hear the result'],
    [who+(m.nm?' and '+m.nm+' win':' wins')+' the '+m.hn+' Ribbon!',n>=need?'That opens the Grand Festival!':n+' of '+need+' ribbons for the Grand Festival.',x.own?'Take a bow':'Close']][k];
}
/* ----- the drawings ----- */
const MM_FARM='<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="mmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4fa3"/><stop offset=".55" stop-color="#e98f86"/><stop offset=".8" stop-color="#ffd08a"/></linearGradient></defs><rect width="1280" height="800" fill="url(#mmsky)"/><circle cx="470" cy="330" r="62" fill="#ffeab0"/><path d="M0 400Q180 290 380 370T760 340T1280 380V800H0z" fill="#8a6aa0"/><path d="M0 470Q260 380 560 440T1280 420V800H0z" fill="#4f7d5c"/><path d="M838 452V366l64-46 64 46v86z" fill="#b83a34"/><path d="M826 372l76-56 76 56-9 11-67-49-67 49z" fill="#fff3dd"/><path d="M880 452v-50h44v50z" fill="#7a2320"/><path d="M880 402l44 50M924 402l-44 50" stroke="#fff3dd" stroke-width="4"/><path d="M0 520Q340 440 700 500T1280 480V800H0z" fill="#6fa35a"/><path d="M0 476h400M0 502h400M900 470h380M900 496h380" stroke="#fff3dd" stroke-width="8"/><path d="M40 452v76M130 452v76M220 452v76M310 452v76M396 452v76M904 446v76M994 446v76M1084 446v76M1174 446v76M1264 446v76" stroke="#fff3dd" stroke-width="12"/><path d="M0 590Q400 530 800 570T1280 560V800H0z" fill="#4c8547"/></svg>';
const MM_NEST='<svg class="mmnest" viewBox="0 0 400 90"><ellipse cx="200" cy="58" rx="196" ry="30" fill="#2f5b35"/><path d="M14 48Q200 4 386 48 372 82 200 84 28 82 14 48z" fill="#d79b3e"/><path d="M30 44l60 22M80 32l50 38M140 26l34 44M210 24l-20 50M270 28l-46 44M330 36l-70 34M368 46l-60 20M52 60l70 10M290 72l60-14" stroke="#ffd98a" stroke-width="7" stroke-linecap="round"/></svg>';
const MM_CRACK=['','M23 35l9 9 8-9 7 7','M23 35l9 9 8-9 7 7M6 42l8-7 7 8 2-8M47 42l5-7 6 6M32 44l-3 9 5 6M40 35l3-9-5-7'];
const mmImg=(src,sp,cls)=>src?h`<img class="${cls||''}" src="${src}" alt="${sp}" draggable="false">`:h`<span class="mmini ${cls||''}">${sp}</span>`;
const mmRays=(col,op)=>`<div class="mmrays" style="--rc:${col};--ro:${op}"><i></i></div>`;
function mmConfetti(cols){
  let o='';
  for(let i=0;i<44;i++)o+=`<i style="left:${(i*37+5)%100}%;top:${(i*29+7)%92}%;width:${8+i%3*4}px;height:${14-i%4*2}px;background:${cols[i%cols.length]};rotate:${i*47%180}deg;animation-duration:${1.1+(i*7%10)/8}s"></i>`;
  return '<div class="mmconf" aria-hidden="true">'+o+'</div>';
}
/* the two halves of the shell, in the egg's own colours */
function mmShell(L){
  const s=eggCss(eggHex(L.s)),p=eggCss(eggHex(L.p));
  return `<svg class="mmsh l" viewBox="0 0 64 44"><path d="M5 12l8-8 8 9 9-9 8 9 9-9 12 10C59 32 47 42 32 42S5 32 5 12z" fill="${s}" stroke="#24387a" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 26q24-6 48 0l-4 7q-20-5-40 0z" fill="${p}"/></svg><svg class="mmsh r" viewBox="0 0 64 44"><path d="M6 40l8-8 8 8 9-8 9 8 9-8 9 7C56 18 46 3 32 3S8 18 6 40z" fill="${s}" stroke="#24387a" stroke-width="2.8" stroke-linejoin="round" transform="rotate(14 32 24)"/></svg>`;
}
const MM_BADGE_COL={coal:'#5a3a2c',forest:'#1f5a34',cobble:'#7a4a24',fen:'#8c2f5a',relic:'#46207a',mine:'#36465e',icicle:'#23608c',beacon:'#24508c'};
function mmArt(x){
  const m=x.m,k=x.step,P=x.pics;
  if(m.t==='hatch'){
    const L=eggLook(m.sp)||{s:'#FFF6E0',p:'#7CC57A',x:'',k:'spots',v:7};
    if(k<3)return {bg:MM_FARM,art:MM_NEST+`<button type="button" class="mmegg w${k}" data-act="mm_next" aria-label="Tap the egg">${eggSvg(L,false)}${k?`<svg class="mmcrack" viewBox="0 0 64 80" aria-hidden="true"><path d="${MM_CRACK[k]}"/></svg>`:''}</button>`};
    return {bg:MM_FARM,back:mmRays('#fff1b8',.5),art:MM_NEST+mmShell(L)+'<div class="mmpop">'+mmImg(P.b,m.sp,'mmhop').s+'</div>',flash:k===3};
  }
  if(m.t==='evo'){
    const c=EGG_TY[String((m.ty||[])[0]||'').toLowerCase()]||'#7f8fd0',dark=eggMix(c,'#120a24',.86);
    const sh='<div class="mmshade"></div>';
    if(k===0)return {bg:'',col:dark,art:sh+'<div class="mmpre">'+mmImg(P.a,m.from).s+'</div>'};
    if(k===1)return {bg:'',col:dark,back:mmRays(eggMix(c,'#120a24',.6),.8),art:sh+'<div class="mmpre mmold">'+mmImg(P.a,m.from,'sil').s+'</div><div class="mmnew">'+mmImg(P.b,m.sp,'sil').s+'</div>'};
    return {bg:'',col:eggMix(c,'#301030',.3),back:mmRays(eggMix(c,'#ffffff',.4),.7),art:sh+mmImg(P.b,m.sp).s,flash:true};
  }
  if(m.t==='badge'){
    const c=MM_BADGE_COL[m.b]||'#46207a',src=(BADGE_PIN[m.b]||{}).won||'';
    const bg=`<div class="mmcurt" style="--c1:${eggMix(c,'#0c0618',.35)};--c2:${c};--c3:${eggMix(c,'#ffffff',.12)}"></div>`;
    const floor=`<div class="mmfloor" style="background:${eggMix(c,'#0c0618',.62)}"></div><svg class="mmbeam" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="M160 0H240L380 560H20z" fill="#fff4dc" fill-opacity=".18"/><ellipse cx="200" cy="560" rx="180" ry="32" fill="#fff4dc" fill-opacity=".36"/></svg>`;
    if(k===0)return {bg,back:floor,art:`<button type="button" class="mmpin" data-act="mm_next" aria-label="Take the badge"><img src="${src}" alt="" draggable="false"></button>`};
    return {bg,back:floor+mmRays('#ffd76a',.32)+mmConfetti(['#ffe48a',eggMix(c,'#ffffff',.55),'#ffffff']),art:`<img class="mmgot" src="${src}" alt="" draggable="false">`,flash:true};
  }
  const hall=typeof CSV_HALLS==='object'&&CSV_HALLS[m.h]?m.h:'hearthome';
  return {bg:'',col:'#1a1230',back:`<img class="mmstage" src="art/contest/stage-${hall}.svg?v=1" alt="" draggable="false"><div class="mmdim ${k?'up':''}"></div>`+(k?mmConfetti(['#ffc93c','#ee4a52','#7fb2ec','#ffffff','#8ed06b']):''),
    art:'<div class="mmspot"></div>'+(m.sp?'<div class="mmlead">'+mmImg(P.b,m.sp,k?'mmhop':'').s+'</div>':'')+(k?`<div class="mmrib ${m.sp?'':'big'}" style="color:${ribColor(String(m.h))}">${RIB_GLYPH.s}</div>`:''),flash:false};
}
function mmDraw(){
  const x=MM,el=$('#moment');if(!x||!el)return;
  const m=x.m,k=x.step,W=mmWords(x),A=mmArt(x);
  const sc=el.querySelector('.mmscene');
  if(sc.dataset.s!==m.k){sc.dataset.s=m.k;sc.innerHTML=A.bg;}
  sc.style.background=A.col||'';
  el.setAttribute('aria-label',W[0]);
  el.querySelector('.mmart').innerHTML=(A.back||'')+'<div class="mmfig">'+A.art+'</div>'+(A.flash?'<div class="mmflash" aria-hidden="true"></div>':'');
  const won=m.t==='badge'&&k===1,rib=m.t==='rib'&&k===1,naming=m.t==='hatch'&&k===3&&!W[2];
  const last=(m.t==='hatch'&&k===4)||(m.t==='evo'&&k===2);
  el.querySelector('.mmbox').innerHTML=h`<div><h2>${W[0]}</h2>${W[1]?h`<p>${W[1]}</p>`:''}</div>
    ${won?h`<div class="mmcase" role="img" aria-label="${(m.own||[]).length+' of 8 badges'}">${BADGES.map(b=>h`<span class="${b[0]===m.b?'now':''}">${badgePin(b[0],(m.own||[]).includes(b[0]))}</span>`)}</div>`:''}
    ${rib?h`<div class="mmbar" role="img" aria-label="${num(m.n)+' of '+num(m.need)+' ribbons'}">${Array.from({length:clamp(num(m.need)||RIB_NEED,1,RIB_MAX)},(_,i)=>h`<i class="${i<num(m.n)?'on':''}"></i>`)}</div>`:''}
    ${naming?h`<form class="mmname"><label for="mmname">${W[3]}</label><input id="mmname" type="text" maxlength="40" autocomplete="off" placeholder="${m.sp}"><button type="submit" class="btn primary">Save</button><button type="button" class="btn" data-act="mm_noname">Not now</button></form>`:''}
    ${W[2]?h`<div class="mmbtns">${(k===0||(m.t==='hatch'&&k<3))?h`<button type="button" class="btn ghost" data-act="mm_close">Skip</button>`:''}${last&&x.own&&m.pid?h`<button type="button" class="btn" data-act="mm_page">See the sheet</button>`:''}<button type="button" class="btn primary" data-act="mm_next">${W[2]}</button></div>`:''}`.s;
  const f=el.querySelector('.mmbox .btn.primary[data-act]');
  if(f)f.focus({preventScroll:true});
}
function mmAct(d){
  switch(d.act){
    case 'mm_next':mmNext();break;
    case 'mm_close':mmClose();break;
    case 'mm_page':mmClose('pokemon');break;
    case 'mm_remove':mmRemove(d.uid,d.k);break;
    case 'mm_restore':mmRestore();break;
    case 'mm_noname':if(MM){MM.step=4;mmDraw();}break;
    case 'mm_watch':{const m=mmOf(d.uid).find(x=>x.k===d.k);if(m&&(S.me.admin||d.uid===S.me.id||mmSeenOf(d.uid).includes(m.k)))mmOpen(d.uid,m,false);break;}
  }
}

/* ----- the Overview: the latest moments, to watch or watch again ----- */
function mmLine(uid,m){
  const who=tName(S.trainers[uid]);
  if(m.t==='hatch')return h`<b>${who}</b>’s egg hatched into <b>${m.sp}</b>`;
  if(m.t==='evo')return h`<b>${who}</b>’s ${m.nm} evolved into <b>${m.sp}</b>`;
  if(m.t==='badge')return h`<b>${who}</b> won the <b>${(BADGES.find(b=>b[0]===m.b)||['','Gym'])[1]} Badge</b>`;
  return h`<b>${who}</b> won the <b>${m.hn} Ribbon</b>`;
}
/* Update 125: the GM can take a moment off the list; the last one removed can be put back until the page is reloaded. Only the
   reveal goes: the badge, ribbon or Pokémon stays as it is. */
function mmRemove(uid,k){
  const L=mmOf(uid),i=L.findIndex(x=>x.k===k);
  if(!S.me.admin||i<0)return;
  S.ui.mmGone={uid,m:L[i],seen:mmSeenOf(uid).includes(k)};
  edit('t',uid,'mm',L.filter(x=>x.k!==k));
  render();
}
function mmRestore(){
  const g=S.ui.mmGone;
  if(!S.me.admin||!g||!S.trainers[g.uid])return;
  S.ui.mmGone=null;
  const L=mmOf(g.uid);
  /* a newer moment about the same thing takes its place */
  if(!L.some(x=>x.k===g.m.k||x.r===g.m.r)){
    edit('t',g.uid,'mm',L.concat([g.m]).sort((a,b)=>num(a.at)-num(b.at)).slice(-MM_MAX));
    /* seen before: its player is not shown it again */
    const sn=mmSeenOf(g.uid);
    if(g.seen&&!sn.includes(g.m.k))edit('t',g.uid,'mmsn',sn.concat([g.m.k]));
  }
  render();
}
function mmPanel(){
  const L=[],g=S.me.admin&&S.ui.mmGone&&S.trainers[S.ui.mmGone.uid]?S.ui.mmGone:null;
  tids().forEach(uid=>mmOf(uid).forEach(m=>L.push({uid,m,sn:mmSeenOf(uid).includes(m.k)})));
  if(!L.length&&!g)return '';
  L.sort((a,b)=>num(b.m.at)-num(a.m.at));
  return h`<section class="panel" id="moments"><div class="ph"><h2>Big moments</h2></div>
    ${g?h`<div class="mmgone" role="status"><span>Removed: ${mmLine(g.uid,g.m)}</span><button class="btn sm" data-act="mm_restore">Undo</button></div>`:''}
    <ul class="mini-list mmlist">${L.slice(0,6).map(({uid,m,sn})=>sn||S.me.admin||uid===S.me.id
      ?h`<li><span>${mmLine(uid,m)}<span class="sub">${ago(m.at)}${S.me.admin&&!sn&&uid!==S.me.id?' · not watched by their player yet':''}</span></span><span class="mmdo"><button class="btn sm" data-act="mm_watch" data-uid="${uid}" data-k="${m.k}">Watch</button>${S.me.admin?h`<button class="btn sm ghost" data-act="mm_remove" data-uid="${uid}" data-k="${m.k}" title="Take this off the list. The badge, ribbon or Pokémon stays.">Remove</button>`:''}</span></li>`
      :h`<li><span><b>${tName(S.trainers[uid])}</b> has a big moment waiting<span class="sub">You can watch once they have seen it.</span></span></li>`)}</ul></section>`;
}
