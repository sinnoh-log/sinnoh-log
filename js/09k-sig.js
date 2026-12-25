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
     - The famous gallery: gm/dash.sig [{k, n, who, sp, h, ball, sh, seal, perk, c, pat, a, bot}], GM only (Marquise,
       2026-12-14: players get no gallery page; the GM shows them a ball when needed). Until the GM changes it, the
       starting list below (SIG_SEED) shows. GM menu > Balls & seals.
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
  {k:'cynthia',n:'Cynthia',who:'Champion, stepping down',sp:'Garchomp',h:'wren',ball:'Black Apricorn with gold Spear Pillar columns. Last year she asked Wren to engrave her team’s names inside the lid.',sh:'',seal:'',perk:'steady',c:'#26222B',pat:'columns',a:'#E8C14A',bot:'k',tpl:'ultra',fc:['#E8C14A','#26222B']},
  {k:'fantina',n:'Fantina',who:'Hearthome Gym Leader, leads the contest resistance',sp:'Mismagius',h:'amaranth',ball:'Plum lacquer shell',sh:'amaranth',seal:'Violet ribbons that unfurl into a curtain call',perk:'show',c:'#6B2A7A',pat:'curtain',a:'#C9A0E8',tpl:'master',fc:['#6B2A7A','#C9A0E8','#2A1030']},
  {k:'simone',n:'Simone Terano',who:'Retired coordinator, Impala’s mother',sp:'',h:'wren',ball:'Wren’s white Apricorn, hinge shaped like a stage door: the last joint piece',sh:'amaranth',seal:'Amaranth’s falling-petal spiral, never worn since the Festival final',perk:'show',c:'#EDE6DA',pat:'door',a:'#C79A3A',bot:'c',tpl:'premier',fc:['#EDE6DA','','#C79A3A','#C79A3A']},
  {k:'aaron',n:'Aaron',who:'Elite Four',sp:'Vespiquen',h:'wren',ball:'Amber Apricorn with honeycomb engraving',sh:'wren',seal:'Plain engraved capsule',perk:'settled',c:'#D99A2B',pat:'honeycomb',a:'#7A4A12',tpl:'heavy',fc:['#D99A2B','#7A4A12','#B87A20','#5A3410']},
  {k:'volkner',n:'Volkner',who:'Elite Four',sp:'Luxray',h:'amaranth',ball:'Storm-grey lacquer',sh:'amaranth',seal:'Sparks that trace the Sunyshore lighthouse beam',perk:'crowd',c:'#5C6573',pat:'bolt',a:'#FFE14A',tpl:'fast',fc:['#5C6573','#FFE14A']},
  {k:'flint',n:'Flint',who:'Elite Four',sp:'Infernape',h:'wren',ball:'Red Apricorn, scorched on purpose',sh:'',seal:'',perk:'quick',c:'#C8321E',pat:'flames',a:'#FFB02E',tpl:'lure',fc:['#C8321E','#FFB02E']},
  {k:'lucian',n:'Lucian',who:'Elite Four',sp:'Bronzong',h:'wren',ball:'Grey Apricorn engraved like a bookplate',sh:'',seal:'',perk:'steady',c:'#8A8F99',pat:'book',a:'#E9DFC4',tpl:'moon',fc:['#8A8F99','#E9DFC4','#5A5F69','#3A3F49']},
  {k:'klevin',n:'Klevin',who:'Pastoria Gym Leader (Fairy)',sp:'',h:'wren',ball:'Rose-pink Apricorn ringed in gold, like the Ring Badge',sh:'',seal:'',perk:'crowd',c:'#E89AC0',pat:'timer',a:'#F2D27A',tpl:'love',fc:['#E89AC0','#F2D27A']},
  {k:'marina',n:'Marina',who:'Sunyshore Gym Leader (Flying)',sp:'',h:'wren',ball:'Sky-blue Apricorn with white folded gull wings',sh:'',seal:'',perk:'quick',c:'#5AA8E0',pat:'wings',a:'#F4F6F8',a2:'#2A3A5A',tpl:'net',fc:['#5AA8E0','#F4F6F8']},
  {k:'gardenia',n:'Gardenia',who:'Eterna Gym Leader',sp:'Roserade',h:'folk',ball:'Green Apricorn carved by the Eterna rangers',sh:'',seal:'',perk:'',c:'#4E8A3C',pat:'leaf',a:'#B8E07A',tpl:'friend',fc:['#4E8A3C','#B8E07A']},
  {k:'delphine',n:'Madame Delphine',who:'Solaceon shopkeeper, Impala’s teacher',sp:'',h:'',ball:'',sh:'amaranth',seal:'Made for the Hearthome contest she froze in. Never used.',perk:''},
  {k:'ilya',n:'Ilya Moreau',who:'Poketch’s Champion candidate',sp:'Garchomp',h:'poketch',ball:'Lacquered replica of Cynthia’s Garchomp ball',sh:'poketch',seal:'Replica of Volkner’s spark seal (logs every send-out)',perk:'',c:'#2E2C36',pat:'columns',a:'#B8BEC8',tpl:'ultra',fc:['#B8BEC8','#2E2C36']},
  {k:'saffi',n:'Saffi Delacroix',who:'Rival, Poketch “Rising Stars”; Amaranth is courting her',sp:'Ponyta',h:'poketch',ball:'Replica shell',sh:'poketch',seal:'Cherrim petal burst, Poketch-made',perk:'',c:'#E85A2A',pat:'flames',a:'#FFD04A',tpl:'sport',fc:['#E85A2A','#FFD04A']},
  {k:'cap',n:'Rue “Cap” Calloway',who:'Bottle Cap leader',sp:'',h:'self',ball:'A shell covered in flattened bottle caps',sh:'',seal:'',perk:'',c:'#A9A390',pat:'caps',tpl:'safari',fc:['#A9A390','#C04A30']}
];

/* designs worked out with Marquise for the PCs' Pokémon, ready to load in the GM Desk */
const SIG_PRESETS=[
  {k:'tessa',n:'Tessa (Axew): dragon scales',h:'amaranth',perk:'show',tpl:'tessa',d:'Sage shell in rows of dragon scales, each edged in red, on a cream bottom'},
  {k:'tessa2',n:'Tessa: after she evolves',h:'amaranth',perk:'show',tpl:'tessa',fc:['#3A3A42','#2A2A30','#E8B830'],d:'Black dragon scales edged in gold, on a cream bottom'},
  {k:'zazu',n:'Zazu (Rookidee): Midnight Luxury',h:'amaranth',perk:'crowd',tpl:'zazu',d:'The Luxury Ball in midnight navy: red stripe lined in silver, black band, white bottom'},
  {k:'golett',n:'Golett: the ancient seal',h:'wren',perk:'steady',tpl:'moon',fc:['#8FB4AE','#E09A30','#5E8C8C','#2E4448'],d:'Moon Ball in pale weathered clay with an amber crescent, like the seal that holds Golett\u2019s power in'},
  {k:'elekid',n:'Elekid: plug and socket',h:'wren',perk:'quick',tpl:'net',fc:['#F6D23A','#2A2A30','#E0B020'],d:'Net Ball with yellow wiring over a black shell and a yellow band, like the plugs on Elekid\u2019s head'},
  {k:'buneary',n:'Buneary: ear tufts',h:'wren',perk:'settled',tpl:'great',fc:['#9A6A44','#F2E2C0'],d:'Great Ball in warm Buneary brown with two cream sweeps, like its rolled-up ears'},
  {k:'growlithe',n:'Iris\u2019s Growlithe',h:'wren',perk:'quick',pat:'plaid',c:'#E8782A',a:'#F6E7C8',a2:'#2A2A30',bot:'c',d:'Growlithe-orange Apricorn shell in cream farm plaid with black threads'}
];
S.ui.sig=Object.assign({uid:'',pid:'',what:'ball',h:'wren',d:'',perk:'',sh:'amaranth',sd:'',how:'invite',from:'',edit:'',q:'',c:'',pat:'',a:'',a2:'',bd:'',bt:'',br:'',bot:''},S.ui.sig||{});
S.ui.sige=S.ui.sige||{k:''};

