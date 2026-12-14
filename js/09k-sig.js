'use strict';
/* Sinnoh Trainer Log · 09k-sig. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Custom Poké Balls and seals (Update 90) ----------
   Two rival houses make custom pieces for famous trainers: Wrenworks (Tobias Wren, Majolica Town; the best balls) and
   Atelier Amaranth (Lux Amaranth, Hearthome City; the best seals). Poketch sells perk-less knockoffs (the Signature Series).
   Lore and rules: the "Custom Poké Balls and seals" doc. Marquise chose (2026-12-14): two rival makers, small perks on both,
   three routes (fame invite, prize, favour), and in the app: GM awards plus a gallery of famous trainers' pieces.
   Where things live:
     - On a Pokémon (trainers/<uid>/pokemon/<pid>): cball {h, d, perk, how, from, at} and cseal {h, d, how, from, at}.
       The GM gives them from the GM Desk ("Custom balls and seals"); everyone sees them on the Pokémon's card.
     - The famous gallery: meta/table.sig [{k, n, who, sp, h, ball, sh, seal, perk, c}]. Until the GM changes it, the
       starting list below (SIG_SEED) shows. Everyone sees the gallery (Table > Balls & seals); only the GM edits it.
     - Contests: a PC entrant whose Pokémon wears a custom seal gets a "+1 ♥ seal" button in the introduction (GM), once per
       contest (contest ents[e].sl). An Atelier Amaranth seal also fills 1 box of the crowd meter when the hall has one. */

/* the houses: [key, name, where, colour of their shells] */
const SIG_HOUSES=[
  ['wren','Wrenworks','Majolica Town (and a Sandgem counter)','#B5702E'],
  ['amaranth','Atelier Amaranth','Hearthome City','#7A2E6B'],
  ['folk','Folk or local maker','','#4E8A3C'],
  ['poketch','Poketch Signature Series (knockoff)','Poketch Co., Jubilife','#8C96A8'],
  ['self','Self-made','','#A9A390']
];
const sigHouse=k=>SIG_HOUSES.find(x=>x[0]===k)||null;
const sigHouseName=k=>(sigHouse(k)||['','Unknown maker'])[1];
/* the ball perks: [key, name, effect, houses that can make it] */
const SIG_PERKS=[
  ['home','Homecoming','Once per day, when the Pokémon is recalled into this ball, it heals 5 HP.',['wren']],
  ['steady','Steady Shell','Once per battle, the first ▼ a foe gives this Pokémon after it is sent out is ignored.',['wren']],
  ['quick','Quick Hinge','Once per battle, the first move the Pokémon uses after it is sent out gets +1 to its Accuracy Check.',['wren']],
  ['settled','Settled In','The Pokémon is more easily befriended, as a Luxury Ball.',['wren']],
  ['crowd','Crowd Favourite','Sent out in front of an audience: its trainer gets +2 on their next social check with fans, press or judges that scene.',['wren','amaranth']],
  ['show','Showpiece','In a contest, the Pokémon’s first appeal after the introduction gets +1 Appeal. Once per contest.',['wren','amaranth']]
];
const sigPerk=k=>SIG_PERKS.find(x=>x[0]===k)||null;
const sigPerksFor=h=>SIG_PERKS.filter(p=>p[3].includes(h));
const SIG_SEAL_TXT='+1 Heart Point when it is sent out in a contest’s introduction, once per contest.';
const SIG_FLOURISH='Amaranth flourish: also fills 1 box of the crowd meter on that entrance.';
const SIG_HOW=[['invite','Fame invite'],['prize','Prize'],['favour','Favour'],['other','Other']];
const sigHowName=k=>(SIG_HOW.find(x=>x[0]===k)||['',''])[1];

