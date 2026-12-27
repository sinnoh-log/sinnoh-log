/* ---------- Favorite flavors, berries and Contest Treats (Update 116) ----------
   Rules from the PTA 3.5 Player's Handbook: natures and favorite flavors (p. 111), berries (pp. 168-169), Contest Treats (p. 170).
   A nature's raised stat gives the favorite flavor, its lowered stat the disliked one. Mints change the stats but not the taste, so the
   nature's name decides; the Raises and Lowers boxes only count when no known nature is written.
   Nothing new is stored: treats change a Pokémon's contest stats (cs) and its trainer's items. */
/* flavor key: [flavor, contest type, stat] */
const BF_FL={S:['Spicy','Cool','atk'],O:['Sour','Tough','def'],D:['Dry','Beauty','spa'],B:['Bitter','Clever','spd'],W:['Sweet','Cute','spe']};
const BF_K=Object.keys(BF_FL);
const bfOfStat=s=>BF_K.find(k=>BF_FL[k][2]===s)||'';
/* every berry: rarity in the wild (c common, u uncommon, r rare), name, flavors */
const BF_LIST=('c Aspear O|c Cheri S|c Chesto D|c Pecha W|c Persim DSOW|c Rawst B|u Lum DBSW|c Oran DBSO|u Sitrus DBOW|u Aguav B|u Figy S|u Iapapa O|u Mago W|u Wiki D|r Grepa DOW|r Hondew DBS|r Kelpsy DBO|r Pomeg BSW|r Qualot SOW|r Tamato DS|u Babiri DS|u Charti DS|u Chilan DW|u Chople BS|u Coba DB|u Colbur BO|u Haban BW|u Kasib DW|u Kebia DO|u Occa SW|u Passho DB|u Payapa OW|u Rindo BS|u Roseli DW|u Shuca SW|u Tanga SO|u Wacan OW|u Yache DO|r Apicot DSO|r Ganlon DBW|r Lansat DBSOW|r Liechi DSW|r Micle DW|r Petaya BSO|r Salac BOW|r Starf DBSOW|r Custap BW|r Enigma DS|r Jaboca BO|r Kee DW|r Leppa BSOW|r Maranga DB|r Rowap DW|c Belue SO|c Bluk DW|c Cornn DW|c Durin BO|c Magost BW|c Nanab BW|c Nomel SO|c Pamtre DW|c Pinap SO|c Rabuta BO|c Razz DS|c Spelon DS|c Watmel BW|c Wepear BO').split('|').map(x=>{const [r,n,f]=x.split(' ');return {n,r,f};});
const BF_MAP=(()=>{const m=new Map();BF_LIST.forEach(b=>{const k=dexKey(b.n);m.set(k,b);m.set(k+'berry',b);m.set(k+'berries',b);});
  const j=m.get('jaboca');['jacoba','jacobaberry','jacobaberries'].forEach(k=>m.set(k,j));return m;})();   /* the handbook spells it Jacoba */
const bfBerry=name=>BF_MAP.get(dexKey(name))||null;
/* these confuse whoever eats them, unless it likes the flavor */
const BF_CONF={S:'Figy',O:'Iapapa',D:'Wiki',B:'Aguav',W:'Mago'};

const bfNat=n=>{const k=dexKey(n);return k?EGG_NATURES.find(x=>dexKey(x[0])===k)||null:null;};
/* what a Pokémon likes and dislikes: {like, no}, {} for a nature with no favorite, null when nothing is known */
function bfTaste(m){
  if(!m)return null;
  const n=bfNat(m.natureName);
  const up=n?n[1]:m.up,dn=n?n[2]:m.down;
  if(n&&!up)return {};
  return up&&dn&&up!==dn?{like:bfOfStat(up),no:bfOfStat(dn)}:null;
}
/* 'like', 'no', 'both' or '' for a set of flavors */
function bfReact(t,f){
  const l=!!(t&&t.like&&f.includes(t.like)),d=!!(t&&t.no&&f.includes(t.no));
  return l&&d?'both':l?'like':d?'no':'';
}
const bfTag=k=>h`<span class="ct ${BF_FL[k][1].toLowerCase()}">${BF_FL[k][0]}</span>`;
const bfDot=k=>h`<i class="bfd bf${k}"></i>`;
const bfDots=b=>h`<span class="bfds" role="img" aria-label="${[...b.f].map(k=>BF_FL[k][0]).join(', ')}">${[...b.f].map(bfDot)}</span>`;
const bfAnd=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a[a.length-1];

