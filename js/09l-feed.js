'use strict';
/* Sinnoh Trainer Log · 09l-feed. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- The in-world social feed (Update 91) ----------
   Sinnoh's social network, run by the GM. The GM writes posts as any account (famous trainers, Poketch, the news, the
   rivals, the PCs), keeps them as drafts, and publishes them when the story gets there. Players read, like, repost and
   reply, and can write their own posts, but what they write waits for the GM's OK before anyone else sees it.
   The whole page is hidden from players until the GM switches it on.
   Where it is kept:
     gm/feed (GM only)    on, name (the platform's name), acc [{k, n, h handle, bio, c colour, v verified, kind, uid?}],
                          posts [{k, a account, x text, re reply-to, q quoted, cl {len, d, img}, heat, at in-game date, ts,
                          st 'draft'|'live'|'hidden', n {l, r, v} hand-set numbers, gm note, src 'uid|subkey'}]
     gm/sni_<k>           a clip's still picture (GM only); a copy goes to mapimg/sn_<k> while its post is shown
     meta/feed (table)    {on, name} and, only while on, acc + the live posts (never the GM's notes)
     trainers/<uid>.sn    a player's own likes {lk}, reposts {rp} and the posts they sent {sub [{k, x, re, q, cl, ts, at,
                          st '' | 'ok' | 'no', pk}]}; the GM marks each one approved (ok, with the post it became) or not (no).
   Likes, reposts and views grow by themselves: the GM gives each post a heat (quiet, mild, hot, viral) and the numbers
   climb over the in-game days after it went up (from the Calendar's date). The table's own likes and reposts are added
   on top. The GM can type any number by hand instead. No rules change: every document is one the rules already cover. */
const SN_HEAT=[['quiet','Quiet',3,30],['mild','Mild',60,600],['hot','Hot',3000,30000],['viral','Viral',150000,2400000]];
const SN_KIND=[['person','Person'],['trainer','Trainer'],['org','Company or group'],['news','News'],['pc','Player character']];
const SN_COL=['#2A5BD0','#D8433A','#2C7A4B','#A8620A','#7A3FB0','#0F7C8C','#B0306A','#4E5E88','#C4951A','#1F2E14'];
S.ui.sn=Object.assign({v:'feed',acc:'',open:'',q:'',x:'',cl:false,len:'',cd:'',re:'',rx:'',all:false},S.ui.sn||{});
S.ui.sne=S.ui.sne||{k:''};
S.ui.sna=S.ui.sna||{k:''};

const snTxt=(v,n)=>String(v==null?'':v).trim().slice(0,n||200);
const snG=()=>S.feedGm||{};
const snP=()=>S.feedPub||{};
const snName=()=>snTxt((S.me.admin?snG().name:snP().name)||'',40)||FEED_NAME_DEF;
const snOn=()=>!!(S.me.admin?snG().on:snP().on);
/* players see the page only while the GM has it switched on */
const snCanSee=()=>!!S.me.admin||snOn();
function snNav(groups){
  if(!snCanSee())return groups;
  return groups.map(([t,items])=>t==='World'?[t,items.concat([['feed',snName()]])]:[t,items]);
}
function snNavCount(){return S.me.admin?snPending().length:0;}
const snHash=s=>{let x=2166136261;s=String(s);for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619);}return (x>>>0)/4294967296;};
const snSlug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9_]+/g,'').slice(0,20)||'trainer';

/* ----- accounts ----- */
function snAccClean(a){
  a=a||{};
  return{k:String(a.k||rkKey()),n:snTxt(a.n,60)||'Someone',h:snSlug(a.h||a.n),bio:snTxt(a.bio,240),c:/^#[0-9a-fA-F]{6}$/.test(a.c||'')?a.c:SN_COL[Math.floor(snHash(a.k||a.n)*SN_COL.length)],
    v:!!a.v,kind:SN_KIND.some(x=>x[0]===a.kind)?a.kind:'person',uid:a.uid?String(a.uid):''};
}
/* every account this viewer can see: the saved ones, plus one for each trainer at the table unless one is saved for them */
function snAccs(){
  const base=S.me.admin?(Array.isArray(snG().acc)?snG().acc:SN_ACC_SEED):(Array.isArray(snP().acc)?snP().acc:[]);
  const L=base.map(snAccClean);
  tids().forEach(uid=>{if(!L.some(a=>a.uid===uid))L.push(snAccClean({k:'pc_'+uid,n:tName(S.trainers[uid]),h:snSlug(tName(S.trainers[uid])),kind:'pc',uid,bio:''}));});
  return L;
}
const snAcc=k=>snAccs().find(a=>a.k===k)||(String(k).indexOf('pc_')===0?snAccClean({k,n:snWhoName(String(k).slice(3)),kind:'pc'}):snAccClean({k:k||'x',n:'Deleted account',h:'deleted'}));
const snWhoName=uid=>S.trainers[uid]?tName(S.trainers[uid]):(S.names&&S.names[uid])||'Player';
const snPcAcc=uid=>snAccs().find(a=>a.uid===uid)||snAccClean({k:'pc_'+uid,n:snWhoName(uid),kind:'pc',uid});
/* the account this player posts as: their trainer's, or one the GM gave them (Update 126) */
const snMyAcc=()=>S.me.id?snAccs().find(a=>a.uid===S.me.id)||null:null;
/* everyone the GM can give an account to: the table's trainers and every member who has joined */
function snPeople(){
  const ids=new Set(tids());
  Object.keys(S.members||{}).forEach(u=>ids.add(u));
  Object.keys(S.chatter||{}).forEach(u=>ids.add(u));
  return [...ids].map(u=>[u,snWhoName(u)+(S.trainers[u]?'':' (no trainer sheet)')]);
}

/* ----- posts ----- */
function snPostClean(p){
  p=p||{};
  const cl=p.cl&&typeof p.cl==='object'&&(p.cl.d||p.cl.len||p.cl.img)?{len:snTxt(p.cl.len,8),d:snTxt(p.cl.d,400),img:!!p.cl.img}:null;
  const n={};['l','r','v'].forEach(x=>{if(p.n&&p.n[x]!=null&&p.n[x]!==''&&isFinite(+p.n[x]))n[x]=Math.max(0,Math.round(+p.n[x]));});
  return{k:String(p.k||rkKey()),a:String(p.a||''),x:snTxt(p.x,800),re:String(p.re||''),q:String(p.q||''),cl,heat:SN_HEAT.some(h=>h[0]===p.heat)?p.heat:'mild',
    at:clParse(p.at)?p.at:'',ts:num(p.ts)||0,st:['draft','live','hidden'].includes(p.st)?p.st:'draft',n,gm:snTxt(p.gm,400),src:String(p.src||'')};
}
function snPosts(){
  const L=S.me.admin?(Array.isArray(snG().posts)?snG().posts:SN_POST_SEED):(Array.isArray(snP().posts)?snP().posts:[]);
  return L.map(snPostClean);
}
const snLive=()=>snPosts().filter(p=>p.st==='live');
const snVisible=()=>S.me.admin&&S.ui.sn.all?snPosts():snLive();
const snOrder=(a,b)=>(b.at||'9999').localeCompare(a.at||'9999')||b.ts-a.ts;
function snSave(st){
  if(!S.me.admin)return;
  edit('gs','feed','posts',st.posts.map(snPostClean));
  if(st.acc)edit('gs','feed','acc',st.acc.map(snAccClean));
}
/* change the GM's posts: works on a copy, saves once */
function snChange(fn){
  if(!S.me.admin)return;
  if(!S.gmIn){toast('The GM data has not loaded yet. Try again in a moment.');return;}
  const posts=snPosts();
  fn(posts);
  edit('gs','feed','posts',posts.map(snPostClean));
}