/* the famous trainers the gallery starts with (drafts, from the doc) */
const SIG_SEED=[
  {k:'cynthia',n:'Cynthia',who:'Champion, stepping down',sp:'Garchomp',h:'wren',ball:'Black Apricorn with gold Spear Pillar columns. Last year she asked Wren to engrave her team’s names inside the lid.',sh:'',seal:'',perk:'steady'},
  {k:'fantina',n:'Fantina',who:'Hearthome Gym Leader, leads the contest resistance',sp:'Mismagius',h:'amaranth',ball:'Plum lacquer shell',sh:'amaranth',seal:'Violet ribbons that unfurl into a curtain call',perk:'show'},
  {k:'simone',n:'Simone Terano',who:'Retired coordinator, Impala’s mother',sp:'',h:'wren',ball:'Wren’s white Apricorn, hinge shaped like a stage door: the last joint piece',sh:'amaranth',seal:'Amaranth’s falling-petal spiral, never worn since the Festival final',perk:'show'},
  {k:'aaron',n:'Aaron',who:'Elite Four',sp:'Vespiquen',h:'wren',ball:'Amber Apricorn with honeycomb engraving',sh:'wren',seal:'Plain engraved capsule',perk:'settled'},
  {k:'volkner',n:'Volkner',who:'Elite Four',sp:'Luxray',h:'amaranth',ball:'Storm-grey lacquer',sh:'amaranth',seal:'Sparks that trace the Sunyshore lighthouse beam',perk:'crowd'},
  {k:'flint',n:'Flint',who:'Elite Four',sp:'Infernape',h:'wren',ball:'Red Apricorn, scorched on purpose',sh:'',seal:'',perk:'quick'},
  {k:'lucian',n:'Lucian',who:'Elite Four',sp:'Bronzong',h:'wren',ball:'Grey Apricorn engraved like a bookplate',sh:'',seal:'',perk:'steady'},
  {k:'wake',n:'Crasher Wake',who:'Pastoria Gym Leader',sp:'Floatzel',h:'wren',ball:'Blue Apricorn with a wrestling-mask band',sh:'wren',seal:'Plain engraved capsule',perk:'crowd'},
  {k:'gardenia',n:'Gardenia',who:'Eterna Gym Leader',sp:'Roserade',h:'folk',ball:'Green Apricorn carved by the Eterna rangers',sh:'',seal:'',perk:''},
  {k:'delphine',n:'Madame Delphine',who:'Solaceon shopkeeper, Impala’s teacher',sp:'',h:'',ball:'',sh:'amaranth',seal:'Made for the Hearthome contest she froze in. Never used.',perk:''},
  {k:'ilya',n:'Ilya Moreau',who:'Poketch’s Champion candidate',sp:'Garchomp',h:'poketch',ball:'Lacquered replica of Cynthia’s Garchomp ball',sh:'poketch',seal:'Replica of Volkner’s spark seal (logs every send-out)',perk:''},
  {k:'saffi',n:'Saffi Delacroix',who:'Rival, Poketch “Rising Stars”; Amaranth is courting her',sp:'Ponyta',h:'poketch',ball:'Replica shell',sh:'poketch',seal:'Cherrim petal burst, Poketch-made',perk:''},
  {k:'cap',n:'Rue “Cap” Calloway',who:'Bottle Cap leader',sp:'',h:'self',ball:'A shell covered in flattened bottle caps',sh:'',seal:'',perk:''}
];

S.ui.sig=Object.assign({uid:'',pid:'',what:'ball',h:'wren',d:'',perk:'',sh:'amaranth',sd:'',how:'invite',from:'',edit:'',q:''},S.ui.sig||{});
S.ui.sige=S.ui.sige||{k:''};

const sigTxt=(v,n)=>String(v==null?'':v).trim().slice(0,n||200);
const sigHex=v=>/^#[0-9a-fA-F]{6}$/.test(String(v||''))?String(v):'';
function sigClean(x){
  x=x||{};
  const h=sigHouse(x.h)?x.h:'',sh=sigHouse(x.sh)?x.sh:'';
  const perk=h&&sigPerk(x.perk)&&sigPerk(x.perk)[3].includes(h)?x.perk:'';
  return {k:sigTxt(x.k,40)||rkKey(),n:sigTxt(x.n,60),who:sigTxt(x.who,120),sp:sigTxt(x.sp,40),h,ball:sigTxt(x.ball,240),sh,seal:sigTxt(x.seal,240),perk,c:sigHex(x.c)};
}
/* the gallery as the table has it: the GM's saved list, or the starting list */
function sigList(){
  const L=S.meta&&S.meta.sig;
  return (Array.isArray(L)?L:SIG_SEED).map(sigClean);
}
function sigSave(list){edit('meta','table','sig',list.map(sigClean));}

/* a small pixel-art picture of the ball (Marquise's reference style): dark outline, shaded shell lit from the top left, black
   band, a glassy button to the left, a drop shadow; the top in the house's colour (or the GM's), with a mark for each house */
const sigRgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
const sigMix=(x,to,t)=>{const a=sigRgb(x),b=sigRgb(to);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const SIG_PX={};
/* lit like the reference: light from the upper left and front, so each pixel takes a tone from the sphere's normal. The top's
   ramp is hue-shifted (warm highlights, crimson-purple shadows, a coloured outline, a reflected glow low on the right); the
   white half keeps a big flat white, cool cyan shading and a bright cyan rim light; the button is glass */
function sigPixels(h,top){
  const key=h+top;if(SIG_PX[key])return SIG_PX[key];
  const W=34,H=32,C=14,R=14,P=[];
  const mx=sigMix,L=(()=>{const v=[-.52,-.62,.59],n=Math.hypot(...v);return v.map(a=>a/n);})();
  const T={hi:mx(mx(top,'#FFFFFF',.35),'#FFE08A',.25),mid:mx(mx(top,'#FFFFFF',.15),'#FFB070',.12),base:top,sh:mx(top,'#7A0A6A',.32),deep:mx(top,'#4A0A60',.5),
    refl:mx(top,'#C030F0',.6),ln:mx(top,'#3A0848',.55),ln2:mx(top,'#2A0838',.72),ln3:mx(top,'#7A1050',.35)};
  const B={w:'#F2FFFF',l2:'#CFF6F7',l:'#AADCE1',m:'#7AB5C3',rim:'#9FF7FF',lnL:'#5D7B88',lnB:'#2C4454',lnR:'#367988'};
  const ink='#10151E',ink2='#2D3641',ink3='#5C6975';
  const bx0=9,by0=15;
  for(let y=0;y<H;y++){const row=[];for(let x=0;x<W;x++){
    const fx=x+.5,fy=y+.5,dx=(fx-C)/R,dy=(fy-C)/R,d2=dx*dx+dy*dy,d=Math.sqrt(d2);let c='';
    if(d<=1){
      const nz=Math.sqrt(Math.max(0,1-d2)),dif=dx*L[0]+dy*L[1]+nz*L[2],edge=d>1-1.25/R;
      const bd=Math.hypot(fx-bx0,fy-by0);
      if(bd<=4.9){
        if(bd>3.3)c=(fx-bx0)+(fy-by0)<-2.5?ink2:ink;
        else{const gx=(fx-bx0)/3.3,gy=(fy-by0)/3.3,g=-gx*.6-gy*.7;
          c=g>.25?B.w:(gx+gy>.95?B.rim:g>-.35?B.l:B.m);}
      }else if(fy>14&&fy<16.2)c=(y===14&&x>=13&&x<=17&&x%2===1)||(y===15&&(x===16||x===17))?ink2:ink;
      else if(fy<15){
        if(edge)c=dx>.45&&dy<-.3?T.ln2:dx<-.3?T.ln3:T.ln;
        else if(dx>.78&&dy>-.3&&d>1-2.2/R)c=T.refl;
        else c=dif>.955?T.hi:dif>.87?T.mid:dif>.4?T.base:dif>-.05?T.sh:T.deep;
        if(c===T.refl&&dy<-.2)c=T.deep;
        if(h==='wren'&&y===8&&x%2===0&&!edge&&c!==T.refl)c=dif>.3?'#F6DEA8':'#C9A46A';
        if(h==='wren'&&y===4&&x%3===1&&!edge)c=T.sh;
        if(h==='amaranth'){const g=Math.hypot(fx-19.5,fy-6.5);if(g<3.4)c=(x===18||x===19)&&(y===5||y===6)?'#FFE3F6':(fx+fy<26.5?'#F09BD9':'#C44FA6');}
        if(h==='poketch'&&x>=14&&x<=15&&!edge)c=dif>.3?mx(top,'#FFFFFF',.6):mx(top,'#FFFFFF',.3);
        if(h==='folk'&&[[18,5],[19,5],[17,6],[18,6],[19,6],[20,6],[18,7],[19,7],[17,8]].some(q=>q[0]===x&&q[1]===y))c=dif>.3?'#A6DE78':'#6FAE48';
        if(h==='self')[[16,4,'#D9473B'],[20,7,'#3B7BD9'],[11,9,'#E8C43A'],[17,10,'#3BBF6A'],[22,10,'#D9473B']].forEach(q=>{if((x===q[0]||x===q[0]+1)&&(y===q[1]||y===q[1]+1))c=x===q[0]&&y===q[1]?mx(q[2],'#FFFFFF',.3):q[2];});
      }else{
        if(edge)c=dx<-.45?B.lnL:dx>.45?B.lnR:B.lnB;
        else if(dx+dy>.85&&d>1-2.8/R)c=B.rim;
        else{const b2=dx*-.5+dy*-.12+nz*.86;c=b2>.6?B.w:b2>.5?B.l2:b2>.18?B.l:B.m;}
      }
    }else if(((fx-20)/10.5)**2+((fy-28.4)/2.6)**2<1&&fy>C+6)c='#9B9B9B';
    row.push(c);}
    P.push(row);}
  let out='';
  P.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];let n=1;while(x+n<row.length&&row[x+n]===c)n++;
    if(c)out+=`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`;x+=n;}});
  return SIG_PX[key]=out;
}
function sigBallSvg(h,c,lbl){
  const top=sigHex(c)||(sigHouse(h)||[0,0,0,'#C9CED8'])[3];
  return raw(`<svg class="sigball" viewBox="0 0 34 32" shape-rendering="crispEdges" role="img" aria-label="${esc(lbl||'Custom ball')}">${sigPixels(sigHouse(h)?h:'',top)}</svg>`);
}

