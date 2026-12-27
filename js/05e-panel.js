'use strict';
/* Sinnoh Trainer Log · 05e-panel. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- The GM's contest panel (Update 84) ----------
   More control while a contest runs on the Live stage (05b-stage.js):
     - a scoreboard: every contestant's Heart Points before the appeals and in each round, the total, and (GM only) the Star
       Points they would get if the contest ended now, with the goals they lead. The GM can show the Star Points to the table
       (a snapshot, never the goals themselves);
     - who has appealed this round, who is still to go and who is stepping up (or the random order after a Scrambler);
     - round controls at the top of the stage: start, next, skip, next round, awards, and an Undo that also takes back a round
       start, a skip, an introduction bonus, creativity or a nudge, naming what it undoes;
     - a Player view, so the GM sees exactly what the table sees, and back;
     - GM nudges: − and + on each judge's Voltage (on the judge's card) and on the Audience Participation crowd meter.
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
    if(k==='on'||k==='id'||k==='vcur'||k==='vstg')return;   /* the curtain and backdrop are not part of the scoring */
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
/* ----- who goes next (Update 113): there is no fixed order unless a Scrambler set one; the rule is csNextUp in 05b-stage.js ----- */
function csOrderChips(C,list){
  return h`<ol class="csord">${list.map((e,i)=>{
    const E=(C.ents||{})[e]||{},done=(C.done||[]).indexOf(e)>=0,now=C.cur===e;
    return h`<li class="${now?'now':done?'done':''}"><span class="bn">${i+1}</span><b>${E.name||'?'}</b>${done?' ✓':''}<span class="sub">♥ ${num(E.hp)}</span></li>`;
  })}</ol>`;
}
function csOrderHtml(C,gm){
  const R=num(C.round),st=C.stage,ents=csEnts();
  const rule=h`<p class="sub">Contestants appeal in any order as they step up. If several want to go, the fastest Pokémon goes first. If nobody does, the judges ask whoever has the most Heart Points (Speed breaks ties).</p>`;
  if(st==='intro'||st==='pre')return h`<div class="fside"><h3>Turn order</h3>${rule}</div>`;
  if(st!=='appeal')return '';
  const nxt=R>=5?h`<p class="sub">This is the final round.</p>`:C.scr?h`<p class="sub">Next round: <b>random</b>, because a Scrambler was used this round. Everyone must follow it.</p>`:'';
  if(C.so)return h`<div class="fside"><h3>Turn order</h3><p class="sub">Round ${R}: the Scrambler’s random order. Everyone must follow it.</p>${csOrderChips(C,(C.order||[]).filter(e=>C.ents[e]))}${nxt}</div>`;
  const gone=(C.done||[]).filter(e=>C.ents[e]).concat(C.cur&&C.ents[C.cur]?[C.cur]:[]),wait=csWaiting(C);
  return h`<div class="fside"><h3>Turn order</h3>${rule}
    ${gone.length?h`<p class="sub">Round ${R} so far:</p>${csOrderChips(C,gone)}`:''}
    ${wait.length?h`<p class="sub">Still to appeal:</p><ul class="csord cswait">${wait.map(e=>{
      const E=C.ents[e],w=csWants(C,e),mine=gm||(!S.me.admin&&E.k==='pc'&&canEditT(E.u));
      return h`<li class="${w?'vol':''}"><b>${E.name}</b><span class="sub">♥ ${num(E.hp)}${gm?' · Speed '+csSpeed(C,e):''}</span>${w?h`<span class="pill good">✋ Stepped up</span>`:''}${mine?h`<button class="btn sm ${w?'ghost':''}" data-act="cs_vol" data-e="${e}">${w?'Take back':gm?'Wants to go':'I want to go next'}</button>`:''}</li>`;})}</ul>
    ${C.cur&&C.ents[C.cur]?h`<p class="sub">${C.ents[C.cur].name} is appealing now. The next one is called after that.</p>`:gm?h`<div class="row cscall">${csCallBtn(C)}</div>`:h`<p class="sub">Waiting for the GM to call the next appeal.</p>`}`:''}${nxt}</div>`;
}
/* ----- the crowd meter (Audience Participation), with the GM's nudges; the excitement bar was taken out at Marquise's ask ----- */
function csHypeHtml(C,gm){
  if(!(C.var&&C.var.ap))return '';
  const c=num(C.crowd);
  return h`<div class="crowd" aria-label="Crowd meter ${c} of 10"><span class="fl">Crowd</span><span class="cmeter">${Array.from({length:10},(_,i)=>h`<i class="${i<c?'on':''}"></i>`)}</span><span class="mono">${c}/10</span><span class="sub">loves</span> ${C.cfav?ctChip(C.cfav):''}
    ${gm?h`<button class="btn sm ghost" data-act="cs_pcr" data-d="-1" aria-label="Crowd down one">−</button><button class="btn sm ghost" data-act="cs_pcr" data-d="1" aria-label="Crowd up one">+</button>`:''}</div>`;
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
  if(cseAct(b))return true;   /* Update 85: picking coordinators */
  switch(d.act){
    case 'cs_ihset':{const T=S.ui.csih||{},ents=Object.assign({},C.ents),ch=[];
      Object.keys(T).forEach(e=>{const E=ents[e];if(!E)return;const v=rdNum(T[e],0,99);if(v==null)return;const old=num(E.ihp);if(v===old)return;
        ents[e]=Object.assign({},E,{ihp:v,hp:Math.max(0,num(E.hp)-old+v)});ch.push(E.name+' '+v);});
      S.ui.csih={};
      if(!ch.length){toast('Type a number in a contestant’s Intro ♥ box first.');render();return true;}
      csSnap('the typed introduction Heart Points');edit('cs','contest','ents',ents);toast('Introduction Heart Points: '+ch.join(', ')+'.',true);render();return true;}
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
