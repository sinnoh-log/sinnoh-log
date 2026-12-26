/* Update 110: limits on a proficiency (No Electric or Ice moves, Melee Attacks Only...) are spelled out on the Pokédex entry,
   the moves they keep out are named and can't be taught, and the Moves page and a TM say why. */
const {open}=require('./lib.js');
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(c||x===undefined?'':' '+JSON.stringify(x)));};
const M=(n,t,k,r,x)=>({n,f:'3/day',k,t,r,d:k==='Effect'?'':'2d6',x:x||''});
const MOVES=[M('Fire Punch','Fire','Physical','Melee'),M('Ice Punch','Ice','Physical','Melee'),M('Thunder Punch','Electric','Physical','Melee'),M('Aura Sphere','Fighting','Special','Ranged(30ft)'),
  M('Acid','Poison','Special','Ranged(10ft)'),M('Poison Jab','Poison','Physical','Melee'),M('Toxic Spikes','Poison','Effect','Field'),M('Confide','Normal','Effect','Ranged(10ft)'),M('Thunderbolt','Electric','Special','Ranged(30ft)'),
  M('Zone Blast','Psychic','Special','Ranged(20ft)'),M('Bullet Seed','Grass','Physical','Ranged(20ft)','Bullet Seed has Scatter 5.')];
const P=(g,note)=>({g,only:[],note:note||''});
const sp=pr=>({eg:['Field'],hr:'10 Days',di:'Omnivore',hb:'Forests',fam:'',pr});
const seedFn=S=>{
  S['meta/pta_lists']={v:1,j:JSON.stringify({moves:MOVES,passives:[],skills:[],megas:[],learn:null})};
  S['meta/pta_extra']={v:1,j:JSON.stringify({format:'sinnoh-pta-extra',v:3,signature:[],basic:[],
    lists:{Any:['Confide','Poison Jab'],Martial:['Aura Sphere'],Punches:['Fire Punch','Ice Punch','Thunder Punch'],Kicks:[],Poison:['Acid','Poison Jab','Toxic Spikes'],Electric:['Thunderbolt','Thunder Punch'],Weird:['Zone Blast','Confide'],'Normal Block':['Thunderbolt'],Munition:['Bullet Seed','Acid']},
    species:{Blaziken:sp([P('Martial'),P('Punches','No Electric or Ice moves')]),Electabuzz:sp([P('Electric'),P('Punches','No Electric moves')]),Venipede:sp([P('Poison','Melee Attack Only')]),
      Wynaut:sp([P('Weird','No Zone Blast')]),Minccino:sp([P('Munition','Scatter Moves Only')]),Chesnaught:sp([P('Martial')]),Eevee:sp([P('Weird')]),Porygon:sp([P('Normal Block')]),Pyukumuku:sp([P('Any','No Physical or Special moves')])}})};
  S['trainers/u1/pokemon/p1']={species:'Blaziken',nick:'',types:['Fire','Fighting'],slot:'party',order:1,createdAt:1,lvl:10,hp:{cur:30,max:30},moves:[]};
  S['trainers/u1'].items=[{name:'TM Ice Punch',qty:1}];
  S['trainers/u1'].dx={n257:2};S['trainers/u1'].dxv=2;
  return S;};
(async()=>{
  const {b,p,errs}=await open({admin:false,uid:'u1',tab:'dex',w:390,h:844,seedFn});
  await p.evaluate(()=>{S.ui.dx.sel=257;S.ui.dx.lopen=true;render();});await p.waitForTimeout(900);
  const prof=await p.evaluate(()=>document.querySelector('.lprof').innerText.replace(/\s+/g,' '));
  ok('the entry says which types Punches leaves out',/Punches no Electric Ice moves/i.test(prof),prof);
  const grp=await p.evaluate(()=>[...document.querySelectorAll('.lgrp')].map(g=>g.innerText.replace(/\s+/g,' ')).find(x=>/^Punches/.test(x)));
  ok('its move list keeps Fire Punch and names what is left out',/Fire Punch/.test(grp)&&/Can't learn from this list: Ice Punch, Thunder Punch/.test(grp),grp);
  ok('no sideways scrolling on a phone',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.locator('.lprof').scrollIntoViewIfNeeded();await p.locator('.lprof').evaluate(e=>window.scrollBy(0,e.getBoundingClientRect().top-120));await p.screenshot({path:__dirname+'/out/proflimit.png'});
  const L=await p.evaluate(()=>{const o={};['Blaziken','Electabuzz','Venipede','Wynaut','Minccino','Chesnaught','Pyukumuku'].forEach(n=>{o[n]=[...pxLearnable(n,[]).values()].map(x=>x.name).sort().join(',');});return o;});
  ok('types left out cannot be taught',L.Blaziken==='Aura Sphere,Confide,Fire Punch,Poison Jab',L.Blaziken);
  ok('a move another proficiency allows can still be taught',L.Electabuzz.includes('Thunder Punch')&&L.Electabuzz.includes('Ice Punch'),L.Electabuzz);
  ok('Melee Attack Only keeps melee attacks',L.Venipede==='Confide,Poison Jab',L.Venipede);
  ok('a single move left out by name',L.Wynaut==='Confide,Poison Jab',L.Wynaut);
  ok('Scatter Moves Only keeps moves with Scatter',L.Minccino==='Bullet Seed,Confide,Poison Jab',L.Minccino);
  ok('Martial alone does not open Punches',L.Chesnaught==='Aura Sphere,Confide,Poison Jab',L.Chesnaught);
  ok('a limit on Any holds too',L.Pyukumuku==='Confide',L.Pyukumuku);
  const nb=await p.evaluate(()=>{const g=n=>pxLearnable(n,['Normal']).has('thunderbolt'),a=[g('Eevee'),g('Porygon')];PX.d.v=1;pxLearnMemo.clear();a.push(g('Eevee'));PX.d.v=3;pxLearnMemo.clear();return a.join();});
  ok('Normal Block goes only to species that list it (every Normal type with the older data file)',nb==='false,true,true',nb);
  const pill=await p.evaluate(()=>{const e=dexId('Eevee');return String(dxLearn(e).s||'');});
  ok('the entry does not claim Normal Block for Eevee',/Weird/.test(pill)&&!/Normal Block/.test(pill));
  const why=await p.evaluate(()=>pxWhyNot('Blaziken',['Fire','Fighting'],'Ice Punch')+'|'+pxWhyNot('Venipede',[],'Acid')+'|'+pxWhyNot('Blaziken',[],'Acid'));
  ok('the reason is given in words',why==='its Punches proficiency leaves out Electric and Ice moves|its Poison proficiency is limited (Melee Attack Only)|',why);
  await p.evaluate(()=>{S.ui.tm={uid:'u1',i:0,pid:'p1',rep:''};});
  const tm=await p.evaluate(()=>String(tmRow('u1',S.trainers.u1,S.trainers.u1.items[0],0,false).s||'').replace(/<[^>]+>/g,' '));
  ok('a TM says why it refuses',/can’t learn Ice Punch because its Punches proficiency leaves out/.test(tm),tm.slice(-300));
  const mv=await p.evaluate(()=>{S.ui.mvx.mon='p1';return String(mvxCard(PTA.lists.moveMap.get('icepunch'),mvxMons()).s||'').replace(/<[^>]+>/g,' ');});
  ok('the Moves page says why',/Not allowed: its Punches proficiency leaves out Electric and Ice moves/.test(mv),mv.slice(-300));
  ok('no page errors',!errs.length,errs);
  await b.close();process.exit(bad?1:0);
})();