const sigTxt=(v,n)=>String(v==null?'':v).trim().slice(0,n||200);
const sigHex=v=>/^#[0-9a-fA-F]{6}$/.test(String(v||''))?String(v):'';
function sigClean(x){
  x=x||{};
  const h=sigHouse(x.h)?x.h:'',sh=sigHouse(x.sh)?x.sh:'';
  const perk=h&&sigPerk(x.perk)&&sigPerk(x.perk)[3].includes(h)?x.perk:'';
  return {k:sigTxt(x.k,40)||rkKey(),n:sigTxt(x.n,60),who:sigTxt(x.who,120),sp:sigTxt(x.sp,40),h,ball:sigTxt(x.ball,240),sh,seal:sigTxt(x.seal,240),perk,c:sigHex(x.c),
    pat:sigPat(x.pat)?x.pat:'',a:sigHex(x.a),a2:sigHex(x.a2),bd:sigHex(x.bd),bt:sigHex(x.bt),br:sigHex(x.br),bot:SIG_BOTS.some(b=>b[0]===x.bot)?x.bot:'',
    tpl:sigTpl(x.tpl)?x.tpl:'',fc:sigTpl(x.tpl)?sigFc(x):[]};
}
/* a famous ball the table saved before template balls (Update 100) takes its new template look, unless the GM changed its colours */
function sigRestyle(x){
  const sd=x&&!x.tpl&&SIG_SEED.find(y=>y.k===x.k&&y.tpl);
  return sd&&(x.c||'')===(sd.c||'')&&(x.pat||'')===(sd.pat||'')?Object.assign({},x,{tpl:sd.tpl,fc:sd.fc.slice()}):x;
}
/* the gallery as the table has it: the GM's saved list, or the starting list */
function sigList(){
  const L=S.dashGm&&S.dashGm.sig;
  return (Array.isArray(L)?L.map(sigRestyle):SIG_SEED).map(sigClean);
}
function sigSave(list){edit('gd','dash','sig',list.map(sigClean));}

/* a small pixel-art picture of the ball (Marquise's reference style): dark outline, shaded shell lit from the top left, black
   band, a glassy button to the left, a drop shadow; the top in the house's colour (or the GM's), with a mark for each house */
const sigRgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
const sigMix=(x,to,t)=>{const a=sigRgb(x),b=sigRgb(to);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const SIG_PX={};
/* patterns on the top half (Update 90): [key, name, default accent]. Each house has a default pattern. */
const SIG_PATS=[['plain','Plain',''],['scales','Dragon scales','#7C9C66'],['band','Engraved band','#F3D9A4'],['columns','Columns','#E8C14A'],['honeycomb','Honeycomb','#7A4A12'],
  ['flames','Flames','#FFB02E'],['bolt','Lightning bolt','#FFE14A'],['waves','Waves','#E8F6FF'],['mask','Mask band','#F5D23C'],['book','Bookplate','#E9DFC4'],
  ['curtain','Stage curtain','#C9A0E8'],['door','Stage door','#C79A3A'],['stars','Stars','#FFF2A8'],['leaf','Leaf','#B8E07A'],
  ['petals','Petals','#FFB3D9'],['tusks','Tusk crescents','#F2E8D0'],['plaid','Farm plaid','#F6E7C8'],['wings','Folded wings','#B8C0CC'],['luxury','Luxury stripe','#E8B830'],['luxball','Luxury Ball (shop)','#F2C230'],['great','Great Ball flaps','#E8402E'],['ultra','Ultra Ball bars','#F2C230'],['timer','Rings','#D8402E'],['master','Master Ball','#E060B8'],['dusk','Dusk windows','#3FAF3F'],['clock','Timer Ball','#E0502A'],['heal','Heal swirl','#F6E8C8'],['cherish','Cherish ornament','#8A1E1E'],['net','Net cords','#1E2A30'],['nest','Nest leaves','#C8E070'],['repeat','Repeat loop','#F2D030'],['quick','Quick lines','#F2D030'],['camo','Camouflage','#4A6A2A'],['friend','Friend leaves','#C8402E'],['moon','Moon crescent','#F2D030'],['level','Level crown','#D8402E'],['heavy','Heavy studs','#3A6AD8'],['lure','Lure fringe','#D8402E'],['heart','Heart','#FFC8E6'],['sport','Sport S','#F6E8C8'],['dream','Dream crown','#F8C8E0'],['beast','Beast trim','#F2C230'],['jewel','Jewel','#F09BD9'],['chrome','Chrome stripe','#E4E8F0'],['caps','Bottle caps','']];
/* any ball from Marquise's pixel art, recoloured: its shell takes the shell colour, its pattern the pattern colour, its second colour the tips (Update 99) */
const SIG_ART_NAMES={poke:'Poké',great:'Great',ultra:'Ultra',master:'Master',premier:'Premier',luxury:'Luxury',cherish:'Cherish',heal:'Heal',strange:'Strange',dusk:'Dusk',dive:'Dive',net:'Net',nest:'Nest',timer:'Timer',repeat:'Repeat',quick:'Quick',friend:'Friend',moon:'Moon',level:'Level',heavy:'Heavy',fast:'Fast',lure:'Lure',love:'Love',safari:'Safari',sport:'Sport',park:'Park',dream:'Dream',beast:'Beast'};
if(typeof SIG_SPR_ROLE!=='undefined')Object.keys(SIG_ART_NAMES).forEach(k=>{if(SIG_SPR_ROLE[k])SIG_PATS.push(['art_'+k,SIG_ART_NAMES[k]+' Ball (from the art)','']);});
const SIG_BOTS=[['w','White'],['c','Cream'],['k','Charcoal'],['s','Same as the shell'],['v','Violet']];
const SIG_HDEF={wren:'band',amaranth:'jewel',poketch:'chrome',folk:'leaf',self:'caps'};
const sigPat=k=>SIG_PATS.find(x=>x[0]===k)||null;
/* the look of a ball from a gallery entry or a cball: {h, c, pat, a, bot} with every blank filled from the house */
const SIG_BAND='#1E1E22';   /* the usual black band */
const SIG_BTN='#AEB3BC';
const SIG_RING='#2E2E36';   /* the usual dark ring round the button */   /* the usual silver button */   /* the usual black band */
/* ----- template balls (Update 99, Marquise 2026-12-25): any ball from the art, each of its parts (facets) recoloured ----- */
const SIG_TPL_NAME=k=>k==='tessa'?'Tessa\u2019s dragon scales':k==='zazu'?'Zazu\u2019s Midnight Luxury':(typeof SIG_ART_NAMES!=='undefined'&&SIG_ART_NAMES[k]?SIG_ART_NAMES[k]+' Ball':k);
const sigTpl=k=>!!k&&typeof SIG_FACET!=='undefined'&&!!SIG_FACET[k]&&!!sigSprGrid(k);
const sigFacets=k=>sigTpl(k)?SIG_FACET[k].f:[];
/* the colours chosen for each part: from fields f0, f1, ... (the editor) or the saved list fc; '' keeps the art's own */
function sigFc(o){const fc=Array.isArray(o.fc)?o.fc:[];return sigFacets(o.tpl).map((f,i)=>{const v=sigHex(o['f'+i])||sigHex(fc[i])||'';return v&&v.toLowerCase()!==f[1].toLowerCase()?v:'';});}
const SIG_FG={};
function sigFacetGrid(k){
  if(SIG_FG[k])return SIG_FG[k];
  return SIG_FG[k]=SIG_FACET[k].g.map(r=>{let o='';r.replace(/([^0-9])([0-9]*)/g,(m,c,n)=>{o+=c.repeat(n?+n:1);return m;});return [...o].map(c=>c==='.'?-1:c.charCodeAt(0)-65);});
}
const sigHsl=hex=>{const [r,g,b]=sigRgb(hex).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6;}return [h,s,l];};
const sigHex6=(h,s,l)=>{const f=n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))));};return '#'+[f(0),f(8),f(4)].map(v=>v.toString(16).padStart(2,'0')).join('');};
/* a pixel of a part, moved to the part's new colour: the same light and shade relative to the part's main colour */
function sigShift(px,base,to){
  const [h0,s0,l0]=sigHsl(px),[hb,sb,lb]=sigHsl(base),[ht,st,lt]=sigHsl(to);
  const l=l0>=lb?lt+(l0-lb)/Math.max(1e-3,1-lb)*(1-lt):lt*l0/Math.max(1e-3,lb);
  const s=sb>.08?Math.min(1,st*s0/sb):st;
  let dh=sb>.08&&s0>.08?h0-hb:0;if(dh>.5)dh-=1;if(dh<-.5)dh+=1;
  return sigHex6(((ht+dh*.5)%1+1)%1,Math.max(0,Math.min(1,s)),Math.max(0,Math.min(1,l)));
}
function sigTplPixels(lk){
  const key='tpl:'+lk.tpl+':'+lk.fc.join(',');if(SIG_PX[key])return SIG_PX[key];
  const g=sigSprGrid(lk.tpl),fg=sigFacetGrid(lk.tpl),F=sigFacets(lk.tpl),memo={};
  const P=g.map((row,y)=>row.map((c,x)=>{
    const i=fg[y][x];if(!c||i<0||!lk.fc[i])return c;
    const k=i+c;return memo[k]||(memo[k]=sigShift(c,F[i][1],lk.fc[i]));
  }));
  return SIG_PX[key]=sigRects(P);
}
function sigLook(o){
  o=o||{};const h=sigHouse(o.h)?o.h:'';
  const pat=sigPat(o.pat)?o.pat:(SIG_HDEF[h]||'plain');
  const tpl=sigTpl(o.tpl)?o.tpl:'';
  return {h,c:sigHex(o.c)||(sigHouse(h)||[0,0,0,'#C9CED8'])[3],pat,a:sigHex(o.a)||(sigPat(pat)[2]||'#FFFFFF'),a2:sigHex(o.a2)||'#D8402E',bd:sigHex(o.bd)||SIG_BAND,bt:sigHex(o.bt)||SIG_BTN,br:sigHex(o.br)||SIG_RING,bot:SIG_BOTS.some(x=>x[0]===o.bot)?o.bot:'w',
    tpl,fc:tpl?sigFc(o):[]};
}
/* the ball in the 3/4 marbled style Marquise chose (2026-12-14): seen from a little above, lit from the upper right, the
   shell marbled with soft veins and sparkles, the band curving round, a charcoal bottom with a rim light and a grey button
   on the right; the pattern is laid on the shell's own surface, so it wraps round the ball */
