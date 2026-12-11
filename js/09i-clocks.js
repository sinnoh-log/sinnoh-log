'use strict';
/* Sinnoh Trainer Log · 09i-clocks. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Faction clocks on the GM Desk (Update 81) ----------
   Each faction has a die that shrinks toward its goal: d20 → d12 → d10 → d8 → d6 → d4 → goal. After a session the GM rolls
   every die once: the die's top number steps it down (the faction does that step's beat, and its sign shows soon); a 1 is a
   setback, confirmed by a second roll when the rule is "confirm" (a confirmed 1 at d20 runs the faction's Trouble instead);
   anything else changes nothing. The PCs push the dice: foiled = up one size, helped = roll twice, an ignored sign = a bonus roll.
   Kept in gm/dash (GM only, never sent to players): fc {rule ('confirm' | 'every' | 'none'), ses (sessions rolled),
   list [{k, n name, side 'vil'|'ally'|'neu', g goal, i (0 = d20 … 5 = d4, 6 = goal), b [6 beats], sg [6 signs], t trouble}]},
   fclog [{t time, s session, f faction, x text}] (newest first). Until the GM changes something, the five campaign
   factions below are shown; the first change saves them. Update 82 replaced the seven pre-Decuma factions; a table that
   saved those gets a "Switch to the new factions" button, which logs the old dice before swapping. Undo keeps the last 30 changes on this device until a reload. */
