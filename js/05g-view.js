'use strict';
/* Sinnoh Trainer Log · 05g-view. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- The contest stage view (Update 115) ----------
   A picture of the running contest at the top of the Live stage (05b-stage.js), and in a window of its own for a TV (#stagewin):
   the hall's stage, every contestant's Pokémon, the judges' table and the crowd. It has no state of its own to keep in step: it is
   drawn from meta/contest, which is what the whole table may see, so nothing here can give away a hidden goal or a Star Point.
     - whoever is appealing stands in the spotlight and stays there, with the Heart Points they won, until the next one is called;
     - each judge's face follows their Voltage, 0 to 5;
     - the crowd follows the last appeal, or the crowd meter when the contest uses Audience Participation;
     - the awards light the winner, under confetti.
   The GM may close the curtain (meta/contest.vcur) and swap the backdrop (meta/contest.vstg, a key of CSV_HALLS; '' is the hall's
   own). Everyone may hide the picture on their own device. The drawings are in 05g0-viewart.js and art/contest/. */
const CSV_FRESH=4000;   /* how long a new appeal's result is played up, in ms */
const CSV_INK='#24163f';
const csvOn=()=>lsGet('stl.csv')!=='0';
const csvHall=C=>CSV_HALLS[C.vstg]?C.vstg:CSV_HALLS[C.hall]?C.hall:'hearthome';
/* ms since this slot's key last changed. A redraw replaces the page, so animations start part-way in, and what was already there when
   the page opened is never played. */
const csvSeen={};
function csvAge(slot,key){
  const o=csvSeen[slot];
  if(!o||o.k!==key)csvSeen[slot]={k:key,t:o?Date.now():0};
  return Date.now()-csvSeen[slot].t;
}
/* ----- the judges ----- */
const csvHash=s=>{let a=7;for(const c of String(s||''))a=(a*31+c.charCodeAt(0))>>>0;return a;};
/* a judge's drawing: by judge-pack key, else by a name we know (the three standard judges are typed names), else a plain one */
function csvLook(J){
  if(CSV_JUDGES[J.k])return CSV_JUDGES[J.k];
  const w=String(J.n||'').toLowerCase().split(/[^a-z]+/).find(x=>x&&Object.prototype.hasOwnProperty.call(CSV_JUDGES,x));
  if(w)return CSV_JUDGES[w];
  const n=csvHash(J.n),pick=(l,d)=>l[Math.floor(n/d)%l.length],sk=pick([['#fbd9bd','#e6b392'],['#d99f70','#b97d52'],['#8a5534','#6c3e24']],1);
  return {c:pick(['#3d62b8','#2f6f78','#7a2f96','#a8342c'],3),s:'#ffffff',q:'#ffd23f',k:sk[0],kd:sk[1],n:'M113 176h14l5 26-12 14-12-14z',
    f:[['M62 106q-12-74 58-74t58 74q-8-26-14-36-44 10-88 0-8 12-14 36z',pick(['#5b3524','#22202c','#c98a52','#9aa0b4'],12)]]};
}
const CSV_FACE={   /* one per Voltage, 0 to 5 */
  brows:['M86 86h22M132 86h22','M86 86q11-3 22 0M132 86q11-3 22 0','M86 82q11-6 22 0M132 78q11-6 22 0','M85 82q12-8 23 0M132 82q11-8 23 0','M84 77q12-10 24-1M132 76q12-9 24 1','M84 72q12-11 24-2M132 70q12-9 24 2'],
  mouth:['M106 142q14-9 28 0','M108 138h24','M106 136q14 8 28 1','M102 134q18 18 36 0','M100 131h40q-3 24-20 24t-20-24z','M98 129h44q0 29-22 29t-22-29z'],
  lift:[12,6,2,0,-6,-12],halo:[0,0,.2,.45,.75,1]};
