'use strict';
/* Sinnoh Trainer Log · 09j-rkmake. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- NPC sheets made from the rankings (Update 86) ----------
   On the Gym or Contest rankings the GM can make an NPC sheet for anyone without one: a trainer from the field (who first becomes
   a tracked rival, as Make a rival does, keeping their results) or a rival with no sheet. The sheet is linked to the rival (nt),
   so Pick coordinators, Team growth and the road battles use it. What goes on it:
     - name and hometown from the board; category Coordinator (Contest rankings) or Rival (Gym rankings);
     - a Quick NPC rank from where they stand: Contest points (Top 10 Ace, Top 50 Experienced, Top 150 Skilled, Ranked Skilled,
       rookie Novice) or badges on the Gym rankings (as the road battles rank them); class Performer for a coordinator, Type Ace in
       their favourite type for a Gym rival;
     - a team: the species the field already gave them (their saved field team, the same one the road battles use), topped up to
       2 / 3 / 4 / 6 Pokémon by rank from Sinnoh's wild tables in their type; natural moves from the handbook, filled to six when
       the handbook data is imported;
     - for a coordinator, contest stats on every Pokémon: 4 to 10 by rank, leaning to their Specialty.
   "Make sheets for the top N" does the same for the highest-placed people on the board who have no sheet yet. */
