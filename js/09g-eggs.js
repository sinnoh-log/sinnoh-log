'use strict';
/* Sinnoh Trainer Log · 09g-eggs. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Eggs players can see (Update 78) ----------
   The GM's egg list stays in gm/dash (eggs [{k, uid, sp, gender, due, days, at, ts, from, note, show}]), so the species stays
   secret. A copy for the table goes to meta/eggs (eggs [{k, uid, due, days, at, ts, from, note, sp?, gender?}]); sp and gender are there only
   when the GM ticked "Tell them what's inside". The GM gives an egg from the GM Desk (Give a Pokémon, "as an egg") or the
   GM Dashboard; the player sees it on their Pokémon page and in the Overview feed, counting down with the calendar.
   Hatching stays with the GM: it hands over the Pokémon, filled in from the Pokédex. */
S.ui.give=Object.assign({egg:false,gender:'',edays:'',efrom:'',enote:'',eshow:false},S.ui.give||{});

/* every egg this viewer may see: the GM's own list, or the copy published to the table */
function egList(){
  if(S.me.admin)return dashEggs();
  const L=(S.eggPub||{}).eggs;
  return Array.isArray(L)?L:[];
}
const egOf=uid=>egList().filter(e=>e&&e.uid===uid);

/* what the table is allowed to see of the GM's list */
function egPubList(){
  return dashEggs().filter(e=>e&&e.uid).map(e=>{
    const o={k:String(e.k),uid:String(e.uid),due:String(e.due||''),days:Math.max(0,Math.round(num(e.days))),at:String(e.at||''),ts:num(e.ts),from:String(e.from||''),note:String(e.note||'')};
    if(e.show){o.sp=String(e.sp||'');if(e.gender)o.gender=String(e.gender);}
    return o;
  });
}
let egTimer=0;
function egPubSoon(){
  if(!S.me.admin||!S.gmIn)return;   /* never publish before the GM's own list has arrived, or it would wipe the table's copy */
  clearTimeout(egTimer);
  egTimer=setTimeout(()=>{
    egTimer=0;
    const nv=egPubList(),cur=(S.eggPub||{}).eggs;
    if(JSON.stringify(nv)===JSON.stringify(Array.isArray(cur)?cur:[]))return;
    edit('eg','eggs','eggs',nv);
  },120);
}

/* add an egg to the GM's list: o {uid, sp, gender, days ('' = from the Pokédex), from, note, show}. true when added */
function eggAdd(o){
  if(!S.me.admin)return false;
  const uid=o.uid&&S.trainers[o.uid]?o.uid:'',sp=String(o.sp||'').trim();
  if(!uid){toast('There are no trainers yet.');return false;}
  if(!sp){toast('Type the species the egg will hatch into.');return false;}
  const r=pxRec(sp),auto=r&&parseInt(r.hr,10);
  const typed=String(o.days==null?'':o.days).trim()!=='';
  const days=typed?Math.max(0,Math.round(num(o.days))):(auto||10);
  const today=clToday()||'';
  const e={k:rkKey(),uid,sp:(speciesInfo(sp)||{name:sp}).name||sp,days,due:today?clAdd(today,days):'',at:today,ts:Date.now(),
    gender:GENDERS.includes(o.gender)?o.gender:'',from:String(o.from||'').trim().slice(0,80),note:String(o.note||'').trim().slice(0,300),show:!!o.show};
  edit('gd','dash','eggs',dashEggs().concat([e]));
  const what=(e.gender&&e.gender!=='Genderless'?e.gender.toLowerCase()+' ':'')+e.sp;
  toast(tName(S.trainers[uid])+' has '+(e.show?'an egg: '+what:'an egg ('+what+', kept secret)')+': '+days+' day'+(days===1?'':'s')+' to hatch'
    +(typed?'':(auto?' (from the Pokédex)':' (no hatch time in the Pokédex, so 10)'))+(today?'':'. Set a date on the Calendar so it counts down by itself')+'. They can see it on their Pokémon page.',true);
  return true;
}
/* move an egg's hatch day: by the calendar when it has a due date, else its day count */
function eggShift(k,n){
  edit('gd','dash','eggs',dashEggs().map(x=>{
    if(x.k!==k)return x;
    if(clParse(x.due))return Object.assign({},x,{due:clAdd(x.due,n)});
    return Object.assign({},x,{days:Math.max(0,Math.round(num(x.days))+n)});
  }));
}