function csvJudge(J){
  const v=clamp(Math.round(num(J.v)),0,5),W=csvLook(J),N=CSV_INK,happy='M89 110q9-14 18 0M133 110q9-14 18 0';
  const L=(k,w)=>(W[k]||[]).map(p=>'<path d="'+p[0]+'" fill="'+p[1]+'" stroke="'+N+'" stroke-width="'+w+'" stroke-linejoin="round"/>').join('');
  const S5='stroke="'+N+'" stroke-width="5" stroke-linejoin="round"';
  const narrow=W.sq&&v<5,shut=v===0||v===4||narrow;
  const eyes=v===0?'M88 104h20M132 104h20M91 109q7 5 14 0M135 109q7 5 14 0':v===4||(narrow&&v>2)?happy:'M88 106h20M132 106h20';
  const r=v===5?12:v===1?7:9;
  return '<svg viewBox="0 0 240 206" aria-hidden="true">'
    +(CSV_FACE.halo[v]?'<circle cx="120" cy="112" r="128" fill="url(#csvGlow)" opacity="'+CSV_FACE.halo[v]+'"/>':'')
    +(v===5?'<path d="M120-14l12 30 26-22 0 32 36-10-14 32 40 6-30 24 34 22-40 6 14 30H42l14-30-40-6 34-22-30-24 40-6-14-32 36 10 0-32 26 22z" fill="#ffd23f" stroke="#fff6c9" stroke-width="5" stroke-linejoin="round"/>':'')
    +'<g transform="translate(0 '+CSV_FACE.lift[v]+')">'
    +(v>3?'<g '+S5+'><path d="M66 196Q22 170 20 96l30-6q4 50 48 74z" fill="'+W.c+'"/><path d="M174 196q44-26 46-100l-30-6q-4 50-48 74z" fill="'+W.c+'"/><circle cx="34" cy="82" r="17" fill="'+W.k+'"/><circle cx="206" cy="82" r="17" fill="'+W.k+'"/></g>':'')
    +L('b',4.5)
    +'<path d="M42 236q0-58 46-68h64q46 10 46 68z" fill="'+W.c+'" '+S5+'/><path d="M166 171q30 14 30 63h-34q8-32 4-63z" fill="'+N+'" opacity=".18"/>'
    +'<path d="M96 168l24 40 24-40z" fill="'+W.s+'" stroke="'+N+'" stroke-width="4" stroke-linejoin="round"/><path d="'+W.n+'" fill="'+W.q+'" stroke="'+N+'" stroke-width="4" stroke-linejoin="round"/>'
    +'<path d="M104 146h32v22q-16 12-32 0z" fill="'+W.kd+'"/><g fill="'+W.kd+'" stroke="'+N+'" stroke-width="4"><ellipse cx="64" cy="112" rx="10" ry="13"/><ellipse cx="176" cy="112" rx="10" ry="13"/></g>'
    +'<path d="M66 96q0-52 54-52t54 52q0 62-54 64-54-2-54-64z" fill="'+W.k+'" stroke="'+N+'" stroke-width="5"/><path d="M160 70q12 40-10 72 22-14 21-46 0-16-11-26z" fill="'+W.kd+'"/>'
    +L('f',4.5)
    +'<g stroke="'+N+'" stroke-width="5" stroke-linecap="round" fill="none"><path d="'+CSV_FACE.brows[v]+'"/>'+(shut?'<path d="'+eyes+'"/>':'')+'</g>'
    +(shut?'':'<g fill="'+N+'"><ellipse cx="98" cy="106" rx="7" ry="'+r+'"/><ellipse cx="142" cy="106" rx="7" ry="'+r+'"/></g><circle cx="100" cy="102" r="2.6" fill="#fff"/><circle cx="144" cy="102" r="2.6" fill="#fff"/>')
    +(v>2?'<g fill="#ff7a7a" opacity=".55"><ellipse cx="83" cy="124" rx="10" ry="6"/><ellipse cx="157" cy="124" rx="10" ry="6"/></g>':'')
    +'<path d="'+CSV_FACE.mouth[v]+'" fill="'+(v>3?'#a3283a':'none')+'" stroke="'+N+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    +(W.age?'<path d="M78 130q5 4 8 12M162 130q-5 4-8 12" fill="none" stroke="'+N+'" stroke-width="3" stroke-linecap="round" opacity=".7"/>':'')
    +(W.l||[]).map(p=>'<path d="'+p[0]+'" fill="none" stroke="'+p[1]+'" stroke-width="5" stroke-linejoin="round"/>').join('')
    +L('t',4.5)
    +(v===0?'<path d="M44 236q4-40 44-72l22 14q-22 28-26 58z" fill="'+W.c+'" '+S5+'/><path d="M84 164q-8-24 12-26 16 2 14 20l2 18q-16 6-28-12z" fill="'+W.k+'" '+S5+'/>':'')
    +'</g></svg>';
}
const csvBolts=v=>'<svg class="csvbolts" viewBox="0 0 122 30" aria-hidden="true"><g stroke="'+CSV_INK+'" stroke-width="1.5" stroke-linejoin="round">'
  +[0,1,2,3,4].map(i=>'<path d="M'+(14+i*24)+' 2l-9 14h7l-3 12 12-16h-8l5-10z" fill="'+(i<v?'#ffc21f':'#d9cfc0')+'"/>').join('')+'</g></svg>';