/* ----- the numbers ----- */
const snFmt=n=>n>=1e6?(Math.round(n/1e5)/10).toString().replace(/\.0$/,'')+'M':n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(Math.round(n/100)/10).toString().replace(/\.0$/,'')+'K':String(Math.round(n));
function snTable(k){
  let l=0,r=0;
  snUids().forEach(uid=>{const s=snOf(uid);if(s.lk&&s.lk[k])l++;if(s.rp&&s.rp[k])r++;});
  return{l,r};
}
/* how far a post has climbed: half its final count on its first day, most of it within three days */
function snGrow(p){
  const t=clToday();
  const days=p.at&&t?Math.max(0,clDiff(p.at,t)):3;
  return 1-0.45*Math.pow(0.42,days);
}
function snCounts(p,replies){
  const h=SN_HEAT.find(x=>x[0]===p.heat)||SN_HEAT[1];
  const r1=snHash(p.k),r2=snHash(p.k+'r'),r3=snHash(p.k+'v');
  const fin=h[2]*Math.pow(h[3]/h[2],r1),g=snGrow(p);
  const tb=snTable(p.k);
  const l=p.n.l!=null?p.n.l:Math.round(fin*g)+tb.l;
  const r=p.n.r!=null?p.n.r:Math.round(fin*g*(0.05+0.15*r2))+tb.r;
  const v=p.n.v!=null?p.n.v:Math.max(l,Math.round(fin*g*(10+30*r3)));
  const c=replies+(p.heat==='quiet'?0:Math.round(fin*g*0.006));
  return{l,r,v,c};
}
const snReplies=(k,L)=>(L||snVisible()).filter(p=>p.re===k).sort((a,b)=>(a.at||'').localeCompare(b.at||'')||a.ts-b.ts);

/* ----- publishing to the table ----- */
let snTimer=0;
function snPubList(){
  const live=snLive();
  const used=new Set();
  live.forEach(p=>used.add(p.a));
  const acc=snAccs().filter(a=>used.has(a.k)||a.kind==='pc'||a.uid);
  return{acc,posts:live.map(p=>{const o=Object.assign({},p);delete o.gm;return o;})};
}
function snPubSoon(){
  if(!S.me.admin||!S.gmIn)return;   /* never publish before the GM's own feed has arrived, or it would wipe the table's copy */
  clearTimeout(snTimer);
  snTimer=setTimeout(()=>{
    snTimer=0;
    const g=snG(),on=!!g.on,cur=snP();
    const want=on?Object.assign({on:true,name:snName()},snPubList()):{on:false,name:snName(),acc:[],posts:[]};
    const same=k=>shCanon(want[k])===shCanon(cur[k]==null?(k==='on'?false:k==='name'?'':[]):cur[k]);
    ['on','name','acc','posts'].forEach(k=>{if(!same(k))edit('fd','feed',k,want[k]);});
    snImgSync(on?want.posts:[]);
  },150);
}
/* clip stills: the GM's copy in gm/sni_<k>; the table's copy in mapimg/sn_<k> only while its post is shown */
const snImgOk=v=>/^data:image\//.test(String(v||''));
let snImgLocal={};
const snImgPending=()=>Object.assign({},snImgLocal);
const snImgPub=k=>{const c=S.mapChunks&&S.mapChunks['sn_'+k];return c&&snImgOk(c.d)?c.d:'';};
const snImgOf=k=>S.me.admin?(S.snImgGm&&snImgOk(S.snImgGm[k])?S.snImgGm[k]:''):snImgPub(k);
function snImgSync(posts){
  if(!S.me.admin||!S.db)return;
  const want={};
  posts.forEach(p=>{if(p.cl&&p.cl.img&&snImgOf(p.k))want[p.k]=snImgOf(p.k);});
  const have=Object.keys(S.mapChunks||{}).filter(id=>id.indexOf('sn_')===0).map(id=>id.slice(3));
  Object.keys(want).forEach(k=>{
    if(snImgPub(k)===want[k])return;
    S.mapChunks['sn_'+k]={d:want[k],v:Date.now()};
    S.db.collection('mapimg').doc('sn_'+k).set({d:want[k],v:Date.now()}).catch(e=>fail(e));
  });
  have.forEach(k=>{if(!want[k]){delete S.mapChunks['sn_'+k];S.db.collection('mapimg').doc('sn_'+k).delete().catch(e=>fail(e));}});
}
async function snImgUpload(k,f){
  const r=await fileToImage(f,{max:720,cap:150000});
  snImgLocal[k]=r.url;S.snImgGm=Object.assign({},S.snImgGm,{[k]:r.url});
  await S.db.collection('gm').doc('sni_'+k).set({d:r.url});
  delete snImgLocal[k];
  if(S.ui.sne.k===k)S.ui.sne.img=true;
  snPubSoon();
}
function snImgDrop(k){
  if(!S.me.admin||!S.db)return;
  if(S.snImgGm)delete S.snImgGm[k];
  S.db.collection('gm').doc('sni_'+k).delete().catch(()=>{});
  snPubSoon();
}

/* ----- the players' side ----- */
/* Where a player's likes, reposts and sent posts live: on their trainer sheet (sn) if they have one, otherwise in
   chatter/<uid> (Update 126), so a player the GM gave an account can join in without a sheet. Both are read together. */
const snUids=()=>{const ids=new Set(tids());Object.keys(S.chatter||{}).forEach(u=>ids.add(u));return [...ids];};
function snOf(uid){
  const a=(S.trainers[uid]||{}).sn,b=((S.chatter||{})[uid]||{}).sn;
  const A=a&&typeof a==='object'?a:{},B=b&&typeof b==='object'?b:{};
  if(!b)return A;if(!a)return B;
  const sub=[];
  (Array.isArray(B.sub)?B.sub:[]).concat(Array.isArray(A.sub)?A.sub:[]).forEach(x=>{
    if(!x||!x.k)return;const i=sub.findIndex(y=>y.k===x.k);
    if(i<0)sub.push(x);else if(!sub[i].st&&x.st)sub[i]=x;   /* the copy the GM has decided on wins */
  });
  return{lk:Object.assign({},B.lk,A.lk),rp:Object.assign({},B.rp,A.rp),sub:sub.sort((x,y)=>num(x.ts)-num(y.ts))};
}
function snWrite(uid,v){
  if(S.trainers[uid])edit('t',uid,'sn',v);else edit('ch',uid,'sn',v);
}
const snMine=()=>S.me.id?snOf(S.me.id):{};
const snCanJoin=()=>!!(S.me.id&&snMyAcc());
const SN_NOACC='Ask the GM to give you a Chatter account, then you can join in.';
function snMineSet(key,v){
  if(!snCanJoin())return;
  snWrite(S.me.id,Object.assign({},snMine(),{[key]:v}));
}
function snToggle(which,k){
  if(!snCanJoin()){toast(SN_NOACC);return;}
  const m=Object.assign({},snMine()[which]||{});
  if(m[k])delete m[k];else m[k]=1;
  snMineSet(which,m);render();
}
function snSend(re){
  const u=S.ui.sn;
  if(!snCanJoin()){toast(SN_NOACC);return;}
  const x=snTxt(re?u.rx:u.x,800);
  if(!x){toast('Write something first.');return;}
  const sub=(Array.isArray(snMine().sub)?snMine().sub:[]).slice(-39);
  const o={k:rkKey(),x,re:re||'',q:'',ts:Date.now(),at:clToday()||'',st:''};
  if(!re&&u.cl&&(snTxt(u.cd)||snTxt(u.len)))o.cl={len:snTxt(u.len,8),d:snTxt(u.cd,400)};
  sub.push(o);
  snMineSet('sub',sub);
  if(re){u.rx='';}else{u.x='';u.cl=false;u.len='';u.cd='';}
  toast('Sent to the GM. It shows up for everyone once they OK it.',true);
  render();
}
/* every player post still waiting for the GM */
function snPending(){
  const out=[];
  snUids().forEach(uid=>{const s=snOf(uid);(Array.isArray(s.sub)?s.sub:[]).forEach(x=>{if(x&&x.k&&!x.st)out.push(Object.assign({uid},x));});});
  return out.sort((a,b)=>num(a.ts)-num(b.ts));
}
function snDecide(uid,k,ok,edit1){
  const s=snOf(uid);const sub=Array.isArray(s.sub)?s.sub.slice():[];
  const i=sub.findIndex(x=>x&&x.k===k);if(i<0)return;
  const x=sub[i];
  if(!ok){sub[i]=Object.assign({},x,{st:'no'});snWrite(uid,Object.assign({},s,{sub}));toast('Not posted. '+snWhoName(uid)+' sees that it was turned down.',true);render();return;}
  const pk=rkKey();
  const p=snPostClean({k:pk,a:snPcAcc(uid).k,x:x.x,re:x.re||'',q:x.q||'',cl:x.cl||null,heat:'mild',at:clToday()||x.at||'',ts:Date.now(),st:edit1?'draft':'live',src:uid+'|'+k});
  if(edit1&&p.st==='draft'){p.at='';}
  snChange(L=>L.push(p));
  sub[i]=Object.assign({},x,{st:'ok',pk});
  snWrite(uid,Object.assign({},s,{sub}));
  if(edit1){snEditOpen(pk,p);toast('It is a draft now. Change what you like, then publish.',true);}
  else toast('Posted for everyone.',true);
  render();
}