/* ----- the Nature list on a Pokémon's sheet: picking one also sets the stats it raises and lowers ----- */
function bfNatField(id,m){
  const cur=String(m.natureName||''),n=bfNat(cur);
  const opt=x=>h`<option value="${x[0]}" ${n===x?raw('selected'):''}>${x[0]}${x[1]?' (−'+STATS.find(s=>s[0]===x[2])[2]+')':''}</option>`;
  return h`<label class="fld"><span class="fl">Nature</span><select ${bd('p',id,'natureName')}><option value="">Not set</option>${cur&&!n?h`<option value="${cur}" selected>${cur}</option>`:''}${STATS.map(s=>h`<optgroup label="Raises ${s[1]}">${EGG_NATURES.filter(x=>x[1]===s[0]).map(opt)}</optgroup>`)}<optgroup label="No change">${EGG_NATURES.filter(x=>!x[1]).map(opt)}</optgroup></select></label>`;
}
function bfNatPicked(id,v){
  const n=bfNat(v);
  if(v&&!n)return;   /* a nature of the table's own: leave its stats alone */
  edit('p',id,'up',n?n[1]:'');
  edit('p',id,'down',n?n[2]:'');
}

/* ----- the liked and disliked panel, on the sheet and while editing ----- */
function bfPanel(m){
  const t=bfTaste(m);
  if(!t)return h`<div class="bffood"><p class="sub bfw">Pick a nature to see the flavors and berries it likes.</p></div>`;
  if(!t.like)return h`<div class="bffood"><p class="bfw"><b>No favorite flavor.</b> <span class="sub">A ${bfNat(m.natureName)[0]} Pokémon has no liked or disliked foods.</span></p></div>`;
  const all=!!S.ui.open['bf'+m.id],u=BF_FL[t.like],d=BF_FL[t.no];
  const pick=w=>BF_LIST.filter(b=>bfReact(t,b.f)===w).sort((a,b)=>a.f.length-b.f.length);
  const li=b=>h`<li>${itemMini(b.n)}<span>${b.n}</span>${bfDots(b)}</li>`;
  const col=(w,head,k)=>{const x=pick(w),o=x.filter(b=>b.r!=='c');
    return h`<section><h3>${head} ${bfTag(k)}</h3><ul class="bfl">${x.filter(b=>b.r==='c').map(li)}</ul>${all?h`<ul class="bfl">${o.map(li)}</ul>`:''}</section>`;};
  const more=BF_LIST.filter(b=>b.r!=='c'&&['like','no'].includes(bfReact(t,b.f))).length;
  return h`<div class="bffood">${col('like','Likes',t.like)}${col('no','Dislikes',t.no)}
    <div class="bff"><p class="sub">${u[0]} treats give 1 extra ${u[1]} point, ${d[0].toLowerCase()} treats give 1 less ${d[1]} point. ${BF_CONF[t.like]} Berries won’t confuse ${mName(m)}. Berries with both flavors are left out.</p>
      <button class="btn sm" data-act="toggle" data-key="${'bf'+m.id}" aria-expanded="${String(all)}">${all?'Show common berries only':'Show '+more+' rarer berries'}</button>
      <p class="sub bfkey">${BF_K.map(k=>h`<span>${bfDot(k)}${BF_FL[k][0]}</span>`)}</p></div></div>`;
}
/* a line beside a held berry */
function bfHeld(m){
  const b=bfBerry(m.item),r=b?bfReact(bfTaste(m),b.f):'';
  if(!r)return '';
  const t=bfTaste(m),calm=r==='like'&&BF_CONF[t.like]===b.n;
  return h`<span class="pill bfr ${r}">${r==='like'?mName(m)+' likes this'+(calm?' and won’t be confused':''):r==='no'?mName(m)+' dislikes this':mName(m)+' likes part of this and dislikes the rest'}</span>`;
}
/* in the Shop: who in the buyer's party likes a berry */
function bfShop(name,uid){
  const b=bfBerry(name);
  if(!b)return '';
  const who=w=>partyOf(uid).filter(m=>bfReact(bfTaste(m),b.f)===w).map(mName);
  const l=who('like'),d=who('no');
  return h`<p class="bfshop">${bfDots(b)}${l.length?h`<span class="pill bfr like">${bfAnd(l)} ${l.length>1?'like':'likes'} this</span>`:''}${d.length?h`<span class="pill bfr no">${bfAnd(d)} ${d.length>1?'dislike':'dislikes'} this</span>`:''}</p>`;
}