/* the ball drawn on Marquise's pixel art (Update 99). The top half is the design: the plain Poké Ball's shell recoloured
   with a pattern laid over it, Tessa's dragon scales, or one of the art balls' own tops recoloured (patterns "art_<ball>").
   The band, button and bottom come from the art as drawn: the Poké Ball's for a charcoal bottom, the Heal Ball's (a band
   that runs clearly round to the right edge) for a light one. */
const SIG_GW=56,SIG_GH=56;
const SIG_SPR_PX={},SIG_ROLE_PX={};
const SIG_CH='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~';
/* a sprite as rows of hex colours ('' = clear) */
function sigSprGrid(k){
  if(SIG_SPR_PX[k])return SIG_SPR_PX[k];
  const s=typeof SIG_SPR!=='undefined'&&SIG_SPR[k];if(!s)return null;
  return SIG_SPR_PX[k]=s.d.map(r=>[...r].map(c=>c==='.'?'':s.p[SIG_CH.indexOf(c)]||''));
}
/* an art ball's top-half roles as rows of letters */
function sigRoleGrid(k){
  if(SIG_ROLE_PX[k])return SIG_ROLE_PX[k];
  const s=typeof SIG_SPR_ROLE!=='undefined'&&SIG_SPR_ROLE[k];if(!s)return null;
  return SIG_ROLE_PX[k]=s.map(r=>{let o='';r.replace(/([^0-9])([0-9]*)/g,(m,c,n)=>{o+=c.repeat(n?+n:1);return m;});return [...o];});
}
const sigRects=P=>{let out='';P.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];let n=1;while(x+n<row.length&&row[x+n]===c)n++;
  if(c)out+=`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`;x+=n;}});return out;};
/* a shop ball straight from the art, when there is a picture for it */
function sigSprPixels(k){const key='spr:'+k;if(SIG_PX[key])return SIG_PX[key];const g=sigSprGrid(k);return g?(SIG_PX[key]=sigRects(g)):'';}
/* what each colour of the plain ball is: top shell shades 0-5, band, bottom shades, button parts */
const SIG_BASE_ROLE={'#6b1200':'t0','#ba2a06':'t2','#f23b0d':'t3','#f56e4c':'t4','#f7a48f':'t5','#f7b09e':'t5',
  '#000000':'band','#121212':'k1','#2b2b2b':'k2','#474747':'k3','#cccccc':'k5','#808080':'n1','#212121':'n2'};