/* ----- on a Pokémon's card ----- */
const sigBall=m=>m&&m.cball&&typeof m.cball==='object'&&sigHouse(m.cball.h)?m.cball:null;
const sigSeal=m=>m&&m.cseal&&typeof m.cseal==='object'&&sigHouse(m.cseal.h)?m.cseal:null;
function sigEarned(x){return [x.how?sigHowName(x.how):'',x.from?x.from:''].filter(Boolean).join(': ');}
function sigMonHtml(uid,m){
  const b=sigBall(m),s=sigSeal(m);
  if(!b&&!s)return '';
  const gm=!!S.me.admin,p=b&&sigPerk(b.perk);
  return h`<div class="sigmon">
    ${b?h`<div class="sigrow">${sigBallSvg(b.h,'',sigHouseName(b.h)+' ball')}<div><b>Custom ball</b> <span class="pill sigh ${'h-'+b.h}">${sigHouseName(b.h)}</span>${b.d?h` <span class="sub">${b.d}</span>`:''}
      ${p?h`<p class="sigperk"><b>${p[1]}:</b> ${p[2]}</p>`:h`<p class="sub">${b.h==='poketch'?'A knockoff: no perk.':'No house perk.'}</p>`}
      ${sigEarned(b)?h`<p class="sub">${sigEarned(b)}</p>`:''}
      ${gm?h`<button class="btn sm ghost ${S.ui.confirm==='sigb|'+uid+'/'+m.id?'danger armed':''}" data-act="sig_del" data-w="cball" data-uid="${uid}" data-p="${m.id}">${S.ui.confirm==='sigb|'+uid+'/'+m.id?'Tap again to take it back':'Take the ball back'}</button>`:''}</div></div>`:''}
    ${s?h`<div class="sigrow"><span class="sigsealico" aria-hidden="true">✺</span><div><b>Custom seal</b> <span class="pill sigh ${'h-'+s.h}">${sigHouseName(s.h)}</span>${s.d?h` <span class="sub">${s.d}</span>`:''}
      <p class="sigperk">${s.h==='poketch'?'A knockoff: no contest edge, and it logs every send-out.':s.h==='wren'||s.h==='amaranth'?h`<b>Contest entrance:</b> +1 Heart Point, once per contest${s.h==='amaranth'?', and 1 box of the crowd meter':''}.`:'No house edge.'}</p>
      ${sigEarned(s)?h`<p class="sub">${sigEarned(s)}</p>`:''}
      ${gm?h`<button class="btn sm ghost ${S.ui.confirm==='sigs|'+uid+'/'+m.id?'danger armed':''}" data-act="sig_del" data-w="cseal" data-uid="${uid}" data-p="${m.id}">${S.ui.confirm==='sigs|'+uid+'/'+m.id?'Tap again to take it back':'Take the seal back'}</button>`:''}</div></div>`:''}
  </div>`;
}
/* a seal that gives the contest edge (Wrenworks or Amaranth) */
const sigSealEdge=m=>{const s=sigSeal(m);return s&&(s.h==='wren'||s.h==='amaranth')?s:null;};

