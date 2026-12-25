'use strict';
/* Sinnoh Trainer Log · 09a0-badgeart. The eight Gym badges as gold-rimmed enamel pins (Marquise chose this style 2026-12-25).
   Every badge is a list of parts on a -100..100 grid, back to front:
   d = outline, c = [shade, colour, light], x = flat details, l = drawn lines (both cut to the part), flat = no automatic shading, eo = has a hole.
   badgePin(key,won) gives an <img>: the pin, or its dark shape when the badge is not won. An image keeps each drawing's gradient names to itself. */
const BADGE_PIN=(()=>{
const C=Math.cos,S=Math.sin,P=Math.PI,f=n=>+n.toFixed(1);
const ell=(x,y,a,b)=>`M${f(x-a)},${f(y)} a${a},${b} 0 1 0 ${2*a},0 a${a},${b} 0 1 0 ${-2*a},0Z`;
const poly=a=>'M'+a.map(p=>p.map(f).join(',')).join('L')+'Z';
const rot=(pts,deg,ox=0,oy=0)=>pts.map(([x,y])=>{const a=deg*P/180;return[ox+x*C(a)-y*S(a),oy+x*S(a)+y*C(a)]});
// part: {d,c:[dark,base,light], x:[[d,fill]] clipped details, l:[[d,stroke,w]] clipped lines, flat}
const GOLD=['#a86a12','#eab531','#ffe48a'];
const leaf=(deg,c)=>{const pts=[[0,20],[-20,6],[-30,-14],[-21,-20],[-27,-38],[-16,-42],[-14,-60],[0,-78],[14,-60],[16,-42],[27,-38],[21,-20],[30,-14],[20,6]];
 const K=([x,y])=>[x*1.42,y*1.32];const q=rot(pts.map(K),deg,0,22);let d='M'+q[0].map(f);for(let i=1;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];d+=`Q${a.map(f)} ${f((a[0]+b[0])/2)},${f((a[1]+b[1])/2)}`}d+='Z';
 const v=rot([[0,20],[0,-62],[0,-14],[-15,-26],[0,-14],[15,-26],[0,-36],[-9,-46],[0,-36],[9,-46]].map(K),deg,0,22).map(p=>p.map(f).join(','));
 return{d,c,l:[[`M${v[0]}L${v[1]}M${v[2]}L${v[3]}M${v[4]}L${v[5]}M${v[6]}L${v[7]}M${v[8]}L${v[9]}`,c[0],4]]}};
const shroom=(deg,c)=>{const t=(p)=>rot(p,deg);const o=(x,y)=>{const[a,b]=rot([[x,y]],deg)[0];return f(a)+','+f(b)};
 const stem={d:`M${o(-8,-50)}L${o(-7,-66)}L${o(7,-66)}L${o(8,-50)}Z`,c:['#c9a27a','#fbe6c8','#fff6e6']};
 const cap={d:`M${o(-23,-62)}C${o(-24,-86)} ${o(-10,-94)} ${o(0,-94)}C${o(10,-94)} ${o(24,-86)} ${o(23,-62)}Q${o(0,-54)} ${o(-23,-62)}Z`,c,x:[]};
 [[-10,-72,4.5],[9,-70,4],[1,-84,4.5]].forEach(([x,y,r])=>{const[a,b]=rot([[x,y]],deg)[0];cap.x.push([ell(a,b,r,r),'#fff4f8'])});return[stem,cap]};
const spiral=(()=>{let d='';for(let i=0;i<=60;i++){const a=i/60*P*4.4,r=4+i*.62;d+=(i?'L':'M')+f(-2+r*C(a+.6))+','+f(6+r*S(a+.6))}return d})();
const amm=(()=>{const R=t=>5+31*Math.pow(t,1.15),A=t=>.5+t*P*4.6,pt=(t,k)=>[2+R(t)*k*C(A(t)),0+R(t)*k*S(A(t))];
 let o=[],s='',r='';const inn=t=>t<.435?.05:R(t-.435)/R(t);for(let i=0;i<=48;i++)o.push(pt(1-.435*i/48,1.12));o.push(pt(1,inn(1)*1.12));
 for(let i=0;i<=70;i++){const p=pt(i/70*.56,1.12);s+=(i?'L':'M')+f(p[0])+','+f(p[1])}
 for(let i=0;i<14;i++){const t=.5+.5*i/14+.02,a=pt(t,1.1),b=pt(t,inn(t)*1.12+.12);r+=`M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`}
 return{o:poly(o),s,r}})();
const stone=(x,y,a,b,s=0)=>`M${x-a},${y+s}C${x-a},${y-b*.9} ${x-a*.5},${y-b} ${x},${y-b}C${x+a*.7},${y-b} ${x+a},${y-b*.6} ${x+a},${y}C${x+a},${y+b*.8} ${x+a*.5},${y+b} ${x-a*.1},${y+b}C${x-a*.7},${y+b} ${x-a},${y+b*.8} ${x-a},${y+s}Z`;
const wing=m=>`M${m*6},-10C${m*18},-44 ${m*44},-64 ${m*96},-54C${m*86},-36 ${m*78},-32 ${m*70},-30C${m*74},-24 ${m*66},-18 ${m*56},-17C${m*58},-10 ${m*48},-6 ${m*40},-5C${m*40},4 ${m*24},14 ${m*4},22Z`;
const spike=(x,y,w,len,deg)=>{const p=rot([[-w,0],[w,0],[w*.55,len*.55],[0,len],[-w*.7,len*.5]],deg,x,y);const r=rot([[-w*.1,0],[w,0],[w*.55,len*.55],[0,len]],deg,x,y);const s=rot([[w*.45,0],[w,0],[w*.55,len*.55]],deg,x,y);return{d:poly(p),c:['#2f86c4','#2f86c4','#2f86c4'],flat:1,x:[[poly(r),'#6fcbec'],[poly(s),'#d3f6ff']]}};
const lump=[[-34,-72],[8,-92],[58,-66],[90,-10],[70,46],[24,64],[4,88],[-52,70],[-90,22],[-70,-40]];
const B={
coal:[
 {d:poly(lump),flat:1,c:['#33303d','#33303d','#33303d'],x:[
  [poly([[-34,-72],[8,-92],[20,-56],[-26,-44]]),'#5a5568'],[poly([[8,-92],[58,-66],[52,-34],[20,-56]]),'#9a94ad'],[poly([[58,-66],[90,-10],[60,4],[52,-34]]),'#746e86'],
  [poly([[90,-10],[70,46],[46,34],[60,4]]),'#4a4556'],[poly([[70,46],[24,64],[4,88],[-6,52],[46,34]]),'#2a2634'],[poly([[4,88],[-52,70],[-46,34],[-6,52]]),'#1c1923'],[poly([[-52,70],[-90,22],[-54,-4],[-46,34]]),'#121017'],[poly([[-90,22],[-70,-40],[-34,-72],[-26,-44],[-54,-4]]),'#3f3a4b']]},
 {d:poly([[-26,-44],[20,-56],[52,-34],[60,4],[46,34],[-6,52],[-46,34],[-54,-4]]),flat:1,c:['#6b1f07','#6b1f07','#6b1f07']},
 {d:amm.o,c:['#d4520f','#f58a1f','#ffc04a'],l:[[amm.r,'#a83a0a',4],[amm.s,'#6b1f07',5]]}],
forest:[
 leaf(-66,['#14592f','#2a8a41','#49ab50']),leaf(66,['#1d6d37','#3ba04a','#7ccb62']),leaf(0,['#1f7a3a','#4db653','#a4e077']),
 {d:'M-27,36C-30,62 -16,76 -5,80L0,90L5,80C16,76 30,62 27,36Z',c:GOLD},{d:'M-35,40C-38,14 -18,4 -5,3L-4,-8L5,-8L6,3C18,4 38,14 35,40Q0,50 -35,40Z',c:['#5b3214','#8f5a26','#bd8642'],l:[['M-28,28Q0,38 28,28M-20,15Q0,23 20,15','#5b3214',4]]}],
cobble:[
 {d:stone(0,58,78,27),c:['#5c6474','#8d97a8','#c3cbd6']},{d:stone(4,8,60,27),c:['#6d6259','#a5978a','#d8cdbf']},{d:stone(-4,-46,40,30),c:['#56606f','#8491a4','#bccadb']},
 {d:'M-58,0Q4,18 66,0L66,20Q4,38 -58,20Z',c:['#7d1220','#cf2a32','#f2604f']},
 {d:'M12,22L-14,66L6,72L24,28Z',c:['#7d1220','#b71f2b','#cf2a32']},{d:'M22,24L36,70L56,60L36,20Z',c:['#7d1220','#cf2a32','#f2604f']},
 {d:'M8,8L38,5L41,30L11,33Z',c:['#7d1220','#e03a3a','#ff8468']}],
relic:[
 {d:'M-60,-8C-78,-42 -56,-58 -58,-90C-36,-78 -28,-66 -24,-54C-22,-74 -8,-84 -4,-98C16,-84 22,-68 22,-54C32,-62 40,-72 40,-88C64,-66 74,-38 60,-8Z',c:['#4b1f9a','#8a48e0','#c98cff']},
 {d:'M-60,-34Q0,-58 60,-34C68,18 36,66 0,88C-36,66 -68,18 -60,-34Z',c:['#a394c9','#e9e0fa','#ffffff'],x:[
  ['M-46,-8C-36,-24 -16,-20 -8,-2C-20,8 -38,8 -46,-8Z','#3a1674'],['M46,-8C36,-24 16,-20 8,-2C20,8 38,8 46,-8Z','#3a1674'],
  ['M-27,34Q0,48 27,34Q18,64 0,64Q-18,64 -27,34Z','#3a1674'],['M32,12C40,24 40,34 32,36C24,34 24,24 32,12Z','#8a48e0'],[ell(-24,-5,5,5),'#ffd45c'],[ell(24,-5,5,5),'#ffd45c']]}],
fen:[
 {d:ell(0,0,56,56)+ell(0,0,35,35),c:['#2f7d5a','#58b67c','#a5e3a4'],eo:1},
 ...[0,60,120,180,240,300].flatMap((a,i)=>shroom(a,i%2?['#7c3fae','#b77be6','#dcb4ff']:['#b32672','#ee5fa5','#ffa3cd']))],
mine:[
 {d:'M-10,-44L10,-44L12,66L-12,66Z',c:['#7a4517','#b87430','#e0a65a']},
 {d:'M-94,14C-74,42 -44,50 0,48C44,50 74,42 94,14C90,58 48,88 0,90C-48,88 -90,58 -94,14Z',c:['#4a566b','#8a9ab2','#dbe5f0']},
 {d:'M-42,-30L42,-30L42,-14L-42,-14Z',c:['#4a566b','#8a9ab2','#dbe5f0']},
 {d:'M-19,42L19,42L19,94L-19,94Z',c:GOLD},
 {d:(()=>{let a=[];for(let i=0;i<8;i++)[[-.26,25],[-.17,34],[.17,34],[.26,25]].forEach(([t,r])=>a.push([r*C(i*P/4+t),-62+r*S(i*P/4+t)]));return poly(a)+ell(0,-62,11,11)})(),c:['#4a566b','#a3b1c6','#eef4fa'],eo:1}],
icicle:[
 spike(-58,-26,13,64,8),spike(58,-26,13,58,-8),spike(-31,-24,16,96,4),spike(31,-24,16,86,-4),spike(0,-24,20,122,0),
 {d:'M-88,-26C-96,-46 -84,-62 -64,-66C-40,-92 40,-92 64,-66C84,-62 96,-46 88,-26C84,-10 66,-12 58,-20C48,-4 30,-4 22,-14C12,2 -12,2 -20,-12C-30,-2 -46,-4 -54,-18C-64,-8 -84,-10 -88,-26Z',l:[[[0,60,120].map(q=>{const L=(a,b)=>{const p=rot([a,b],q,0,-47);return 'M'+p.map(z=>z.map(f).join(',')).join('L')};return L([0,-25],[0,25])+L([0,-15],[-8,-22])+L([0,-15],[8,-22])+L([0,15],[-8,22])+L([0,15],[8,22])}).join(''),'#2f86c4',5]],c:['#8fb9dc','#e4f3fc','#ffffff']}],
beacon:[
 {d:ell(0,-2,62,62),c:['#e08a12','#ffbe2e','#ffe685'],x:[['M-80,26L80,26L80,80L-80,80Z','#2a6fc0'],['M-80,26L80,26L80,32L-80,32Z','#8fd0f5']],l:[['M-36,44H4M16,44H34M-20,54H22','#8fd0f5',4]]},
 {d:wing(-1),c:['#8fa3bd','#dfe8f2','#ffffff']},{d:wing(1),c:['#a9bbd0','#f2f7fb','#ffffff']},
 {d:'M-13,-14C-16,-34 -10,-46 1,-46C10,-46 15,-40 16,-33L32,-27L15,-22C14,-16 20,-6 19,8C18,22 10,28 8,34L20,56L6,50L0,60L-6,50L-20,56L-8,34C-10,28 -18,22 -19,8C-20,-4 -14,-8 -13,-14Z',c:['#a9bbd0','#ffffff','#ffffff'],x:[['M14,-40L40,-27L12,-20L16,-30Z','#f0861c'],[ell(6,-33,3.6,3.6),'#1b2440']]}]
};
// wing tips
B.beacon[1].x=[[ 'M-70,-60L-100,-60L-100,-20L-66,-28Z','#3a4a66']];B.beacon[2].x=[['M70,-60L100,-60L100,-20L66,-28Z','#3a4a66']];
const all=(ps,w,c)=>`<g fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round">`+ps.map(p=>`<path d="${p.d}"${p.eo?' fill-rule="evenodd"':''}/>`).join('')+'</g>';
const wrap=s=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-108 -108 216 216">'+s+'</svg>');
const pin=ps=>{
  let defs='<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="70" y1="-90" x2="-60" y2="90"><stop offset="0" stop-color="#fff3bd"/><stop offset=".45" stop-color="#e2ae38"/><stop offset="1" stop-color="#9a6716"/></linearGradient>';
  let o=all(ps,17,'#3b2607')+all(ps,14,'url(#g)')+all(ps,5,'#7a5212');
  ps.forEach((p,i)=>{
    const fe=p.eo?' fill-rule="evenodd"':'';
    defs+=`<clipPath id="c${i}"><path d="${p.d}"${p.eo?' clip-rule="evenodd"':''}/></clipPath>`;
    let g=`<path d="${p.d}" fill="${p.c[0]}"${fe}/>`;
    if(!p.flat)g+=`<path d="${p.d}" fill="${p.c[1]}" transform="translate(6,-6)"${fe}/>`+(p.eo?'':`<path d="${p.d}" fill="${p.c[2]}" transform="translate(24,-23)"/>`);
    (p.x||[]).forEach(x=>g+=`<path d="${x[0]}" fill="${x[1]}"/>`);
    (p.l||[]).forEach(x=>g+=`<path d="${x[0]}" fill="none" stroke="${x[1]}" stroke-width="${x[2]}" stroke-linecap="round" stroke-linejoin="round"/>`);
    o+=`<g clip-path="url(#c${i})">${g}</g><path d="${p.d}" fill="none" stroke="url(#g)" stroke-width="3.4" stroke-linejoin="round"/>`;
  });
  return wrap('<defs>'+defs+'</defs>'+o);
};
const out={};
Object.keys(B).forEach(k=>out[k]={won:pin(B[k]),not:wrap(all(B[k],17,'#3a4676'))});
return out;
})();
const badgePin=(k,won)=>raw(`<img class="bpin${won?' on':''}" src="${BADGE_PIN[k]?BADGE_PIN[k][won?'won':'not']:''}" alt="" draggable="false">`);