/* the Heal Ball's band (b1 main, b2 shade), button and bottom shades, for light bottoms */
const SIG_HEAL_ROLE={'#12273d':'b1','#5a728a':'b2','#7ba5db':'b2','#716eb3':'n1','#393770':'n2','#633262':'k1','#80715d':'k2','#bfa98a':'k3','#e0c6a2':'k3','#edd6b7':'k4','#f6ebcb':'k5','#fce4c2':'k5'};
const SIG_BASE={CX:27.5,CY:28,R:22,BX:38.5,BY:38.5};   /* the plain ball's centre, radius and button centre on the grid */
const sigArtPat=p=>/^art_/.test(p||'')&&sigRoleGrid(p.slice(4))?p.slice(4):'';
let SIG_HEAL_TOPY=null;   /* per column: the first row of the Heal Ball's band, below which its pixels are band, button or bottom */
function sigPixels(o){
  const lk=sigLook(o);if(lk.tpl)return sigTplPixels(lk);
  const key=JSON.stringify(lk);if(SIG_PX[key])return SIG_PX[key];
  const base=sigSprGrid('poke'),heal=sigSprGrid('heal');
  const top=lk.c,ac=lk.a,mx=sigMix;
  const {CX,CY,R,BX,BY}=SIG_BASE;
  const nrm=v=>{const n=Math.hypot(...v);return v.map(a=>a/n);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const Pz=nrm([0.12,-0.84,0.52]);               // the ball's pole: up, a little right, toward us
  const V=[0,0,1];
  const E1=nrm(V.map((v,i)=>v-dot(V,Pz)*Pz[i]));  // facing us on the band
  const E2=cross(E1,Pz);
  const L=nrm([0.55,-0.62,0.56]);               // light from the upper right
  const BT=nrm([E1[0]*0.82+E2[0]*0.57-Pz[0]*.02,E1[1]*0.82+E2[1]*0.57-Pz[1]*.02,E1[2]*0.82+E2[2]*0.57-Pz[2]*.02]); // button, right of front
  const rampOf=(c,dk)=>[mx(c,dk,.55),mx(c,dk,.38),mx(c,dk,.2),c,mx(mx(c,'#FFFFFF',.22),'#FFE8D0',.06),mx(c,'#FFFFFF',.55)];
  const T=rampOf(top,'#0A0812'),A=rampOf(ac,'#0A0812'),A2=rampOf(lk.a2,'#0A0812');
  const light=lk.bot!=='k';
  const K=lk.bot==='v'?['#3A2868','#4A3478','#5E4290','#7254A8','#8A6AC0','#C0A8E4']:lk.bot==='s'?[mx(top,'#000000',.62),mx(top,'#000000',.45),mx(top,'#000000',.28),mx(top,'#000000',.12),mx(top,'#FFFFFF',.15),mx(top,'#FFFFFF',.45)]
    :lk.bot==='w'?['#7C8C9A','#9EAEBA','#C4D2DC','#E2ECF2','#F6FAFC','#FFFFFF']:lk.bot==='c'?['#7A6A50','#9C8A6C','#C2B090','#DDD0B2','#EFE6D0','#FBF6EA']
    :['#0A0A0A','#121212','#2B2B2B','#474747','#808080','#CCCCCC'];   /* k: the art's own charcoal */
  const dflt=lk.bd===SIG_BAND;
  const B=dflt?['#000000','#1C1C1E','#606068']:[lk.bd,mx(lk.bd,'#000000',.3),mx(lk.bd,'#FFFFFF',.4)];   /* band: main, shade, lit edge */
  const N={n1:lk.bt===SIG_BTN?'#808080':lk.bt,n2:lk.br===SIG_RING?'#212121':lk.br,k3:lk.bt===SIG_BTN?'#474747':mx(lk.bt,'#000000',.4)};
  /* ----- the top half ----- */
  const topC=[];   /* colour of the design at each pixel of the plain ball's shell, '' elsewhere */
  const geo=(x,y)=>{const dx=Math.max(-1,Math.min(1,(x+.5-CX)/R)),dy=Math.max(-1,Math.min(1,(y+.5-CY)/R)),d2=Math.min(1,dx*dx+dy*dy);
    const n=[dx,dy,Math.sqrt(1-d2)];return {n,lat:dot(n,Pz),lon:Math.atan2(dot(n,E2),dot(n,E1))};};
  const isTop=(x,y)=>{const s=base&&base[y][x];return !!s&&(SIG_BASE_ROLE[s]||'')[0]==='t';};
  const art=sigArtPat(lk.pat);
  if(art){
    const rg=sigRoleGrid(art),og=sigSprGrid(art);
    for(let y=0;y<SIG_GH;y++){const row=[];for(let x=0;x<SIG_GW;x++){
      const r=rg[y][x];let c='';
      if(r==='*')c=og[y][x];
      else if(r!=='.'&&r){const i=SIG_CH.indexOf(r);c=i<6?T[i]:i<12?A[i-6]:A2[i-12];}
      row.push(c);}topC.push(row);}
  }else if(lk.pat==='scales'){
    /* Tessa's dragon scales: rows of round scales hanging from lines round the shell, each edged at the bottom in the second colour */
    const rows=2,cells=6,rh=.34,BTLON=SIG_BTN_LON,ids={},tone={};
    for(let y=0;y<SIG_GH;y++)for(let x=0;x<SIG_GW;x++){
      if(!isTop(x,y))continue;
      const {n,lon}=geo(x,y);const lat=Math.max(0,dot(n,Pz)),dl=lon-BTLON,dif=dot(n,L);
      let hit=null;
      for(let i=rows;i>=0;i--){const tp=.08+(i+1)*rh,off=(i%2)*.5,w=2*Math.PI/cells,k=Math.round(dl/w-off),cl=(k+off)*w;
        const u=(dl-cl)*Math.sqrt(Math.max(0,1-lat*lat)),v=tp-lat;
        if(v>0&&Math.hypot(u/(w*.55),v/(rh*1.15))<1){hit=i+':'+(((k%cells)+cells)%cells);break;}}
      ids[x+','+y]=hit;tone[x+','+y]=dif>.92?5:dif>.6?4:dif>.15?3:dif>-.25?2:1;
    }
    const id=(x,y)=>(x+','+y) in ids?ids[x+','+y]:'none';
    const row0=h=>h==null||h==='none'?-1:+h.split(':')[0];
    for(let y=0;y<SIG_GH;y++){const row=[];for(let x=0;x<SIG_GW;x++){
      if(!isTop(x,y)){row.push('');continue;}
      const t=tone[x+','+y],h=id(x,y);let c=T[t];
      if(h!=null){
        c=A[Math.max(1,Math.min(4,t))];
        if(id(x,y+3)!==h||id(x,y+4)!==h)c=A[Math.max(0,Math.min(3,t-1))];
        if(id(x,y+2)!==h)c=A2[Math.max(1,Math.min(3,t-1))];
        const lower=q=>row0(q)<row0(h);
        if(id(x,y+1)!==h||(id(x-1,y)!==h&&lower(id(x-1,y)))||(id(x+1,y)!==h&&lower(id(x+1,y))))c=A2[Math.max(2,Math.min(4,t))];
      }
      if((SIG_BASE_ROLE[base[y][x]]||'')==='t5')c=mx(T[5],'#FFFFFF',.5);   /* the art's sparkles */
      row.push(c);}topC.push(row);}
  }else{
    for(let y=0;y<SIG_GH;y++){const row=[];for(let x=0;x<SIG_GW;x++){
      if(!isTop(x,y)){row.push('');continue;}
      const t=+SIG_BASE_ROLE[base[y][x]][1];
      const {n,lat,lon}=geo(x,y);
      const ox=Math.floor((x+.5-CX)/R*17+18.5),oy=Math.floor((y+.5-CY)/R*17+18);   /* the old 38 x 36 picture's grid, some patterns use it */
      let col=T[t];
      const k=sigPatAt(lk.pat,lon,Math.max(lat,.08),ox,oy);
      if(k==='t')col=T[t];
      else if(k==='w')col=mx(ac,'#FFFFFF',.7);
      else if(k==='W')col=t>=4?'#FFFFFF':t>=2?'#E4E6EA':'#B8BCC4';
      else if(k==='r')col=A2[t];
      else if(k)col=A[Math.max(0,Math.min(5,t+(k==='l'?1:k==='d'?-1:0)))];
      if(lk.pat==='caps'){const cs=[[.0,.55,'#D9473B'],[.6,.35,'#3B7BD9'],[-.6,.42,'#E8C43A'],[.3,.75,'#3BBF6A'],[-.3,.25,'#D9473B'],[.9,.6,'#E8C43A']];cs.forEach(q=>{if(Math.hypot(lon-q[0],(lat-q[1])*2.2)<.15)col=t>=3?q[2]:mx(q[2],'#000000',.35);});}
      if(lk.pat==='luxball'){const bd=dot(n,BT);if(bd>.9&&bd<=.93)col='#E4E6EA';}
      row.push(col);}topC.push(row);}
  }
  /* the design's colour here, or the nearest one straight up or down (the two layouts' edges differ by a pixel or two) */
  const topAt=(x,y)=>{for(let d=0;d<8;d++){const a=topC[y+d]&&topC[y+d][x],b=topC[y-d]&&topC[y-d][x];if(a)return a;if(b)return b;}return T[3];};
  /* ----- band, button and bottom ----- */
  if(light&&heal&&!SIG_HEAL_TOPY){SIG_HEAL_TOPY=[];for(let x=0;x<SIG_GW;x++){let m=36;for(let y=0;y<SIG_GH;y++){const r=SIG_HEAL_ROLE[heal[y][x]]||'';if(r[0]==='b'||r[0]==='n'){m=y;break;}}SIG_HEAL_TOPY.push(m);}}
  const P=[];
  for(let y=0;y<SIG_GH;y++){const row=[];for(let x=0;x<SIG_GW;x++){
    let c='';
    if(light&&heal){
      const s=heal[y][x];
      if(s){
        const r=SIG_HEAL_ROLE[s];
        if(r&&y>=SIG_HEAL_TOPY[x]){
          if(r==='b1')c=B[0];
          else if(r==='b2')c=(x+1>=SIG_GW||SIG_HEAL_ROLE[heal[y][x+1]]!=='b2')&&s==='#7ba5db'?B[2]:B[1];   /* the band's lit edge on the far right */
          else if(r[0]==='n')c=N[r];
          else c=K[+r[1]];
        }else{
          c=topAt(x,y);
          const g=topC[y]&&topC[y][x];
          if(y+.5<31&&x+.5>40.5&&(!g||/^#(..)\1\1$/i.test(g)))c=(x+1>=SIG_GW||!heal[y][x+1])?B[2]:B[1];   /* the shell's grey rim on the right joins the band */
        }
      }
    }else{
      const s=base&&base[y][x];
      if(s){
        const r=SIG_BASE_ROLE[s]||'';
        const inBtn=Math.hypot(x+.5-BX,y+.5-BY)<6.2;
        if(r[0]==='t')c=topAt(x,y);
        else if(r==='band')c=B[0];
        else if(inBtn&&(r==='n1'||r==='n2'||r==='k3'))c=N[r];
        else if(y+.5<CY+3&&x+.5>CX+12)c=s;   /* the grey rim down the shell's right edge stays as drawn */
        else if(r[0]==='k')c=K[+r[1]];
        else c=s;
      }
    }
    if(c&&lk.pat==='beast'&&!light&&(SIG_BASE_ROLE[base[y][x]]||'')[0]==='k'){const {lon,lat}=geo(x,y);if(sigPatAt('beast',lon,-lat,0,0)==='a')c=A[4];}
    row.push(c);}P.push(row);}
  return SIG_PX[key]=sigRects(P);
}
/* patterns on the shell, in its own longitude (0 = facing us) and latitude (0 = band, 1 = pole) */
const SIG_BTN_X=27.03;   /* the button's centre across the picture (CX + R × BT.x in sigPixels) */
const SIG_WING_X=21.5;   /* centre line of Zazu's wings, between the ball's middle and its button */
const SIG_BTN_LON=Math.atan2(.57,.82);   /* the button's longitude on the shell (BT in sigPixels) */
function sigPatAt(pat,lon,lat,x,y){
  const fr=v=>v-Math.floor(v);
  switch(pat){
    case 'band':return Math.abs(lat-.3)<.035?(fr(lon*5)<.5?'l':''):Math.abs(lat-.42)<.025?'d':'';
    case 'columns':{const f=fr(lon*6/Math.PI+.5);return lat<.7&&lat>.12&&f<.13?'a':Math.abs(lat-.72)<.04&&f<.3?'a':'';}
    case 'honeycomb':{const u=lon*3,v=lat*9,row=Math.floor(v),o=(row%2)*.5,f=fr(u+o),g=fr(v);return g<.18||f<.1?'a':'';}
    case 'flames':{const hgt=.28+.2*Math.abs(Math.sin(lon*4.5))+(Math.sin(lon*11)>.6?.1:0);return lat<hgt-.1?'l':lat<hgt?'a':'';}
    case 'bolt':{const zz=.25+.18*(2*Math.abs(fr(lat*2.2)-.5));return lat>.15&&lat<.88&&Math.abs(lon-zz)<.13?'a':'';}
    case 'waves':return Math.abs(lat-.35-.05*Math.sin(lon*9))<.035||Math.abs(lat-.6-.05*Math.sin(lon*9+1))<.035?'a':'';
    case 'mask':{if(lat<.25||lat>.5)return '';const eye=Math.abs(lat-.38)<.06&&(Math.abs(lon+.3)<.12||Math.abs(lon-.3)<.12);return eye?'t':(lat<.28||lat>.47?'d':'a');}
    case 'book':{if(lon<.1||lon>.75||lat<.3||lat>.75)return '';const edge=lon<.17||lon>.68||lat<.36||lat>.69;return edge?'d':(Math.abs(lat-.5)<.025||Math.abs(lat-.6)<.025)&&lon>.22&&lon<.6?'d':'a';}
    case 'curtain':{if(lat>.78)return Math.sin(lon*14)>.7&&lat<.82?'':'a';if(Math.abs(lon)>1.0)return Math.sin(lon*18)>.5?'d':'a';return '';}
    case 'door':{if(lon<.15||lon>.6||lat<.1||lat>.68)return '';return lon<.22||lon>.53||lat>.6?'a':(Math.abs(lon-.47)<.04&&Math.abs(lat-.35)<.04?'l':'');}
    case 'chrome':return Math.abs(lon)<.08?'l':Math.abs(lon)<.14?'a':'';
    case 'jewel':{const g=Math.hypot(lon-.45,(lat-.62)*1.6);return g<.12?'w':g<.3?(lon<.45?'l':'a'):'';}
    case 'leaf':{const u=lon-.35,v=lat-.55,ru=u*.8+v*.6,rv=-u*.6+v*.8;const e=(ru/.32)**2+(rv/.14)**2;return e<1?(Math.abs(rv)<.02?'d':'a'):(Math.abs(rv)<.02&&ru<-.3&&ru>-.45?'d':'');}
    case 'stars':{const pts=[[.2,.6],[.6,.45],[-.3,.5],[.45,.78],[-.1,.3],[.85,.3]];return pts.some(q=>Math.abs(lon-q[0])<.035&&Math.abs(lat-q[1])<.07||Math.abs(lat-q[1])<.02&&Math.abs(lon-q[0])<.12)?'l':'';}
    case 'tusks':{   /* two crescent blades sweeping up from the band, tipped in the second colour (Tessa's ball) */
      const u0=(x+.5-SIG_BTN_X)/17*1.6;   /* measured across the picture from the button, so both tusks show evenly either side of it */
      const cres=(cx,sx)=>{const u=(u0-cx)*sx,a=Math.hypot(u,lat-.1),b=Math.hypot(u-.2,lat-.24);return a<.8&&b>.66&&lat>.12&&lat<.92?(lat>.7?'r':'a'):'';};
      return cres(.25,1)||cres(-.25,-1);}
    case 'plaid':{   /* farm flannel: wide cream bands both ways, darker where they cross, thin second-colour lines between (Iris's Growlithe) */
      if(lat<.08)return '';
      const u=fr(lon*Math.sqrt(Math.max(0,1-lat*lat))*1.5+.08),v=fr(lat*1.9+.05);
      const bu=u<.24,bv=v<.24,lu=Math.abs(u-.62)<.06,lv=Math.abs(v-.62)<.07;
      return bu&&bv?'d':(lu||lv)?'r':(bu||bv)?'a':'';}
    case 'wings':{   /* two folded wings sweeping down and out from above the button, long feathers tipped in the second colour (Zazu's ball) */
      if(lat<.08)return '';
      const wing=sd=>{
        const px=sd*(x+.5-SIG_WING_X),py=y+.5;             /* mirrored so both wings use one shape */
        const rx=1.4,ry=7.5,tx=13.5,ty=25;                  /* root and tip */
        const ax=tx-rx,ay=ty-ry,al=Math.hypot(ax,ay),ux=ax/al,uy=ay/al;
        const t=((px-rx)*ux+(py-ry)*uy)/al,d=-(px-rx)*uy+(py-ry)*ux;   /* along the wing, and across it (+ = leading edge) */
        if(t<0||t>1)return '';
        const wd=5.6*Math.pow(1-t,.4)*Math.min(1,t*3+.3);
        if(d>wd||d<-wd*.9)return '';
        if(d>wd-1)return 'l';                               /* lit leading edge */
        if(t<.34)return Math.abs(d-wd*.1)<.5&&t>.08?'t':'a';   /* coverts */
        if(Math.abs(d+wd*.35)<.45||Math.abs(d-wd*.35)<.45)return 't';   /* gaps between the long feathers */
        return t>.7?'r':'a';
      };
      return wing(1)||wing(-1);}
    case 'luxury':{   /* a wide stripe in the second colour running round the top half, lined in the pattern colour (Zazu's Midnight Luxury, as approved) */
      const m=Math.abs(lat-.5);
      return m<.09?'r':m<.13?'a':'';}
    case 'luxball':{   /* the shop Luxury Ball: a thin stripe round the crown, a white line above the band (and under it, and round the button: see sigPixels) */
      if(lat<.15)return 'W';
      const m=Math.abs(lat-.7);
      return m<.06?'r':m<.1?'a':'';}
    case 'great':{   /* a Great Ball's two red flaps on the sides (a quarter turn from the button), laid on the shell so they turn with the ball; tops lean back */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      const fl=sd=>{const u=sd*(dl-sd*Math.PI/2)*Math.sqrt(Math.max(0,1-lat*lat)),v=lat-.6,ru=u-.5*v;
        return Math.abs(ru)<.24&&Math.abs(v)<.28?(ru>.13?'d':'a'):'';};
      return fl(1)||fl(-1);}
    case 'ultra':{   /* an Ultra Ball's two bars over the top, joined by a bar across the front */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      const u=dl*Math.sqrt(Math.max(0,1-lat*lat));
      return lat>.15&&Math.abs(Math.abs(u)-.62)<.13?'a':'';}
    case 'master':{   /* a Master Ball: two pink bumps up on either side and an M over the button */
      const bump=sd=>{const d=Math.hypot(sd*(x+.5-SIG_WING_X)-8,y+.5-9);return d<3.8?(d<1.4&&sd<0?'w':'a'):'';};
      const b=bump(1)||bump(-1);if(b)return b;
      const mx=Math.round(x+.5-SIG_BTN_X),my=Math.round(y+.5-14);   /* a 5 x 4 M centred above the button */
      const M=['10001','11011','10101','10001'];
      return my>=0&&my<4&&mx>=-2&&mx<=2&&M[my][mx+2]==='1'?'w':'';}
    case 'dusk':{   /* a Dusk Ball: round green windows, the one over the button lighter */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      if(lat>.86)return 'a';
      const k=Math.round(dl/(Math.PI/2)),dd=(dl-k*Math.PI/2)*Math.sqrt(Math.max(0,1-lat*lat));
      return Math.hypot(dd,lat-.42)<.3?(k===0?'l':'a'):'';}
    case 'clock':{   /* a Timer Ball: a dark crown with a ridge over it, white and red quarters below */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      const u=Math.abs(dl*Math.sqrt(Math.max(0,1-lat*lat)));
      if(u<.09&&lat>.45)return u<.05?'a':'d';
      if(lat>.74)return 'r';
      const q=((dl/(Math.PI/2))%2+2)%2;
      return q>=.5&&q<1.5?'a':'';}
    case 'timer':return [.33,.58,.82].some(v=>Math.abs(lat-v)<.035)?'a':'';
    case 'heal':{   /* a Heal Ball: broad cream stripes curling down from the crown like a peppermint */
      const q=((lon+lat*1.8)/(Math.PI/2)%1+1)%1;return lat>.08&&q<.45?'a':'';}
    case 'net':{   /* a Net Ball: a dark crown and black net cords over the shell */
      let dl=lon-SIG_BTN_LON;if(lat>.82)return 'r';
      const q=((dl+Math.PI/4)/(Math.PI/2)%1+1)%1,u=Math.abs(q-.5)*Math.PI/2*Math.sqrt(Math.max(0,1-lat*lat));
      return u<.06&&lat>.1?'r':Math.abs(lat-.45)<.045?'r':'';}
    case 'nest':{   /* a Nest Ball: wavy bands, light green crown, a pale yellow stripe, olive low down */
      const w=lat+.12*Math.sin(lon*1.4+.8);
      return w<.32?'r':Math.abs(w-.52)<.08?'a':w>.8?'l':'';}
    case 'repeat':{   /* a Repeat Ball: a big yellow 8 standing on the shell just left of the button, grey in its loops */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      const u=(dl+.5)*Math.sqrt(Math.max(0,1-lat*lat));
      const r1=Math.hypot(u*.75,lat-.72),r2=Math.hypot(u*.7,lat-.38);
      if(r1<.1||r2<.12)return 'r';
      return (r1<.24||r2<.27)&&lat>.1?'a':'';}
    case 'quick':{   /* a Quick Ball: yellow lines running down from the crown in four points */
      let dl=lon-SIG_BTN_LON;const q=((dl+Math.PI/4)/(Math.PI/2)%1+1)%1,u=Math.abs(q-.5)*Math.PI/2*Math.sqrt(Math.max(0,1-lat*lat));
      if(lat>.88)return 'a';
      return u<.06&&lat>.2?'a':u<.3&&lat>.5&&lat<.62?'l':'';}
    case 'camo':{   /* a Safari Ball: patchy green camouflage */
      const n=Math.sin(lon*3.1+lat*7.3)+Math.sin(lon*5.7-lat*4.1+1.3)+Math.sin(lat*11+lon*1.7);
      return n>1.1?'d':n<-1.2?'l':'';}
    case 'friend':{   /* a Friend Ball: small red leaves dotted over the green, one yellow */
      const pts=[[-.5,.55],[.1,.72],[.7,.45],[-1.1,.4],[.45,.85]];
      let dl=lon-SIG_BTN_LON;
      for(let i=0;i<pts.length;i++){const q=pts[i];if(Math.hypot((dl-q[0])*Math.sqrt(Math.max(0,1-lat*lat)),lat-q[1])<.1)return i===1?'r':'a';}
      return '';}
    case 'moon':{   /* a Moon Ball: a yellow crescent on the crown, the left side pale sky blue */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      const u=(dl+.55)*Math.sqrt(Math.max(0,1-lat*lat)),a=Math.hypot(u,lat-.8),b=Math.hypot(u-.09,lat-.84);
      if(a<.2&&b>.15)return 'a';
      return dl<-1.15&&lat>.08?'r':'';}
    case 'level':{   /* a Level Ball: a dark crown with a red V over a tan shell */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      const u=Math.abs(dl*Math.sqrt(Math.max(0,1-lat*lat)));
      if(lat>.66+.12*u&&u<.45&&lat>.5)return 'a';
      return lat>.7?'r':'';}
    case 'heavy':{   /* a Heavy Ball: a ring of big blue studs round the shell */
      let dl=lon-SIG_BTN_LON;const q=((dl+Math.PI/6)/(Math.PI/3)%1+1)%1,u=(q-.5)*Math.PI/3*Math.sqrt(Math.max(0,1-lat*lat));
      const d=Math.hypot(u,(lat-.5)*.9);
      return d<.17?(d<.07?'l':'a'):'';}
    case 'lure':{   /* a Lure Ball: a red crown with fringes hanging down the front */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      if(lat>.72)return 'a';
      const u=dl*Math.sqrt(Math.max(0,1-lat*lat));
      return lat>.45&&Math.abs(u)<.4&&Math.abs(((u+.4)/.2)%1-.5)<.25?'r':'';}
    case 'heart':{   /* a Love Ball: a pixel heart on the front above the button, outlined in deeper pink */
      const H=['.###.###.','#########','#########','#########','.#######.','..#####..','...###...','....#....'];
      const at=(cx,cy)=>{const r=H[cy],c=r&&r[cx];return c==='#';};
      const hx=x-Math.round(SIG_BTN_X-4.5),hy=y-9;   /* centred over the button */
      if(lat<.1)return '';
      if(at(hx,hy))return 'a';
      for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1]])if(at(hx+ox,hy+oy))return 'r';
      return '';}
    case 'sport':{   /* a Sport Ball: a cream S on the front */
      const mx=Math.floor((x+.5-SIG_WING_X+.5)/1.5),my=Math.floor((y+.5-8)/1.6);const S=['01111','10000','01110','00001','11110'];
      return my>=0&&my<5&&mx>=-2&&mx<=2&&S[my][mx+2]==='1'?'W':'';}
    case 'dream':{   /* a Dream Ball: a hot pink crown over pale pink */
      let dl=lon-SIG_BTN_LON;const w=lat-.68-.08*Math.cos(dl);return w>0?'a':'';}
    case 'beast':{   /* a Beast Ball: gold rails in a V opening up from the button, a pale panel inside (the bottom half mirrors the V) */
      let dl=lon-SIG_BTN_LON;if(dl>Math.PI)dl-=2*Math.PI;if(dl<-Math.PI)dl+=2*Math.PI;
      const u=Math.abs(dl*Math.sqrt(Math.max(0,1-lat*lat))),e=(lat-.1)*.75;
      if(lat<.1)return '';
      if(Math.abs(u-e)<.09)return 'a';
      return u<e-.09?'r':'';}
    case 'cherish':{   /* a Cherish Ball: a darker red ornament band just above the middle */
      if(lat>.08&&lat<.2){const q=((lon*6)%1+1)%1;return lat<.12||lat>.17||Math.abs(q-.5)<.18?'d':'';}
      return '';}
    case 'petals':{const pts=[[.2,.55],[.65,.4],[-.35,.45],[.45,.78]];return pts.some(q=>Math.hypot(lon-q[0],(lat-q[1])*1.8)<.1)?'a':'';}
    default:return '';
  }
}
const sigSvgStr=(o,lbl,cls)=>`<svg class="${cls||'sigball'}" viewBox="0 0 56 56" shape-rendering="crispEdges" role="img" aria-label="${esc(lbl||'Custom ball')}">${o&&o.spr&&sigSprGrid(o.spr)?sigSprPixels(o.spr):sigPixels(o)}</svg>`;   /* a shop ball with its own picture (spr) is drawn from the art */
function sigBallSvg(o,lbl){return raw(sigSvgStr(o,lbl));}
/* the live preview beside a ball's design fields (GM Desk and the gallery editor) */
function sigPrevDom(){
  const a=document.getElementById('sigprev-desk');if(a){a.innerHTML=sigSvgStr(sigDeskLook(),'Preview');}
  const b=document.getElementById('sigprev-ed');if(b){const e=S.ui.sige;b.innerHTML=sigSvgStr(e,'Preview');}
}
/* the pattern, accent, shell and bottom fields; pre = 'sig' or 'sige' */
function sigLookFields(pre,o){
  const lk=sigLook(o),tpls=Object.keys(SIG_ART_NAMES).concat(['tessa','zazu']).filter(sigTpl);
  const F=sigFacets(lk.tpl);
  return h`<label class="fld"><span class="fl">Template ball</span><select data-u="${pre+'.tpl'}">${lk.tpl?'':h`<option value="" selected>Older design (pick a template to restyle it)</option>`}${tpls.map(k=>h`<option value="${k}" ${lk.tpl===k?raw('selected'):''}>${SIG_TPL_NAME(k)}</option>`)}</select></label>
    ${F.map((f,i)=>h`<label class="fld"><span class="fl">${f[0]}</span><input type="color" data-u="${pre+'.f'+i}" data-nr value="${lk.fc[i]||f[1]}"></label>`)}
    ${lk.tpl?h`<div class="row"><button class="btn sm ghost" data-act="sig_fcreset" data-pre="${pre}">Back to the art's colours</button></div>`:''}
    <div class="sigprev" id="${pre==='sig'?'sigprev-desk':'sigprev-ed'}" aria-live="polite">${sigBallSvg(o,'Preview')}</div>`;
}

/* ----- on a Pokémon's card ----- */
/* the shop balls, drawn in the same style as the custom ones, for the Pokémon tab */
const SIG_STOCK={
  poke:{c:'#E8402E'},basic:{c:'#E8402E'},
  great:{c:'#3A7BD8',pat:'great',a:'#E03A30'},
  ultra:{c:'#2A2A30',pat:'ultra',a:'#F2C230'},
  master:{c:'#7A3AA8',pat:'master',a:'#E83AA8'},
  premier:{c:'#F6F6F6',bd:'#B0402A',bt:'#F4F4F6',br:'#D84A30'},
  luxury:{c:'#3A3A42',pat:'luxball',a:'#F2C230',a2:'#D0402A',bd:'#D8782A',bt:'#F2C230',bot:'k'},
  cherish:{c:'#E8402E',pat:'cherish',a:'#A82A22',bd:'#8A1E1E',bt:'#D8402E',bot:'s'},
  heal:{c:'#E8609E',pat:'heal',a:'#F8DCC0',bd:'#6A9AD8',bt:'#B8B4E0',bot:'s'},
  dive:{c:'#3A8AD8',pat:'waves',a:'#E8F6FF'},
  dusk:{c:'#3A3E3A',pat:'dusk',a:'#2FA83A',bd:'#E8601E',bot:'k'},
  net:{c:'#2AA8B8',pat:'net',a:'#1E2A30',a2:'#1A2228'},
  nest:{c:'#5EA42E',pat:'nest',a:'#E8E870',a2:'#A09A30'},
  timer:{c:'#F4F4F4',pat:'clock',a:'#E0502A',a2:'#5A5A62'},
  repeat:{c:'#E8602A',pat:'repeat',a:'#F8D838',a2:'#8A8C90'},
  quick:{c:'#3A70D0',pat:'quick',a:'#F2D030'},
  friend:{c:'#78B83A',pat:'friend',a:'#C8402E',a2:'#F2D030'},
  moon:{c:'#6A7A98',pat:'moon',a:'#F2C830',a2:'#5AC4F0'},
  level:{c:'#E8B888',pat:'level',a:'#D8402E',a2:'#6A5048'},
  heavy:{c:'#8C9AA8',pat:'heavy',a:'#3A6AD8',bd:'#3A3E44'},
  fast:{c:'#F0902A',pat:'great',a:'#F2C830'},
  lure:{c:'#3AA0D8',pat:'lure',a:'#D8404A',a2:'#F2C230'},
  love:{c:'#DE78B0',pat:'heart',a:'#FFC8E6',a2:'#982868',bot:'w'},
  safari:{c:'#6A9A3A',pat:'camo',a:'#3E6A22'},
  sport:{c:'#F0802A',pat:'sport',a:'#F6E8C8'},
  park:{c:'#F2C838',bd:'#2A6AD8',bt:'#F0802A'},
  dream:{c:'#F6AACB',pat:'dream',a:'#F0609E',bot:'v'},
  strange:{c:'#3AB8A0',a:'#E8F6EE'},
  beast:{c:'#2A48C8',pat:'beast',a:'#F2C230',a2:'#4A8AF0',bd:'#1E2A6A',bot:'s'}
};
function sigStock(name){
  const k=String(name||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'').replace(/ball$/,'');
  const x=SIG_STOCK[k];
  if(!x)return null;
  const spr=k==='basic'?'poke':k;   /* the shop balls in Marquise's pixel art (js/09k0-ballart.js); the rest are drawn on the plain ball */
  return Object.assign({h:'self',pat:'plain',bot:'w'},x,sigSprGrid(spr)?{spr}:{});
}
/* the little ball beside a Pokémon's ball name: its custom ball if it has one, else the shop ball, else the item icon */
function sigBallMini(m){
  const cb=m.cball,lk=cb&&cb.h?cb:sigStock(m.ball);
  if(!lk)return m.ball?itemMini(m.ball):'';
  return raw(sigSvgStr(lk,cb&&cb.h?'Custom ball':(m.ball||'Poké Ball'),'sigball sigmini'));
}
const sigBall=m=>m&&m.cball&&typeof m.cball==='object'&&sigHouse(m.cball.h)?m.cball:null;
const sigSeal=m=>m&&m.cseal&&typeof m.cseal==='object'&&sigHouse(m.cseal.h)?m.cseal:null;
function sigEarned(x){return [x.how?sigHowName(x.how):'',x.from?x.from:''].filter(Boolean).join(': ');}
function sigMonHtml(uid,m){
  const b=sigBall(m),s=sigSeal(m);
  if(!b&&!s)return '';
  const gm=!!S.me.admin,p=b&&sigPerk(b.perk);
  return h`<div class="sigmon">
    ${b?h`<div class="sigrow">${sigBallSvg(b,sigHouseName(b.h)+' ball')}<div><b>Custom ball</b> <span class="pill sigh ${'h-'+b.h}">${sigHouseName(b.h)}</span>${b.d?h` <span class="sub">${b.d}</span>`:''}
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
    ${ids.length?h`<div class="row"><label class="fld"><span class="fl">Start from a saved design</span><select data-u="sig.pre" data-nr><option value="">Choose…</option>${SIG_PRESETS.map(x=>h`<option value="${x.k}">${x.n}</option>`)}</select></label><button class="btn sm" data-act="sig_pre">Load it</button></div>
    <div class="fgrid">
      <label class="fld"><span class="fl">Trainer</span><select data-u="sig.uid">${ids.map(x=>h`<option value="${x}" ${uid===x?raw('selected'):''}>${tName(S.trainers[x])}</option>`)}</select></label>
      <label class="fld"><span class="fl">Pokémon</span><select data-u="sig.pid">${mons.length?mons.map(m=>h`<option value="${m.id}" ${pid===m.id?raw('selected'):''}>${mName(m)}${sigBall(m)?' · has a ball':''}${sigSeal(m)?' · has a seal':''}</option>`):h`<option value="">No Pokémon yet</option>`}</select></label>
      <label class="fld"><span class="fl">What</span><select data-u="sig.what">${[['ball','A custom ball'],['seal','A custom seal'],['both','Both (a matched set)']].map(([v,l])=>h`<option value="${v}" ${u.what===v?raw('selected'):''}>${l}</option>`)}</select></label>
      ${ball?h`${hsel('sig.h',u.h,'Ball made by')}
      <label class="fld"><span class="fl">Perk</span><select data-u="sig.perk" data-nr ${perks.length?'':raw('disabled')}>${perks.length?perks.map(p=>h`<option value="${p[0]}" ${u.perk===p[0]?raw('selected'):''}>${p[1]}</option>`):h`<option value="">None (no house perk)</option>`}</select></label>
      <label class="fld wide"><span class="fl">Ball design (everyone sees it)</span><input type="text" data-u="sig.d" data-nr value="${u.d}" maxlength="200" placeholder="e.g. Amber Apricorn with a honeycomb band"></label>
      ${sigLookFields('sig',sigDeskLook())}`:''}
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
/* clear the part colours (a new template starts from the art's own) */
function sigFcClear(o){for(let i=0;i<26;i++)delete o['f'+i];}
/* the ball being built on the GM Desk */
function sigDeskLook(){const u=S.ui.sig,o={h:u.h,c:u.c,pat:u.pat,a:u.a,a2:u.a2,bd:u.bd,bt:u.bt,br:u.br,bot:u.bot,tpl:u.tpl};sigFacets(u.tpl).forEach((f,i)=>{o['f'+i]=u['f'+i];});return o;}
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
    const lk=sigLook(Object.assign(sigDeskLook(),{h}));
    edit('p',id,'cball',Object.assign({h,d:sigTxt(u.d),perk,how,from,at,ts:Date.now(),c:lk.c,pat:lk.pat,a:lk.a,a2:lk.a2,bd:lk.bd,bt:lk.bt,br:lk.br,bot:lk.bot},lk.tpl?{tpl:lk.tpl,fc:lk.fc}:{}));
    got.push(sigHouseName(h)+' ball'+(perk?' ('+sigPerk(perk)[1]+')':''));
  }
  if(u.what!=='ball'){
    const h=sigHouse(u.sh)?u.sh:'amaranth';
    edit('p',id,'cseal',{h,d:sigTxt(u.sd),how,from,at,ts:Date.now()});
    got.push(sigHouseName(h)+' seal');
  }
  toast(tName(S.trainers[uid])+'’s '+mName(m)+' has a '+got.join(' and a ')+'. Everyone sees it on its card.',true);
  u.d='';u.sd='';u.from='';u.c='';u.pat='';u.a='';u.a2='';u.bd='';u.bt='';u.br='';u.bot='';
  render();
}

