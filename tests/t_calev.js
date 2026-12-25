/* Calendar event descriptions (Update 82): the GM can give an event a description everyone reads and a GM note kept in
   gm/dash (evn), when adding it or later with Describe. Players see the description and never the note. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||700);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const txt=p=>p.evaluate(()=>document.body.innerText);
const seedEv=S=>{S['meta/conditions']={date:'2026-07-10',ev:[{k:'ln1',n:'Lantern Night',d:'2026-07-12',to:'',y:true,pl:'',c:'festival'}]};return S;};
(async()=>{
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn:seedEv});
  await W(p,2000);
  // describe an existing event
  await click(p,{act:'cl_evedit',v:'ln1'});await W(p);
  ok(await p.locator('[data-u="cl.xds"]').count()===1,'Describe opens the description and GM note boxes');
  await p.fill('[data-u="cl.xds"]','Wishes tied to Drifloon and let go over town.');
  await p.fill('[data-u="cl.xgn"]','The shrine is tapped: the Drifloon will not rise.');
  await click(p,{act:'cl_evsave',v:'ln1'});await W(p);
  let ev=(await get(p,'meta/conditions')).ev;
  ok(ev[0].ds==='Wishes tied to Drifloon and let go over town.','the description is saved on the shared event');
  ok(!/Drifloon will not rise/.test(JSON.stringify(await get(p,'meta/conditions'))),'the GM note is not in the shared record');
  ok(((await get(p,'gm/dash'))||{}).evn.ln1==='The shrine is tapped: the Drifloon will not rise.','the GM note is in gm/dash');
  let t=await txt(p);
  ok(/Wishes tied to Drifloon/.test(t)&&/GM: The shrine is tapped/.test(t),'the GM sees both in the event list');
  // add a new event with both
  await p.evaluate(()=>{Object.assign(S.ui.cl,{en:'Distortion Day',ed:'2026-11-09',ey:true,eds:'The Still Hour: bells at 4 PM.',egn:'Registry booths appear here.'});});
  await click(p,{act:'cl_evadd'});await W(p);
  ev=(await get(p,'meta/conditions')).ev;
  const dd=ev.find(e=>e.n==='Distortion Day');
  ok(dd&&dd.ds==='The Still Hour: bells at 4 PM.','a new event keeps its description');
  ok(((await get(p,'gm/dash'))||{}).evn[dd.k]==='Registry booths appear here.','and its GM note');
  // clearing the description removes it
  await click(p,{act:'cl_evedit',v:dd.k});await W(p);
  await p.fill('[data-u="cl.xds"]','');await p.fill('[data-u="cl.xgn"]','');
  await click(p,{act:'cl_evsave',v:dd.k});await W(p);
  ev=(await get(p,'meta/conditions')).ev;
  ok(!('ds' in ev.find(e=>e.k===dd.k))&&!(((await get(p,'gm/dash'))||{}).evn[dd.k]),'emptying both boxes clears them');
  // deleting an event drops its note
  await click(p,{act:'cl_evdel',v:'ln1'});await W(p);
  ok(!(((await get(p,'gm/dash'))||{}).evn.ln1),'removing the event removes its GM note');
  ok(!errs.length,'no page errors (GM): '+errs.join(' | '));
  await b.close();
  // the yearly calendar brings the holy days, with descriptions and GM notes
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn:S=>{S['meta/conditions']={date:'2026-07-01'};return S;}}));
  await W(p,2000);
  await click(p,{act:'cl_preset'});await W(p);
  ev=(await get(p,'meta/conditions')).ev;
  const dday=ev.find(e=>e.n==='Distortion Day'),lan=ev.find(e=>/^Lantern Night/.test(e.n)),asc=ev.find(e=>e.n==='The Coronet Ascent');
  ok(dday&&dday.d==='2026-11-09'&&dday.y&&dday.c==='festival'&&/Still Hour/.test(dday.ds),'Distortion Day is added on November 9 with its description');
  ok(lan&&lan.pl==='hearthome-city'&&asc&&asc.to==='2026-05-07'&&ev.filter(e=>/shrine day\)/.test(e.n)).length===12,'twelve shrine days and the Coronet Ascent');
  ok(/Drifloon won't rise/.test(((await get(p,'gm/dash'))||{}).evn[lan.k]||''),'GM notes go to gm/dash');
  ok(!/Drifloon won't rise/.test(JSON.stringify(await get(p,'meta/conditions'))),'and stay out of the shared record');
  const tn=ev.filter(e=>e.c==='tourney'),hw=ev.find(e=>e.n==='Halfway Cup'),mud=ev.find(e=>e.n==='Great Marsh Mud Cup');
  ok(tn.length===12&&tn.every(e=>e.y&&/Rules:/.test(e.ds)&&/Heats:/.test(e.ds)&&/Prizes:/.test(e.ds)&&e.pl),'twelve battle tournaments, each with rules, heats and prizes and a place');
  ok(hw&&hw.d==='2026-01-02'&&hw.to==='2026-01-04'&&hw.pl==='battle-resort-fight-area'&&mud&&mud.pl==='pastoria-city','the Halfway Cup runs Jan 2 to 4 at the Fight Area');
  ok(/Ilya Moreau/.test(((await get(p,'gm/dash'))||{}).evn[hw.k]||'')&&!/Ilya Moreau/.test(JSON.stringify(await get(p,'meta/conditions'))),'tournament GM notes stay with the GM');
  ok(await p.evaluate(()=>clCatOf({n:'Ladder Finals'})==='tourney'&&clCatOf({n:'Lily Cup'})==='contest'&&clCatOf({n:'Lily of the Valley Conference'})==='league'),'older events are sorted into Tournaments, Contests and League by name');
  ok(/Tournaments/.test(await txt(p)),'the Tournaments category shows on the calendar');
  ok(await p.evaluate(()=>['tleague','ttown','tfinal','ttop4'].map(k=>(RK_EVENTS.find(x=>x[0]===k)||[])[2]).join()==='20,10,8,4'),'the Gym board has tournament results worth 20, 10, 8 and 4');
  ok(!errs.length,'no page errors (preset): '+errs.join(' | '));
  await b.close();
  // a player sees the description and never the note
  ({b,p,errs}=await open({admin:false,uid:'u2',tab:'cal',seedFn:S=>{seedEv(S);S['meta/conditions'].ev[0].ds='Wishes tied to Drifloon.';S['gm/dash']={evn:{ln1:'SECRET NOTE'}};return S;}}));
  await W(p,2000);
  t=await txt(p);
  ok(/Wishes tied to Drifloon/.test(t),'a player sees the description');
  ok(!/SECRET NOTE/.test(t)&&!/Describe/.test(t),'a player sees no GM note and no Describe button');
  ok(!errs.length,'no page errors (player): '+errs.join(' | '));
  await b.close();
  // the Valor Circuit qualifiers carry their rule, also on a calendar that already had them
  const vseed=S=>{S['meta/conditions']={date:'2026-08-01',ev:[
    {k:'v1',n:'Millhall Qualifier (Valor Circuit 1)',d:'2026-08-15',to:'',y:true,pl:'arrowroot-town'},
    {k:'v4',n:'Sunrise Hall final qualifier (Valor Circuit 4)',d:'2026-09-12',to:'',y:true,pl:'daybreak-town',ds:'Our own text.'}]};return S;};
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn:vseed}));
  await W(p,2000);
  t=await txt(p);
  ok(/earns the Millrace Ribbon/.test(t)&&/Win two Valor Circuit qualifiers/.test(t),'a qualifier already on the calendar shows the Valor Circuit rule');
  ok(/Our own text\./.test(t)&&!/earns the Sunrise Ribbon/.test(t),'a description the GM wrote is kept');
  await click(p,{act:'cl_preset'});await W(p);
  ok(await p.evaluate(()=>{const v=clEvents().filter(e=>/Valor Circuit \d/.test(e.n));return v.length===4&&['Greenhouse','Crossroads'].every(r=>v.some(e=>clEvDesc(e).includes('earns the '+r+' Ribbon')))&&CL_PRESET.filter(x=>/Valor Circuit \d/.test(x[0])).every(x=>clEvDesc({n:x[0]}));}),'all four qualifiers have the rule after adding the yearly calendar');
  await click(p,{act:'cl_evedit',v:'v1'});await W(p);
  await p.fill('[data-u="cl.xds"]','');await click(p,{act:'cl_evsave',v:'v1'});await W(p);
  ok(await p.evaluate(()=>clEvDesc(clEvents().find(e=>e.k==='v1')))==='','the GM can still clear it');
  ok(!errs.length,'no page errors (Valor Circuit): '+errs.join(' | '));
  await b.close();
  if(fails){console.log(fails+' FAILED');process.exit(1);}
})();
