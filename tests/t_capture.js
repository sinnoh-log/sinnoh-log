/* Update 89: a caught wild Pokémon gets a rolled nature (d20, GM Guide table) and sex (evens/odds) when the GM left them blank */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();},a);
const upd=(p,path,o)=>p.evaluate(([a,b])=>window.__db.doc(a).set(b,{merge:true}),[path,o]);
const get=(p,path)=>p.evaluate(a=>window.__store.get(a),path);
const mon=(sp,x)=>Object.assign({sp,nick:'',ty:['Normal',''],sz:'Small',wt:'Light',hp:{cur:10,max:20},base:{atk:3,def:3,spa:3,spd:5,spe:3},mv:[],ps:[],notes:'',sh:{},stages:{atk:0,def:0,spa:0,spd:0,spe:0},bonus:{atk:0,def:0,spa:0,spd:0,spe:0}},x||{});
(async()=>{
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'battle'});
  // the roller on its own, with fixed dice
  const r=await p.evaluate(()=>{
    const a={sp:'Starly'};const ta=capRoll(a,()=>7);
    const b2={sp:'Starly'};capRoll(b2,()=>20);
    const c={sp:'Bronzor'};const tc=capRoll(c,()=>4);
    const d={sp:'Alolan Ninetales'};capRoll(d,()=>3);
    const e={sp:'Chansey',up:'def',down:'atk',natureName:'Bold',gender:'Male'};const te=capRoll(e,()=>1);
    const f={sp:'Combee',gender:'Female'};capRoll(f,()=>13);
    return {a,ta,b2,c,tc,d,e,te,f,n:CAP_NATURES.length};
  });
  ok(r.n===20,'20 natures on the d20 table');
  ok(r.a.natureName==='Impish'&&r.a.up==='def'&&r.a.down==='spa'&&r.a.gender==='Male','d20 7: Impish, odd is male');
  ok(/d20 = 7\): Impish/.test(r.ta)&&/odd/.test(r.ta),'the note says what was rolled ('+r.ta.trim()+')');
  ok(r.b2.natureName==='Careful'&&r.b2.up==='spd'&&r.b2.down==='spa'&&r.b2.gender==='Female','d20 20: Careful, even is female');
  ok(r.c.gender==='Genderless'&&/always/.test(r.tc),'Bronzor is always genderless');
  ok(r.d.natureName==='Adamant'&&r.d.gender==='Male','regional name still rolls');
  ok(r.e.natureName==='Bold'&&r.e.gender==='Male'&&r.te==='','what the GM set is kept, nothing rolled');
  ok(r.f.natureName==='Modest'&&r.f.gender==='Female','set sex kept, blank nature rolled');
  // through Give to trainer
  const caught=()=>p.evaluate(()=>{const o={};window.__store.forEach((v,k)=>{if(/^trainers\/u1\/pokemon\//.test(k)&&v&&/Caught in the wild/.test(v.caught||''))o[k.split('/').pop()]=v;});return o;});
  await upd(p,'gm/battle',{foes:{c9:mon('Starly')}});await upd(p,'meta/battle',{c:{c9:{s:'f'}},order:['c9']});await p.waitForTimeout(700);
  let before=Object.keys(await caught());
  await click(p,{act:'b_give',cid:'c9'});await p.waitForTimeout(800);
  let all=await caught(),pid=Object.keys(all).find(k=>!before.includes(k)),m=pid&&all[pid];
  ok(!!m&&!!m.natureName&&!!m.up&&!!m.down&&m.up!==m.down,'caught Starly has a rolled nature ('+(m&&m.natureName)+')');
  ok(!!m&&(m.gender==='Male'||m.gender==='Female'),'caught Starly has a rolled sex ('+(m&&m.gender)+')');
  const gl=pid?await get(p,'gm/loy_'+pid):null;
  ok(!!gl&&/^Capture note: Nature rolled \(d20 = \d+\)/.test(gl.note||'')&&/Sex rolled/.test(gl.note||''),'rolls saved in the GM private notes');
  const st=await p.evaluate(()=>(document.getElementById('savestate')||{}).textContent||'');
  ok(/Nature rolled/.test(st),'status line shows the rolls');
  await upd(p,'gm/battle',{foes:{c8:mon('Starly',{up:'spe',down:'atk',natureName:'Timid',gender:'Female'})}});await upd(p,'meta/battle',{c:{c8:{s:'f'}},order:['c8']});await p.waitForTimeout(700);
  before=Object.keys(await caught());
  await click(p,{act:'b_give',cid:'c8'});await p.waitForTimeout(800);
  all=await caught();pid=Object.keys(all).find(k=>!before.includes(k));m=pid&&all[pid];
  ok(!!m&&m.natureName==='Timid'&&m.up==='spe'&&m.down==='atk'&&m.gender==='Female','a foe the GM set keeps its nature and sex');
  const gl2=pid?await get(p,'gm/loy_'+pid):null;
  ok(!gl2||!/rolled/.test(gl2.note||''),'nothing rolled, nothing noted');
  ok(errs.length===0,'no page errors ('+errs.slice(0,3).join(' | ')+')');
  await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');
})();