const FAC_D=[20,12,10,8,6,4];
const FAC_SIDE={vil:'Villain',ally:'Ally',neu:'Neutral'};
const FAC_RULES=[['confirm','Confirm the 1: a second 1 steps it up'],['every','Every 1 steps it up'],['none','A 1 does nothing']];
const FAC_SEED=[
  {"k": "pk", "n": "Poketch Co.", "side": "vil", "g": "Tap the Spear Pillar seam: the Ditto COO becomes permanent and Rewind goes public.", "i": 0, "b": ["Solaceon buyouts: Poketch buys the farms around Solaceon's shrine and the old terraces.", "Rewind's first celebrity: a retired coordinator appears ten years younger.", "Anchor bands go free to every licensed trainer, \"for safety\".", "The second wave: three more shrines restored at once (Veilstone, Pastoria, Eterna).", "The Coronet Crown: the League's Succession Final arena goes up beside Spear Pillar.", "Spear Pillar tapped: every shrine goes still and the Distortion starts to reopen."], "sg": ["Iris's family gets an offer letter; neighbours sell; survey stakes in the fields.", "Jubilife TV gushes; she mentions a Solaceon childhood she never had.", "Free bands in every Pokémon Center; wearers lose afternoons.", "Restoration crews on the news; three luck days fall flat in one month.", "Construction on the pilgrimage path; shrine keepers protest; the Lake trio stir.", "A town somewhere loses a day."], "t": "A relay overloads during a restoration: a small Distortion in a town square, on camera."},
  {"k": "pr", "n": "Purple Rockets", "side": "vil", "g": "Capture the Ditto and start cloning a legendary.", "i": 2, "b": ["", "", "A lab: an old Rocket cloning lab reopens (guess: a Veilstone warehouse).", "A failed grab for the COO at a public event.", "The trap: they learn the COO needs Rewind top-ups and stake out the clinic.", "They take the Ditto."], "sg": ["", "", "Stolen lab glassware on the news; purple-collared Ditto on the black market.", "A gala ends in smoke and a security lockdown.", "Rewind clients report being followed.", "The COO vanishes from a gala."], "t": "Ezra's cover slips early: a Rocket R stamped inside an egg crate."},
  {"k": "bc", "n": "Bottle Cap Circuit", "side": "neu", "g": "The People's League: a rival Conference that splits Sinnoh's trainers.", "i": 1, "b": ["", "War on the scanners: kiosks smashed, Anchor bands snapped.", "The announcement: they crash a real gym night on live TV and declare the People's League.", "Defectors: a real Gym trainer joins; a kid gets hurt in an unsanctioned battle.", "The People's Conference is set for Lily of the Valley week; Flint says something kind on air.", "Split: half of Sinnoh's young trainers go to the People's Conference."], "sg": ["", "Broken kiosks; Anchor bands hanging on fences.", "Cap's face on every channel; kids cheer.", "Hospital news; a gym trainer's jersey on a bottle-cap board.", "Flyers everywhere; League officials furious.", "The League must crack down on children or recognise them."], "t": "A police sweep: Cap's best Pokémon is taken into custody."},
  {"k": "lg", "n": "The League (Licensed Sinnoh)", "side": "ally", "g": "Bad end: swallowed. Ilya Moreau is crowned Champion and Licensed Sinnoh becomes law.", "i": 1, "b": ["", "Licence scans at every Gym.", "Cynthia slips on live TV; Strand quietly books her into Rewind.", "The Distortion Registry opens and Contests fold into the League.", "Ilya tops the ranking and the Coronet Crown opens.", "Swallowed: Ilya crowned at the Coronet Crown; Licensed Sinnoh is law."], "sg": ["", "Scanners at every gym door; Distortion-touched kids turned away.", "Cynthia forgets a challenger's name on air, then is flawless the next week.", "Registry booths at the Distortion Day memorial; Poketch judging tablets at contest halls.", "Ilya on every billboard; the pilgrim path is fenced off.", "Every challenger wears an Anchor band."], "t": "A Floaroma-style incident with a fully licensed trainer: proof the licences don't fix anything."},
  {"k": "lt", "n": "Lake trio stirring", "side": "ally", "g": "Good end: Mesprit, Uxie and Azelf show themselves to all of Sinnoh; every relay fails for a week.", "i": 0, "b": ["Lake water drops a hand's width.", "Mesprit follows Victor.", "Uxie wipes a relay crew's memory.", "Azelf splits a restoration pillar.", "Lights at Mt. Coronet.", "The trio appear over all three lakes on the same night, live on TV."], "sg": ["The shrines nearest the lakes go quiet.", "A pink blur in his photos; feelings run high near him.", "Contractors found wandering, unable to say their names.", "A pillar split by force, no tool marks.", "Pilgrims at the Last Gate whisper.", "Sinnoh believes Victor now."], "t": "The lakes drop a hand's width; the shrines near them go quiet."}
];
/* the seven pre-Decuma factions (Update 81), kept so a table that saved them can be recognised and switched over */
const FAC_OLD_KEYS=["ll","fx","gc","hs","ip"];
const facIsOld=()=>{const c=facCfg();return !!(c&&Array.isArray(c.list)&&c.list.some(x=>x&&(FAC_OLD_KEYS.includes(x.k)||/Unified Charter|the Ark/.test(String(x.g||'')))));};
S.ui.facl=Object.assign({an:'',as:'vil',ai:'0',ed:'',open:false,all:false},S.ui.facl||{});
let facHist=[];
const facDn=i=>i>=6?'goal':'d'+FAC_D[i];
const facCfg=()=>{const c=dashG().fc;return c&&typeof c==='object'?c:null;};
function facClean(c){
  const L=Array.isArray(c&&c.b)?c.b:[],G=Array.isArray(c&&c.sg)?c.sg:[];
  return{k:String(c&&c.k||rkKey()),n:String(c&&c.n||'Faction'),side:FAC_SIDE[c&&c.side]?c.side:'neu',g:String(c&&c.g||''),
    i:clamp(Math.round(num(c&&c.i)),0,6),b:[0,1,2,3,4,5].map(j=>String(L[j]||'')),sg:[0,1,2,3,4,5].map(j=>String(G[j]||'')),t:String(c&&c.t||'')};
}
const facList=()=>{const c=facCfg();return(c&&Array.isArray(c.list)?c.list:FAC_SEED).map(facClean);};
const facRule=()=>{const r=(facCfg()||{}).rule;return FAC_RULES.some(x=>x[0]===r)?r:'confirm';};
const facSes=()=>Math.max(0,Math.round(num((facCfg()||{}).ses)));
const facLog=()=>Array.isArray(dashG().fclog)?dashG().fclog:[];
function facStamp(){const d=new Date();return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});}
/* one change: work on a copy, then save the list and the log together */
function facChange(fn){
  if(!S.me.admin||!S.gmIn){toast('The GM data has not loaded yet. Try again in a moment.');return;}
  const st={rule:facRule(),ses:facSes(),list:facList()},log=facLog().slice();
  facHist.push(JSON.stringify({fc:facCfg(),fclog:dashG().fclog}));if(facHist.length>30)facHist.shift();
  const say=(c,x)=>log.unshift({t:facStamp(),s:st.ses,f:c.n,x});
  fn(st,say);
  if(log.length>150)log.length=150;
  edit('gd','dash','fc',st);edit('gd','dash','fclog',log);
  render();
}
function facUndo(){
  if(!facHist.length)return;
  const o=JSON.parse(facHist.pop());
  edit('gd','dash','fc',o.fc==null?null:o.fc);edit('gd','dash','fclog',o.fclog==null?[]:o.fclog);
  toast('Undone.',true);render();
}
/* roll a die by the rules; r is the dice roller (tests pass their own) */
const facR=n=>1+Math.floor(Math.random()*n);
function facRoll(st,c,why,say,r){
  r=r||facR;
  const i=c.i;if(i>=6)return;
  const d=FAC_D[i],a=r(d);let x=(why?why+': ':'')+'rolled '+a+' on d'+d;
  if(a===d){c.i=i+1;x+=' → '+facDn(i+1)+'. '+(c.b[i]||'')+(c.sg[i]?' Sign: '+c.sg[i]:'');}
  else if(a===1&&st.rule!=='none'){
    let up=true;
    if(st.rule==='confirm'){const z=r(d);x+=', confirm roll '+z;up=z===1;}
    if(!up)x+='. Near miss: a rumour of trouble.';
    else if(i===0)x+='. Setback at d20: run its Trouble. '+c.t;
    else{c.i=i-1;x+='. Setback → '+facDn(i-1)+'.';}
  }else x+='. No change.';
  say(c,x.trim());
}
function facDraft(c){
  const u=S.ui.facl;u.ed=c.k;u.n=c.n;u.s=c.side;u.g=c.g;u.t=c.t;u.i=String(c.i);
  for(let j=0;j<6;j++){u['b'+j]=c.b[j];u['sg'+j]=c.sg[j];}
}