/* ----- GM Desk: give a custom ball or seal ----- */
function sigDesk(){
  const ids=tids(),u=S.ui.sig;
  const uid=u.uid&&S.trainers[u.uid]?u.uid:ids[0];
  const mons=uid?monsOf(uid):[];
  const pid=mons.some(m=>m.id===u.pid)?u.pid:(mons[0]||{}).id||'';
  const perks=sigPerksFor(u.h);
  const ball=u.what!=='seal',seal=u.what!=='ball';
  const hsel=(key,v,lab)=>h`<label class="fld"><span class="fl">${lab}</span><select data-u="${key}">${SIG_HOUSES.map(x=>h`<option value="${x[0]}" ${v===x[0]?raw('selected'):''}>${x[1]}</option>`)}</select></label>`;
  return h`<section class="panel" id="sig-desk"><div class="ph"><h2>Custom balls and seals</h2><span class="pill gm">GM only</span><button class="btn sm ghost" data-act="tab" data-tab="sig">Famous gallery</button></div>
    <p class="sub">Give a Pokémon a custom ball, a custom seal, or both: from a fame invite, a prize or a favour. Wrenworks balls can carry any perk; Atelier Amaranth balls only the two show perks. Folk, self-made and Poketch knockoff pieces carry none. Everyone sees it on the Pokémon’s card.</p>
    ${ids.length?h`<div class="fgrid">
      <label class="fld"><span class="fl">Trainer</span><select data-u="sig.uid">${ids.map(x=>h`<option value="${x}" ${uid===x?raw('selected'):''}>${tName(S.trainers[x])}</option>`)}</select></label>
      <label class="fld"><span class="fl">Pokémon</span><select data-u="sig.pid">${mons.length?mons.map(m=>h`<option value="${m.id}" ${pid===m.id?raw('selected'):''}>${mName(m)}${sigBall(m)?' · has a ball':''}${sigSeal(m)?' · has a seal':''}</option>`):h`<option value="">No Pokémon yet</option>`}</select></label>
      <label class="fld"><span class="fl">What</span><select data-u="sig.what">${[['ball','A custom ball'],['seal','A custom seal'],['both','Both (a matched set)']].map(([v,l])=>h`<option value="${v}" ${u.what===v?raw('selected'):''}>${l}</option>`)}</select></label>
      ${ball?h`${hsel('sig.h',u.h,'Ball made by')}
      <label class="fld"><span class="fl">Perk</span><select data-u="sig.perk" data-nr ${perks.length?'':raw('disabled')}>${perks.length?perks.map(p=>h`<option value="${p[0]}" ${u.perk===p[0]?raw('selected'):''}>${p[1]}</option>`):h`<option value="">None (no house perk)</option>`}</select></label>
      <label class="fld wide"><span class="fl">Ball design (everyone sees it)</span><input type="text" data-u="sig.d" data-nr value="${u.d}" maxlength="200" placeholder="e.g. Amber Apricorn with a honeycomb band"></label>`:''}
      ${seal?h`${hsel('sig.sh',u.sh,'Seal made by')}
      <label class="fld wide"><span class="fl">Seal design (everyone sees it)</span><input type="text" data-u="sig.sd" data-nr value="${u.sd}" maxlength="200" placeholder="e.g. Petals that spiral up into a crown"></label>`:''}
      <label class="fld"><span class="fl">How they got it</span><select data-u="sig.how" data-nr>${SIG_HOW.map(([v,l])=>h`<option value="${v}" ${u.how===v?raw('selected'):''}>${l}</option>`)}</select></label>
      <label class="fld wide"><span class="fl">From (optional)</span><input type="text" data-u="sig.from" data-nr value="${u.from}" maxlength="80" placeholder="e.g. Lake Verity Summer Open, or a favour for Tobias Wren"></label>
    </div>
    ${ball&&perks.length?h`<p class="sub">${perks.map(p=>h`<b>${p[1]}</b>: ${p[2]} `)}</p>`:''}
    ${seal?h`<p class="sub">A Wrenworks or Amaranth seal: ${SIG_SEAL_TXT} ${SIG_FLOURISH}</p>`:''}
    <div class="row"><button class="btn primary sm" data-act="sig_give" ${pid?'':raw('disabled')}>Give it</button></div>`:h`<p class="sub">No trainers yet.</p>`}
    ${sigTableList()}
  </section>`;
}
/* every custom piece at the table */
function sigTableRows(){
  const rows=[];
  tids().forEach(uid=>monsOf(uid).forEach(m=>{if(sigBall(m)||sigSeal(m))rows.push([uid,m]);}));
  return rows;
}
function sigTableList(){
  const rows=sigTableRows();
  if(!rows.length)return h`<p class="sub">Nobody at the table has a custom piece yet.</p>`;
  return h`<ul class="mini-list sigtl">${rows.map(([uid,m])=>{const b=sigBall(m),s=sigSeal(m),p=b&&sigPerk(b.perk);
    return h`<li><span><b>${tName(S.trainers[uid])}</b>’s ${mName(m)}: ${[b?sigHouseName(b.h)+' ball'+(p?' ('+p[1]+')':''):'',s?sigHouseName(s.h)+' seal':''].filter(Boolean).join(' and ')}</span></li>`;})}</ul>`;
}
function sigGive(){
  if(!S.me.admin)return;
  const u=S.ui.sig,ids=tids();
  const uid=u.uid&&S.trainers[u.uid]?u.uid:ids[0];
  const mons=uid?monsOf(uid):[];
  const m=mons.find(x=>x.id===u.pid)||mons[0];
  if(!m){toast('Pick a Pokémon first.');return;}
  const id=uid+'/'+m.id,at=clToday()||'',how=SIG_HOW.some(x=>x[0]===u.how)?u.how:'other',from=sigTxt(u.from,80),got=[];
  if(u.what!=='seal'){
    const h=sigHouse(u.h)?u.h:'wren',perks=sigPerksFor(h);
    const perk=perks.some(p=>p[0]===u.perk)?u.perk:(perks[0]||[''])[0];
    edit('p',id,'cball',{h,d:sigTxt(u.d),perk,how,from,at,ts:Date.now()});
    got.push(sigHouseName(h)+' ball'+(perk?' ('+sigPerk(perk)[1]+')':''));
  }
  if(u.what!=='ball'){
    const h=sigHouse(u.sh)?u.sh:'amaranth';
    edit('p',id,'cseal',{h,d:sigTxt(u.sd),how,from,at,ts:Date.now()});
    got.push(sigHouseName(h)+' seal');
  }
  toast(tName(S.trainers[uid])+'’s '+mName(m)+' has a '+got.join(' and a ')+'. Everyone sees it on its card.',true);
  u.d='';u.sd='';u.from='';
  render();
}

