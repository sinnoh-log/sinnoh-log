'use strict';
/* Sinnoh Trainer Log · 05f-entrants. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Picking contest coordinators (Update 85) ----------
   In the Live stage setup, a list of NPC sheets to add as contestants, filtered to coordinators (the NPC category, or anyone on
   the Contest rankings), to the Contest rankings only, or every NPC, with a search. Each row shows their place, points,
   ribbons and Specialty on the Contest rankings and the team they bring. Adding one:
     - loads the saved team that fits their ribbons on the Contest rankings (the highest "At ribbons" mark they have reached),
       onto their NPC sheet, as Load now would;
     - picks their Pokémon for this contest: the highest contest stat in the contest type first (two for Double Performance);
     - gives a Pokémon with no contest stats some: a budget from their Quick NPC rank (Novice 4, Skilled or Specialist 6,
       Experienced 8, Ace 10) or, without one, 4 + their ribbons (at most 10), leaning to their Specialty and the contest type.
       Those are saved on the sheet when the contest opens, like any stat changed at setup (Update 68);
     - takes the check bonus from their Quick NPC rank, as before.
   "Add N near <player>" fills the field with the ranked coordinators closest to that player on the Contest rankings.
   S.ui.cse {f, q, sel, n, near} is the picker's state (not saved). */