function facLadder(c){
  return h`<div class="fcl-lad" aria-label="Now at ${facDn(c.i)}">${FAC_D.map((d,j)=>h`<span class="fcl-die${j===c.i?' on':j<c.i?' past':''}">d${d}</span>`)}<span class="fcl-die star${c.i>=6?' on':''}" aria-label="goal">★</span></div>`;
}
function facEditForm(c){
  const u=S.ui.facl;
  const fld=(lab,key,o)=>h`<label class="fld${o&&o.wide?' wide':''}"><span class="fl">${lab}</span><input type="text" data-u="facl.${key}" data-nr value="${u[key]||''}" maxlength="${o&&o.max||300}"></label>`;
  return h`<div class="fcl-ed"><div class="fgrid">
      ${fld('Name','n',{max:80})}
      <label class="fld"><span class="fl">Side</span><select data-u="facl.s" data-nr>${Object.keys(FAC_SIDE).map(s=>h`<option value="${s}" ${u.s===s?raw('selected'):''}>${FAC_SIDE[s]}</option>`)}</select></label>
      <label class="fld"><span class="fl">Die now</span><select data-u="facl.i" data-nr>${[0,1,2,3,4,5,6].map(j=>h`<option value="${j}" ${String(u.i)===String(j)?raw('selected'):''}>${facDn(j)}</option>`)}</select></label>
      ${fld('Goal','g',{wide:true})}
      ${fld('Trouble (a confirmed 1 at d20)','t',{wide:true})}
    </div>
    <p class="sub">Each step down: what the faction does (GM) and the sign the players can notice.</p>
    <div class="fgrid">${[0,1,2,3,4,5].map(j=>h`${fld((j===5?'Goal ★':'To d'+FAC_D[j+1])+': beat','b'+j,{wide:true})}${fld((j===5?'Goal ★':'To d'+FAC_D[j+1])+': sign','sg'+j,{wide:true})}`)}</div>
    <div class="row"><button class="btn primary sm" data-act="fac_esave" data-k="${c.k}">Save</button><button class="btn sm ghost" data-act="fac_eclose">Cancel</button></div></div>`;
}
function facCard(c){
  const u=S.ui.facl,won=c.i>=6,armed=S.ui.confirm==='facdel|'+c.k;
  return h`<article class="fcl ${c.side}" data-fac="${c.k}">
    <div class="fcl-top"><span class="fcl-side">${FAC_SIDE[c.side]} · now ${facDn(c.i)}</span>
      <span class="row"><button class="btn sm ghost" data-act="fac_edit" data-k="${c.k}">Edit</button><button class="btn sm ghost danger${armed?' armed':''}" data-act="fac_del" data-k="${c.k}">${armed?'Press again to remove':'Remove'}</button></span></div>
    <h3>${c.n}</h3>${c.g?h`<p class="sub">${c.g}</p>`:''}
    ${facLadder(c)}
    ${won?h`<p><b class="fcl-won">Goal reached.</b> ${c.b[5]}</p>`:h`<p><b>Next step (${facDn(c.i+1)}):</b> ${c.b[c.i]||'No beat written.'}${c.sg[c.i]?h`<br><span class="sub"><b>Sign:</b> ${c.sg[c.i]}</span>`:''}</p>`}
    <div class="row wrap">${won?h`<button class="btn sm" data-act="fac_reset" data-k="${c.k}">New goal (back to d20)</button><button class="btn sm ghost" data-act="fac_up" data-k="${c.k}">Rewind one step</button>`:h`
      <button class="btn sm" data-act="fac_roll" data-k="${c.k}" title="An ignored sign or accidental help">Bonus roll</button>
      <button class="btn sm" data-act="fac_twice" data-k="${c.k}" title="The PCs helped on purpose">Helped: roll twice</button>
      <button class="btn sm" data-act="fac_foil" data-k="${c.k}" ${c.i===0?raw('disabled'):''} title="The PCs foiled a plan">Foiled: up one</button>
      <span class="fcl-hand" role="group" aria-label="Move ${c.n} by hand"><button class="btn sm ghost" data-act="fac_up" data-k="${c.k}" ${c.i===0?raw('disabled'):''} title="Rewind: one size bigger">− Rewind</button><button class="btn sm ghost" data-act="fac_down" data-k="${c.k}" title="Advance: one size smaller">Advance +</button></span>`}</div>
    ${u.ed===c.k?facEditForm(c):''}
  </article>`;
}
function facDesk(){
  if(!S.me.admin)return '';
  const u=S.ui.facl,L=facList(),log=facLog(),shown=u.all?log:log.slice(0,12);
  return h`<section class="panel" id="fc-desk"><div class="ph"><h2>Faction clocks</h2><span class="pill gm">GM only</span></div>
    <p class="sub">Each die shrinks toward its faction's goal: d20, d12, d10, d8, d6, d4, goal. Roll every die after a session. The top number steps it down; a 1 is a setback. The players never see the dice, only the signs.</p>
    <div class="row wrap"><button class="btn primary" data-act="fac_all" ${L.some(c=>c.i<6)?'':raw('disabled')}>Roll all after session</button>
      <span class="sub">Sessions rolled: <b class="mono">${facSes()}</b></span>
      <label class="fld fcl-rule"><span class="fl">A 1 on the die</span><select data-u="facl.rule" data-nr data-facrule>${FAC_RULES.map(x=>h`<option value="${x[0]}" ${facRule()===x[0]?raw('selected'):''}>${x[1]}</option>`)}</select></label>
      <button class="btn sm ghost" data-act="fac_undo" ${facHist.length?'':raw('disabled')}>Undo</button></div>
    ${facIsOld()?h`<div class="mgd"><b>These are the pre-Decuma factions.</b> The campaign now runs on Poketch Co., the Purple Rockets, the Bottle Cap Circuit, the League and the Lake trio. <button class="btn sm" data-act="fac_swap">Switch to the new factions</button> <span class="sub">The old dice go in the log first, and Undo brings them back.</span></div>`:''}
    <div class="fcls">${L.map(facCard)}</div>
    <details class="fcl-add" ${u.open?raw('open'):''}><summary data-act="fac_open">Add a faction</summary><div class="fgrid">
      <label class="fld"><span class="fl">Name</span><input type="text" data-u="facl.an" data-nr value="${u.an}" maxlength="80" placeholder="e.g. Team Vesper"></label>
      <label class="fld"><span class="fl">Side</span><select data-u="facl.as" data-nr>${Object.keys(FAC_SIDE).map(s=>h`<option value="${s}" ${u.as===s?raw('selected'):''}>${FAC_SIDE[s]}</option>`)}</select></label>
      <label class="fld"><span class="fl">Starts at</span><select data-u="facl.ai" data-nr>${[0,1,2,3,4,5].map(j=>h`<option value="${j}" ${String(u.ai)===String(j)?raw('selected'):''}>${facDn(j)}</option>`)}</select></label>
    </div><button class="btn sm" data-act="fac_add">Add it</button> <span class="sub">Write its goal, beats and signs with Edit afterwards.</span></details>
    <h3>Log</h3>
    ${log.length?h`<ol class="fcl-log">${shown.map(e=>h`<li><span class="sub mono">${e.t||''} · S${e.s==null?'':e.s}</span> <b>${e.f||''}</b>: ${e.x||''}</li>`)}</ol>
      ${log.length>12?h`<button class="btn sm ghost" data-act="fac_logall">${u.all?'Show fewer':'Show all '+log.length}</button>`:''}`:h`<p class="sub">No rolls yet. Press Roll all after session when a session ends.</p>`}
  </section>`;
}