/* ----- the famous gallery (GM menu > Balls & seals) ----- */
function sigCard(x,gm){
  const p=sigPerk(x.perk),ed=gm&&S.ui.sige.k===x.k;
  if(ed)return sigEditor();
  return h`<article class="sigcard" data-sig="${x.k}" data-sgq="${sigQ(x)}" ${sigHit(x)?'':raw('hidden')}>
    <div class="sigpic">${x.h?sigBallSvg(x,(x.n||'Trainer')+'’s ball'):h`<span class="sigsealico big" aria-hidden="true">✺</span>`}</div>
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
      ${e.h?sigLookFields('sige',e):''}
      ${tx('ball','Ball design','e.g. Grey Apricorn, fossil engraving','wide')}
      ${hsel('sige.sh',e.sh,'Seal made by','No custom seal')}
      ${tx('seal','Seal design','e.g. Sparks in the shape of a lighthouse beam','wide')}
    </div>
    <div class="row"><button class="btn primary sm" data-act="sig_save">Save</button><button class="btn sm ghost" data-act="sig_close">Cancel</button></div>
  </div></article>`;
}
function sigTab(){
  if(!S.me.admin)return h`<section class="panel"><div class="ph"><h2>Balls & seals</h2></div><p class="sub">Only the GM can open this page.</p></section>`;
  const gm=!!S.me.admin,L=sigList();
  const shown=L.filter(sigHit);
  const mine=sigTableRows();
  const count=k=>L.filter(x=>x.h===k||x.sh===k).length;
  return h`<section class="panel"><div class="ph"><h2>Custom balls and seals</h2></div>
    <p>In Sinnoh, a custom ball or seal says you have made it. Two rival houses make them by hand, only for trainers the crowd already knows, and each piece carries one small perk. Nobody can just buy one: a house invites you once you are famous, you win one as a prize, or you do a maker a favour.</p>
    <div class="sighouses">
      <div class="sighs h-wren">${sigBallSvg({h:'wren'},'Wrenworks ball')}<div><b>Wrenworks</b> <span class="sub">Tobias Wren · Majolica Town, with a Sandgem counter</span><p class="sub">The best balls: carved Apricorn shells, any perk. “A ball is a Pokémon’s home.” ${count('wren')} famous clients.</p></div></div>
      <div class="sighs h-amaranth">${sigBallSvg({h:'amaranth'},'Atelier Amaranth ball')}<div><b>Atelier Amaranth</b> <span class="sub">Lux Amaranth · Hearthome City</span><p class="sub">The best seals: layered entrances, plus a crowd flourish. “The entrance is the first move.” ${count('amaranth')} famous clients.</p></div></div>
      <div class="sighs h-poketch">${sigBallSvg({h:'poketch'},'Poketch knockoff')}<div><b>Poketch Signature Series</b> <span class="sub">mass-made knockoffs</span><p class="sub">Famous looks, licensed from nobody. No perk, and the capsules log every send-out.</p></div></div>
    </div>
    <details class="sigrules"><summary>What the perks do</summary>
      <p><b>Custom seal (Wrenworks or Amaranth):</b> ${SIG_SEAL_TXT} ${SIG_FLOURISH}</p>
      <ul>${SIG_PERKS.map(p=>h`<li><b>${p[1]}</b> (${p[3].map(sigHouseName).join(' or ')}): ${p[2]}</li>`)}</ul>
      <p class="sub">Empty prize shells are made for one type: −10 to the capture roll against that type.</p>
    </details></section>
    ${mine.length?h`<section class="panel"><div class="ph"><h2>At this table</h2></div>${sigTableList()}</section>`:''}
    <section class="panel"><div class="ph"><h2>Famous trainers</h2><span class="sub">${L.length} in the gallery</span>
      ${gm?h`<div class="acts"><button class="btn sm primary" data-act="sig_new">Add a famous trainer</button>${Array.isArray(S.dashGm&&S.dashGm.sig)?h`<button class="btn sm ghost ${S.ui.confirm==='sigreset'?'danger armed':''}" data-act="sig_reset">${S.ui.confirm==='sigreset'?'Tap again to reset':'Reset to the starting list'}</button>`:''}</div>`:''}</div>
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
    case 'sig_fcreset':{const o=d.pre==='sige'?S.ui.sige:S.ui.sig;sigFcClear(o);delete o.fc;render();break;}
    case 'sig_pre':{const x=SIG_PRESETS.find(y=>y.k===S.ui.sig.pre);if(!x){toast('Choose a saved design first.');break;}
      sigFcClear(S.ui.sig);
      Object.assign(S.ui.sig,{what:S.ui.sig.what==='seal'?'ball':S.ui.sig.what,h:x.h,perk:x.perk,pat:x.pat||'',c:x.c||'',a:x.a||'',a2:x.a2||'',bd:x.bd||'',bt:x.bt||'',br:x.br||'',bot:x.bot||'',d:x.d,tpl:x.tpl||''});
      (x.fc||[]).forEach((v,i)=>{S.ui.sig['f'+i]=v||'';});toast('Loaded '+x.n+'. Pick the trainer and Pokémon, then Give it.',true);render();break;}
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
      if(S.ui.confirm==='sigreset'){S.ui.confirm=null;edit('gd','dash','sig',null);toast('The gallery is back to the starting list.',true);render();}
      else{S.ui.confirm='sigreset';render();setTimeout(()=>{if(S.ui.confirm==='sigreset'){S.ui.confirm=null;render();}},4000);}
      break;}
    case 'sig_cs':sigSealUse(d.e);render();break;
  }
}