/* ----- the egg itself: a small picture, spotted, that wobbles when it is ready ----- */
function eggArt(ready){
  return raw(`<svg class="eggart${ready?' ready':''}" viewBox="0 0 64 80" aria-hidden="true"><path d="M32 3C17 3 5 30 5 49c0 16 12 28 27 28s27-12 27-28C59 30 47 3 32 3z" fill="var(--egg-shell)" stroke="var(--frame)" stroke-width="3"/><circle cx="22" cy="34" r="6" fill="var(--egg-spot)"/><circle cx="41" cy="26" r="4.5" fill="var(--egg-spot)"/><circle cx="44" cy="52" r="7" fill="var(--egg-spot)"/><circle cx="24" cy="60" r="4" fill="var(--egg-spot)"/><path d="M15 26c3-8 8-14 12-16" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`);
}
function eggCard(e,gm){
  const left=dashEggLeft(e),tot=Math.max(1,num(e.days)),ready=left<=0;
  const pct=clamp(Math.round(100*(tot-Math.max(0,left))/tot),0,100);
  const sp=String(e.sp||'');
  const title=sp&&(e.show||!gm)?sp+' egg':'Mystery egg';
  const when=ready?'Ready to hatch!':left+' day'+(left===1?'':'s')+' to go';
  return h`<article class="egg ${ready?'ready':''}" data-egg="${e.k}">
    <div class="eggpic">${eggArt(ready)}</div>
    <div class="eggtx">
      <h3>${title}${(e.show||!gm)&&sp?genPill(e.gender):''}</h3>
      ${gm&&sp&&!e.show?h`<p class="sub"><span class="pill gm">GM only</span> Hatches into <b>${e.gender&&e.gender!=='Genderless'?e.gender.toLowerCase()+' ':''}${sp}</b>. The player sees “Mystery egg”.</p>`:''}
      ${e.from?h`<p class="sub">From <b>${e.from}</b>${clParse(e.at)?' · '+clNice(e.at):''}</p>`:clParse(e.at)?h`<p class="sub">Received ${clNice(e.at)}</p>`:''}
      ${e.note?h`<p class="eggnote">${e.note}</p>`:''}
      <div class="eggbar" role="progressbar" aria-label="Hatching" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="${'width:'+pct+'%'}"></i></div>
      <p class="sub"><b>${when}</b>${!ready&&clParse(e.due)?' · due '+clNice(e.due):''}${ready&&!gm?' The GM will hatch it.':''}</p>
      ${gm?h`<div class="row">
        <button class="btn sm ${ready?'primary':''}" data-act="gd_hatch" data-k="${e.k}">${ready?'Hatch':'Hatch now'}</button>
        <button class="btn sm ghost" data-act="eg_day" data-k="${e.k}" data-d="-1" aria-label="One day sooner">−1 day</button>
        <button class="btn sm ghost" data-act="eg_day" data-k="${e.k}" data-d="1" aria-label="One day later">+1 day</button>
        <button class="btn sm ghost" data-act="eg_show" data-k="${e.k}">${e.show?'Hide what’s inside':'Tell them what’s inside'}</button>
        <button class="btn sm ghost ${S.ui.confirm==='egdel|'+e.k?'danger armed':''}" data-act="eg_del" data-k="${e.k}">${S.ui.confirm==='egdel|'+e.k?'Tap again to take it back':'Take it back'}</button>
      </div>`:''}
    </div>
  </article>`;
}
/* the Eggs list on a trainer's Pokémon page; '' when they carry none */
function eggPanel(uid){
  const L=egOf(uid);
  if(!L.length)return '';
  const gm=!!S.me.admin;
  return h`<div class="list" id="eggs"><div class="ph"><h2>Eggs</h2><span class="sub">${L.length} ${L.length===1?'egg':'eggs'}${clToday()?' · they count down with the calendar':''}</span></div>
    <div class="eggs">${L.map(e=>eggCard(e,gm))}</div></div>`;
}
/* Overview feed lines for eggs given */
function eggFeed(add){
  egList().forEach(e=>{if(e&&e.ts&&S.trainers[e.uid])add(num(e.ts),'Team',h`<b>${tName(S.trainers[e.uid])}</b> received an egg${e.from?' from '+e.from:''}.`);});
}

/* ----- GM Desk: the egg part of Give a Pokémon ----- */
function eggGenSel(key,v){
  return h`<label class="fld"><span class="fl">Gender</span><select data-u="${key}" data-nr><option value="" ${v?'':raw('selected')}>Not set</option>${GENDERS.map(x=>h`<option value="${x}" ${v===x?raw('selected'):''}>${x}</option>`)}</select></label>`;
}
function giveEggFields(){
  const g=S.ui.give;
  return h`${eggGenSel('give.gender',g.gender)}
      <label class="fld"><span class="fl">Hatches in (days)</span><input type="number" min="0" inputmode="numeric" data-u="give.edays" data-nr value="${g.edays}" placeholder="From the Pokédex"></label>
      <label class="fld"><span class="fl">From (the player sees this)</span><input type="text" data-u="give.efrom" data-nr value="${g.efrom}" maxlength="80" placeholder="e.g. Gardenia, Eterna Gym"></label>
      <label class="fld wide"><span class="fl">What it looks like (optional, the player sees this)</span><input type="text" data-u="give.enote" data-nr value="${g.enote}" maxlength="300" placeholder="e.g. Warm to the touch, with green leafy spots"></label>
      <label class="row wide"><input type="checkbox" data-u="give.eshow" data-nr ${g.eshow?raw('checked'):''}><span>Tell them what’s inside (otherwise it is a Mystery egg until it hatches)</span></label>`;
}
function giveEgg(){
  const g=S.ui.give;
  const uid=g.uid&&S.trainers[g.uid]?g.uid:tids()[0];
  if(!eggAdd({uid,sp:g.sp,gender:g.gender,days:g.edays,from:g.efrom,note:g.enote,show:g.eshow}))return;
  g.sp='';g.gender='';g.edays='';g.efrom='';g.enote='';g.eshow=false;
  render();
}

function egAct(b){
  const d=b.dataset;
  if(!S.me.admin)return;
  switch(d.act){
    case 'eg_give':giveEgg();break;
    case 'eg_day':eggShift(d.k,num(d.d));render();break;
    case 'eg_show':edit('gd','dash','eggs',dashEggs().map(x=>x.k===d.k?Object.assign({},x,{show:!x.show}):x));render();break;
    case 'eg_del':{
      const key='egdel|'+d.k;
      if(S.ui.confirm===key){S.ui.confirm=null;edit('gd','dash','eggs',dashEggs().filter(x=>x.k!==d.k));toast('The egg is taken back.',true);render();}
      else{S.ui.confirm=key;render();setTimeout(()=>{if(S.ui.confirm===key){S.ui.confirm=null;render();}},4000);}
      break;}
  }
}