/* ----- the famous gallery (Table > Balls & seals) ----- */
function sigCard(x,gm){
  const p=sigPerk(x.perk),ed=gm&&S.ui.sige.k===x.k;
  if(ed)return sigEditor();
  return h`<article class="sigcard" data-sig="${x.k}" data-sgq="${sigQ(x)}" ${sigHit(x)?'':raw('hidden')}>
    <div class="sigpic">${x.h?sigBallSvg(x.h,x.c,(x.n||'Trainer')+'’s ball'):h`<span class="sigsealico big" aria-hidden="true">✺</span>`}</div>
    <div class="sigtx">
      <h3>${x.n||'Unnamed'}</h3>
      ${x.who?h`<p class="sub">${x.who}</p>`:''}
      ${x.h?h`<p><b>Ball</b> <span class="pill sigh ${'h-'+x.h}">${sigHouseName(x.h)}</span>${x.sp?h` <span class="sub">for ${x.sp}</span>`:''}${x.ball?h`<br><span>${x.ball}</span>`:''}</p>`:''}
      ${x.sh||x.seal?h`<p><b>Seal</b> ${x.sh?h`<span class="pill sigh ${'h-'+x.sh}">${sigHouseName(x.sh)}</span>`:''}${x.seal?h`<br><span>${x.seal}</span>`:''}</p>`:''}
      ${p?h`<p class="sigperk"><b>${p[1]}:</b> ${p[2]}</p>`:''}
      ${gm?h`<div class="row"><button class="btn sm ghost" data-act="sig_edit" data-k="${x.k}">Edit</button>
        <button class="btn sm ghost ${S.ui.confirm==='sigx|'+x.k?'danger armed':''}" data-act="sig_rm" data-k="${x.k}">${S.ui.confirm==='sigx|'+x.k?'Tap again to remove':'Remove'}</button></div>`:''}
    </div></article>`;
}
function sigEditor(){
  const e=S.ui.sige,perks=sigPerksFor(e.h);
  const hsel=(key,v,lab,none)=>h`<label class="fld"><span class="fl">${lab}</span><select data-u="${key}"><option value="">${none}</option>${SIG_HOUSES.map(x=>h`<option value="${x[0]}" ${v===x[0]?raw('selected'):''}>${x[1]}</option>`)}</select></label>`;
  const tx=(key,lab,ph,cls)=>h`<label class="fld ${cls||''}"><span class="fl">${lab}</span><input type="text" data-u="${'sige.'+key}" data-nr value="${e[key]||''}" placeholder="${ph||''}" maxlength="240"></label>`;
  return h`<article class="sigcard editing" data-sig="${e.k}"><div class="sigtx">
    <h3>${e.isNew?'Add a famous trainer':'Edit '+(e.n||'this trainer')}</h3>
    <div class="fgrid">
      ${tx('n','Name','e.g. Roark')}${tx('who','Who they are','e.g. Oreburgh Gym Leader','wide')}${tx('sp','Pokémon','e.g. Rampardos')}
      ${hsel('sige.h',e.h,'Ball made by','No custom ball')}
      <label class="fld"><span class="fl">Perk</span><select data-u="sige.perk" data-nr ${perks.length?'':raw('disabled')}><option value="">None</option>${perks.map(p=>h`<option value="${p[0]}" ${e.perk===p[0]?raw('selected'):''}>${p[1]}</option>`)}</select></label>
      <label class="fld"><span class="fl">Shell colour</span><input type="color" data-u="sige.c" data-nr value="${sigHex(e.c)||(sigHouse(e.h)||[0,0,0,'#C9CED8'])[3]}"></label>
      ${tx('ball','Ball design','e.g. Grey Apricorn, fossil engraving','wide')}
      ${hsel('sige.sh',e.sh,'Seal made by','No custom seal')}
      ${tx('seal','Seal design','e.g. Sparks in the shape of a lighthouse beam','wide')}
    </div>
    <div class="row"><button class="btn primary sm" data-act="sig_save">Save</button><button class="btn sm ghost" data-act="sig_close">Cancel</button></div>
  </div></article>`;
}
function sigTab(){
  const gm=!!S.me.admin,L=sigList();
  const shown=L.filter(sigHit);
  const mine=sigTableRows();
  const count=k=>L.filter(x=>x.h===k||x.sh===k).length;
  return h`<section class="panel"><div class="ph"><h2>Custom balls and seals</h2></div>
    <p>In Sinnoh, a custom ball or seal says you have made it. Two rival houses make them by hand, only for trainers the crowd already knows, and each piece carries one small perk. Nobody can just buy one: a house invites you once you are famous, you win one as a prize, or you do a maker a favour.</p>
    <div class="sighouses">
      <div class="sighs h-wren">${sigBallSvg('wren','','Wrenworks ball')}<div><b>Wrenworks</b> <span class="sub">Tobias Wren · Majolica Town, with a Sandgem counter</span><p class="sub">The best balls: carved Apricorn shells, any perk. “A ball is a Pokémon’s home.” ${count('wren')} famous clients.</p></div></div>
      <div class="sighs h-amaranth">${sigBallSvg('amaranth','','Atelier Amaranth ball')}<div><b>Atelier Amaranth</b> <span class="sub">Lux Amaranth · Hearthome City</span><p class="sub">The best seals: layered entrances, plus a crowd flourish. “The entrance is the first move.” ${count('amaranth')} famous clients.</p></div></div>
      <div class="sighs h-poketch">${sigBallSvg('poketch','','Poketch knockoff')}<div><b>Poketch Signature Series</b> <span class="sub">mass-made knockoffs</span><p class="sub">Famous looks, licensed from nobody. No perk, and the capsules log every send-out.</p></div></div>
    </div>
    <details class="sigrules"><summary>What the perks do</summary>
      <p><b>Custom seal (Wrenworks or Amaranth):</b> ${SIG_SEAL_TXT} ${SIG_FLOURISH}</p>
      <ul>${SIG_PERKS.map(p=>h`<li><b>${p[1]}</b> (${p[3].map(sigHouseName).join(' or ')}): ${p[2]}</li>`)}</ul>
      <p class="sub">Empty prize shells are made for one type: −10 to the capture roll against that type.</p>
    </details></section>
    ${mine.length?h`<section class="panel"><div class="ph"><h2>At this table</h2></div>${sigTableList()}</section>`:''}
    <section class="panel"><div class="ph"><h2>Famous trainers</h2><span class="sub">${L.length} in the gallery</span>
      ${gm?h`<div class="acts"><button class="btn sm primary" data-act="sig_new">Add a famous trainer</button>${Array.isArray(S.meta&&S.meta.sig)?h`<button class="btn sm ghost ${S.ui.confirm==='sigreset'?'danger armed':''}" data-act="sig_reset">${S.ui.confirm==='sigreset'?'Tap again to reset':'Reset to the starting list'}</button>`:''}</div>`:''}</div>
      <div class="fgrid"><label class="fld"><span class="fl">Search</span><input type="search" data-u="sig.q" data-nr value="${S.ui.sig.q}" placeholder="Name, Pokémon or house"></label></div>
      ${gm&&S.ui.sige.isNew?sigEditor():''}
      <div class="sigcards">${L.map(x=>sigCard(x,gm))}</div>
      <p class="sub signone" ${shown.length?raw('hidden'):''}>Nobody matches.</p>
    </section>`;
}
/* the search box filters the cards in place, so typing never loses focus */
const sigQ=x=>[x.n,x.who,x.sp,x.h?sigHouseName(x.h):'',x.sh?sigHouseName(x.sh):''].join(' ').toLowerCase();
const sigHit=x=>{const q=String(S.ui.sig.q||'').trim().toLowerCase();return !q||sigQ(x).includes(q);};
function sigFilterDom(){
  const q=String(S.ui.sig.q||'').trim().toLowerCase();let n=0;
  document.querySelectorAll('.sigcard[data-sgq]').forEach(el=>{const hit=!q||el.dataset.sgq.includes(q);el.hidden=!hit;if(hit)n++;});
  const none=document.querySelector('.signone');if(none)none.hidden=!!n;
}
function sigEditOpen(k){
  const x=sigList().find(y=>y.k===k);
  if(!x)return;
  S.ui.sige=Object.assign({},x,{isNew:false});
}
function sigEditSave(){
  const e=S.ui.sige;
  if(!sigTxt(e.n)){toast('Give them a name.');return;}
  const L=sigList(),c=sigClean(e);
  const i=L.findIndex(x=>x.k===e.k);
  if(i>=0)L[i]=c;else L.unshift(c);
  sigSave(L);
  S.ui.sige={k:''};
  toast(c.n+(i>=0?' is updated.':' is in the gallery.'),true);
  render();
}