/* ---------- Treats: a view on the Contests page ---------- */
S.ui.bft=S.ui.bft||{pick:[],src:'all',cook:'',bag:null,to:'',box:false,fl:'',roll:'',skill:'perform',chef:null,chefF:'S',tie:[],msg:'',undo:null};
const BF_MAX=4,BF_SK=['perform','medicine','sleight'];
const bfHasFeat=(uid,name)=>((S.trainers[uid]||{}).features||[]).some(f=>f&&dexKey(f.name)===dexKey(name));
/* the most contest points treats can give: 10, or 12 with the Groomer's Contest Coating */
const bfCap=uid=>bfHasFeat(uid,'Contest Coating')?12:10;
function bfCount(pick){const c={};BF_K.forEach(k=>{c[k]=0;});pick.forEach(n=>[...bfBerry(n).f].forEach(k=>{c[k]++;}));return c;}
/* the most common flavor; two that tie both count; with more, the maker picks two of them */
function bfFlavors(pick,tie){
  if(!pick.length)return {f:[],tied:[]};
  const c=bfCount(pick),mx=Math.max(...BF_K.map(k=>c[k])),t=BF_K.filter(k=>c[k]===mx);
  if(t.length<3)return {f:t,tied:[]};
  const s=(tie||[]).filter(k=>t.includes(k)).slice(0,2);
  return {f:s.length===2?s:t.slice(0,2),tied:t};
}
const bfValue=(n,roll)=>n?(roll>=15?3:roll>=10?2:1)+Math.floor(n/2):0;
/* what one Pokémon gets: 1 more if it likes the treat, 1 less if it dislikes it, never past the cap */
function bfFeed(cs,taste,f,v,cap){
  const r=bfReact(taste,f.join('')),each=Math.max(0,v+(r==='like'?1:0)-(r==='no'?1:0)),g={};
  let room=Math.max(0,cap-ctStatTotal(cs));
  f.forEach(k=>{g[k]=0;});
  for(let i=0;i<each;i++)f.forEach(k=>{if(room>0){g[k]++;room--;}});
  const got=f.reduce((a,k)=>a+g[k],0);
  return {r,each,g,got,lost:each*f.length-got};
}
const bfQty=x=>x.qty==null||x.qty===''?1:Math.max(0,num(x.qty));
const bfBag=uid=>{const o={};((S.trainers[uid]||{}).items||[]).forEach(x=>{const b=x&&bfBerry(x.name);if(b)o[b.n]=(o[b.n]||0)+bfQty(x);});return o;};
function bfBagTake(uid,name){
  const it=((S.trainers[uid]||{}).items||[]).map(x=>Object.assign({},x)),i=it.findIndex(x=>{const b=bfBerry(x.name);return b&&b.n===name&&bfQty(x)>0;});
  if(i<0)return false;
  it[i].qty=bfQty(it[i])-1;
  if(!it[i].qty&&!String(it[i].note||'').trim())it.splice(i,1);
  edit('t',uid,'items',it);
  return true;
}
function bfBagPut(uid,name){
  const it=((S.trainers[uid]||{}).items||[]).map(x=>Object.assign({},x)),r=it.find(x=>{const b=bfBerry(x.name);return b&&b.n===name;});
  if(r)r.qty=bfQty(r)+1;else it.push({name:name+' Berry',qty:1,note:''});
  edit('t',uid,'items',it);
}
function bfSkill(uid,key){
  const t=S.trainers[uid]||{},s=SKILLS.find(x=>x[0]===key);
  return {name:s[1],m:mod(t.stats&&t.stats[s[2]]),tal:[0,2,5][clamp(num((t.talents||{})[key]),0,2)]};
}
const bfChef=uid=>S.ui.bft.chef==null?bfHasFeat(uid,'Palette Pleaser'):S.ui.bft.chef;
/* who rolls (a GM can pick any trainer) and whose bag the berries come out of ('' = nobody's: they are just added) */
const bfCook=()=>{const c=S.ui.bft.cook;return S.me.admin?(c&&S.trainers[c]?c:dxUid()):S.me.id;};
function bfBagOf(){const g=S.ui.bft.bag;return g==null?(S.me.admin?'':S.me.id):S.trainers[g]&&canEditT(g)?g:'';}
/* whose Pokémon can be fed: everyone's, a player's own first */
const bfTrainers=()=>tids().sort((a,b)=>(b===S.me.id)-(a===S.me.id));
/* the treat as it stands: its flavors, value (0 until there is a skill check) and any tie to settle */
function bfTreat(uid){
  const o=S.ui.bft,a=bfFlavors(o.pick,o.tie),chef=bfChef(uid);
  return {f:chef&&o.pick.length?[o.chefF]:a.f,tied:chef?[]:a.tied,chef,v:String(o.roll).trim()===''?0:bfValue(o.pick.length,num(o.roll))};
}
function bfTreatView(){
  const uid=bfCook(),t=S.trainers[uid],o=S.ui.bft,gm=S.me.admin;
  if(!t)return h`<p class="sub">Make a trainer sheet first, then you can cook for your Pokémon.</p>`;
  const {f,tied,chef,v}=bfTreat(uid),c=bfCount(o.pick),n=o.pick.length,from=bfBagOf(),bag=from?bfBag(from):{},ro=!canEditT(uid),rolled=v>0,r=num(o.roll);
  const list=BF_LIST.filter(b=>(o.src==='all'||!from||bag[b.n]>0)&&(!o.fl||b.f.includes(o.fl)));
  const seg=(act,cur,xs,label)=>h`<div class="seg" role="group" aria-label="${label}">${xs.map(([k,l])=>h`<button data-act="${act}" data-v="${k}" aria-pressed="${String(cur===k)}">${l}</button>`)}</div>`;
  const missing=from?bfAnd([...new Set(o.pick)].filter(b=>o.pick.filter(x=>x===b).length>num(bag[b]))):'';
  const own=tids().filter(canEditT),eats=bfTrainers(),show=eats.includes(o.to)?[o.to]:eats,boxed=show.reduce((a,u)=>a+boxOf(u).length,0);
  return h`<p class="sub">Combine up to four berries, make a skill check, and see what the treat does for each Pokémon. PokéBlocks, Poffins and other Contest Treats all work the same way.</p>
  <div class="bftop"><section class="bfbox"><div class="row sp"><h3>Berries in the treat</h3><button class="btn sm" data-act="bf_clear" ${dis(!n)}>Clear</button></div>
    <div class="bfslots">${Array.from({length:BF_MAX},(_,i)=>o.pick[i]?h`<button class="bfslot" data-act="bf_rm" data-v="${i}" aria-label="Take out ${o.pick[i]}">${itemMini(o.pick[i])}<span>${o.pick[i]}</span>${bfDots(bfBerry(o.pick[i]))}</button>`:h`<div class="bfslot none">Empty</div>`)}</div>
    <div class="bfbars">${BF_K.map(k=>h`<div>${BF_FL[k][0]}<u><b class="${'bf'+k}" ${raw('style="width:'+c[k]*25+'%"')}></b></u>${c[k]}</div>`)}</div></section>
  <section class="bfbox"><h3>Skill check</h3>
    ${gm?h`<label class="fld"><span class="fl">Who is cooking</span><select data-u="bft.cook">${tids().map(u=>h`<option value="${u}" ${u===uid?raw('selected'):''}>${tName(S.trainers[u])}</option>`)}</select></label>`:''}
    <div class="bfroll"><label class="fld"><span class="fl">Skill</span><select data-u="bft.skill">${BF_SK.map(k=>{const s=bfSkill(uid,k);return h`<option value="${k}" ${o.skill===k?raw('selected'):''}>${s.name} (${sgn(s.m+s.tal)})</option>`;})}</select></label>
      <label class="fld"><span class="fl">Result</span><input type="text" inputmode="numeric" maxlength="3" autocomplete="off" data-u="bft.roll" value="${o.roll}"></label>
      ${S.ui.rd.chk?'':h`<button class="btn" data-act="bf_roll" ${dis(ro)}>Roll</button>`}</div>
    <div class="bftiers">${[['Under 10',0],['10 to 14',10],['15 or more',15]].map(([l,x],i)=>h`<div class="${n&&rolled&&i===(r>=15?2:r>=10?1:0)?'on':''}">${l}<b>${n?bfValue(n,x):'–'}</b></div>`)}</div>
    <label class="row"><input type="checkbox" data-u="bft.chef" ${chef?raw('checked'):''}><span>Made with Palette Pleaser</span></label>
    ${chef?h`<label class="fld"><span class="fl">Change the flavor to</span><select data-u="bft.chefF">${BF_K.map(k=>h`<option value="${k}" ${o.chefF===k?raw('selected'):''}>${BF_FL[k][0]} (${BF_FL[k][1]})</option>`)}</select></label>`:''}
    ${tied.length?h`<div><p class="sub">${tied.length} flavors are tied, and a treat can have two. Pick two:</p><div class="row evchips">${tied.map(k=>h`<button class="btn sm chk" data-act="bf_tie" data-v="${k}" aria-pressed="${String(f.includes(k))}">${BF_FL[k][0]}</button>`)}</div></div>`:''}
    ${!n?h`<p class="sub">Add a berry to see the treat.</p>`:h`<div class="bfres"><span>${rolled?'Value '+v:'Not rolled yet'}</span>${f.map(bfTag)}</div>${rolled?h`<p class="sub">Raises ${bfAnd(f.map(k=>BF_FL[k][1]))} by ${v}${f.length>1?' each':''}. A store charges about ${fmtP(900*v+80)} for a treat like this.</p>`:h`<p class="sub">Roll the skill check, or type its result, to get the treat’s value.</p>`}`}</section></div>
  <section class="bfbox"><div class="row sp"><h3>Add berries</h3>${from?seg('bf_src',o.src,[['all','All berries'],['bag','In the bag']],'Which berries'):''}</div>
    <label class="fld bffrom"><span class="fl">Use up berries from</span><select data-u="bft.bag"><option value="">No bag, just add them</option>${own.map(u=>h`<option value="${u}" ${u===from?raw('selected'):''}>${u===S.me.id?'Your bag':tName(S.trainers[u])+'’s bag'}</option>`)}</select></label>
    <div class="row evchips">${[['','Any flavor']].concat(BF_K.map(k=>[k,BF_FL[k][0]])).map(([k,l])=>h`<button class="btn sm chk bfchip" data-act="bf_fl" data-v="${k}" aria-pressed="${String(o.fl===k)}">${k?bfDot(k):''}${l}</button>`)}</div>
    ${list.length?h`<div class="bfl">${list.map(b=>h`<button class="bfadd" data-act="bf_add" data-v="${b.n}" ${dis(n>=BF_MAX)}>${itemMini(b.n)}<span>${b.n}</span>${bag[b.n]?h`<span class="sub">×${bag[b.n]}</span>`:''}${bfDots(b)}</button>`)}</div>`:h`<p class="sub">${o.fl?'No '+BF_FL[o.fl][0].toLowerCase()+' berries in the bag.':'No berries in the bag. Switch to All berries to see every kind.'}</p>`}
    ${missing?h`<p class="sub">Not enough ${missing} in the bag. You can still make the treat; only what is there gets used up.</p>`:''}</section>
  <div class="row sp bfwho"><h3>Who gets it?</h3>${o.undo?h`<button class="btn sm" data-act="bf_undo">Undo</button>`:''}</div>
  ${o.msg?h`<p role="status"><b>${o.msg}</b></p>`:h`<p class="sub">Contest points from treats are permanent, up to 10 in total (12 with Contest Coating).</p>`}
  ${eats.length>1||boxed?h`<div class="row">${eats.length>1?h`<label class="fld bffrom"><span class="fl">Show</span><select data-u="bft.to"><option value="">Every trainer’s Pokémon</option>${eats.map(u=>h`<option value="${u}" ${u===o.to?raw('selected'):''}>${tName(S.trainers[u])}’s Pokémon</option>`)}</select></label>`:''}${boxed?h`<label class="row"><input type="checkbox" data-u="bft.box" ${o.box?raw('checked'):''}><span>Boxed Pokémon too (${boxed})</span></label>`:''}</div>`:''}
  ${show.map(u=>{const ms=partyOf(u).concat(o.box?boxOf(u):[]);
    return h`<div class="bfeat">${eats.length>1?h`<b class="bfown">${tName(S.trainers[u])}</b>`:''}${ms.length?ms.map(m=>bfEater(u,m,{f,v,chef,n,ro:!S.me.canWrite})):h`<p class="sub">No Pokémon in the party.</p>`}</div>`;})}`;
}
function bfEater(uid,m,x){
  const cs=ctStatsOf(m),cap=bfCap(uid),taste=x.chef?null:bfTaste(m),e=x.v?bfFeed(cs,taste,x.f,x.v,cap):null;
  const nat=bfNat(m.natureName),own=bfTaste(m);
  const why=!e?(own&&own.like?'Likes '+BF_FL[own.like][0].toLowerCase()+', dislikes '+BF_FL[own.no][0].toLowerCase()+'.':own?'No favorite flavor.':'No nature set, so its favorite flavor isn’t known.')
    :x.chef?'Happy with any flavor.':e.r==='both'?'Likes one flavor and dislikes the other, so no change.':e.r==='like'?'Likes '+BF_FL[own.like][0].toLowerCase()+': 1 extra.':e.r==='no'?'Dislikes '+BF_FL[own.no][0].toLowerCase()+': 1 less.':own?'No strong feelings about it.':'No nature set, so its favorite flavor isn’t known.';
  return h`<article class="bfpk" ${typeVars(m)}><div class="spr">${monFig(m)}</div><div><div class="row"><b>${mName(m)}</b><span class="sub">${[nat?nat[0]:'',m.species].filter(Boolean).join(' ')}${m.species?', ':''}${ctStatTotal(cs)} of ${cap} points</span></div>
    <p>${why}${e&&e.lost?' '+e.lost+' point'+(e.lost>1?'s':'')+' wasted at the limit of '+cap+'.':''}</p>
    <div class="bfst">${BF_K.map(k=>{const ty=BF_FL[k][1],g=e?num(e.g[k]):0;return h`<span class="${g?'up':''}">${bfDot(k)}${ty} <b>${g?cs[ty]+' → '+(cs[ty]+g):cs[ty]}</b></span>`;})}</div></div>
    ${x.ro?'':h`<button class="btn ${e&&e.got?'primary':''}" data-act="bf_feed" data-uid="${uid}" data-v="${m.id}" ${dis(S.ui.bft.busy||!(e&&e.got))}>Feed ${mName(m)}</button>`}</article>`;
}
async function bfAct(b){
  const o=S.ui.bft,v=b.dataset.v,cook=bfCook();
  switch(b.dataset.act){
    case 'bf_clear':o.pick=[];o.tie=[];break;
    case 'bf_rm':o.pick.splice(num(v),1);break;
    case 'bf_add':if(o.pick.length<BF_MAX&&bfBerry(v)){o.pick.push(v);o.msg='';}break;
    case 'bf_src':o.src=v==='all'?'all':'bag';break;
    case 'bf_fl':o.fl=BF_FL[v]?v:'';break;
    case 'bf_tie':{const f=bfTreat(cook).f;if(!f.includes(v))o.tie=[f[1],v];break;}
    case 'bf_roll':{const s=bfSkill(cook,o.skill),e=doRoll(s.name+' (Contest Treat)',s.m,s.tal);if(e){o.roll=String(e.total);renderRoll();}break;}
    case 'bf_feed':{
      const uid=b.dataset.uid,m=getLocal('p',uid+'/'+v),x=bfTreat(cook),from=bfBagOf();
      if(!S.me.canWrite||o.busy||!m||!x.v)return;
      const e=bfFeed(ctStatsOf(m),x.chef?null:bfTaste(m),x.f,x.v,bfCap(uid));
      if(!e.got)return;
      const pick=o.pick,roll=o.roll,tie=o.tie;
      if(!await bfPoints(uid,v,e.g,1))break;
      const used=[],not=[];pick.forEach(n=>(from&&bfBagTake(from,n)?used:not).push(n));
      o.undo={uid,from,pid:v,g:e.g,used,pick,roll,tie};
      o.msg=mName(m)+' ate it: '+bfAnd(x.f.filter(k=>e.g[k]).map(k=>BF_FL[k][1]+' +'+e.g[k]))+'.'+(from&&not.length?' Not in the bag, so not taken from it: '+bfAnd([...new Set(not)])+'.':'');
      o.pick=[];o.tie=[];o.roll='';break;
    }
    case 'bf_undo':{
      const u=o.undo;
      if(!u||o.busy)return;
      if(getLocal('p',u.uid+'/'+u.pid)&&!await bfPoints(u.uid,u.pid,u.g,-1))break;
      u.used.forEach(n=>bfBagPut(u.from,n));
      Object.assign(o,{pick:u.pick,roll:u.roll,tie:u.tie,undo:null,msg:'Undone.'});break;
    }
  }
  render();
}
/* add (or take back) contest points on a sheet; false if they could not be saved.
   Another trainer's Pokémon is written straight away and only its contest stats, which is all the database lets a player change there (Update 117) */
async function bfPoints(uid,pid,g,by){
  const o=S.ui.bft,id=uid+'/'+pid,cs=ctStatsOf(getLocal('p',id)),patch={};
  Object.keys(g).forEach(k=>{if(g[k])patch['cs.'+BF_FL[k][1].toLowerCase()]=Math.max(0,cs[BF_FL[k][1]]+by*g[k]);});
  if(canEditT(uid)){Object.keys(patch).forEach(p=>edit('p',id,p,patch[p]));return true;}
  o.busy=true;o.msg='Saving…';render();
  try{await refFor('p',id).update(patch);return true;}
  catch(e){o.msg=e&&e.code==='permission-denied'?'Feeding another trainer’s Pokémon isn’t switched on yet. The GM needs to publish the new database rule. Nothing was used up.':'That could not be saved, so nothing was used up. Try again.';return false;}
  finally{o.busy=false;}
}
