/* Update 93: the egg card's −1 day / +1 day buttons always move the count and the bar, also when the calendar has no date
   (an egg with a due day used to change that day while the card kept showing its hatch time), when the egg is already
   overdue, and when it was given before the calendar had a date. The player's copy follows. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||500);
const card=p=>p.evaluate(()=>{const a=document.querySelector('[data-egg]');const m=a.innerText.match(/(\d+) days? to go|Ready to hatch/);
  return {w:parseInt(a.querySelector('.eggbar i').style.width,10),left:m?(m[1]?+m[1]:0):null};});
const btn=(p,d)=>p.locator('[data-act="eg_day"][data-d="'+d+'"]').first().click();
const setEgg=(p,o)=>p.evaluate(o=>{const e=Object.assign({},S.dashGm.eggs[0],o);Object.keys(o).forEach(k=>{if(o[k]===undefined)delete e[k];});edit('gd','dash','eggs',[e]);render();},o);
(async()=>{
  const seedFn=S=>{S['meta/conditions']={date:'2026-07-11',t:'day',x:'clear',s:'summer'};return S;};
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'gm',seedFn});
  await W(p,2500);
  await p.evaluate(()=>eggAdd({uid:'u1',sp:'Buneary',days:'5',show:true}));await W(p,600);
  await p.evaluate(()=>{S.viewUid='u1';setTab('pokemon');});await W(p,600);
  let c=await card(p);
  ok(c.left===5&&c.w===0,'a new 5-day egg shows 5 days and an empty bar');
  await btn(p,-1);await W(p,700);c=await card(p);
  ok(c.left===4&&c.w===20,'−1 day: 4 days to go, bar at 20% ('+JSON.stringify(c)+')');
  await btn(p,1);await btn(p,1);await W(p,700);c=await card(p);
  ok(c.left===6&&c.w===0,'+1 day twice: 6 days to go, past the hatch time, so the bar is empty ('+JSON.stringify(c)+')');
  // overdue: the calendar has moved well past the due day
  await setEgg(p,{due:'2026-07-01',at:'2026-06-26',days:5});await W(p,500);
  c=await card(p);ok(c.left===0&&c.w===100,'an overdue egg is ready, full bar');
  await btn(p,1);await W(p,700);c=await card(p);
  ok(c.left===1&&c.w<100,'+1 day on an overdue egg puts it 1 day away ('+JSON.stringify(c)+')');
  // the calendar has no date, but the egg has a due day
  await p.evaluate(()=>{S.cond=Object.assign({},S.cond,{date:''});render();});await W(p,400);
  await setEgg(p,{due:'2026-07-16',at:'2026-07-11',days:5,left:undefined});await W(p,500);
  c=await card(p);ok(c.left===5,'no calendar date: the card shows the hatch time');
  await btn(p,-1);await W(p,700);c=await card(p);
  ok(c.left===4&&c.w===20,'no calendar date: −1 day changes the count and the bar ('+JSON.stringify(c)+')');
  const e=await p.evaluate(()=>S.dashGm.eggs[0]);
  ok(e.due==='2026-07-15'&&e.left===4,'and its due day moves with it');
  await W(p,600);
  const pub=await p.evaluate(()=>JSON.parse(JSON.stringify(window.__store.get('meta/eggs'))));
  ok(pub&&pub.eggs[0].left===4,'the player’s copy carries the new count');
  // the calendar gets a date back: it counts from the due day again
  await p.evaluate(()=>{S.cond=Object.assign({},S.cond,{date:'2026-07-11'});render();});await W(p,400);
  c=await card(p);ok(c.left===4,'with the date back it counts from the due day');
  await btn(p,-1);await W(p,700);
  const e2=await p.evaluate(()=>S.dashGm.eggs[0]);c=await card(p);
  ok(c.left===3&&e2.due==='2026-07-14'&&!('left' in e2),'−1 day with a date sets the due day and drops the hand count');
  // given before the calendar had a date: no due day at all
  await setEgg(p,{due:'',at:'',days:5,left:undefined});await W(p,500);
  await btn(p,-1);await W(p,700);c=await card(p);
  ok(c.left===4&&c.w===20,'an egg given with no date starts counting from today after −1 day ('+JSON.stringify(c)+')');
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  /* the player sees the same count */
  ({b,p,errs}=await open({admin:false,uid:'u1',tab:'pokemon',seedFn:S=>{S['meta/eggs']={eggs:[{k:'x1',uid:'u1',due:'2026-07-16',days:5,left:2,at:'',ts:1,from:'',note:''}]};return S;}}));
  await W(p,2000);
  c=await card(p);ok(c.left===2&&c.w===60,'player with no calendar date: 2 days to go, bar at 60% ('+JSON.stringify(c)+')');
  ok(!errs.length,'no page errors (player)');
  await b.close();
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