function facAct(b){
  const d=b.dataset,u=S.ui.facl;
  if(!S.me.admin)return;
  const by=(st,k)=>st.list.find(x=>x.k===k);
  switch(d.act){
    case 'fac_all':facChange((st,say)=>{st.ses++;st.list.forEach(c=>facRoll(st,c,'After session '+st.ses,say));});break;
    case 'fac_roll':facChange((st,say)=>{const c=by(st,d.k);if(c)facRoll(st,c,'Bonus roll',say);});break;
    case 'fac_twice':facChange((st,say)=>{const c=by(st,d.k);if(c){facRoll(st,c,'Helped (1 of 2)',say);facRoll(st,c,'Helped (2 of 2)',say);}});break;
    case 'fac_foil':facChange((st,say)=>{const c=by(st,d.k);if(!c)return;if(c.i===0)say(c,'Foiled, but already at d20: no change.');else{c.i--;say(c,'Foiled by the PCs → '+facDn(c.i)+'.');}});break;
    case 'fac_up':facChange((st,say)=>{const c=by(st,d.k);if(c&&c.i>0){c.i--;say(c,'Rewound by hand → '+facDn(c.i)+'.');}});break;
    case 'fac_down':facChange((st,say)=>{const c=by(st,d.k);if(c&&c.i<6){c.i++;say(c,'Advanced by hand → '+facDn(c.i)+'.'+(c.i>=6&&c.b[5]?' '+c.b[5]:''));}});break;
    case 'fac_reset':facChange((st,say)=>{const c=by(st,d.k);if(c){c.i=0;say(c,'New goal: back to d20.');}});break;
    case 'fac_swap':facChange((st,say)=>{const was=st.list.map(c=>c.n+' '+facDn(c.i)).join(', ');say({n:'All factions'},'Switched to the new factions. Before: '+was+'.');st.list=FAC_SEED.map(c=>facClean(JSON.parse(JSON.stringify(c))));});break;
    case 'fac_undo':facUndo();break;
    case 'fac_logall':u.all=!u.all;render();break;
    case 'fac_open':u.open=!u.open;break;   /* the details element opens itself */
    case 'fac_edit':{const c=facList().find(x=>x.k===d.k);if(!c)return;if(u.ed===c.k)u.ed='';else facDraft(c);render();break;}
    case 'fac_eclose':u.ed='';render();break;
    case 'fac_esave':{
      const n=String(u.n||'').trim();if(!n){toast('Give the faction a name.');return;}
      facChange((st,say)=>{const c=by(st,d.k);if(!c)return;const was=c.i;
        Object.assign(c,{n:n.slice(0,80),side:FAC_SIDE[u.s]?u.s:c.side,g:String(u.g||'').trim(),t:String(u.t||'').trim(),i:clamp(Math.round(num(u.i)),0,6),
          b:[0,1,2,3,4,5].map(j=>String(u['b'+j]||'').trim()),sg:[0,1,2,3,4,5].map(j=>String(u['sg'+j]||'').trim())});
        say(c,'Edited'+(c.i!==was?'; die set to '+facDn(c.i):'')+'.');});
      u.ed='';render();break;}
    case 'fac_add':{
      const n=String(u.an||'').trim();if(!n){toast('Type the new faction’s name.');return;}
      const c=facClean({k:rkKey(),n:n.slice(0,80),side:u.as,i:num(u.ai)});
      facChange((st,say)=>{st.list.push(c);say(c,'Added at '+facDn(c.i)+'.');});
      u.an='';facDraft(c);toast(n+' is on the clocks. Write its goal, beats and signs below.',true);render();break;}
    case 'fac_del':{
      const key='facdel|'+d.k;
      if(S.ui.confirm===key){S.ui.confirm=null;facChange((st,say)=>{const c=by(st,d.k);if(!c)return;st.list=st.list.filter(x=>x.k!==d.k);say(c,'Removed from the clocks.');});if(u.ed===d.k)u.ed='';render();}
      else{S.ui.confirm=key;render();setTimeout(()=>{if(S.ui.confirm===key){S.ui.confirm=null;render();}},4000);}
      break;}
  }
}
/* the rule select saves straight away (called from the change listener) */
function facChangeEv(t){
  if(t.dataset.facrule==null)return false;
  const v=t.value;if(!FAC_RULES.some(x=>x[0]===v))return true;
  facChange((st,say)=>{if(st.rule===v)return;st.rule=v;});
  return true;
}
