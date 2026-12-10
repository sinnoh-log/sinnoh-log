'use strict';
/* Sinnoh Trainer Log · 09h-egg-art. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- An egg that looks like what is inside (Update 80) ----------
   Every species gets its own egg, worked out from its data rather than drawn one by one:
   - the shell is its first type's colour, softened toward cream; the pattern is its second type's colour (or a deeper
     shade of the first);
   - the pattern comes from its first egg group (PTA Pokédex, pta-extra.json): Field spots, Monster scales, Water waves,
     Bug stripes, Flying feathers, Fairy stars, Grass leaves, Human-Like a zigzag band, Mineral facets, Amorphous swirls,
     Dragon spines and scales; no egg group gives a speckle;
   - the species name seeds where the spots, leaves and stars fall, so two Pokémon of the same types and group still differ.
   A short table hand-tunes some eggs (the campaign's starting eggs, the Sinnoh starters, a few famous ones).
   A look is {s: shell, p: pattern, x: third colour, k: pattern kind, v: seed}. Players only receive one for an egg the
   GM has revealed or marked "the shell hints at it" (see js/09g-eggs.js). */
const EGG_TY={normal:'#A8A878',fire:'#F08030',water:'#6890F0',electric:'#F8D030',grass:'#78C850',ice:'#98D8D8',fighting:'#C03028',
  poison:'#A040A0',ground:'#E0C068',flying:'#A890F0',psychic:'#F85888',bug:'#A8B820',rock:'#B8A038',ghost:'#705898',dragon:'#7038F8',
  dark:'#705848',steel:'#B8B8D0',fairy:'#EE99AC'};
const EGG_GROUP={'field':'spots','monster':'scales','water 1':'waves','water 2':'waves','water 3':'waves','bug':'stripes','flying':'feathers',
  'fairy':'stars','grass':'leaves','human-like':'zigzag','human - like':'zigzag','mineral':'facets','amorphous':'swirls','dragon':'dragon'};
const EGG_KINDS=['spots','scales','waves','stripes','feathers','stars','leaves','zigzag','facets','swirls','dragon','speckle','tri','band'];
/* hand-tuned eggs: species key (dexKey) → look without the seed */
const EGG_OVR={
  elekid:{s:'#F8DC48',p:'#2A2A2A',k:'zigzag'},
  buneary:{s:'#B98A5E',p:'#F6E7C8',k:'band'},
  tinkatink:{s:'#F6B6CF',p:'#3E4C8A',x:'#E05A8A',k:'stars'},
  togepi:{s:'#FBF6EA',p:'#E04848',x:'#4878D8',k:'tri'},
  hatenna:{s:'#F2C2D8',p:'#8A6CC8',k:'swirls'},
  turtwig:{s:'#9CD27A',p:'#8A5A2E',k:'leaves'},
  chimchar:{s:'#F4A860',p:'#E04020',k:'zigzag'},
  piplup:{s:'#7FB2EC',p:'#F4F8FF',k:'waves'},
  pichu:{s:'#F8E070',p:'#2A2A2A',k:'stripes'},
  eevee:{s:'#C79A6A',p:'#F4E4C4',k:'spots'},
  riolu:{s:'#5E8CD0',p:'#222831',k:'band'},
  gible:{s:'#4C5C9C',p:'#D84848',k:'dragon'},
  magikarp:{s:'#F08840',p:'#F8E8B0',k:'scales'},
  bulbasaur:{s:'#8ED0B0',p:'#3C8C5C',k:'spots'},
  charmander:{s:'#F4A060',p:'#F8D840',k:'zigzag'},
  squirtle:{s:'#8EC4EC',p:'#C08048',k:'scales'},
  dratini:{s:'#9AB8F0',p:'#F8F8FF',k:'waves'},
  larvitar:{s:'#A8C878',p:'#6C5C3C',k:'facets'},
  bonsly:{s:'#C8A060',p:'#4CA860',k:'facets'},
  mareep:{s:'#FFF8E8',p:'#5C9CE0',k:'swirls'},
  aipom:{s:'#B888D0',p:'#F0D8A8',k:'spots'},
  shinx:{s:'#7EB6E8',p:'#2E3858',k:'zigzag'},
  starly:{s:'#B8A898',p:'#5C4C44',k:'feathers'},
  budew:{s:'#9CD27A',p:'#F06878',x:'#5C9CE0',k:'leaves'},
  happiny:{s:'#FADCE4',p:'#E87898',k:'spots'},
  munchlax:{s:'#4C7C8C',p:'#F2E2C2',k:'band'},
  'mime jr':{s:'#F8C8D8',p:'#4870D0',k:'spots'},
  spiritomb:{s:'#6C5C8C',p:'#58D088',k:'swirls'},
  rotom:{s:'#F0F0F8',p:'#F08030',k:'zigzag'},
  porygon:{s:'#F8A0B0',p:'#4C8CD8',k:'facets'}
};
function eggHash(s){let h=2166136261;s=String(s||'');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function eggRng(seed){let a=seed>>>0||1;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
const eggHex=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(c||''));const n=m?parseInt(m[1],16):0xAAAAAA;return [n>>16&255,n>>8&255,n&255];};
const eggCss=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase();
function eggMix(a,b,t){const x=eggHex(a),y=eggHex(b);return eggCss(x.map((v,i)=>v+(y[i]-v)*t));}
function eggLum(c){const [r,g,b]=eggHex(c).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*r+0.7152*g+0.0722*b;}
const eggContrast=(a,b)=>{const x=eggLum(a),y=eggLum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};