/* ----- contests: the seal's +1 Heart Point in the introduction ----- */
function sigIntroBtn(C,e,E){
  if(!E||E.k!=='pc'||!S.me.admin)return '';
  const ms=(E.mons||[]).map(mo=>((S.pokemon[E.u]||{})[mo.pid])).filter(Boolean);
  const m=ms.find(sigSealEdge);
  if(!m)return '';
  if(E.sl)return h` <span class="pill good" title="${mName(m)}’s custom seal">Seal ♥ used</span>`;
  return h` <button class="btn sm ghost" data-act="sig_cs" data-e="${e}" title="${mName(m)}’s ${sigHouseName(sigSeal(m).h)} seal: +1 Heart Point, once per contest">+1 ♥ seal</button>`;
}
function sigSealUse(e){
  const C=S.contest||{},E=(C.ents||{})[e];
  if(!E||E.sl||C.stage!=='intro')return;
  const m=(E.mons||[]).map(mo=>((S.pokemon[E.u]||{})[mo.pid])).filter(Boolean).find(sigSealEdge);
  if(!m)return;
  const s=sigSeal(m);
  if(typeof csSnap==='function')csSnap(E.name+'’s seal');
  edit('cs','contest','ents',Object.assign({},C.ents,{[e]:Object.assign({},E,{hp:num(E.hp)+1,ihp:num(E.ihp)+1,sl:true})}));
  let crowd='';
  if(s.h==='amaranth'&&C.var&&C.var.ap){edit('cs','contest','crowd',clamp(num(C.crowd)+1,0,10));crowd=' The Amaranth flourish fills a box of the crowd meter.';}
  toast(E.name+': +1 Heart Point for '+mName(m)+'’s custom seal.'+crowd,true);
}

