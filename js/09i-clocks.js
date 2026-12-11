'use strict';
/* Sinnoh Trainer Log · 09i-clocks. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- Faction clocks on the GM Desk (Update 81) ----------
   Each faction has a die that shrinks toward its goal: d20 → d12 → d10 → d8 → d6 → d4 → goal. After a session the GM rolls
   every die once: the die's top number steps it down (the faction does that step's beat, and its sign shows soon); a 1 is a
   setback, confirmed by a second roll when the rule is "confirm" (a confirmed 1 at d20 runs the faction's Trouble instead);
   anything else changes nothing. The PCs push the dice: foiled = up one size, helped = roll twice, an ignored sign = a bonus roll.
   Kept in gm/dash (GM only, never sent to players): fc {rule ('confirm' | 'every' | 'none'), ses (sessions rolled),
   list [{k, n name, side 'vil'|'ally'|'neu', g goal, i (0 = d20 … 5 = d4, 6 = goal), b [6 beats], sg [6 signs], t trouble}]},
   fclog [{t time, s session, f faction, x text}] (newest first). Until the GM changes something, the seven campaign
   factions below are shown; the first change saves them. Undo keeps the last 30 changes on this device until a reload. */
const FAC_D=[20,12,10,8,6,4];
const FAC_SIDE={vil:'Villain',ally:'Ally',neu:'Neutral'};
const FAC_RULES=[['confirm','Confirm the 1: a second 1 steps it up'],['every','Every 1 steps it up'],['none','A 1 does nothing']];
const FAC_SEED=[
  {"k":"pr","n":"Purple Rockets","side":"vil","g":"Build the Ark: a hidden farm that conditions and revives Pokémon to order.","i":1,"b":["The pipeline runs hot: a second purple-collared Pokémon turns up loose.","A new technician: break-in at the Oreburgh Mining Museum's revival lab.","Conditioning for hire: a rival's Pokémon flinches at a whistle.","Kanto buys in: the Quartermaster arrives; witnesses are targeted.","The Ark is built (guess: old Iron Island mine).","The first line ships."],"sg":["A second purple-collared Pokémon turns up loose, a lot number on its tag.","Roark is furious on the news: a fossil is gone from the Museum.","A rival's Pokémon flinches at a whistle.","Pell's lab is broken into, Lark stops answering, and a purple feather turns up at Lantern House.","A ferry that never keeps its timetable; Iron Island miners smell a kennel in a sealed shaft.","Conditioned Pokémon turn up everywhere at once."],"t":"Isolde cuts her losses; cheap stock reaches a desperate buyer."},
  {"k":"ll","n":"Lavender Line Freight","side":"vil","g":"Win the Exchange Charter, so stolen Pokémon arrive with real papers.","i":1,"b":["Amity Row reopens as Hearthome Companion Placement.","The port audit closes; the Vantrells' appeal gets a date.","Respectability: lavender ribbons on a Contest prize or a Day Care roof.","The appeal: a court orders Mochi returned.","The charter application and public hearing.","Charter granted. Purple Rockets roll twice every session."],"sg":["Posters in Hearthome: \"Exotic companions, fully papered.\"","Jenny, tired: \"They closed the audit.\" A lawyer's card at the Pokémon Center.","Lavender-and-silver ribbons on a Contest prize table.","A court letter: Mochi is to be returned.","\"Public comment invited\" notices in every Pokémon Center.","A bright new office on the Canalave waterfront."],"t":"A crate breaks open in public; someone the Line must silence comes to the party."},
  {"k":"fx","n":"The Fixer","side":"vil","g":"Put its own person in the Contest Committee chair.","i":2,"b":["The ledger hunt: Hargrove's rooms are broken into.","The offer is made to a promising coordinator.","The scapegoat: Rafael Quintero takes the blame on TV.","The rewrite: clause 14 gives the chair discretion. Lavender Line gets a bonus roll.","Mr. Contesta retires; the fixer's candidate is nominated.","The chair is won; Hargrove's notebooks burn."],"sg":["Hargrove, rattled, asks someone to hold something for a week.","A coordinator withdraws on the morning of a contest.","Rafael Quintero's show is cancelled, and he wants a witness.","Hanne Vik asks for a coordinator's view on the rules rewrite.","Mr. Contesta retires. A gala invitation arrives.","A new Committee chair, and Hargrove's notebooks burn."],"t":"A former partner gets cold feet and looks for someone to confess to."},
  {"k":"gc","n":"Greenhouse Collective","side":"ally","g":"Save the Glasshouse and own it outright.","i":1,"b":["Dues trickle back; good glass in the panes.","The boiler holds; the spring deadline is off.","Steady money: the Kiln contract, Arrowroot's box or a fair.","New members sign because of Iris.","The owner will sell; one last push.","The lease burns in the boiler."],"sg":["Good glass in the Glasshouse panes, not board.","The Nursery is warm, and Bea is singing.","Fruit carts leave for the Kiln; Iris's Cherubi is on a biscuit box.","Strangers in small towns know Iris's Pokémon by name.","Bea and Pim at the kitchen table with a pencil.","Bea burns the lease in the boiler."],"t":"Bea takes the honey trap or the Line's money."},
  {"k":"hs","n":"Highscale Management","side":"ally","g":"Make the Kiln a chartered sanctuary that outlives Maren.","i":1,"b":["Dragon Nights sells out; a new client signs.","Feed secured (best with the Collective).","The habitat survey, with Victor's help.","Brick's last flight; Maren starts teaching an heir.","The charter hearing before the Directorate.","The Kiln Charter."],"sg":["A queue at the Kiln gate for Dragon Nights.","Collective carts at the Kiln. Maren: \"Good fruit.\"","Maren asks Victor to come and write things down.","Maren says something kind out loud, and the Stable goes quiet.","A summons. Maren in a borrowed jacket.","The charter hangs in the Gatehouse."],"t":"The egg nobody claimed is stolen from the Hatchery."},
  {"k":"ip","n":"International Police","side":"ally","g":"Keep the Sinnoh desk open and win a joint taskforce.","i":0,"b":["The case file: Varga matches the Pump Station to Kanto.","A witness flips (Ekholm or Aldous).","The League request is signed.","First cross-border arrests: Purple Rockets and Lavender Line each go up one size.","The Orre link (guess).","The taskforce is chartered: both trafficking factions go up two sizes."],"sg":["Inspector Varga interviews the party as witnesses.","A safe house in Canalave; a prosecutor needs a manifest explained.","Varga in a new coat, in a real office.","Jubilife TV: \"International arrests in trafficking case.\"","Varga asks them to keep their conditioned Pokémon close.","Dawn raids in three regions, and a phone number that always answers."],"t":"Closure notice: the desk has a date."},
  {"k":"lg","n":"Pokémon League","side":"neu","g":"The Unified Charter, before Cynthia steps down.","i":1,"b":["Emergency command: Leader's Orders become standing authority.","Import permits for every foreign Pokémon.","Agency licensing and audits.","Contest oversight.","Cynthia announces the succession process.","The Charter is signed."],"sg":["A Gym Leader closes a road \"by order.\"","A permit clerk at every Pokémon Center.","Bea, Maren and a Lumiere & Crane man in one waiting room.","Hanne Vik reads the Charter's contest clause twice.","Cynthia in the cheap seats at a PC's match.","Cynthia signs the Charter at the Conference."],"t":"A crisis makes the League look slow; the Charter stalls."}
];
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