/* ----- drawing ----- */
function snRich(x){
  return raw(esc(x).replace(/(^|[\s(])([#@][A-Za-z0-9_\u00C0-\u024F]+)/g,'$1<b class="sntag">$2</b>').replace(/\n/g,'<br>'));
}
function snAvatar(a){
  const ini=(a.n.replace(/[^A-Za-z0-9]/g,'').charAt(0)||'?').toUpperCase();
  return h`<span class="snav" ${raw('style="--c:'+a.c+'"')} aria-hidden="true">${ini}</span>`;
}
function snWho(a){
  return h`<button class="snwho" data-act="sn_acc" data-k="${a.k}"><b>${a.n}</b>${a.v?h`<span class="snv" title="Verified" aria-label="Verified">✓</span>`:''}<span class="snh">@${a.h}</span></button>`;
}
function snClip(p){
  if(!p.cl)return '';
  const img=p.cl.img?snImgOf(p.k):'';
  return h`<div class="snclip">${img?h`<img src="${imgSrc(img)}" alt="">`:''}<div class="snclip-in"><span class="snplay" aria-hidden="true">▶</span><span class="snlen mono">${p.cl.len||'clip'}</span></div>${p.cl.d?h`<p class="snclip-d">${p.cl.d}</p>`:''}</div>`;
}
function snQuote(k,L){
  const q=L.find(p=>p.k===k);
  if(!q)return h`<div class="snquote sub">This post is not available.</div>`;
  const a=snAcc(q.a);
  return h`<div class="snquote">${snAvatar(a)}<div><p class="snhead"><b>${a.n}</b> <span class="snh">@${a.h}</span></p><p class="sntx">${snRich(q.x)}</p>${q.cl?h`<p class="sub">▶ clip${q.cl.len?' · '+q.cl.len:''}</p>`:''}</div></div>`;
}
const SN_HEAT_ICON={quiet:'·',mild:'~',hot:'🔥',viral:'🚀'};
function snCard(p,L,o){
  o=o||{};
  const a=snAcc(p.a),gm=!!S.me.admin,reps=snReplies(p.k,L),c=snCounts(p,reps.length);
  const mine=snMine(),lk=!!(mine.lk&&mine.lk[p.k]),rp=!!(mine.rp&&mine.rp[p.k]);
  const parent=p.re?L.find(x=>x.k===p.re):null;
  const conf=S.ui.confirm==='snx|'+p.k;
  const open=S.ui.sn.open===p.k;
  return h`<article class="snpost ${p.st!=='live'?'sn-'+p.st:''} ${o.reply?'snreply':''}" data-sn="${p.k}">
    ${snAvatar(a)}
    <div class="snbody">
      <p class="snhead">${snWho(a)}<span class="sndot">·</span><span class="sndate">${p.at?clNice(p.at,{wd:false}):(p.st==='draft'?'not posted yet':'')}</span>
        ${gm?h`<span class="snbadge snb-${p.st}">${p.st==='live'?'Live':p.st==='draft'?'Draft':'Hidden'}</span><span class="snbadge snheat" title="Heat">${SN_HEAT_ICON[p.heat]} ${(SN_HEAT.find(x=>x[0]===p.heat)||[])[1]}</span>`:''}</p>
      ${p.re&&!o.reply?h`<p class="sub snre">Replying to ${parent?'@'+snAcc(parent.a).h:'a post'}</p>`:''}
      ${p.x?h`<p class="sntx">${snRich(p.x)}</p>`:''}
      ${snClip(p)}
      ${p.q?snQuote(p.q,L):''}
      ${gm&&p.gm?h`<p class="sngm"><b>GM note:</b> ${p.gm}</p>`:''}
      ${gm&&p.src?h`<p class="sub">Sent by ${snWhoName(p.src.split('|')[0])}.</p>`:''}
      <div class="snbar" role="group" aria-label="Post actions">
        <button class="snbtn" data-act="sn_open" data-k="${p.k}" aria-expanded="${String(open)}" title="Replies">💬 <span class="mono">${snFmt(c.c)}</span></button>
        <button class="snbtn ${rp?'on':''}" data-act="sn_rp" data-k="${p.k}" aria-pressed="${String(rp)}" title="Repost">🔁 <span class="mono">${snFmt(c.r)}</span></button>
        <button class="snbtn ${lk?'on':''}" data-act="sn_lk" data-k="${p.k}" aria-pressed="${String(lk)}" title="Like">♥ <span class="mono">${snFmt(c.l)}</span></button>
        <span class="snbtn snviews" title="Views">👁 <span class="mono">${snFmt(c.v)}</span></span>
      </div>
      ${gm?h`<div class="row snact">
        <button class="btn sm" data-act="sn_edit" data-k="${p.k}">Edit</button>
        ${p.st==='live'?h`<button class="btn sm ghost" data-act="sn_st" data-k="${p.k}" data-v="hidden">Hide</button>`:h`<button class="btn sm primary" data-act="sn_st" data-k="${p.k}" data-v="live">Publish${p.at?'':' today'}</button>`}
        <button class="btn sm ghost" data-act="sn_new" data-re="${p.k}">Reply as…</button>
        <button class="btn sm ghost" data-act="sn_new" data-q="${p.k}">Quote</button>
        <button class="btn sm ghost ${conf?'danger':''}" data-act="sn_del" data-k="${p.k}">${conf?'Tap again to delete':'Delete'}</button>
      </div>`:''}
      ${open?snThread(p,reps,L):''}
    </div>
  </article>`;
}
function snThread(p,reps,L){
  const me=snMyAcc();
  return h`<div class="snthread">
    ${reps.map(r=>snCard(r,L,{reply:true}))}
    ${!reps.length?h`<p class="sub">No replies yet.</p>`:''}
    ${S.me.admin?'':me?h`<div class="sncompose small"><textarea data-u="sn.rx" data-nr rows="2" maxlength="800" placeholder="Reply as ${me?me.n:''}…">${raw('\n')}${S.ui.sn.rx||''}</textarea><button class="btn sm primary" data-act="sn_send" data-re="${p.k}">Send to the GM</button></div>`:''}
  </div>`;
}
function snTrending(L){
  const t={};
  L.filter(p=>p.st==='live').forEach(p=>{
    const w={quiet:1,mild:3,hot:12,viral:50}[p.heat]||1;
    (p.x.match(/#[A-Za-z0-9_\u00C0-\u024F]+/g)||[]).forEach(x=>{const k=x.toLowerCase();t[k]=t[k]||{x,n:0,w:0};t[k].n++;t[k].w+=w*snGrow(p);});
  });
  const top=Object.values(t).sort((a,b)=>b.w-a.w).slice(0,6);
  if(!top.length)return '';
  return h`<section class="panel sntrend"><div class="ph"><h2>Trending in Sinnoh</h2></div><ol>${top.map(x=>h`<li><button class="snwho" data-act="sn_q" data-v="${x.x}"><b>${x.x}</b></button><span class="sub">${x.n} ${x.n===1?'post':'posts'}</span></li>`)}</ol></section>`;
}
function snMyPosts(){
  const sub=Array.isArray(snMine().sub)?snMine().sub:[];
  if(!sub.length)return '';
  const live=new Set(snLive().map(p=>p.k));
  const row=x=>{const st=x.st==='no'?'Not posted':x.st==='ok'&&live.has(x.pk)?'Posted':'Waiting for the GM';
    return h`<li><span class="snbadge ${x.st==='no'?'snb-hidden':x.st==='ok'&&live.has(x.pk)?'snb-live':'snb-draft'}">${st}</span> ${x.re?'Reply: ':''}${snTxt(x.x,90)}${x.x.length>90?'…':''}</li>`;};
  return h`<details class="panel snmine" ${sub.some(x=>!x.st)?raw('open'):''}><summary><b>What you sent</b> <span class="sub">${sub.filter(x=>!x.st).length} waiting</span></summary><ul class="mini-list">${sub.slice().reverse().slice(0,12).map(row)}</ul></details>`;
}
function snCompose(){
  const u=S.ui.sn,a=snMyAcc();
  if(!a)return h`<p class="sub">${SN_NOACC}</p>`;
  return h`<section class="panel sncompose">${snAvatar(a)}<div class="sncw">
    <textarea data-u="sn.x" data-nr rows="3" maxlength="800" placeholder="What’s happening, ${a.n}?">${raw('\n')}${u.x||''}</textarea>
    <label class="row"><input type="checkbox" data-u="sn.cl" ${u.cl?raw('checked'):''}><span>Add a clip</span></label>
    ${u.cl?h`<div class="fgrid"><label class="fld"><span class="fl">Length</span><input type="text" data-u="sn.len" data-nr value="${u.len||''}" placeholder="0:42" maxlength="8"></label><label class="fld wide"><span class="fl">What the clip shows</span><input type="text" data-u="sn.cd" data-nr value="${u.cd||''}" placeholder="e.g. Tessa's Dragon Rage lights up the whole arena" maxlength="400"></label></div>`:''}
    <div class="row"><button class="btn sm primary" data-act="sn_send">Send to the GM</button><span class="sub">Posting as @${a.h}. The GM OKs posts before everyone sees them.</span></div>
  </div></section>`;
}

/* ----- the GM's tools ----- */
function snEditOpen(k,p0){
  const p=p0||snPosts().find(x=>x.k===k);if(!p)return;
  S.ui.sne={k:p.k,isNew:false,a:p.a,x:p.x,re:p.re,q:p.q,cl:!!p.cl,len:p.cl?p.cl.len:'',cd:p.cl?p.cl.d:'',img:!!(p.cl&&p.cl.img),heat:p.heat,at:p.at,gm:p.gm,
    nl:p.n.l!=null?String(p.n.l):'',nr:p.n.r!=null?String(p.n.r):'',nv:p.n.v!=null?String(p.n.v):'',st:p.st};
  S.ui.sn.v='write';
}
function snEditNew(o){
  const accs=snAccs().filter(a=>a.kind!=='pc');
  S.ui.sne=Object.assign({k:rkKey(),isNew:true,a:(accs[0]||snAccs()[0]||{k:''}).k,x:'',re:'',q:'',cl:false,len:'',cd:'',img:false,heat:'mild',at:'',gm:'',nl:'',nr:'',nv:'',st:'draft'},o||{});
  S.ui.sn.v='write';
}
function snEditSave(publish){
  const e=S.ui.sne;
  if(!e.k)return;
  if(!snTxt(e.x)&&!(e.cl&&(snTxt(e.cd)||e.img))&&!e.q){toast('Write the post first.');return;}
  if(!snAccs().some(a=>a.k===e.a)){toast('Pick who is posting.');return;}
  const old=snPosts().find(x=>x.k===e.k);
  const st=publish?'live':(e.st||'draft');
  const at=clParse(e.at)?e.at:(st==='live'?clToday()||'':'');
  const p=snPostClean({k:e.k,a:e.a,x:e.x,re:e.re,q:e.q,cl:e.cl?{len:e.len,d:e.cd,img:!!(e.img&&snImgOf(e.k))}:null,heat:e.heat,at,ts:old?old.ts||Date.now():Date.now(),st,
    n:{l:e.nl,r:e.nr,v:e.nv},gm:e.gm,src:old?old.src:''});
  snChange(L=>{const i=L.findIndex(x=>x.k===p.k);if(i>=0)L[i]=p;else L.unshift(p);});
  if(!e.cl&&snImgOf(e.k))snImgDrop(e.k);
  toast(st==='live'?(snOn()?'Posted. The table can see it.':'Saved as live. Players see it once you switch the feed on.'):'Saved as a draft. Only you can see it.',true);
  S.ui.sne={k:''};S.ui.sn.v=st==='live'?'feed':'drafts';
  render();
}
function snEditor(){
  const e=S.ui.sne,accs=snAccs(),posts=snPosts().sort(snOrder);
  const sel=(key,v,opts,lab)=>h`<label class="fld"><span class="fl">${lab}</span><select data-u="${'sne.'+key}">${opts.map(([k,l])=>h`<option value="${k}" ${v===k?raw('selected'):''}>${l}</option>`)}</select></label>`;
  const tx=(key,lab,ph,cls,max)=>h`<label class="fld ${cls||''}"><span class="fl">${lab}</span><input type="text" data-u="${'sne.'+key}" data-nr value="${e[key]||''}" placeholder="${ph||''}" maxlength="${max||240}"></label>`;
  const short=p=>'@'+snAcc(p.a).h+': '+snTxt(p.x,50)+(p.x.length>50?'…':'');
  const img=e.img?snImgOf(e.k):'';
  return h`<section class="panel snedit"><div class="ph"><h2>${e.isNew?'Write a post':'Edit the post'}</h2></div>
    <div class="fgrid">
      ${sel('a',e.a,accs.map(a=>[a.k,a.n+' (@'+a.h+')'+(a.kind==='pc'?' · player':'')]),'Posting as')}
      ${sel('heat',e.heat,SN_HEAT.map(x=>[x[0],SN_HEAT_ICON[x[0]]+' '+x[1]+' (about '+snFmt(Math.sqrt(x[2]*x[3]))+' likes)']),'Heat')}
      <label class="fld wide"><span class="fl">Post</span><textarea data-u="sne.x" data-nr rows="4" maxlength="800" placeholder="Use #tags and @handles freely">${raw('\n')}${e.x||''}</textarea></label>
      ${sel('re',e.re,[['','Not a reply']].concat(posts.filter(p=>p.k!==e.k).map(p=>[p.k,short(p)])),'Reply to')}
      ${sel('q',e.q,[['','No quoted post']].concat(posts.filter(p=>p.k!==e.k).map(p=>[p.k,short(p)])),'Quote')}
      <label class="fld"><span class="fl">In-game date</span><input type="date" data-u="sne.at" data-nr value="${e.at||''}"></label>
      <label class="row wide"><input type="checkbox" data-u="sne.cl" ${e.cl?raw('checked'):''}><span>It has a clip</span></label>
      ${e.cl?h`${tx('len','Clip length','0:42','',8)}${tx('cd','What the clip shows','e.g. Shaky phone footage of a purple-collared Ditto bolting out of the Day Care','wide',400)}
        <div class="fld wide"><span class="fl">Still picture (optional)</span>${img?h`<img class="snthumb" src="${imgSrc(img)}" alt="">`:''}<div class="row"><button class="btn sm" data-act="sn_pick" data-k="${e.k}">${img?'Change picture':'Upload picture'}</button>${img?h`<button class="btn sm ghost" data-act="sn_rmimg" data-k="${e.k}">Remove</button>`:''}</div></div>`:''}
      ${tx('gm','GM note (only you see it)','e.g. Publish after the raid','wide',400)}
      <details class="wide"><summary>Set the numbers by hand</summary><p class="sub">Leave a box empty to let it grow by its heat.</p><div class="fgrid">${tx('nl','Likes','','',12)}${tx('nr','Reposts','','',12)}${tx('nv','Views','','',12)}</div></details>
    </div>
    <p class="sub">${e.at?'':'Leave the date empty and it takes the Calendar’s date when you publish. '}Numbers start growing from the in-game date.</p>
    <div class="row"><button class="btn primary sm" data-act="sn_save" data-v="live">${e.st==='live'?'Save':'Publish'}</button>${e.st!=='live'?h`<button class="btn sm" data-act="sn_save">Save draft</button>`:''}<button class="btn sm ghost" data-act="sn_close">Cancel</button></div>
  </section>`;
}
function snAccEditor(){
  const e=S.ui.sna;
  const tx=(key,lab,ph,cls,max)=>h`<label class="fld ${cls||''}"><span class="fl">${lab}</span><input type="text" data-u="${'sna.'+key}" data-nr value="${e[key]||''}" placeholder="${ph||''}" maxlength="${max||240}"></label>`;
  return h`<article class="snaccard editing"><div class="fgrid">
    ${tx('n','Name','e.g. Jubilife TV News','',60)}${tx('h','Handle','e.g. JubilifeTV','',20)}
    <label class="fld"><span class="fl">Kind</span><select data-u="sna.kind" data-nr>${SN_KIND.filter(x=>x[0]!=='pc'||e.kind==='pc').map(([k,l])=>h`<option value="${k}" ${e.kind===k?raw('selected'):''}>${l}</option>`)}</select></label>
    <label class="fld"><span class="fl">Colour</span><input type="color" data-u="sna.c" data-nr value="${e.c||'#2A5BD0'}"></label>
    <label class="fld"><span class="fl">Played by</span><select data-u="sna.uid" data-nr><option value="">Nobody (only you post as it)</option>${snPeople().map(([u,l])=>h`<option value="${u}" ${e.uid===u?raw('selected'):''}>${l}</option>`)}</select></label>
    ${tx('bio','Bio','','wide',240)}
    <label class="row"><input type="checkbox" data-u="sna.v" data-nr ${e.v?raw('checked'):''}><span>Verified ✓</span></label>
  </div><div class="row"><button class="btn primary sm" data-act="sn_asave">Save</button><button class="btn sm ghost" data-act="sn_aclose">Cancel</button></div></article>`;
}
function snAccSave(){
  const e=S.ui.sna;
  if(!snTxt(e.n)){toast('Give the account a name.');return;}
  const L=snAccs().filter(a=>a.kind!=='pc'||(Array.isArray(snG().acc)&&snG().acc.some(x=>x.k===a.k))||a.k===e.k);
  const a=snAccClean({k:e.k,n:e.n,h:e.h||e.n,bio:e.bio,c:e.c,v:e.v,kind:e.kind,uid:e.uid});
  const i=L.findIndex(x=>x.k===a.k);if(i>=0)L[i]=a;else L.unshift(a);
  if(a.uid)L.forEach((x,j)=>{if(x.k!==a.k&&x.uid===a.uid)L[j]=Object.assign({},x,{uid:''});});   /* one account per player */
  if(L.some(x=>x.k!==a.k&&x.h.toLowerCase()===a.h.toLowerCase())){toast('Another account already uses @'+a.h+'.');return;}
  edit('gs','feed','acc',L.map(snAccClean));
  if(!Array.isArray(snG().posts))edit('gs','feed','posts',snPosts());   /* the first change saves the starter drafts too */
  S.ui.sna={k:''};toast('Saved @'+a.h+'.',true);render();
}
function snAccounts(){
  const L=snAccs(),posts=snPosts(),e=S.ui.sna;
  const n=k=>posts.filter(p=>p.a===k).length;
  return h`<section class="panel"><div class="ph"><h2>Accounts</h2><span class="sub">${L.length} accounts</span><button class="btn sm primary" data-act="sn_anew">Add an account</button></div>
    <p class="sub">Each trainer at the table gets an account by themselves. To let a player without a trainer sheet post, add an account (or edit one) and pick them under Played by. Edit any account to change its handle or bio.</p>
    ${e.k&&e.isNew?snAccEditor():''}
    <div class="snaccs">${L.map(a=>e.k===a.k&&!e.isNew?snAccEditor():h`<article class="snaccard">${snAvatar(a)}<div><p><b>${a.n}</b>${a.v?h` <span class="snv">✓</span>`:''} <span class="snh">@${a.h}</span></p><p class="sub">${(SN_KIND.find(x=>x[0]===a.kind)||[])[1]}${a.uid?' · played by '+snWhoName(a.uid):''} · ${n(a.k)} ${n(a.k)===1?'post':'posts'}</p>${a.bio?h`<p class="sntx">${a.bio}</p>`:''}
      <div class="row"><button class="btn sm" data-act="sn_aedit" data-k="${a.k}">Edit</button><button class="btn sm ghost" data-act="sn_new" data-a="${a.k}">Post as</button>${a.kind!=='pc'&&!n(a.k)?h`<button class="btn sm ghost ${S.ui.confirm==='sna|'+a.k?'danger':''}" data-act="sn_adel" data-k="${a.k}">${S.ui.confirm==='sna|'+a.k?'Tap again to delete':'Delete'}</button>`:''}</div></div></article>`)}</div>
  </section>`;
}
function snWaiting(){
  const L=snPending();
  if(!L.length)return h`<section class="panel"><div class="ph"><h2>Waiting for you</h2></div><p class="sub">Nothing to approve. When a player posts or replies, it waits here until you OK it.</p></section>`;
  const all=snPosts();
  return h`<section class="panel"><div class="ph"><h2>Waiting for you</h2><span class="sub">${L.length} from the players</span></div>
    <div class="snlist">${L.map(x=>{const a=snPcAcc(x.uid),par=x.re?all.find(p=>p.k===x.re):null;
      return h`<article class="snpost sn-draft">${snAvatar(a)}<div class="snbody"><p class="snhead"><b>${a.n}</b> <span class="snh">@${a.h}</span><span class="sndot">·</span><span class="sndate">${x.at?clNice(x.at,{wd:false}):''}</span></p>
        ${x.re?h`<p class="sub snre">Replying to ${par?'@'+snAcc(par.a).h+': '+snTxt(par.x,60):'a post'}</p>`:''}
        <p class="sntx">${snRich(String(x.x||''))}</p>${x.cl?snClip({k:x.k,cl:{len:x.cl.len,d:x.cl.d}}):''}
        <div class="row snact"><button class="btn sm primary" data-act="sn_ok" data-uid="${x.uid}" data-k="${x.k}">Post it</button><button class="btn sm" data-act="sn_okedit" data-uid="${x.uid}" data-k="${x.k}">Edit first</button><button class="btn sm ghost" data-act="sn_no" data-uid="${x.uid}" data-k="${x.k}">Don’t post</button></div></div></article>`;})}</div></section>`;
}
function snGmHead(){
  const g=snG(),on=!!g.on,pend=snPending().length,drafts=snPosts().filter(p=>p.st==='draft').length;
  const tab=(k,l)=>h`<button class="btn sm ${S.ui.sn.v===k?'primary':'ghost'}" data-act="sn_v" data-v="${k}" aria-pressed="${String(S.ui.sn.v===k)}">${l}</button>`;
  return h`<section class="panel snhead-gm"><div class="ph"><h2>${snName()}</h2><span class="snbadge ${on?'snb-live':'snb-hidden'}">${on?'Players can see it':'Hidden from players'}</span></div>
    <p class="sub">Sinnoh’s social network. Only you write the posts; players like, repost and reply, and what they write waits for your OK. ${on?'':'Players have no Feed in their menu until you switch it on.'}</p>
    <div class="row"><button class="btn sm ${on?'':'primary'}" data-act="sn_on">${on?'Hide the feed from players':'Show the feed to players'}</button>
      <label class="fld inline"><span class="fl">Platform name</span><input type="text" data-u="sn.nm" data-nr value="${S.ui.sn.nm!=null?S.ui.sn.nm:snName()}" maxlength="40"></label><button class="btn sm ghost" data-act="sn_name">Rename</button></div>
    <div class="row sntabs">${tab('feed','Feed')}${tab('drafts','Drafts ('+drafts+')')}${tab('wait','Waiting for you ('+pend+')')}${tab('acc','Accounts')}${tab('write',S.ui.sne.k&&!S.ui.sne.isNew?'Editing':'Write a post')}</div>
  </section>`;
}
function snFeedList(L,filter,flat){
  const q=String(S.ui.sn.q||'').trim().toLowerCase(),acc=S.ui.sn.acc;
  let top=L.filter(p=>(filter?filter(p):true));
  if(acc)top=top.filter(p=>p.a===acc);
  else if(!flat)top=top.filter(p=>!p.re||!L.some(x=>x.k===p.re));
  if(q)top=L.filter(p=>(filter?filter(p):true)&&(p.x.toLowerCase().includes(q)||('@'+snAcc(p.a).h).toLowerCase().includes(q)));
  top=top.sort(snOrder);
  if(!top.length)return h`<p class="sub snempty">${S.me.admin?'Nothing here yet.':'Nothing on the feed yet.'}</p>`;
  return h`<div class="snlist">${top.map(p=>snCard(p,L))}</div>`;
}
function snAccHead(){
  const k=S.ui.sn.acc;if(!k)return '';
  const a=snAcc(k);
  return h`<section class="panel snprofile">${snAvatar(a)}<div><h2>${a.n}${a.v?h` <span class="snv">✓</span>`:''}</h2><p class="snh">@${a.h}</p>${a.bio?h`<p>${a.bio}</p>`:''}<button class="btn sm ghost" data-act="sn_acc" data-k="">Back to the feed</button></div></section>`;
}
function snSearch(){
  const q=S.ui.sn.q||'';
  return h`<div class="row snsearch"><input type="search" data-u="sn.q" value="${q}" placeholder="Search posts, #tags, @handles" aria-label="Search the feed">${q?h`<button class="btn sm ghost" data-act="sn_q" data-v="">Clear</button>`:''}</div>`;
}
function snTab(){
  if(!snCanSee())return h`<section class="panel"><div class="ph"><h2>Feed</h2></div><p class="sub">There is nothing here yet.</p></section>`;
  const gm=!!S.me.admin;
  if(!gm){
    const L=snLive();
    return h`<div class="snwrap"><div class="snmain">${snAccHead()}${S.ui.sn.acc?'':snCompose()}${snSearch()}${snFeedList(L)}</div><aside class="snside">${snTrending(L)}${snMyPosts()}</aside></div>`;
  }
  const v=S.ui.sn.v,all=snPosts();
  let body;
  if(v==='write')body=S.ui.sne.k?snEditor():(snEditNew(),snEditor());
  else if(v==='acc')body=snAccounts();
  else if(v==='wait')body=snWaiting();
  else if(v==='drafts')body=h`${snSearch()}${snFeedList(all,p=>p.st!=='live',true)}`;
  else body=h`${snAccHead()}${snSearch()}<p class="sub">This is what the players see${snOn()?'':' once you switch the feed on'}: live posts only.</p>${snFeedList(all,p=>p.st==='live')}`;
  return h`${snGmHead()}<div class="snwrap"><div class="snmain">${body}</div><aside class="snside">${snTrending(all)}</aside></div>`;
}

function snAct(b){
  const d=b.dataset,u=S.ui.sn;
  switch(d.act){
    case 'sn_lk':snToggle('lk',d.k);return;
    case 'sn_rp':snToggle('rp',d.k);return;
    case 'sn_open':u.open=u.open===d.k?'':d.k;u.rx='';render();return;
    case 'sn_acc':u.acc=d.k||'';u.q='';if(S.me.admin&&u.v!=='feed')u.v='feed';render();window.scrollTo(0,0);return;
    case 'sn_q':u.q=d.v||'';u.acc='';if(S.me.admin)u.v='feed';render();return;
    case 'sn_send':snSend(d.re||'');return;
  }
  if(!S.me.admin)return;
  switch(d.act){
    case 'sn_v':u.v=d.v;if(d.v==='write'&&!S.ui.sne.k)snEditNew();render();break;
    case 'sn_on':
      if(!S.gmIn){toast('The GM data has not loaded yet. Try again in a moment.');break;}
      if(!Array.isArray(snG().posts))edit('gs','feed','posts',snPosts());
      edit('gs','feed','on',!snG().on);
      toast(snG().on?'Players can see '+snName()+' now.':snName()+' is hidden from players.',true);render();break;
    case 'sn_name':{const n=snTxt(u.nm,40);if(!n){toast('Type a name first.');break;}edit('gs','feed','name',n);u.nm=null;toast('Renamed to '+n+'.',true);render();break;}
    case 'sn_new':snEditNew({re:d.re||'',q:d.q||'',a:d.a||undefined});if(!d.a&&d.re){const p=snPosts().find(x=>x.k===d.re);const other=snAccs().find(a=>a.kind!=='pc'&&p&&a.k!==p.a);if(other)S.ui.sne.a=other.k;}if(!S.ui.sne.a)S.ui.sne.a=(snAccs()[0]||{}).k;render();window.scrollTo(0,0);break;
    case 'sn_edit':snEditOpen(d.k);render();window.scrollTo(0,0);break;
    case 'sn_save':snEditSave(d.v==='live');break;
    case 'sn_close':{const e=S.ui.sne;if(e.isNew&&snImgOf(e.k))snImgDrop(e.k);S.ui.sne={k:''};u.v='feed';render();break;}
    case 'sn_st':snChange(L=>{const p=L.find(x=>x.k===d.k);if(p){p.st=d.v;if(d.v==='live'&&!p.at)p.at=clToday()||'';}});toast(d.v==='live'?(snOn()?'Posted.':'Live, but the feed is still hidden from players.'):'Hidden from the players.',true);render();break;
    case 'sn_del':{
      const key='snx|'+d.k;
      if(S.ui.confirm===key){S.ui.confirm=null;snChange(L=>{const i=L.findIndex(x=>x.k===d.k);if(i>=0)L.splice(i,1);L.forEach(x=>{if(x.re===d.k)x.re='';});});snImgDrop(d.k);toast('Deleted.',true);render();}
      else{S.ui.confirm=key;render();setTimeout(()=>{if(S.ui.confirm===key){S.ui.confirm=null;render();}},4000);}
      break;}
    case 'sn_pick':S.pick={spec:'snimg|'+d.k,w:0,h:0,max:720,cap:150000};{const fp=$('#filepick');if(fp){fp.value='';fp.click();}}break;
    case 'sn_rmimg':snImgDrop(d.k);S.ui.sne.img=false;render();break;
    case 'sn_ok':snDecide(d.uid,d.k,true,false);break;
    case 'sn_okedit':snDecide(d.uid,d.k,true,true);break;
    case 'sn_no':snDecide(d.uid,d.k,false);break;
    case 'sn_anew':S.ui.sna={k:rkKey(),isNew:true,n:'',h:'',bio:'',c:SN_COL[Math.floor(Math.random()*SN_COL.length)],v:false,kind:'person'};render();break;
    case 'sn_aedit':{const a=snAccs().find(x=>x.k===d.k);if(a)S.ui.sna=Object.assign({isNew:false},a);render();break;}
    case 'sn_asave':snAccSave();break;
    case 'sn_aclose':S.ui.sna={k:''};render();break;
    case 'sn_adel':{
      const key='sna|'+d.k;
      if(S.ui.confirm===key){S.ui.confirm=null;edit('gs','feed','acc',snAccs().filter(a=>a.k!==d.k&&(a.kind!=='pc'||(Array.isArray(snG().acc)&&snG().acc.some(x=>x.k===a.k)))));if(!Array.isArray(snG().posts))edit('gs','feed','posts',snPosts());toast('Account deleted.',true);render();}
      else{S.ui.confirm=key;render();setTimeout(()=>{if(S.ui.confirm===key){S.ui.confirm=null;render();}},4000);}
      break;}
  }
}

/* ---------- the starter accounts and drafts (Claude's drafts, filled in by the starter pack) ---------- */
const SN_ACC_SEED=[{"k": "chatter", "n": "Chatter", "h": "Chatter", "bio": "Sinnoh's town square. Born on Distortion Day. Independent, Jubilife-made. 🦜", "kind": "org", "v": true, "c": "#0F7C8C"}, {"k": "jubtv", "n": "Jubilife TV News", "h": "JubilifeTV", "bio": "Sinnoh first. Breaking news, League coverage and the weather on the hour.", "kind": "news", "v": true, "c": "#D8433A"}, {"k": "league", "n": "Sinnoh Pokémon League", "h": "SinnohLeague", "bio": "Official account of the Sinnoh League. Licensed Sinnoh info: pinned.", "kind": "org", "v": true, "c": "#24387A"}, {"k": "poketch", "n": "Poketch Co.", "h": "Poketch", "bio": "Your time, protected. ⌚ Makers of the Pokétch, Anchor bands and the Coronet Crown.", "kind": "org", "v": true, "c": "#7A3FB0"}, {"k": "celestine", "n": "Celestine Harrow", "h": "CelestineHarrow", "bio": "COO, Poketch Co. Grandmother. Believer in second chances.", "kind": "person", "v": true, "c": "#B0306A"}, {"k": "cynthia", "n": "Cynthia", "h": "Cynthia", "bio": "Champion.", "kind": "trainer", "v": true, "c": "#1F2E14"}, {"k": "fantina", "n": "Fantina", "h": "FantinaOfficial", "bio": "Hearthome Gym Leader. Coordinator. Toujours magnifique. 💜", "kind": "trainer", "v": true, "c": "#7A3FB0"}, {"k": "ilya", "n": "Ilya Moreau", "h": "IlyaMoreau", "bio": "Trainer. Poketch Rising Stars ambassador. Road to the Coronet Crown ✨", "kind": "trainer", "v": true, "c": "#C4951A"}, {"k": "vance", "n": "Prof. Ollivander Vance", "h": "ProfVance", "bio": "Shrine and seam studies. Poketch Heritage Fellow. Opinions my own.", "kind": "person", "v": true, "c": "#4E5E88"}, {"k": "kenji", "n": "Kenji Alvarez", "h": "KenjiAlvarez", "bio": "Researcher (Vance lab). Gym circuit. Bronzor + Shinx. Logs everything.", "kind": "trainer", "v": false, "c": "#2A5BD0"}, {"k": "maya", "n": "Maya Silva", "h": "mayaaaa", "bio": "licence status: ✨complicated✨ | zubat dad | do not ask about the bottle caps", "kind": "trainer", "v": false, "c": "#2C7A4B"}, {"k": "saffi", "n": "Saffi Delacroix", "h": "SaffiBlooms", "bio": "Solaceon honey farm 🌻 Gyms AND contests. Poketch Rising Star. Cherrim + Ponyta.", "kind": "trainer", "v": false, "c": "#A8620A"}, {"k": "cap", "n": "Cap", "h": "BottleCapCap", "bio": "alley rules. no scanners. no suits. 🧢", "kind": "person", "v": false, "c": "#1F2E14"}, {"k": "daycare", "n": "Solaceon Day Care", "h": "SolaceonDayCare", "bio": "Run by the Pells family since forever. Eggs, naps, and Wobble the Ditto.", "kind": "org", "v": false, "c": "#2C7A4B"}, {"k": "hearthome", "n": "Hearthome City", "h": "HearthomeCity", "bio": "Official city account. Lantern Night, the Contest Hall and the friendliest Gym in Sinnoh.", "kind": "org", "v": true, "c": "#B0306A"}, {"k": "solocal", "n": "Solaceon Local", "h": "SolaceonLocal", "bio": "small town, big ruins. local news by locals.", "kind": "person", "v": false, "c": "#A8620A"}, {"k": "r210", "n": "fog on 210", "h": "fogon210", "bio": "route 210 hiker. i post what i see.", "kind": "person", "v": false, "c": "#4E5E88"}, {"k": "spills", "n": "Sinnoh Spills", "h": "SinnohSpills", "bio": "gossip, receipts, and vibes. not affiliated with anyone (we wish).", "kind": "person", "v": false, "c": "#D8433A"}, {"k": "dcoll", "n": "ditto enjoyer", "h": "ditto_collector", "bio": "just a fan of the purple guy", "kind": "person", "v": false, "c": "#7A3FB0"}, {"k": "bidoof", "n": "Bidoof Daily", "h": "BidoofDaily", "bio": "one bidoof a day. no exceptions.", "kind": "person", "v": false, "c": "#A8620A"}];
const SN_POST_SEED=[{"k": "s01", "a": "chatter", "x": "Gyms and contest halls open across Sinnoh today! 🏁 Post your first-day team with #SeasonOpener. Be kind in the replies.", "heat": "hot", "st": "draft", "gm": "July 1, before the campaign starts. A good first post to switch the feed on with."}, {"k": "s02", "a": "jubtv", "x": "Commissioner Strand confirms Licensed Sinnoh scanners will stand at every Gym door this season. \"Safety first.\" Distortion-touched trainers must re-verify their age before challenging. #LicensedSinnoh", "heat": "hot", "st": "draft", "gm": "Early July. Sets up the League clock: scanners at every gym."}, {"k": "s03", "a": "maya", "x": "\"safety first\" lol. my licence scanned three different ages last week. which one is the safe one", "heat": "mild", "st": "draft", "gm": "Same day as Strand's announcement. Maya is Distortion-touched.", "re": "s02"}, {"k": "s04", "a": "cap", "x": "Badges they can suspend. Bottle caps they can't. Alley rules every Friday, no scanners, everyone welcome. 🧢 #NoScanners", "heat": "hot", "st": "draft", "gm": "Early July. Bottle Caps' public face. Don't mention the People's League yet.", "q": "s02"}, {"k": "s05", "a": "poketch", "x": "Proud to begin restoring the Solaceon Ruins shrine this summer with Prof. Ollivander Vance. History deserves a future. ⌚ #RestoreSinnoh", "heat": "mild", "st": "draft", "gm": "A week before the send-off. The 'restoration' pillar is really a relay (Survey Unit 3)."}, {"k": "s06", "a": "vance", "x": "The Unown chamber has waited three thousand years for proper care. Field team arrives Monday. @KenjiAlvarez is running the survey logs.", "heat": "quiet", "st": "draft", "gm": "Reply under the Poketch post.", "re": "s05"}, {"k": "s07", "a": "kenji", "x": "Solaceon shrine survey, day 1. Bronzor keeps humming at the north wall of the chamber. Probably nothing. Logged it anyway. #fieldwork", "heat": "quiet", "st": "draft", "gm": "A few days before the send-off. Foreshadows the relay.", "cl": {"len": "0:18", "d": "Torchlight on Unown carvings; a Bronzor slowly turning in front of a smooth new pillar, humming"}}, {"k": "s08", "a": "saffi", "x": "Last sunrise on the farm before the road 🌻 Cherrim's open, Ponyta's restless, and my Rising Stars band says it's 6:02 (it's 6:40). Hearthome, here I come. #RisingStars", "heat": "mild", "st": "draft", "gm": "Morning of the send-off, Mon July 12. Note the Anchor band's wrong time.", "cl": {"len": "0:15", "d": "Cherrim opening in the sunrise over the honey fields, Ponyta's mane lighting the frame"}}, {"k": "s09", "a": "daycare", "x": "Send-off breakfast at the Day Care from 7! 🍳 Wobble will be doing impressions. Bring your new trainers and your appetites.", "heat": "quiet", "st": "draft", "gm": "Morning of the send-off, before the raid. Makes the theft hurt."}, {"k": "s10", "a": "solocal", "x": "uh is the Day Care on fire?? smoke everywhere by the ruins road", "heat": "mild", "st": "draft", "gm": "DURING the raid.", "cl": {"len": "0:09", "d": "Shaky vertical video: purple smoke rolling over the Day Care fence, people running, a Honchkrow circling low"}}, {"k": "s11", "a": "jubtv", "x": "BREAKING: Reports of an attack in Solaceon during this morning's trainer send-off. Smoke at the Day Care and the Ruins. Police are on the scene. #Solaceon", "heat": "viral", "st": "draft", "gm": "Right after the raid."}, {"k": "s12", "a": "daycare", "x": "Wobble is gone. They took her out of the yard in a purple collar. If you saw anything please message us. Please. #FindWobble", "heat": "viral", "st": "draft", "gm": "After the raid. The Purple Rockets took the Day Care's breeding Ditto."}, {"k": "s13", "a": "dcoll", "x": "how much does a breeding ditto go for these days, asking for a friend", "heat": "quiet", "st": "draft", "gm": "Reply under #FindWobble. A troll, or a Rocket fence? Your call: a lead the PCs can chase.", "re": "s12"}, {"k": "s14", "a": "r210", "x": "the purple smoke. the R on the grunt's sleeve. tell me i'm not the only one who saw it", "heat": "hot", "st": "draft", "gm": "After the raid. First public sighting of the Purple Rockets.", "q": "s10"}, {"k": "s15", "a": "poketch", "x": "Survey Unit 3 at the Solaceon Ruins was targeted this morning. Thanks to brave local trainers, our team is safe and restoration continues on schedule.", "heat": "hot", "st": "draft", "gm": "VERSION A: post this one if the PCs saved the relay. Delete the other."}, {"k": "s16", "a": "poketch", "x": "Some of our Solaceon survey equipment was damaged by vandals this morning. No one was hurt. We remain committed to Solaceon's shrine.", "heat": "mild", "st": "draft", "gm": "VERSION B: post this one if the relay was lost or damaged. Delete the other."}, {"k": "s17", "a": "kenji", "x": "I was in the chamber. The \"brave local trainers\" have names, and they should be said. Thank you. (Bronzor stopped humming after. Noting that too.)", "heat": "mild", "st": "draft", "gm": "Only if the PCs fought at the Ruins. Name them in an edit if you like.", "q": "s15"}, {"k": "s18", "a": "saffi", "x": "NOT how I wanted to leave home. But Ponyta and I held the north gate and I'm proud of us. 🔥 #Solaceon", "heat": "hot", "st": "draft", "gm": "After the raid. Saffi was on scene.", "cl": {"len": "0:31", "d": "Ponyta's Flame Wheel scattering two grunts while Saffi yells \"stay behind me!\""}}, {"k": "s19", "a": "cynthia", "x": "Thinking of Solaceon today. Look after each other.", "heat": "viral", "st": "draft", "gm": "Evening of the raid. Cynthia posts rarely and briefly."}, {"k": "s20", "a": "spills", "x": "cynthia posts six words and gets two million likes. my 40-post thread got three. champion life", "heat": "mild", "st": "draft", "gm": "Reply under Cynthia.", "re": "s19"}, {"k": "s21", "a": "chatter", "x": "#FindWobble is trending across Sinnoh. Share sightings, not rumours. 💛", "heat": "hot", "st": "draft", "gm": "Day after the raid. Shows Chatter as decent, in contrast to Poketch."}, {"k": "s22", "a": "hearthome", "x": "Lantern Night is ON this Saturday! 🎈 Drifblim lanterns over the shrine at dusk. Poketch restoration crews will finish the new shrine pillars just in time. #LanternNight", "heat": "hot", "st": "draft", "gm": "About July 14-15, as the party nears Hearthome. Hearthome is the first shrine to be tapped."}, {"k": "s23", "a": "fantina", "x": "Mes chéris! Lantern Night, then my Gym, then the Contest Hall. Hearthome is ready for you. Bring your best entrances. 💜 #LanternNight", "heat": "hot", "st": "draft", "gm": "Before Lantern Night."}, {"k": "s24", "a": "spills", "x": "lantern night recap: drifblim drifted, ilya moreau showed up looking 22 again, and did ANYONE else feel the clocks stop for a second at 9pm or", "heat": "viral", "st": "draft", "gm": "Night of Lantern Night (Sat July 17). The scripted Hearthome tapping.", "cl": {"len": "0:12", "d": "A crowd under the lanterns; every phone screen in frame flickers to the same frozen time, then jumps"}}, {"k": "s25", "a": "maya", "x": "my zubat wouldn't come out of his ball all night. he HATES that hum.", "heat": "mild", "st": "draft", "gm": "Reply under the recap. Maya's Pokémon hear the relay hum.", "re": "s24"}, {"k": "s26", "a": "ilya", "x": "Hearthome, you were magic. Next stop, the Coronet Crown. ✨ #LanternNight", "heat": "hot", "st": "draft", "gm": "After Lantern Night. Poketch's Champion candidate."}, {"k": "s27", "a": "jubtv", "x": "Hearthome Gym reports a record week of challengers, and 40-minute queues at the new licence scanners. #LicensedSinnoh", "heat": "mild", "st": "draft", "gm": "Around the Hearthome Gym badge (July 23)."}, {"k": "s28", "a": "bidoof", "x": "bidoof has no licence, no badges and no anchor band and is the happiest pokémon in sinnoh. be like bidoof", "heat": "viral", "st": "draft", "gm": "Filler. Post any quiet day."}].map((p,i)=>Object.assign({ts:1000-i},p));