S.ui.cse=S.ui.cse||{f:'coord',q:'',sel:{},n:'4',near:''};
const CSE_BUDGET={'1':4,'2':6,'2s':6,'3':8,'4':10};
/* every NPC sheet that has a team or saved teams, with where they stand on the Contest rankings */
function cseRows(){
  const D=S.ui.cs||{},inC=new Set((D.npcs||[]).map(n=>n.nt).filter(Boolean));
  const board=rkWith('con',()=>rkRows());
  return ntIds().map(id=>{
    const nt=NTS()[id];
    if(!ntTeam(nt).length&&!ntStages(nt).length)return null;
    const L=ntRanks(id).find(x=>x.b==='con'),row=L?board.find(x=>x.id==='n_'+L.r.k):null,info=row?{pos:row.pos,pts:Math.round(row.pts),bd:num(row.bd)}   /* the ribbons the NPC sheet's Team growth marks saved teams by (ntMarks) */:null;
    return {id,nt,name:ntName(nt),coord:ntCat(nt)==='coord'||!!L,ranked:!!info,pos:info?info.pos:null,pts:info?info.pts:null,
      rb:info?num(info.bd):null,spec:L?String(L.r.s||''):'',qr:(qnOf(nt)||{}).r||'',inC:inC.has(id)};
  }).filter(Boolean);
}
function cseShown(rows){
  const f=S.ui.cse.f;
  return rows.filter(r=>f==='all'||(f==='rank'?r.ranked:r.coord))
    .sort((a,z)=>(a.ranked?0:1)-(z.ranked?0:1)||num(a.pos)-num(z.pos)||a.name.localeCompare(z.name));
}
/* the saved team that fits their ribbons, or null to keep the current team */
function cseStageFor(nt,rb){
  const st=ntStages(nt);
  if(st.length<2||rb==null)return null;
  return st.filter(x=>num(x.bd)<=rb).pop()||st[0];
}
/* contest stats for a Pokémon that has none: a budget spread toward the Specialty and the contest type */
function cseAutoStats(budget,spec,type){
  const w={};CT_TYPES.forEach(t=>{w[t]=1;});
  if(CT_TYPES.indexOf(spec)>=0)w[spec]+=3;
  if(CT_TYPES.indexOf(type)>=0)w[type]+=2;
  const tw=CT_TYPES.reduce((a,t)=>a+w[t],0),o={};
  const raw=CT_TYPES.map(t=>({t,v:budget*w[t]/tw}));
  raw.forEach(x=>{o[x.t]=Math.floor(x.v);});
  let left=budget-CT_TYPES.reduce((a,t)=>a+o[t],0);
  raw.slice().sort((a,z)=>(z.v-Math.floor(z.v))-(a.v-Math.floor(a.v))||w[z.t]-w[a.t]).forEach(x=>{if(left>0){o[x.t]++;left--;}});
  const low={};CT_TYPES.forEach(t=>{low[t.toLowerCase()]=o[t];});
  return low;
}
const cseBudget=r=>CSE_BUDGET[r.qr]||clamp(4+num(r.rb),4,10);
/* one coordinator, ready for the setup's list (the same shape csNpcMons gives) */
function cseEntrant(r,D){
  const dbl=!!D.var.dbl,type=D.var.sup?'':D.type;
  const st=cseStageFor(r.nt,r.rb);
  let note='';
  if(st&&r.nt.grown!==st.id){if(ntStageLoad(r.id,st.id,true))note='team for '+num(st.bd)+' '+ntMarkWord('con',st.bd);}
  const team=ntTeam(NTS()[r.id]);
  if(!team.length||(dbl&&team.length<2))return null;
  const stat=m=>{const c=ctStatsOf(m);return (type?num(c[type]):0)*100+ctStatTotal(c);};
  const picks=team.slice().sort((a,z)=>stat(z)-stat(a)).slice(0,dbl?2:1);
  let auto=0;
  const mons=picks.map(m=>{const mo=csNpcMon(m);if(!ctStatTotal(ctStatsOf(m))){mo.cs=cseAutoStats(cseBudget(r),r.spec,type);auto++;}return mo;});
  return {e:{id:'n_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:ntName(NTS()[r.id]),nt:r.id,mons,spd:num((mons[0]||{}).spd),cb:csQnCb(NTS()[r.id])},note,auto};
}
function cseAdd(ids){
  const D=S.ui.cs;if(!D)return 0;
  const rows=cseRows(),out=[];
  ids.forEach(id=>{
    const r=rows.find(x=>x.id===id);if(!r||r.inC)return;
    const x=cseEntrant(r,D);
    if(!x){toast(r.name+' has no '+(D.var.dbl?'two Pokémon':'Pokémon')+' to enter.');return;}
    D.npcs.push(x.e);
    out.push(r.name+(x.note?' ('+x.note+')':'')+(x.auto?' · stats filled in':''));
  });
  S.ui.cse.sel={};
  if(out.length)toast('Added '+out.join('; ')+'.',true);
  return out.length;
}
/* the ranked coordinators closest to a player on the Contest rankings (or the top of the board) */
function cseNear(uid,n){
  const rows=cseRows().filter(r=>r.ranked&&!r.inC);
  const me=uid?rkWith('con',()=>rkRows().find(x=>x.id===uid)):null;
  const at=me?me.pos:1;
  return rows.sort((a,z)=>Math.abs(num(a.pos)-at)-Math.abs(num(z.pos)-at)||num(a.pos)-num(z.pos)).slice(0,n).map(r=>r.id);
}
function cseFilterDom(){
  const q=String(S.ui.cse.q||'').trim().toLowerCase();
  document.querySelectorAll('.cserow').forEach(el=>{el.hidden=!!q&&String(el.dataset.n||'').indexOf(q)<0;});
}
/* the picker, in the setup */
function csePickerHtml(D){
  const u=S.ui.cse,rows=cseRows(),list=cseShown(rows),type=D.var.sup?'':D.type;
  const nsel=Object.keys(u.sel).filter(k=>u.sel[k]).length;
  const pcs=tids().filter(uid=>(D.pcs[uid]||{}).on);
  const q=String(u.q||'').trim().toLowerCase();
  const fb=(v,l)=>h`<button data-act="cs_ef" data-v="${v}" aria-pressed="${String(u.f===v)}">${l}</button>`;
  return h`<div class="mgd cse"><b>Pick coordinators</b>
    <div class="row cseh"><div class="seg" role="group" aria-label="Which NPCs">${fb('coord','Coordinators')}${fb('rank','On the Contest rankings')}${fb('all','Every NPC')}</div>
      <label class="fld"><span class="fl">Search</span><input type="search" data-u="cse.q" data-nr value="${u.q||''}" placeholder="Name"></label></div>
    ${list.length?h`<div class="csel">${list.map(r=>{
      const st=cseStageFor(r.nt,r.rb),team=st?st.team:ntTeam(r.nt);
      const none=!ntTeam(r.nt).length&&!st;
      return h`<label class="cserow ${r.inC?'in':''}" data-n="${r.name.toLowerCase()}" ${q&&r.name.toLowerCase().indexOf(q)<0?raw('hidden'):''}><input type="checkbox" data-act="cs_esel" data-id="${r.id}" ${u.sel[r.id]?raw('checked'):''} ${r.inC||none?raw('disabled'):''}>
        <span class="csen"><b>${r.name}</b>${r.ranked?h` <span class="pill">#${r.pos} · ${r.pts} CP · ${r.rb} ${ntMarkWord('con',r.rb)}</span>`:h` <span class="sub">not on the Contest rankings</span>`}${r.spec?h` <span class="pill">${r.spec}</span>`:''}${r.qr?h` <span class="pill">${qnRankName(r.qr)}</span>`:''}${r.inC?h` <span class="pill good">Entered</span>`:''}
        <br><span class="sub">${st?(st.label||'Team')+' for '+num(st.bd)+' '+ntMarkWord('con',st.bd)+': ':'Team: '}${(team||[]).map(m=>(m.nick||m.sp)+(ctStatTotal(ctStatsOf(m))?' '+CT_TYPES.filter(t=>ctStatsOf(m)[t]).map(t=>CT_ICON[t]+ctStatsOf(m)[t]).join(''):'')).join(', ')||'no Pokémon'}</span></span></label>`;})}</div>`
      :h`<p class="sub">${u.f==='rank'?'No NPC sheet is linked to the Contest rankings yet.':u.f==='coord'?'No NPC sheet is in the Coordinator category or on the Contest rankings. Try Every NPC.':'No NPC sheet has a team yet.'}</p>`}
    <div class="row"><button class="btn sm primary" data-act="cs_eadd" ${nsel?'':raw('disabled')}>Add ${nsel||''} selected</button>
      <span class="sub">or add</span><select data-u="cse.n" aria-label="How many">${['1','2','3','4','5','6','7'].map(n=>h`<option ${String(u.n)===n?raw('selected'):''}>${n}</option>`)}</select>
      <span class="sub">ranked coordinators</span><select data-u="cse.near" aria-label="Near whom">${[h`<option value="">from the top of the board</option>`].concat(pcs.map(uid=>h`<option value="${uid}" ${u.near===uid?raw('selected'):''}>near ${tName(S.trainers[uid])}’s place</option>`))}</select>
      <button class="btn sm" data-act="cs_efill">Add them</button></div>
    <p class="sub">Adding one loads the saved team that fits their ribbons on the Contest rankings, enters their best Pokémon for ${type||'this contest'}${D.var.dbl?' (two)':''}, and gives a Pokémon without contest stats some, from their Quick NPC rank (Novice 4 up to Ace 10) or their ribbons, leaning to their Specialty. You can change the Pokémon and stats in the list below.</p>
  </div>`;
}
function cseAct(b){
  const d=b.dataset,u=S.ui.cse;
  switch(d.act){
    case 'cs_ef':u.f=d.v;render();return true;
    case 'cs_esel':u.sel[d.id]=!!b.checked;render();return true;
    case 'cs_eadd':cseAdd(Object.keys(u.sel).filter(k=>u.sel[k]));render();return true;
    case 'cs_efill':{const ids=cseNear(u.near,clamp(num(u.n)||4,1,7));if(!ids.length){toast('No ranked coordinators left to add. Link NPC sheets to the Contest rankings first.');return true;}cseAdd(ids);render();return true;}
  }
  return false;
}