/* ----- lights, confetti and curtain, over the backdrop ----- */
const CSV_CONF=(()=>{
  let n=11;const r=(a,b)=>{n=(n*16807)%2147483647;return a+n%(b-a+1);};
  return ['#f2b81f','#ff7a8c','#7fc4ff','#fff3d0','#9be08a'].map(c=>'<path d="'+Array.from({length:26},()=>'M'+r(110,1170)+' '+r(60,390)+'l'+r(-9,9)+' '+r(5,11)).join('')+'" stroke="'+c+'" stroke-width="7"/>').join('');
})();
const csvSvg=(cls,s)=>'<svg class="'+cls+'" viewBox="0 0 1280 470" aria-hidden="true">'+s+'</svg>';
const CSV_DEFS='<defs><linearGradient id="csvBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe27a" stop-opacity=".28"/></linearGradient>'
  +'<radialGradient id="csvGlow"><stop offset="0" stop-color="#fff2a8" stop-opacity=".95"/><stop offset=".55" stop-color="#ffd23f" stop-opacity=".5"/><stop offset="1" stop-color="#ffb000" stop-opacity="0"/></radialGradient>'
  +'<linearGradient id="csvFold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient></defs>';
function csvLights(H,dark,spot){
  return csvSvg('csvfull',CSV_DEFS+(dark?'<path d="'+CSV_SHADE[H[3]]+'" fill="#120b2e" opacity="'+dark+'"/>':'')
    +(spot?'<path d="M590 38h100l120 308q-170 44-340 0z" fill="url(#csvBeam)"/><ellipse cx="640" cy="348" rx="170" ry="34" fill="#ffe89a" opacity=".85"/><ellipse cx="640" cy="348" rx="118" ry="22" fill="#fff8dc" opacity=".8"/>':''));
}
function csvCurtain(H){
  let f='';for(let x=0;x<1280;x+=80)f+='<path d="M'+x+' 0h80v412h-80z" fill="url(#csvFold)"/>';
  return csvSvg('csvfull csvcur','<path d="M0 0h1280v412H0z" fill="'+H[1]+'"/>'+f+'<path d="M0 392h1280v14H0z" fill="'+H[2]+'"/><path d="M640 0v412" stroke="#000" stroke-width="4" opacity=".5"/><path d="M0 0H1280V26'+'q-40 34-80 0'.repeat(16)+'z" fill="'+H[1]+'" stroke="'+H[2]+'" stroke-width="6"/>');
}
/* ----- the contestants ----- */
function csvMon(E,i){
  const mo=(E.mons||[])[i];
  if(!mo)return '';
  const m=E.k==='pc'?getLocal('p',E.u+'/'+mo.pid):null;
  return monFig(m||{species:mo.sp||'',nick:mo.name||'',img:''});
}
const csvMons=E=>[0,1].map(i=>csMonName(E,i)).filter(Boolean).join(' & ');
/* where everyone stands: x from the middle of the stage, y the feet, s the size. lit: who has the spotlight (several share it when
   a ribbon is tied); the rest wait on both sides, or everyone stands in a row when nobody has it. */
