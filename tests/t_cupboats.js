/* Winter boats to the Halfway Cup (Update 96): from Snowpoint and Sunyshore straight to the Fight Area, 28 December to
   8 January. The travel planner counts the days until a part-year boat sails, so it doesn't send a summer party to wait for one. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'cal',seedFn:S=>{S['meta/conditions']={date:'2026-12-29',ev:[{k:'cf',n:'Lily of the Valley Conference',d:'2026-06-13',to:'2026-06-21',y:true,pl:''}]};return S;}});
  await p.waitForTimeout(1500);
  const days=await p.evaluate(()=>['2026-12-27','2026-12-28','2027-01-01','2027-01-08','2027-01-09','2027-07-01'].map(d=>clSailingsOn(d).filter(x=>/Winter Bell|Amaranth Queen/.test(x)).length));
  ok(days.join()==='0,2,2,2,0,0','both boats sail 28 December to 8 January only ('+days+')');
  const plan=(from,to,date)=>p.evaluate(([f,t,d])=>{S.cond=Object.assign({},S.cond,{date:d});const s=trPath(f,t,'steady',null,false);return {via:s.map(e=>e.sea?e.sea[3].split(':')[0]:'land'),wait:s.reduce((a,e)=>a+(e.wait||0),0),sails:(s.find(e=>e.sails)||{}).sails||'',sum:trSum(s,'steady',null).wait};},[from,to,date]);
  let r=await plan('snowpoint-city','battle-resort-fight-area','2026-12-29');
  ok(r.via.join()==='the icebreaker Winter Bell'&&r.wait===0,'Snowpoint to the Fight Area in Cup week is one crossing');
  r=await plan('sunyshore-city','battle-resort-fight-area','2026-12-20');
  ok(r.via.join()==='the Amaranth Queen'&&r.wait===8&&r.sails==='2026-12-28'&&r.sum===8,'from Sunyshore on 20 December the planner waits 8 days for the boat');
  r=await plan('battle-resort-fight-area','snowpoint-city','2027-01-05');
  ok(r.via.join()==='the icebreaker Winter Bell','and it brings the party back');
  r=await plan('sunyshore-city','battle-resort-port','2026-06-14');
  ok(r.via[0]==='the Valerian, Conference season only'&&!r.via.some(v=>/Amaranth/.test(v))&&r.wait===0,'in June the planner still uses the Conference boats');
  r=await plan('canalave-city','iron-island','2026-12-29');
  ok(r.via.length===1&&r.wait===0,'year-round boats are planned as before');
  const rv=await p.evaluate(()=>{const f=d=>{S.cond=Object.assign({},S.cond,{date:d});delete rdbPathMemo['sunyshore-city>battle-resort-survival-area'];return rdbPath('sunyshore-city','battle-resort-survival-area').map(e=>e.k).join();};return [f('2026-07-20'),f('2026-12-29'),TR_EDGES.filter(e=>e.sea&&CL_WINTER.test(e.sea[3])).map(e=>e.k).join()];});
  ok(rv[0]===rv[1]&&!rv[0].split(',').some(k=>rv[2].split(',').includes(k)),'where rivals are on the road does not change with the date');
  const roll=await p.evaluate(()=>{S.cond=Object.assign({},S.cond,{date:'2026-12-29'});Object.assign(S.ui.tp,{from:'snowpoint-city',to:'battle-resort-fight-area',pace:'steady'});edit('cd','conditions','trip',clTripFromPlan());clRollDay();const t=clTrip();return {done:t.done,prog:t.log[0].prog};});
  ok(roll.done&&/Arrived at Battle Resort Fight Area/.test(roll.prog),'rolling the day takes the party to the Fight Area');
  const html=await p.evaluate(()=>{S.cond=Object.assign({},S.cond,{date:'2026-12-20'});return trPanel().s;});
  ok(/next sails 28 December 2026/.test(html)&&/8 days waiting for a boat/.test(html),'the planner says when the boat next sails');
  await p.evaluate(()=>{S.cond=Object.assign({},S.cond,{date:'2026-07-12',trip:null});render();});await p.waitForTimeout(500);
  const bp=await p.evaluate(()=>document.getElementById('calboats').innerText);
  ok(/Winter boats to the Halfway Cup/i.test(bp)&&/Icebreaker Winter Bell/.test(bp)&&/Amaranth Queen/.test(bp)&&(bp.match(/Next sails Mon 28 December/g)||[]).length===2,'the calendar page lists both winter boats with their next sailing, even in July');
  ok(/Halcyon/.test(bp)&&/Sails today/.test(bp),'and the year-round boats');
  const pick=async d=>{await p.evaluate(d=>{const c=document.createElement('button');c.dataset.act='cl_sel';c.dataset.v=d;c.hidden=true;document.body.appendChild(c);c.click();c.remove();},d);await p.waitForTimeout(300);
    return p.evaluate(()=>[...document.querySelectorAll('#calboats li')].filter(x=>/Badge Ferry/.test(x.innerText)).map(x=>x.querySelector('.pill').innerText).join('|')+' # '+document.querySelector('#calboats .ph').innerText);};
  const alt=[];for(const d of ['2026-07-12','2026-07-13','2026-07-14','2026-07-15'])alt.push(await pick(d));
  ok(/^Sails today\|Sails today/.test(alt[0])&&/^Next sails Tue 14 July\|Next sails Tue 14 July/.test(alt[1])&&/^Sails this day/.test(alt[2])&&/^Next sails Thu 16 July/.test(alt[3])&&/Picked day, Mon 13 July/.test(alt[1]),'the panel follows the picked day: the alternate-day ferry sails every other day');
  ok(!errs.length,'no page errors: '+errs.join(' | '));
  await b.close();
  if(fails){console.log(fails+' FAILED');process.exit(1);}
})();
