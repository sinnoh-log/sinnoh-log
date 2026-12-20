'use strict';
/* Sinnoh Trainer Log · 09g-eggs. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Eggs players can see (Update 78) ----------
   The GM's egg list stays in gm/dash (eggs [{k, uid, sp, gender, due, days, at, ts, from, note, show,
   nat {n, up, down}, mv [move names], fill}]), so the species stays
   secret (left: days to go the GM set by hand, used when the calendar has no date). A copy for the table goes to meta/eggs (eggs [{k, uid, due, days, left?, at, ts, from, note, sp?, gender?}]); sp and gender are there only
   when the GM ticked "Tell them what's inside". The GM gives an egg from the GM Desk (Give a Pokémon, "as an egg") or the
   GM Dashboard; the player sees it on their Pokémon page and in the Overview feed, counting down with the calendar.
   Hatching stays with the GM: it hands over the Pokémon, filled in from the Pokédex. Update 79: the GM can set the nature
   and the moves it hatches with (GM only, never published); the handbook's moves fill the free slots unless fill is off. */
S.ui.give=Object.assign({egg:false,gender:'',edays:'',efrom:'',enote:'',eshow:false,ehint:false},S.ui.give||{});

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
    if(e.left!=null&&e.left!=='')o.left=Math.max(0,Math.round(num(e.left)));
    if(e.show){o.sp=String(e.sp||'');if(e.gender)o.gender=String(e.gender);}
    if(e.show||e.hint){const L=eggLook(e.sp);if(L)o.look=L;}   /* the egg's own design (Update 80), only when it may give the species away */
    return o;
  });
}
let egTimer=0;
function egPubSoon(){
  if(!S.me.admin||!S.gmIn)return;   /* never publish before the GM's own list has arrived, or it would wipe the table's copy */
  clearTimeout(egTimer);
  egTimer=setTimeout(()=>{
    egTimer=0;
    /* the egg groups (for the designs) come with pta-extra; publish once they are in, or without them if they never come */
    Promise.resolve(typeof pxLoad==='function'?pxLoad():null).catch(()=>null).then(()=>{
      const nv=egPubList(),cur=(S.eggPub||{}).eggs;
      if(shCanon(nv)===shCanon(Array.isArray(cur)?cur:[]))return;   /* key order ignored: the database hands keys back sorted, and a plain compare kept republishing (Update 94) */
      edit('eg','eggs','eggs',nv);
    });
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
    gender:GENDERS.includes(o.gender)?o.gender:'',from:String(o.from||'').trim().slice(0,80),note:String(o.note||'').trim().slice(0,300),show:!!o.show,hint:!!o.hint};
  edit('gd','dash','eggs',dashEggs().concat([e]));
  const what=(e.gender&&e.gender!=='Genderless'?e.gender.toLowerCase()+' ':'')+e.sp;
  toast(tName(S.trainers[uid])+' has '+(e.show?'an egg: '+what:'an egg ('+what+', kept secret)')+': '+days+' day'+(days===1?'':'s')+' to hatch'
    +(typed?'':(auto?' (from the Pokédex)':' (no hatch time in the Pokédex, so 10)'))+(today?'':'. Set a date on the Calendar so it counts down by itself')+'. They can see it on their Pokémon page.',true);
  return true;
}
/* move an egg's hatch day by n (−1 sooner, +1 later), always from what the card shows now, so the count and the bar follow.
   With a calendar date the due day is set from today; with none the count is kept in left (and any due day moves with it).
   days, the whole hatch time the bar is measured against, only grows (when the egg is put back past it), so sooner fills the bar (Update 93). */
function eggShift(k,n){
  const t=clToday();
  edit('gd','dash','eggs',dashEggs().map(x=>{
    if(x.k!==k)return x;
    const now=Math.max(0,Math.round(dashEggLeft(x))),left=Math.max(0,now+Math.round(num(n)));
    const y=Object.assign({},x);
    if(t){y.due=clAdd(t,left);delete y.left;}
    else{y.left=left;if(clParse(x.due))y.due=clAdd(x.due,left-now);}
    y.days=Math.max(Math.round(num(x.days)),left);
    return y;
  }));
}

/* ----- nature and moves it hatches with (Update 79) ----- */
/* the 25 natures of the games, as suggestions: [name, raises, lowers] ('' for the five that change nothing) */
const EGG_NATURES=[['Hardy','',''],['Lonely','atk','def'],['Brave','atk','spe'],['Adamant','atk','spa'],['Naughty','atk','spd'],
  ['Bold','def','atk'],['Docile','',''],['Relaxed','def','spe'],['Impish','def','spa'],['Lax','def','spd'],
  ['Timid','spe','atk'],['Hasty','spe','def'],['Serious','',''],['Jolly','spe','spa'],['Naive','spe','spd'],
  ['Modest','spa','atk'],['Mild','spa','def'],['Quiet','spa','spe'],['Bashful','',''],['Rash','spa','spd'],
  ['Calm','spd','atk'],['Gentle','spd','def'],['Sassy','spd','spe'],['Careful','spd','spa'],['Quirky','','']];
const egNatOf=n=>EGG_NATURES.find(x=>x[0].toLowerCase()===String(n||'').trim().toLowerCase());
const egMoves=e=>(Array.isArray(e&&e.mv)?e.mv:[]).map(x=>String(x||'').trim()).filter(Boolean);
const egHasSet=e=>!!(e&&((e.nat&&(e.nat.n||e.nat.up||e.nat.down))||egMoves(e).length));
const egStat=k=>{const s=STATS.find(x=>x[0]===k);return s?s[1]:'';};
function egNatTxt(n){
  if(!n||!(n.n||n.up||n.down))return '';
  const eff=[n.up?'+'+egStat(n.up):'',n.down?'−'+egStat(n.down):''].filter(Boolean).join(', ');
  return (n.n||'Nature')+(eff?' ('+eff+')':'');
}
/* one move row for a sheet, from the handbook when the name is in it */
function egMoveRow(name){
  const L=PTA.lists,d=L&&L.moveMap?L.moveMap.get(dexKey(name)):null;
  return d?{name:d.n,freq:d.f||'At-Will',kind:d.k||'Physical',range:d.r||'',type:d.t||'Normal',dice:d.d||'',text:d.x||'',used:0}
    :{name,freq:'',kind:'',range:'',type:'',dice:'',text:'',used:0};
}
/* after Hatch has made the Pokémon (filled in from the handbook): put on the nature and moves the GM chose */
async function eggHatchExtras(uid,pid,e){
  const id=uid+'/'+pid,n=e.nat||{},want=egMoves(e);
  if(n.n||n.up||n.down){edit('p',id,'natureName',String(n.n||''));edit('p',id,'up',n.up||'');edit('p',id,'down',n.down||'');}
  if(!want.length)return;
  if(!PTA.lists)await ptaLists();
  const m=getLocal('p',id)||{};
  const rows=want.slice(0,TPL_MAX.moves).map(egMoveRow);
  if(e.fill!==false){
    const have=new Set(rows.map(r=>dexKey(r.name)));
    (m.moves||[]).forEach(x=>{if(rows.length<TPL_MAX.moves&&x&&x.name&&!have.has(dexKey(x.name))){rows.push(Object.assign({},x,{used:0}));have.add(dexKey(x.name));}});
  }
  edit('p',id,'moves',rows);
}
/* the GM's editor on an egg card: S.ui.ege {k, n, up, down, mv[6], fill} */
S.ui.ege=S.ui.ege||{k:''};
function egEditOpen(k){
  const e=dashEggs().find(x=>x.k===k);if(!e)return;
  const n=e.nat||{},mv=egMoves(e);
  const t=egNatOf(n.n),same=t&&(n.up||'')===t[1]&&(n.down||'')===t[2];   /* stats that only follow the nature stay blank, so a new nature brings its own */
  S.ui.ege={k,n:n.n||'',up:same?'':n.up||'',down:same?'':n.down||'',fill:e.fill!==false};
  for(let i=0;i<TPL_MAX.moves;i++)S.ui.ege['m'+i]=mv[i]||'';
  if(!PTA.lists)ptaLists();
}
function egEditSave(){
  const u=S.ui.ege,k=u.k;if(!k)return;
  let up=u.up||'',down=u.down||'';
  const nat=egNatOf(u.n);
  if(nat&&!up&&!down){up=nat[1];down=nat[2];}
  if(up&&up===down){toast('A nature can’t raise and lower the same stat.');return;}
  const mv=[];for(let i=0;i<TPL_MAX.moves;i++){const v=String(u['m'+i]||'').trim();if(v&&!mv.some(x=>dexKey(x)===dexKey(v)))mv.push(v.slice(0,60));}
  const nn={n:nat?nat[0]:String(u.n||'').trim().slice(0,30),up,down};
  edit('gd','dash','eggs',dashEggs().map(x=>x.k===k?Object.assign({},x,{nat:nn,mv,fill:!!u.fill}):x));
  S.ui.ege={k:''};
  toast('Saved. It will hatch'+(nn.n||up||down?' with a '+egNatTxt(nn)+' nature':'')+(mv.length?(nn.n||up||down?' and ':' with ')+mv.join(', ')+(u.fill?' (the handbook’s moves fill the free slots)':''):'')+'.',true);
  render();
}
function egEditor(e){
  const u=S.ui.ege,sel=(key,v,lab)=>h`<label class="fld"><span class="fl">${lab}</span><select data-u="${'ege.'+key}" data-nr><option value="">${u.n&&egNatOf(u.n)?'From the nature':'None'}</option>${STATS.map(s=>h`<option value="${s[0]}" ${v===s[0]?raw('selected'):''}>${s[1]}</option>`)}</select></label>`;
  return h`<div class="egged">
    <p class="sub"><span class="pill gm">GM only</span> What it hatches with. Players never see this.</p>
    <div class="fgrid">
      <label class="fld"><span class="fl">Nature</span><input type="text" list="dl-natures" data-u="ege.n" data-nr value="${u.n}" placeholder="e.g. Timid" maxlength="30"></label>
      ${sel('up',u.up,'Nature raises')}${sel('down',u.down,'Nature lowers')}
    </div>
    <p class="fl">Moves (type a name; the handbook fills in the rest when it hatches)</p>
    <div class="fgrid">${Array.from({length:TPL_MAX.moves},(_,i)=>h`<label class="fld"><span class="fl">Move ${i+1}</span><input type="text" list="dl-moves" data-u="${'ege.m'+i}" data-nr value="${u['m'+i]||''}" autocomplete="off"></label>`)}</div>
    <label class="row"><input type="checkbox" data-u="ege.fill" data-nr ${u.fill?raw('checked'):''}><span>Fill any free slots with its usual moves from the handbook</span></label>
    <datalist id="dl-natures">${EGG_NATURES.map(x=>h`<option value="${x[0]}">${x[1]?'+'+egStat(x[1])+', −'+egStat(x[2]):'No change'}</option>`)}</datalist>
    <div class="row"><button class="btn primary sm" data-act="eg_esave">Save</button><button class="btn sm ghost" data-act="eg_eclose">Cancel</button></div>
  </div>`;
}

/* ----- the egg itself: a small picture, spotted, that wobbles when it is ready ----- */
function eggArt(ready,look){return raw(eggSvg(look,ready));}   /* js/09h-egg-art.js */
function eggCard(e,gm){
  const left=dashEggLeft(e),tot=Math.max(1,num(e.days),left),ready=left<=0;
  const pct=clamp(Math.round(100*(tot-Math.max(0,left))/tot),0,100);
  const sp=String(e.sp||'');
  const title=sp&&(e.show||!gm)?sp+' egg':'Mystery egg';
  const when=ready?'Ready to hatch!':left+' day'+(left===1?'':'s')+' to go';
  return h`<article class="egg ${ready?'ready':''} ${gm&&S.ui.ege.k===e.k?'editing':''}" data-egg="${e.k}">
    <div class="eggpic">${eggArt(ready,gm?eggLook(e.sp):e.look)}</div>
    <div class="eggtx">
      <h3>${title}${(e.show||!gm)&&sp?genPill(e.gender):''}</h3>
      ${gm&&sp&&!e.show?h`<p class="sub"><span class="pill gm">GM only</span> Hatches into <b>${e.gender&&e.gender!=='Genderless'?e.gender.toLowerCase()+' ':''}${sp}</b>. The player sees “Mystery egg”${e.hint?', with this shell':' with a plain shell'}.</p>`:''}
      ${e.from?h`<p class="sub">From <b>${e.from}</b>${clParse(e.at)?' · '+clNice(e.at):''}</p>`:clParse(e.at)?h`<p class="sub">Received ${clNice(e.at)}</p>`:''}
      ${e.note?h`<p class="eggnote">${e.note}</p>`:''}
      <div class="eggbar" role="progressbar" aria-label="Hatching" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="${'width:'+pct+'%'}"></i></div>
      <p class="sub"><b>${when}</b>${!ready&&clParse(e.due)?' · due '+clNice(e.due):''}${ready&&!gm?' The GM will hatch it.':''}</p>
      ${gm&&egHasSet(e)?h`<p class="sub"><span class="pill gm">GM only</span> Hatches with ${[egNatTxt(e.nat||{})?'a '+egNatTxt(e.nat)+' nature':'',egMoves(e).length?egMoves(e).join(', ')+(e.fill!==false?' (plus its usual moves)':''):''].filter(Boolean).join(' and ')}.</p>`:''}
      ${gm&&S.ui.ege.k===e.k?egEditor(e):''}
      ${gm?h`<div class="row">
        <button class="btn sm ${ready?'primary':''}" data-act="gd_hatch" data-k="${e.k}">${ready?'Hatch':'Hatch now'}</button>
        <button class="btn sm ghost" data-act="eg_day" data-k="${e.k}" data-d="-1" aria-label="One day sooner">−1 day</button>
        <button class="btn sm ghost" data-act="eg_day" data-k="${e.k}" data-d="1" aria-label="One day later">+1 day</button>
        ${S.ui.ege.k===e.k?'':h`<button class="btn sm ghost" data-act="eg_edit" data-k="${e.k}">${egHasSet(e)?'Change nature and moves':'Set nature and moves'}</button>`}
        ${e.show?'':h`<button class="btn sm ghost" data-act="eg_hint" data-k="${e.k}">${e.hint?'Give it a plain shell':'Let the shell hint at it'}</button>`}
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
  if(gm&&typeof pxLoad==='function')pxLoad();   /* egg groups, for the designs */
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
      <label class="row wide"><input type="checkbox" data-u="give.eshow" data-nr ${g.eshow?raw('checked'):''}><span>Tell them what’s inside (otherwise it is a Mystery egg until it hatches)</span></label>
      <label class="row wide"><input type="checkbox" data-u="give.ehint" data-nr ${g.ehint?raw('checked'):''}><span>Let the shell hint at it (a Mystery egg still shows its own colours and pattern)</span></label>`;
}
function giveEgg(){
  const g=S.ui.give;
  const uid=g.uid&&S.trainers[g.uid]?g.uid:tids()[0];
  if(!eggAdd({uid,sp:g.sp,gender:g.gender,days:g.edays,from:g.efrom,note:g.enote,show:g.eshow,hint:g.ehint}))return;
  g.sp='';g.gender='';g.edays='';g.efrom='';g.enote='';g.eshow=false;g.ehint=false;
  render();
}

function egAct(b){
  const d=b.dataset;
  if(!S.me.admin)return;
  switch(d.act){
    case 'eg_give':giveEgg();break;
    case 'eg_edit':{
      egEditOpen(d.k);
      const e=dashEggs().find(x=>x.k===d.k);
      if(d.go&&e){S.viewUid=e.uid;setTab('pokemon');setTimeout(()=>{const el=document.querySelector('[data-egg="'+d.k+'"]');if(el)el.scrollIntoView({block:'center'});},60);}
      else render();
      break;}
    case 'eg_esave':egEditSave();break;
    case 'eg_eclose':S.ui.ege={k:''};render();break;
    case 'eg_day':eggShift(d.k,num(d.d));render();break;
    case 'eg_hint':edit('gd','dash','eggs',dashEggs().map(x=>x.k===d.k?Object.assign({},x,{hint:!x.hint}):x));render();break;
    case 'eg_show':edit('gd','dash','eggs',dashEggs().map(x=>x.k===d.k?Object.assign({},x,{show:!x.show}):x));render();break;
    case 'eg_del':{
      const key='egdel|'+d.k;
      if(S.ui.confirm===key){S.ui.confirm=null;edit('gd','dash','eggs',dashEggs().filter(x=>x.k!==d.k));toast('The egg is taken back.',true);render();}
      else{S.ui.confirm=key;render();setTimeout(()=>{if(S.ui.confirm===key){S.ui.confirm=null;render();}},4000);}
      break;}
  }
}
