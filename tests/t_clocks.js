/* Faction clocks on the GM Desk (Update 81): the five campaign factions show until the GM changes something; rolling,
   foiling, helping, advancing and rewinding by hand, editing, adding, removing and undo; all of it stays in gm/dash. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||800);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const txt=p=>p.evaluate(()=>document.getElementById('main').innerText);
const die=(p,k)=>p.evaluate(k=>(facList().find(c=>c.k===k)||{}).i,k);
(async()=>{
  let {b,p,errs}=await open({admin:true,uid:'u1',tab:'gm'});
  await W(p,2500);
  let t=await txt(p);
  ok(/Faction clocks/.test(t)&&/Poketch Co\./.test(t)&&/Bottle Cap Circuit/.test(t)&&/Lake trio/.test(t)&&!/International Police/.test(t),'the GM Desk shows the faction clocks');
  ok(await p.locator('.fcl').count()===5,'five factions to start');
  ok(await die(p,'pk')===0&&await die(p,'pr')===2&&await die(p,'bc')===1,'starting dice: Poketch d20, Purple Rockets d10, Bottle Caps d12');
  ok(!(await get(p,'gm/dash')||{}).fc,'nothing is saved until the GM changes something');
  // advance and rewind by hand
  await click(p,{act:'fac_down',k:'bc'});await W(p);
  ok(await die(p,'bc')===2,'Advance moves the Bottle Caps to d10');
  let dash=await get(p,'gm/dash');
  ok(dash.fc&&dash.fc.list.length===5&&dash.fc.list.find(c=>c.k==='bc').i===2,'the first change saves all five to gm/dash');
  ok(/Advanced by hand → d10/.test(dash.fclog[0].x),'and logs it');
  await click(p,{act:'fac_up',k:'bc'});await W(p);
  ok(await die(p,'bc')===1,'Rewind takes it back to d12');
  await click(p,{act:'fac_foil',k:'bc'});await W(p);
  ok(await die(p,'bc')===0,'Foiled moves it up to d20');
  // the rules, with fixed dice
  const rules=await p.evaluate(()=>{
    const go=(rule,i,rolls)=>{const st={rule},c=facClean(Object.assign({},FAC_SEED[0],{i})),out=[];const q=rolls.slice();facRoll(st,c,'',(c,x)=>out.push(x),()=>q.shift());return[c.i,out[0]];};
    return{top:go('confirm',1,[12]),near:go('confirm',1,[1,5]),set:go('confirm',1,[1,1]),every:go('every',1,[1]),none:go('none',1,[1]),trouble:go('confirm',0,[1,1]),mid:go('confirm',2,[4])};
  });
  ok(rules.top[0]===2&&/→ d10/.test(rules.top[1]),'the top number steps it down');
  ok(rules.near[0]===1&&/Near miss/.test(rules.near[1]),'a 1 not confirmed is a near miss');
  ok(rules.set[0]===0,'a confirmed 1 steps it up');
  ok(rules.every[0]===0&&rules.none[0]===1,'the other two rules for a 1');
  ok(rules.trouble[0]===0&&/Trouble/.test(rules.trouble[1]),'a confirmed 1 at d20 runs the Trouble');
  ok(rules.mid[0]===2&&/No change/.test(rules.mid[1]),'anything else changes nothing');
  // roll all
  await click(p,{act:'fac_all'});await W(p);
  dash=await get(p,'gm/dash');
  ok(dash.fc.ses===1&&dash.fclog.filter(e=>/After session 1/.test(e.x)).length===5,'Roll all after session rolls all five and counts the session');
  await click(p,{act:'fac_twice',k:'lt'});await W(p);
  ok((await get(p,'gm/dash')).fclog.slice(0,2).every(e=>/Helped/.test(e.x)),'Helped rolls twice');
  // edit
  await click(p,{act:'fac_edit',k:'lg'});await W(p);
  ok(await p.locator('input[data-u="facl.b0"]').count()===1,'Edit opens the beats and signs');
  await p.evaluate(()=>Object.assign(S.ui.facl,{n:'The League',i:'4',g:'The Charter'}));
  await click(p,{act:'fac_esave',k:'lg'});await W(p);
  const lg=(await get(p,'gm/dash')).fc.list.find(c=>c.k==='lg');
  ok(lg.n==='The League'&&lg.i===4&&lg.g==='The Charter'&&lg.b[1].length>5,'Edit renames, sets the die and keeps the beats');
  // add and remove
  await p.evaluate(()=>Object.assign(S.ui.facl,{an:'Team Vesper',as:'vil',ai:'2'}));
  await click(p,{act:'fac_add'});await W(p);
  let L=(await get(p,'gm/dash')).fc.list;
  const tv=L.find(c=>c.n==='Team Vesper');
  ok(L.length===6&&tv&&tv.i===2&&tv.side==='vil','Add a faction puts Team Vesper on at d10');
  await click(p,{act:'fac_del',k:tv.k});await W(p,200);
  ok((await get(p,'gm/dash')).fc.list.length===6&&/Press again/.test(await txt(p)),'Remove asks for a second press');
  await click(p,{act:'fac_del',k:tv.k});await W(p);
  ok((await get(p,'gm/dash')).fc.list.length===5,'and then removes it');
  await click(p,{act:'fac_undo'});await W(p);
  ok((await get(p,'gm/dash')).fc.list.length===6,'Undo brings it back');
  // the rule select
  await p.selectOption('select[data-facrule]','every');await W(p);
  ok((await get(p,'gm/dash')).fc.rule==='every','the rule for a 1 is saved');
  // a goal reached
  await p.evaluate(()=>{});
  for(let n=0;n<7;n++){await click(p,{act:'fac_down',k:'pk'});await W(p,150);}
  t=await txt(p);
  ok(await die(p,'pk')===6&&/Goal reached/.test(t)&&/New goal/.test(t),'a faction that reaches its goal offers a new goal');
  ok(!errs.length,'no page errors (GM) '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  /* a table that saved the pre-Decuma seven gets the switch button */
  const OLD={fc:{rule:'confirm',ses:3,list:[{k:'pr',n:'Purple Rockets',side:'vil',g:'Build the Ark',i:2,b:['a','b','c','d','e','f'],sg:[],t:''},{k:'ip',n:'International Police',side:'ally',g:'Keep the desk',i:0,b:[],sg:[],t:''},{k:'lg',n:'Pokémon League',side:'neu',g:'The Unified Charter',i:1,b:[],sg:[],t:''}]},fclog:[]};
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'gm',seedFn:S=>{S['gm/dash']=JSON.parse(JSON.stringify(OLD));return S;}}));
  await W(p,2500);
  t=await txt(p);
  ok(/pre-Decuma factions/.test(t)&&await p.locator('.fcl').count()===3,'old saved factions show with a switch button');
  await click(p,{act:'fac_swap'});await W(p);
  dash=await get(p,'gm/dash');
  ok(dash.fc.list.length===5&&dash.fc.list.map(c=>c.k).join()==='pk,pr,bc,lg,lt'&&dash.fc.ses===3,'Switch puts the five new factions in and keeps the session count');
  ok(/Switched to the new factions\. Before: Purple Rockets d10, International Police d20, Pokémon League d12/.test(dash.fclog[0].x),'and logs the old dice');
  ok(!/pre-Decuma factions/.test(await txt(p)),'the switch button goes away');
  await click(p,{act:'fac_undo'});await W(p);
  ok((await get(p,'gm/dash')).fc.list.length===3,'Undo brings the old ones back');
  ok(!errs.length,'no page errors (switch) '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  /* a player never gets the panel */
  ({b,p,errs}=await open({admin:false,uid:'u2',tab:'gm'}));
  await W(p,2000);
  ok(!/Faction clocks/.test(await txt(p))&&!(await p.evaluate(()=>facDesk().s||String(facDesk()))),'players never see the clocks');
  ok(!errs.length,'no page errors (player) '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0);
})().catch(e=>{console.log('Error: '+e.stack);process.exit(1);});