const RKM_SIZE={'1':2,'2':3,'2s':3,'3':4,'4':6};
const RKM_LVL={'1':10,'2':20,'2s':20,'3':35,'4':50};
/* the rank someone's standing earns */
function rkmRank(c,r){
  if(c==='con'){const p=num(r.pts);return p>=300?'4':p>=200?'3':p>=50?'2':'1';}
  return rdbRankOfBadges(num(r.bd));
}
/* the rival entry for a row, making a field trainer into a tracked rival first */
function rkmRival(r){
  if(r.kind==='rival')return rkNpcs().find(n=>n.k===r.k)||null;
  if(r.kind!=='bg')return null;
  rkAct({dataset:{act:'rk_track',i:String(r.i)}});
  return rkNpcs().find(n=>n.b===r.i)||null;
}
const rkmHasSheet=r=>r.kind==='rival'&&!!(rkNpcs().find(n=>n.k===r.k)||{}).nt&&!!NTS()[(rkNpcs().find(n=>n.k===r.k)||{}).nt];
/* the species they bring: their field team, topped up from their type */
function rkmSpecies(r,rank,W){
  const n=RKM_SIZE[rank]||3;
  const saved=grTeamOf(r,W)||{sp:[],ty:''};
  const ty=saved.ty||rdbHomeType(r.name,rdbHomeName(r.home));
  let sp=(saved.sp||[]).slice(0,n);
  if(sp.length<n)sp=sp.concat(rdbTeam(ty,rank,n-sp.length,r.name+'|make',sp));
  return {sp,ty};
}
async function rkmMake(c,id){
  if(!S.me.admin)return null;
  const r0=rkWith(c,()=>rkRows().find(x=>x.id===id));
  if(!r0||r0.kind==='pc')return null;
  if(rkWith(c,()=>rkmHasSheet(r0)))return null;
  const W=num(rkWith(c,()=>rkB().wk));
  const rank=rkmRank(c,r0);
  const {sp,ty}=rkWith(c,()=>rkmSpecies(r0,rank,W));
  if(PTA.idx&&!PTA.lists)await ptaLists();
  const miss=[],cnt={noDex:0};
  const list=sp.map(s=>c==='con'?{sp:s,cs:cseAutoStats(CSE_BUDGET[rank]||6,r0.lab,'')}:{sp:s});
  const team=await ntPackTeam(list,PTA.lists,miss,cnt);
  const name=String(r0.name||'Unnamed').trim();
  const nid=S.db.collection('gm').doc().id,t0=Date.now();
  const q={on:true,r:rank,cls:c==='con'?'performer':'typeace',ty:c==='con'?'':ty,vc:'',vt:'skilled',boss:'',sq:0,ch:''};
  const where=c==='con'?'Contest':'Gym';
  newDoc('gt',nid,{name,role:c==='con'?'Coordinator':'Trainer on the Gym circuit',cat:c==='con'?'coord':'rival',place:String(r0.home||'').split(/[;,]/)[0].trim(),
    notes:'Made from the '+where+' rankings ('+(c==='con'&&r0.lab?r0.lab+', ':'')+'#'+r0.pos+', '+Math.round(num(r0.pts))+' '+RK_C[c].unit+').',secret:'',cls:'',adv:'',
    level:RKM_LVL[rank]||10,hp:{cur:20,max:20},stats:{atk:2,def:2,spa:2,spd:2,spe:2},talents:{},features:[],items:[],megaUsed:false,team,
    rev:{on:false,role:false,place:false,notes:false,pic:false,cls:false,stats:false,items:false},img:'',order:t0,createdAt:t0,q});
  /* link it to the rival (a field trainer becomes one first) */
  rkWith(c,()=>{const R=rkmRival(r0);if(R)rkSave({npc:rkNpcs().map(n=>n.k===R.k?Object.assign({},n,{nt:nid}):n)});});
  if(PTA.lists){try{await ntSixNpc(nid);}catch(e){}}
  return {id:nid,name,rank,n:team.length,miss,noDex:cnt.noDex};
}
function rkmSay(out){
  if(!out.length)return 'Nobody new to make.';
  const one=out[0];
  return (out.length===1?'Made '+one.name+'’s NPC sheet: '+qnRankName(one.rank)+', '+one.n+' Pokémon':'Made '+out.length+' NPC sheets ('+out.map(x=>x.name).join(', ')+')')
    +(out.some(x=>x.noDex)?'. Some Pokémon were not in the handbook data, so check their numbers':'')+'. They are under NPC trainers.';
}
async function rkmAct(d){
  if(!S.me.admin)return;
  const c=rkC()===RK_C.con?'con':'gym';
  if(d.act==='rk_mk'){toast('Making the NPC sheet…',true);const x=await rkmMake(c,d.id);toast(rkmSay(x?[x]:[]),true);render();return;}
  if(d.act==='rk_mkn'){
    const n=clamp(num(S.ui.rk.mkn)||5,1,30);
    const ids=rkRows().filter(r=>r.kind!=='pc'&&!rkmHasSheet(r)).slice(0,n).map(r=>r.id);
    if(!ids.length){toast('Everyone near the top already has an NPC sheet.');return;}
    toast('Making '+ids.length+' NPC sheets…',true);
    const out=[];for(const id of ids){const x=await rkmMake(c,id);if(x)out.push(x);}
    toast(rkmSay(out),true);render();return;
  }
}
/* the button on someone's card on the board */
function rkmBtn(r){
  if(!S.me.admin||r.kind==='pc')return '';
  if(rkmHasSheet(r)){const n=rkNpcs().find(x=>x.k===r.k);return h`<button class="btn sm" data-act="rk_ntopen" data-id="${n.nt}">NPC sheet</button>`;}
  return h`<button class="btn sm" data-act="rk_mk" data-id="${r.id}" title="Make an NPC sheet with a team and a Quick NPC rank from where they stand">Make an NPC sheet</button>`;
}
/* the bulk row, in the GM's Rivals panel */
function rkmBulkHtml(){
  if(!S.me.admin)return '';
  const u=S.ui.rk;
  return h`<div class="row rkmk"><span class="sub">Make NPC sheets for the top</span><select data-u="rk.mkn" aria-label="How many">${['3','5','10','15','20','30'].map(n=>h`<option ${String(u.mkn||'5')===n?raw('selected'):''}>${n}</option>`)}</select><span class="sub">on this board without one</span><button class="btn sm" data-act="rk_mkn">Make them</button></div>`;
}