/* the look for a species: null when the site knows nothing about it */
function eggLook(sp){
  const name=String(sp||'').trim();if(!name)return null;
  const si=speciesInfo(name);
  const key=dexKey(si&&si.name||name);
  const v=eggHash(key);
  const o=EGG_OVR[key];
  if(o)return Object.assign({x:''},o,{v});
  const ty=((si&&si.types)||[]).map(t=>String(t||'').toLowerCase()).filter(t=>EGG_TY[t]);
  if(!ty.length)return null;
  const r=typeof pxRec==='function'?pxRec(si&&si.name||name):null;
  const g=r&&Array.isArray(r.eg)&&r.eg.length?String(r.eg[0]).toLowerCase():'';
  const k=EGG_GROUP[g]||'speckle';
  const t1=EGG_TY[ty[0]];
  let s=eggMix(t1,'#FFF6E0',0.45);
  let p=ty[1]?EGG_TY[ty[1]]:eggMix(t1,'#1A1430',0.38);
  if(eggContrast(s,p)<1.6)p=eggMix(p,eggLum(s)>0.4?'#1A1430':'#FFFFFF',0.45);
  return {s,p,x:'',k,v};
}

/* ----- drawing: one 64×80 egg ----- */
const EGG_PATH='M32 3C17 3 5 30 5 49c0 16 12 28 27 28s27-12 27-28C59 30 47 3 32 3z';
let eggUid=0;
function eggStar(cx,cy,r){const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*0.45:r;pts.push((cx+q*Math.cos(a)).toFixed(1)+','+(cy+q*Math.sin(a)).toFixed(1));}return pts.join(' ');}
function eggPattern(L){
  const R=eggRng(L.v),p=L.p,x=L.x||p,out=[];
  const rnd=(a,b)=>a+(b-a)*R();
  switch(L.k){
    case 'spots':{const n=4+Math.floor(R()*3);for(let i=0;i<n;i++)out.push(`<circle cx="${rnd(12,52).toFixed(1)}" cy="${rnd(18,72).toFixed(1)}" r="${rnd(3.5,7.5).toFixed(1)}" fill="${i%3===2?x:p}"/>`);break;}
    case 'speckle':for(let i=0;i<16;i++)out.push(`<circle cx="${rnd(9,55).toFixed(1)}" cy="${rnd(12,74).toFixed(1)}" r="${rnd(1,2.2).toFixed(1)}" fill="${p}"/>`);break;
    case 'scales':{const off=R()*10;for(let y=34,row=0;y<80;y+=8,row++)for(let cx=(row%2?0:5)-off;cx<64;cx+=10)out.push(`<path d="M${cx.toFixed(1)} ${y} a5 5 0 0 0 10 0" fill="none" stroke="${p}" stroke-width="2.4"/>`);break;}
    case 'waves':{const ph=R()*8;[30,44,58,70].forEach((y,i)=>{let d=`M-4 ${y}`;for(let cx=-4+ph%8;cx<70;cx+=8)d+=` q4 -${i%2?4:5} 8 0`;out.push(`<path d="${d}" fill="none" stroke="${i%2?x:p}" stroke-width="3.4" stroke-linecap="round"/>`);});break;}
    case 'stripes':[26,38,50,62].forEach((y,i)=>out.push(`<path d="M0 ${y} Q32 ${y+5} 64 ${y}" fill="none" stroke="${i%2?x:p}" stroke-width="${(4.5-i*0.4).toFixed(1)}"/>`));break;
    case 'feathers':{for(let y=24;y<76;y+=10)for(let cx=(y/10%2?8:14);cx<60;cx+=12)out.push(`<path d="M${cx-5} ${y+3} L${cx} ${y-2} L${cx+5} ${y+3}" fill="none" stroke="${p}" stroke-width="2.4" stroke-linejoin="round"/>`);break;}
    case 'stars':{const n=4+Math.floor(R()*2);for(let i=0;i<n;i++)out.push(`<polygon points="${eggStar(rnd(14,50),rnd(20,70),rnd(5.5,8))}" fill="${i%2?x:p}"/>`);break;}
    case 'leaves':{const n=4+Math.floor(R()*2);for(let i=0;i<n;i++){const cx=rnd(14,50),cy=rnd(22,70),a=rnd(-60,60);out.push(`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${a.toFixed(0)})"><path d="M0 -8 Q6 0 0 8 Q-6 0 0 -8z" fill="${i%3===2?x:p}"/><path d="M0 -7 L0 7" stroke="#fff" stroke-opacity=".45" stroke-width="1"/></g>`);}break;}
    case 'zigzag':{const y=40+R()*8;let d=`M-2 ${y}`;for(let cx=-2,up=true;cx<=66;cx+=8,up=!up)d+=` L${cx+8} ${up?y-7:y}`;d+=` L66 ${y+10}`;for(let cx=66,up=true;cx>=-2;cx-=8,up=!up)d+=` L${cx-8} ${up?y+17:y+10}`;out.push(`<path d="${d}z" fill="${p}"/>`);break;}
    case 'band':{const y=44+R()*6;out.push(`<path d="M0 ${y} Q32 ${y-6} 64 ${y} L64 ${y+14} Q32 ${y+8} 0 ${y+14}z" fill="${p}"/>`);if(L.x)out.push(`<path d="M0 ${y+18} Q32 ${y+12} 64 ${y+18}" fill="none" stroke="${x}" stroke-width="3"/>`);break;}
    case 'facets':{const n=5;for(let i=0;i<n;i++){const cx=rnd(12,52),cy=rnd(20,70),s=rnd(6,10);out.push(`<polygon points="${cx},${cy-s} ${cx+s*0.9},${cy+s*0.3} ${cx+s*0.2},${cy+s} ${cx-s*0.8},${cy+s*0.4}" fill="${p}" fill-opacity="${(0.55+R()*0.45).toFixed(2)}"/>`);}break;}
    case 'swirls':{const n=3;for(let i=0;i<n;i++){const cx=rnd(18,46),cy=rnd(26,64),s=rnd(8,12);out.push(`<path d="M${cx} ${cy} m-${(s*0.2).toFixed(1)} 0 a${(s*0.2).toFixed(1)} ${(s*0.2).toFixed(1)} 0 1 1 ${(s*0.4).toFixed(1)} 0 a${(s*0.5).toFixed(1)} ${(s*0.5).toFixed(1)} 0 1 1 -${(s*0.9).toFixed(1)} 0 a${(s*0.8).toFixed(1)} ${(s*0.8).toFixed(1)} 0 1 1 ${(s*1.5).toFixed(1)} 0" fill="none" stroke="${i%2?x:p}" stroke-width="2.4" stroke-linecap="round"/>`);}break;}
    case 'dragon':{out.push(`<path d="M-2 22 L6 14 L12 22 L20 12 L28 22 L36 10 L44 22 L52 12 L58 22 L66 16 L66 -2 L-2 -2z" fill="${p}"/>`);for(let y=44,row=0;y<80;y+=8,row++)for(let cx=row%2?0:5;cx<64;cx+=10)out.push(`<path d="M${cx} ${y} a5 5 0 0 0 10 0" fill="none" stroke="${p}" stroke-width="2.2" stroke-opacity=".8"/>`);break;}
    case 'tri':{const n=6;for(let i=0;i<n;i++){const cx=10+(i%3)*20+R()*4,cy=30+Math.floor(i/3)*20+R()*6;out.push(`<polygon points="${cx},${cy-6} ${cx+7},${cy+5} ${cx-7},${cy+5}" fill="${i%2?x:p}"/>`);}break;}
  }
  return out.join('');
}
/* the SVG; look null draws the plain cream egg with green spots */
function eggSvg(L,ready){
  const look=L&&EGG_KINDS.includes(L.k)?L:{s:'#FFF6E0',p:'#7CC57A',x:'',k:'spots',v:7};
  const id='eg'+(++eggUid);
  return `<svg class="eggart${ready?' ready':''}" viewBox="0 0 64 80" aria-hidden="true"><defs><clipPath id="${id}"><path d="${EGG_PATH}"/></clipPath></defs><path d="${EGG_PATH}" fill="${eggCss(eggHex(look.s))}"/><g clip-path="url(#${id})">${eggPattern({s:eggCss(eggHex(look.s)),p:eggCss(eggHex(look.p)),x:look.x?eggCss(eggHex(look.x)):'',k:look.k,v:num(look.v)})}</g><path d="${EGG_PATH}" fill="none" stroke="var(--frame)" stroke-width="3"/><path d="M15 26c3-8 8-14 12-16" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}