function csvPlaces(ents,lit){
  const out={};
  if(!lit.length){
    const n=ents.length,gap=n>1?Math.min(240,980/(n-1)):0,s=n>6?.46:n>4?.58:.7;
    ents.forEach((e,i)=>{out[e]={x:(i-(n-1)/2)*gap,y:i%2?342:362,s,w:Math.min(130,gap||130)};});
    return out;
  }
  const k=lit.length;
  lit.forEach((e,i)=>{out[e]={x:(i-(k-1)/2)*(k>2?120:170),y:360,s:k>2?.55:k>1?.72:1,on:1,w:130};});
  const rest=ents.filter(e=>lit.indexOf(e)<0),half=Math.ceil(rest.length/2);
  [rest.slice(0,half),rest.slice(half)].forEach((L,side)=>L.forEach((e,i)=>{
    const m=L.length,x=m===1?-420:-490+i*(m===2?142:260/(m-1));
    out[e]={x:side?-x:x,y:i%2?344:362,s:m>2?.4:.52,w:m>2?Math.max(70,260/(m-1)):120};
  }));
  return out;
}
/* what the picture shows now, worked out from the contest */
function csvState(C){
  const st=C.stage,ents=csEnts(),R=num(C.round);
  const rows=st==='appeal'?(C.log||[]).filter(x=>num(x.r)===R&&!x.k):[],last=rows[rows.length-1]||null;
  const age=csvAge('log',C.id+(last?'|'+last.at+'|'+last.tot:'')),cur=st==='appeal'&&C.ents[C.cur]?C.cur:'';
  const res=last&&(!cur||age<CSV_FRESH)?last:null;   /* the result on show: until the next call, or briefly when a Scrambler's order moves straight on */
  let lit=[],sign='';
  if(st==='awards'||st==='done'){
    lit=C.aw?csPlaces(C,C.aw).first.filter(e=>C.ents[e]).slice(0,4):[];
    sign=lit.length===1?'Winner: '+C.ents[lit[0]].name+' & '+csvMons(C.ents[lit[0]]):lit.length?'Winners: '+lit.map(e=>C.ents[e].name).join(' and '):'No ribbon this time';
  }else if(st==='appeal'){
    lit=cur?[cur]:last&&C.ents[last.e]?[last.e]:[];
    sign=cur?'Now appealing: '+C.ents[cur].name+' & '+csvMons(C.ents[cur]):(C.done||[]).length>=ents.length?'End of round '+R:'Who steps up next?';
  }else sign=st==='pre'?csPreName(csPreKey(C)):'Introductions';
  let crowd=1;
  if(st==='awards'||st==='done')crowd=lit.length?3:1;
  else if(res&&(res.zero||num(res.v1)<num(res.v0)))crowd=0;
  else{
    if(res)crowd=res.rs||num(res.tot)>=12?3:num(res.v1)>num(res.v0)||num(res.tot)>=6?2:1;
    if(C.var&&C.var.ap)crowd=Math.max(crowd===3?3:0,num(C.crowd)>=7?3:num(C.crowd)>=4?2:1);
  }
  return {st,ents,R,res,age,lit,sign,crowd,cur};
}
const csvSay=x=>x.zero?'Again?':x.rs?'Electric!':num(x.v1)<num(x.v0)?'Hmm…':num(x.v1)-num(x.v0)>1||num(x.tot)>=12?'Bravo!':num(x.v1)>num(x.v0)?'Very nice!':'I see.';
const CSV_CROWD=['The crowd has gone quiet','The crowd is watching','The crowd is clapping','The crowd is on its feet'];
let csvTimer=0;
function csvScene(C){
  const X=csvState(C),hk=csvHall(C),H=CSV_HALLS[hk],shut=!!C.vcur,P=csvPlaces(X.ents,X.lit),E=e=>C.ents[e];
  if(X.res&&X.cur&&X.age<CSV_FRESH){clearTimeout(csvTimer);csvTimer=setTimeout(scheduleRender,CSV_FRESH-X.age+30);}
  const awards=X.st==='awards'||X.st==='done',spot=X.lit.length>0&&!shut;
  const n=x=>Math.round(x*100)/100,at=(x,y,o)=>raw('style="--x:'+n(x)+';--y:'+n(y)+(o||'')+'"');
  const fresh=X.age<CSV_FRESH,step=csvAge('lit',C.id+'|'+X.st+'|'+X.R+'|'+X.lit.join());
  const J=C.judges||[],jx=j=>(j-(J.length-1)/2)*310;
  const fig=e=>{const p=P[e],two=(E(e).mons||[]).length>1;
    return h`<div class="csvmon ${p.on?'on':''} ${two?'two':''} ${p.on&&step<700?'step':''}" ${at(p.x,p.y,';--s:'+p.s+(p.on&&step<700?';animation-delay:-'+step+'ms':''))}>${[0,1].map(i=>csvMon(E(e),i))}</div>`;};
  const tag=e=>{const p=P[e];return p.on&&X.lit.length<2?'':h`<span class="csvtag" ${at(p.x,p.y+5,';--w:'+n(p.w))}>${E(e).name}</span>`;};
  const pop=X.res&&!shut&&P[X.res.e]?(p=>h`<span class="csvpop ${fresh?'new':''}" ${at(p.on?180:p.x,p.on?144:p.y-190,fresh?';animation-delay:-'+X.age+'ms':'')}>♥ +${num(X.res.tot)}</span>`)(P[X.res.e]):'';
  const sj=X.res?num(X.res.j):-1,right=sj===J.length-1&&sj>0;
  const cheer=X.lit.length?csMonName(E(X.lit[0]),0).toUpperCase().slice(0,12):'';
  const mx=Math.max(1,...X.ents.map(e=>num(E(e).hp))),board=X.ents.slice().sort((a,z)=>num(E(z).hp)-num(E(a).hp));
  const type=C.var&&C.var.sup?(C.rt||'Super Contest'):C.type||'';
  const label=C.name+'. '+(shut?'The curtain is closed.':X.sign+'.')+' '+J.map(j=>j.n+': Voltage '+num(j.v)+' of 5').join(', ')+'. '+CSV_CROWD[X.crowd]+'.';
  return h`<div class="csvs" role="img" aria-label="${label}" data-hall="${hk}" data-crowd="${X.crowd}">
    <div class="csvstrip"><div class="csvt"><b>${C.name}</b><span>${[type,X.st==='appeal'?'Round '+X.R+' of 5':''].filter(Boolean).join(' · ')}</span></div>${board.map((e,i)=>h`<div class="csvp ${X.lit.indexOf(e)>=0?'on':''}"><div><b>${i+1} ${E(e).name}</b><b>${num(E(e).hp)} ♥</b></div><small>${csvMons(E(e))}</small><i><u style="${raw('width:'+Math.round(num(E(e).hp)/mx*100)+'%')}"></u></i></div>`)}</div>
    <div class="csvbox">
      <div class="csvstage"><img src="art/contest/stage-${hk}.svg?v=1" alt="" decoding="sync">${raw(csvLights(H,spot?(awards?.3:.58):0,spot))}</div>
      ${shut?h`<div class="csvstage">${raw(csvCurtain(H))}</div>`:h`<div class="csvcast ${spot?'dim':''}">${X.ents.map(fig)}${X.ents.map(tag)}</div>
        ${awards&&spot?h`<div class="csvstage">${raw(csvSvg('csvfull csvconf',CSV_CONF))}</div>`:''}
        <div class="csvsign"><span>${X.sign}</span></div>`}
      <div class="csvcrowd ${X.crowd===3?'up':''}" ${X.crowd===3?raw('style="animation-delay:-'+Date.now()%900+'ms"'):''}><img src="art/contest/crowd-${X.crowd}.svg?v=1" alt="" decoding="sync"></div>
      <div class="csvtable"></div>
      ${J.map((j,i)=>h`<div class="csvj ${i===sj&&fresh?'hop':''}" ${at(jx(i),0,i===sj&&fresh?';animation-delay:-'+X.age+'ms':'')}>${raw(csvJudge(j))}<span class="csvplate ${j.el?'el':''}"><b>${j.n}</b>${raw(csvBolts(num(j.v)))}</span></div>`)}
      ${X.crowd===3&&cheer?h`<span class="csvcard" style="--x:-152;--r:-6deg">GO ${cheer}!</span><span class="csvcard b" style="--x:160;--r:5deg">BRAVO!</span>`:''}
      ${pop}${X.res&&J[sj]?h`<span class="csvsay ${right?'r':''}" ${at(jx(sj),0)}>${csvSay(X.res)}</span>`:''}
    </div></div>`;
}
/* ----- on the Live stage ----- */
function csvHtml(C,gm){
  if(!csvOn())return h`<div class="row csvbar"><button class="btn sm ghost" data-act="csv_show" data-v="1">Show the stage view</button></div>`;
  const own=CSV_HALLS[C.hall];
  return h`<section class="csvw" aria-label="Stage view">${csvScene(C)}</section>
    <div class="row csvbar">${gm?h`<button class="btn sm" data-act="csv_cur">${C.vcur?'Open the curtain':'Close the curtain'}</button>
      <label class="fld"><span class="fl">Backdrop</span><select data-csx="vstg"><option value="">${own?'This hall: '+own[0]:'This hall'}</option>${Object.keys(CSV_HALLS).filter(k=>k!==C.hall).map(k=>h`<option value="${k}" ${C.vstg===k?raw('selected'):''}>${CSV_HALLS[k][0]}</option>`)}</select></label>`:''}
      <button class="btn sm ghost" data-act="csv_win" title="Open just the stage in its own window, for a second screen or a TV">Stage window</button>
      <button class="btn sm ghost" data-act="csv_show" data-v="0">Hide the stage view</button></div>`;
}
function csvAct(d){
  if(d.act==='csv_show'){lsSet('stl.csv',d.v==='1'?'1':'0');render();return;}
  if(d.act==='csv_cur'){if(S.me.admin&&csOn()){edit('cs','contest','vcur',CSC().vcur?0:1);render();}return;}
  if(d.act==='csv_win'){
    const url=location.href.replace(/#.*$/,'')+'#stagewin',w=window.open(url,'sinnoh-contest-stage','popup,width=1280,height=880');
    if(!w)toast('Your browser blocked the new window. Allow pop-ups for this site, or open this address in a new window: '+url);
    else{try{w.focus();}catch(e){}}
  }
}
/* ----- the stage window: the picture alone, edge to edge. Everyone sees the same thing in it, the GM too. ----- */
function csvWinHtml(){
  const C=CSC();
  return h`<div class="csvwin">${C.on?h`<section class="csvw" aria-label="Stage view">${csvScene(C)}</section>`:h`<p>No contest is running. When the GM starts one, it appears here.</p>`}
    <button class="btn sm csvfs" data-act="bmw_fs">${document.fullscreenElement?'Exit full screen':'Full screen'}</button></div>`;
}
