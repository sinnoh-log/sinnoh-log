/* The travel plan (Update 83): the GM adds the party's route to the calendar from the July the journey began; contest stops land
   on their hall's monthly date; GM notes stay in gm/dash; Remove takes away only the plan's own events. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||700);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const txt=p=>p.evaluate(()=>document.body.innerText);
(async()=>{
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn:S=>{S['meta/conditions']={date:'3000-07-12',start:'3000-07-01',ev:[{k:'own1',n:'Iris\'s birthday',d:'3000-10-02',to:'',y:true,pl:'',c:'other'}]};return S;}});
  await W(p,2000);
  ok(/Add the travel plan/.test(await txt(p)),'the GM sees Add the travel plan');
  await click(p,{act:'cl_plan'});await W(p);
  let ev=(await get(p,'meta/conditions')).ev;
  const plan=ev.filter(e=>e.pp),by=n=>ev.find(e=>e.n===n);
  const total=await p.evaluate(()=>CL_PLAN.length);
  ok(plan.length===total,'every plan stop is added ('+plan.length+' of '+total+')');
  ok(plan.filter(e=>/^Gym \d/.test(e.n)).length===8&&plan.every(e=>!e.y),'eight Gym stops, all one-off dates');
  ok(plan.filter(e=>/^Contest \d/.test(e.n)&&!/optional/.test(e.n)&&e.d<'3001-06-13').length>=8,'at least eight contests before the Conference');
  ok(by('Gym 1: Fantina (Relic Badge)').d==='3000-07-11'&&by('Gym 8: Roark (Coal Badge)').d==='3001-03-05','Gym dates hang from July 3000');
  ok(by('Contest 1: Solaceon Contest Center').d==='3000-07-19','a contest stop uses its hall\'s monthly rule (third Saturday)');
  const hh=by('Contest 9: Hearthome Super Contest');
  ok(hh.d==='3001-04-04'&&hh.to==='3001-04-05','a two-day hall gets its end date');
  const w=by('Winter in Snowpoint');
  ok(w.d==='3000-12-24'&&w.to==='3001-01-07','a stop that runs over New Year ends in the next year');
  ok(!plan.some(e=>/conference|grand festival/i.test(e.n)),'no plan name looks like the Conference or the Festival (the ferry and countdown keep working)');
  const gd=(await get(p,'gm/dash'))||{};
  ok(/hidden Purple Rocket/.test(gd.evn[by('Set out: home to Solaceon with the first badge').k]||''),'GM notes go to gm/dash');
  ok(!/hidden Purple Rocket/.test(JSON.stringify(await get(p,'meta/conditions'))),'and stay out of the shared record');
  // adding again adds nothing
  await click(p,{act:'cl_plan'});await W(p);
  ok((await get(p,'meta/conditions')).ev.length===ev.length,'adding the plan twice adds nothing');
  // the calendar shows a plan stop on its day
  await click(p,{act:'cl_sel',v:'3000-07-11'});await W(p);
  ok(/Gym 1: Fantina/.test(await txt(p)),'the stop shows on its day');
  // remove
  await click(p,{act:'cl_planrm'});await W(p);
  ev=(await get(p,'meta/conditions')).ev;
  ok(ev.length===1&&ev[0].k==='own1','Remove takes away only the plan');
  const evn=((await get(p,'gm/dash'))||{}).evn||{};
  ok(!Object.values(evn).some(t=>/hidden Purple Rocket/.test(t)),'and its GM notes');
  ok(!errs.length,'no page errors (GM): '+errs.join(' | '));
  await b.close();
  // a journey that began in another year: the plan follows it
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn:S=>{S['meta/conditions']={date:'2027-03-01',start:'2026-07-05'};return S;}}));
  await W(p,2000);
  await click(p,{act:'cl_plan'});await W(p);
  ev=(await get(p,'meta/conditions')).ev;
  const c1=ev.find(e=>e.n==='Contest 1: Solaceon Contest Center');
  ok(ev.find(e=>e.n==='Gym 1: Fantina (Relic Badge)').d==='2026-07-11'&&c1.d==='2026-07-18','dates follow a July 2026 start (third Saturday of July 2026 is the 18th)');
  ok(!errs.length,'no page errors (2026): '+errs.join(' | '));
  await b.close();
  // a player sees no buttons and no GM notes
  ({b,p,errs}=await open({admin:false,uid:'u2',tab:'cal',seedFn:S=>{S['meta/conditions']={date:'3000-07-12',ev:[{k:'p1',n:'Gym 1: Fantina (Relic Badge)',d:'3000-07-11',to:'',y:false,pl:'hearthome-city',c:'league',pp:1,ds:'Target date.'}]};S['gm/dash']={evn:{p1:'SECRET NOTE'}};return S;}}));
  await W(p,2000);
  const t=await txt(p);
  ok(/Gym 1: Fantina/.test(t)&&!/SECRET NOTE/.test(t)&&!/Add the travel plan|Remove the travel plan/.test(t),'a player sees the stop, no GM note and no plan buttons');
  ok(!errs.length,'no page errors (player): '+errs.join(' | '));
  await b.close();
  console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0);
})().catch(e=>{console.log('Error: '+e.stack);process.exit(1);});