function sigAct(b){
  const d=b.dataset;
  if(!S.me.admin)return;
  switch(d.act){
    case 'sig_give':sigGive();break;
    case 'sig_del':{
      const id=d.uid+'/'+d.p,key=(d.w==='cseal'?'sigs|':'sigb|')+id;
      if(S.ui.confirm===key){S.ui.confirm=null;edit('p',id,d.w==='cseal'?'cseal':'cball',null);toast(d.w==='cseal'?'The seal is taken back.':'The ball is taken back.',true);render();}
      else{S.ui.confirm=key;render();setTimeout(()=>{if(S.ui.confirm===key){S.ui.confirm=null;render();}},4000);}
      break;}
    case 'sig_new':S.ui.sige={k:rkKey(),isNew:true,n:'',who:'',sp:'',h:'wren',ball:'',sh:'',seal:'',perk:'',c:''};render();break;
    case 'sig_edit':sigEditOpen(d.k);render();break;
    case 'sig_save':sigEditSave();break;
    case 'sig_close':S.ui.sige={k:''};render();break;
    case 'sig_rm':{
      const key='sigx|'+d.k;
      if(S.ui.confirm===key){S.ui.confirm=null;sigSave(sigList().filter(x=>x.k!==d.k));toast('Removed from the gallery.',true);render();}
      else{S.ui.confirm=key;render();setTimeout(()=>{if(S.ui.confirm===key){S.ui.confirm=null;render();}},4000);}
      break;}
    case 'sig_reset':{
      if(S.ui.confirm==='sigreset'){S.ui.confirm=null;edit('meta','table','sig',null);toast('The gallery is back to the starting list.',true);render();}
      else{S.ui.confirm='sigreset';render();setTimeout(()=>{if(S.ui.confirm==='sigreset'){S.ui.confirm=null;render();}},4000);}
      break;}
    case 'sig_cs':sigSealUse(d.e);render();break;
  }
}
