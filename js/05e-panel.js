'use strict';
/* Sinnoh Trainer Log · 05e-panel. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- The GM's contest panel (Update 84) ----------
   More control while a contest runs on the Live stage (05b-stage.js):
     - a scoreboard: every contestant's Heart Points before the appeals and in each round, the total, and (GM only) the Star
       Points they would get if the contest ended now, with the goals they lead. The GM can show the Star Points to the table
       (a snapshot, never the goals themselves);
     - the turn order: this round's, and next round's as the scores stand (or random after a Scrambler);
     - round controls at the top of the stage: start, next, skip, next round, awards, and an Undo that also takes back a round
       start, a skip, an introduction bonus, creativity or a nudge, naming what it undoes;
     - a Player view, so the GM sees exactly what the table sees, and back;
     - the crowd's excitement: the judges' Voltage together on one meter (with the Audience Participation crowd when that
       variation is on), the round's swing and the last big moment. The GM can nudge a judge's Voltage or the crowd.
   Where things live: all in meta/contest (what the table sees) except the hidden goals, which stay in gm/contest. New field:
   meta/contest.sst {r, st, stars} — Star Points the GM chose to show. S.ui.cspv is the GM's Player view switch (not saved). */
S.ui.cspv=S.ui.cspv||false;
/* ----- undo for everything the GM does, not just appeals ----- */
function csSnap(label){
  const o=JSON.parse(JSON.stringify(CSC()));
  o._u=label||'the last change';
  S.csUndo.push(o);
  if(S.csUndo.length>20)S.csUndo.shift();
}
function csUndoLast(){
  const prev=S.csUndo.pop();
  if(!prev)return '';
  const C=CSC(),lbl=prev._u||'the last appeal';
  delete prev._u;
  const keys=new Set(Object.keys(prev).concat(Object.keys(C)));
  keys.forEach(k=>{
    if(k==='on'||k==='id')return;
    const v=Object.prototype.hasOwnProperty.call(prev,k)?prev[k]:null;
    if(JSON.stringify(v)!==JSON.stringify(C[k]===undefined?null:C[k]))edit('cs','contest',k,v);
  });
  return lbl;
}
const csUndoLabel=()=>{const x=S.csUndo[S.csUndo.length-1];return x?(x._u||'the last appeal'):'';};
/* ----- the numbers ----- */
/* an entrant's Heart Points by round; "pre" is what they earned before the appeals (introduction, Cook-Off, Visual, Dance) */
function csRoundHp(C,e){
  const r=[0,0,0,0,0],has=[0,0,0,0,0];
  let logged=0;
  (C.log||[]).forEach(x=>{
    if(x.e!==e)return;
    const i=num(x.r)-1;
    if(i>=0&&i<5){r[i]+=num(x.tot);has[i]=1;}
    logged+=num(x.tot);
  });
  return {r,has,pre:Math.max(0,num(((C.ents||{})[e]||{}).hp)-logged),tot:num(((C.ents||{})[e]||{}).hp)};
}
/* places with ties sharing a number */
function csPlaceNums(list,key){
  const out={};let last=null,place=0;
  list.forEach((x,i)=>{const k=key(x);if(k!==last){place=i+1;last=k;}out[x.e]=place;});
  return out;
}
/* the Star Points each contestant would have if the contest ended now, and the goals they lead (GM only) */
function csLive(C){
  const A=csScores(C,CSG()),lead={};
  A.J.forEach(J=>J.goals.forEach(x=>x.win.forEach(e=>{(lead[e]=lead[e]||[]).push({j:J.n,t:x.txt,tie:x.win.length>1});})));
  (A.X||[]).forEach(x=>x.win.forEach(e=>{(lead[e]=lead[e]||[]).push({j:'Stage',t:x.n,tie:x.win.length>1});}));
  return {stars:A.stars,lead};
}
/* ----- the scoreboard ----- */
function csScoreTable(C,gm){
  const ents=csEnts(),R=num(C.round),st=C.stage;
  if(!ents.length)return '';
  const L=gm?csLive(C):null,pub=C.sst&&C.sst.stars?C.sst:null;
  const stars=gm?L.stars:(pub?pub.stars:null);
  const rows=ents.map(e=>Object.assign({e,E:C.ents[e]},csRoundHp(C,e)));
  rows.forEach(x=>{x.s=stars?num(stars[x.e]):0;});
  rows.sort((a,z)=>(z.s-a.s)||(z.tot-a.tot));
  const pl=csPlaceNums(rows,x=>x.s+'|'+x.tot);
  const anyPre=rows.some(x=>x.pre>0);
  const best=[0,1,2,3,4].map(i=>Math.max(0,...rows.map(x=>x.r[i])));
  const roundDone=i=>i+1<R||st==='awards'||st==='done';
  const cell=(x,i)=>{
    if(!x.has[i]&&!roundDone(i)&&!(i+1===R&&st==='appeal'))return h`<td class="miss">·</td>`;
    const v=x.r[i];
    return h`<td class="${v&&v===best[i]?'lead':''}">${x.has[i]?v:i+1===R&&st==='appeal'?'…':'0'}</td>`;
  };
  const stHead=gm?h`<th title="If the contest ended now">★ now <span class="pill gm">GM</span></th>`:pub?h`<th title="As the GM showed them">★ ${pub.st==='appeal'&&num(pub.r)?'after round '+num(pub.r)+(num(pub.r)===R&&st==='appeal'?' (so far)':''):'so far'}</th>`:'';
  return h`<div class="cssb"><table class="cstab cssbt">
    <thead><tr><th>#</th><th>Contestant</th>${anyPre?h`<th title="Introduction and the stages before the appeals">Before</th>`:''}${[1,2,3,4,5].map(i=>h`<th class="${i===R&&st==='appeal'?'now':''}">R${i}</th>`)}<th>♥ Total</th>${stHead}${gm?h`<th class="csgl">Leading <span class="pill gm">GM</span></th>`:''}</tr></thead>
    <tbody>${rows.map(x=>{const now=C.cur===x.e&&st==='appeal',done=(C.done||[]).indexOf(x.e)>=0&&st==='appeal';
      const ld=gm?(L.lead[x.e]||[]):[];
      return h`<tr class="${now?'now':''}"><td>${pl[x.e]}</td><td><b>${x.E.name}</b> <span class="sub">${[0,1].map(k=>csMonName(x.E,k)).filter(Boolean).join(' & ')}</span>${now?h` <span class="pill good">Appealing</span>`:done?h` <span class="pill">Done</span>`:''}</td>
        ${anyPre?h`<td>${x.pre||'·'}</td>`:''}${[0,1,2,3,4].map(i=>cell(x,i))}<td class="cstot">♥ ${x.tot}</td>
        ${gm||pub?h`<td class="csst"><span class="star">${'★'.repeat(Math.min(x.s,9))}</span> ${x.s}</td>`:''}
        ${gm?h`<td class="csgl">${ld.length?ld.map(l=>h`<span class="csld" title="${l.j}">${l.t}${l.tie?' (tied)':''}</span>`):h`<span class="sub">—</span>`}</td>`:''}</tr>`;})}</tbody>
  </table></div>
  ${gm?h`<div class="row"><span class="sub">★ now counts each judge’s hidden goals as the appeals stand (Option B), with your overrides. Players never see the goals.</span>
    ${st==='appeal'||st==='intro'||st==='pre'?h`<button class="btn sm ghost" data-act="cs_sst">${C.sst?'Update the Star Points the table sees':'Show Star Points to the table'}</button>${C.sst?h`<button class="btn sm ghost" data-act="cs_ssth">Hide them</button>`:''}`:''}</div>`:''}`;
}
/* ----- the turn order ----- */
function csOrderChips(C,list,prevIdx){
  return h`<ol class="csord">${list.map((e,i)=>{
    const E=(C.ents||{})[e]||{},done=(C.done||[]).indexOf(e)>=0,now=C.cur===e;
    const was=prevIdx?prevIdx.indexOf(e):-1,mv=was<0?'':was>i?'up':was<i?'down':'same';
    return h`<li class="${prevIdx?'':now?'now':done?'done':''}"><span class="bn">${i+1}</span><b>${E.name||'?'}</b>${prevIdx&&mv?h`<span class="csmv ${mv}" aria-label="${mv==='up'?'moves up':mv==='down'?'moves down':'same place'}">${mv==='up'?'▲':mv==='down'?'▼':'='}</span>`:''}${!prevIdx&&done?' ✓':''}<span class="sub">♥ ${num(E.hp)}</span></li>`;
  })}</ol>`;
}
function csOrderHtml(C){
  const R=num(C.round),st=C.stage,ents=csEnts();
  if(st==='intro'||st==='pre')return h`<div class="fside"><h3>Turn order</h3><p class="sub">Round 1 goes in entry order.</p>${csOrderChips(C,ents)}</div>`;
  if(st!=='appeal')return '';
  const cur=(C.order||[]).filter(e=>C.ents[e]);
  let nxt='';
  if(R<5){
    if(C.scr)nxt=h`<p class="sub">Next round: <b>random</b>, because a Scrambler was used this round.</p>`;
    else nxt=h`<p class="sub">Round ${R+1}, as the scores stand now (most Heart Points first, Speed breaks ties):</p>${csOrderChips(C,csOrderFor(C,R+1),cur)}`;
  }else nxt=h`<p class="sub">This is the final round.</p>`;
  return h`<div class="fside"><h3>Turn order</h3><p class="sub">Round ${R}${R===1?' (entry order)':''}:</p>${csOrderChips(C,cur)}${nxt}</div>`;
}
/* ----- the crowd's excitement ----- */
const CS_HYPE=[[0,'Quiet'],[20,'Warming up'],[40,'Buzzing'],[60,'Roaring'],[85,'Electric!']];
function csHype(C){
  const J=C.judges||[],max=(J.length||1)*5;
  const v=J.reduce((a,x)=>a+num(x.v),0),el=J.filter(x=>x.el).length;
  const pct=Math.round(v/max*100);
  const tier=CS_HYPE.filter(t=>pct>=t[0]).pop()[1];
  const R=num(C.round),rl=(C.log||[]).filter(x=>num(x.r)===R&&!x.k);
  const swing=C.stage==='appeal'?rl.reduce((a,x)=>a+num(x.v1)-num(x.v0),0):0;
  const last=(C.log||[]).slice().reverse().find(x=>!x.k);
  let moment='';
  if(last&&num(last.r)===R&&C.stage==='appeal'){
    const jn=((C.judges||[])[num(last.j)]||{}).n||'a judge';
    if(last.rs)moment='⚡ '+last.n+' Electrified '+jn+'!';
    else if(last.cr)moment='The crowd erupts for '+last.n+' (+'+last.cr+' ♥)';
    else if(last.zero)moment=last.n+' repeated a move: the hall goes quiet';
    else if(num(last.v1)>num(last.v0))moment=last.n+' raised '+jn+'’s Voltage';
    else if(num(last.v1)<num(last.v0))moment=last.n+'’s appeal cooled '+jn;
  }
  return {v,max,el,pct,tier,swing,moment};
}
function csHypeHtml(C,gm){
  const H=csHype(C),ap=!!(C.var&&C.var.ap),c=num(C.crowd);
  return h`<div class="cshype ${H.pct>=85?'hot':''}" aria-label="Crowd excitement ${H.pct} percent">
    <div class="row sp"><span class="fl">Crowd excitement</span><span><b>${H.tier}</b> <span class="mono">${H.v}/${H.max} Voltage</span>${H.el?h` <span class="pill good">${H.el} Electrified</span>`:''}${H.swing?h` <span class="pill">${H.swing>0?'+':''}${H.swing} this round</span>`:''}</span></div>
    <div class="cshbar"><span style="${raw('width:'+H.pct+'%')}"></span>${(C.judges||[]).map((J,j)=>h`<i style="${raw('left:'+Math.round((j+1)/(C.judges.length)*100)+'%')}"></i>`)}</div>
    ${H.moment?h`<p class="csmom">${H.moment}</p>`:''}
    ${gm?h`<div class="row cshj">${(C.judges||[]).map((J,j)=>h`<span class="cshjv"><span class="sub">${J.n}</span> <button class="btn sm ghost" data-act="cs_pv" data-j="${j}" data-d="-1" aria-label="Lower ${J.n}’s Voltage">−</button><span class="mono">${num(J.v)}</span><button class="btn sm ghost" data-act="cs_pv" data-j="${j}" data-d="1" aria-label="Raise ${J.n}’s Voltage">+</button></span>`)}</div>`:''}
    ${ap?h`<div class="crowd" aria-label="Crowd meter ${c} of 10"><span class="fl">Crowd</span><span class="cmeter">${Array.from({length:10},(_,i)=>h`<i class="${i<c?'on':''}"></i>`)}</span><span class="mono">${c}/10</span><span class="sub">loves</span> ${C.cfav?ctChip(C.cfav):''}
      ${gm?h`<button class="btn sm ghost" data-act="cs_pcr" data-d="-1" aria-label="Crowd down one">−</button><button class="btn sm ghost" data-act="cs_pcr" data-d="1" aria-label="Crowd up one">+</button>`:''}</div>`:''}
  </div>`;
}
/* ----- the GM's bar at the top: Player view, Undo ----- */
function csPanelBar(C){
  const pv=!!S.ui.cspv,u=csUndoLabel();
  return h`<div class="row sp cspbar"><div class="seg" role="group" aria-label="Whose view"><button data-act="cs_pview" data-v="0" aria-pressed="${String(!pv)}">GM panel</button><button data-act="cs_pview" data-v="1" aria-pressed="${String(pv)}">Player view</button></div>
    ${!pv&&u&&C.stage!=='done'?h`<button class="btn sm ghost" data-act="cs_undo" title="Undo ${u}">Undo: ${u}</button>`:''}
    ${pv?h`<span class="sub">This is what the players see. The hidden goals and your controls are out of sight.</span>`:''}</div>`;
}
/* ----- the panel's actions ----- */
function csPanelAct(b){
  const d=b.dataset,C=CSC();
  if(!S.me.admin)return false;
  switch(d.act){
    case 'cs_pview':S.ui.cspv=d.v==='1';S.ui.csa={};render();return true;
    case 'cs_sst':{const L=csLive(C);edit('cs','contest','sst',{r:num(C.round),st:C.stage,stars:L.stars});toast('The table now sees the Star Points'+(num(C.round)?' as of round '+num(C.round):'')+' (not the goals).',true);render();return true;}
    case 'cs_ssth':edit('cs','contest','sst',null);render();return true;
    case 'cs_pv':{const j=num(d.j),J=(C.judges||[])[j];if(!J)return true;const v=clamp(num(J.v)+num(d.d),0,5);if(v===num(J.v))return true;
      csSnap(J.n+'’s Voltage '+num(J.v)+' → '+v);
      edit('cs','contest','judges',(C.judges||[]).map((x,k)=>k===j?Object.assign({},x,{v},v>=5?{el:true}:{}):x));render();return true;}
    case 'cs_jroll':{const j=num(d.j),J=(C.judges||[])[j];if(!J)return true;   /* a judge left without goals: roll them mid-contest */
      const X={k:J.k||'',n:J.n,goals:[]};csRollGoals(X,C.type||'',j===0);
      const G=((CSG().goals)||[]).slice();while(G.length<(C.judges||[]).length)G.push([]);
      G[j]=X.goals.map(g=>({k:g.k,t:g.t||'',x:g.x||''}));edit('cg','contest','goals',G);toast(J.n+'’s goals are rolled (only you see them).',true);render();return true;}
    case 'cs_pcr':{const c=clamp(num(C.crowd)+num(d.d),0,10);if(c===num(C.crowd))return true;csSnap('the crowd '+num(C.crowd)+' → '+c);edit('cs','contest','crowd',c);render();return true;}
  }
  return false;
}
