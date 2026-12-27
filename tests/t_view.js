/* The contest stage view (Update 115): the backdrop of the hall, who has the spotlight, the judges' Voltage, the crowd, the curtain and
   backdrop controls, hiding it, the player's view, the stage window, and that only the first of the GM's pages scores an appeal. */
const fs=require('fs');const path=require('path');
const {open,data,ROOT}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||400);
const phb=data.moves.filter(m=>m.ph).map(m=>m.n);
const mv=i=>({name:phb[i],freq:'At-Will',kind:'Physical',range:'Melee',type:'Water',dice:'2d6',text:'',used:0});
const npc=(n,sp)=>({k:'npc',name:n,mons:[{sp,name:sp,ty:['Normal'],mv:[{n:phb[6],t:'Normal'}]}],hp:0,sh:0,spent:{},lastMv:[],spd:5});
const contest=o=>Object.assign({v:2,on:true,id:'c1',hall:'solaceon',name:'Solaceon Contest',type:'Tough',var:{},stage:'intro',round:0,rt:'',
  judges:[{n:'Linnea',k:'vasco',r:'',v:0},{n:'Mr. Sukizo',k:'',r:'',v:3},{n:'Someone New',k:'',r:'',v:5,el:true}],
  ents:{p_u1:{k:'pc',u:'u1',name:'Mira',mons:[{pid:'p1',name:''}],hp:0,spent:{},lastMv:[]},n_a:npc('Saffi','Ponyta'),n_b:npc('Rory','Shinx'),n_c:npc('Mai','Teddiursa'),n_d:npc('Lena <b>','Makuhita')},
  eord:['p_u1','n_a','n_b','n_c','n_d'],order:[],so:0,vol:{},done:[],cur:'',log:[],ready:{},scr:0,gl:{},aw:null,rec:0,at:1,pre:[],pi:0,pr:{},sk:{},tw:{},pairs:[],rsd:{},crowd:0,cfav:''},o||{});
const seedFn=o=>S=>{
  S['trainers/u1/pokemon/p1'].moves=[mv(1),mv(0),mv(6)];
  S['meta/contest']=contest(o);
  S['gm/contest']={goals:[[{k:'hp',t:''}],[{k:'one',t:''}],[{k:'cnt',t:''}]],ov:{},ncs:{}};
  return S;};
const live=p=>p.evaluate(()=>{S.ui.ct.v='live';render();});
const V=p=>p.evaluate(()=>{const s=document.querySelector('.csvs');if(!s)return null;const q=x=>[...s.querySelectorAll(x)];return {hall:s.dataset.hall,crowd:+s.dataset.crowd,label:s.getAttribute('aria-label'),
  sign:(q('.csvsign')[0]||{}).innerText||'',on:q('.csvmon.on').length,mons:q('.csvmon').length,tags:q('.csvtag').map(x=>x.textContent),pop:(q('.csvpop')[0]||{}).textContent||'',say:(q('.csvsay')[0]||{}).textContent||'',
  cur:q('.csvcur').length,conf:q('.csvconf').length,src:q('.csvstage img')[0].getAttribute('src'),loaded:q('.csvstage img,.csvcrowd img').every(i=>i.complete&&i.naturalWidth>0),plates:q('.csvplate b').map(x=>x.textContent)};});
(async()=>{
  const halls=await (async()=>{
    const {b,p,errs}=await open({admin:true,uid:'u1',tab:'contest',seedFn:seedFn()});
    await live(p);await W(p,800);
    const halls=await p.evaluate(()=>({halls:Object.keys(CSV_HALLS),map:CT_HALLS.map(x=>x[0])}));
    ok(halls.map.every(k=>halls.halls.includes(k)),'every contest hall on the map has a backdrop');
    ok(halls.halls.every(k=>fs.existsSync(path.join(ROOT,'art/contest/stage-'+k+'.svg')))&&[0,1,2,3].every(i=>fs.existsSync(path.join(ROOT,'art/contest/crowd-'+i+'.svg'))),'every backdrop and crowd picture is in art/contest');
    let v=await V(p);
    ok(v&&v.hall==='solaceon'&&v.loaded&&/Introductions/.test(v.sign)&&v.mons===5&&v.on===0,'introductions: the hall’s own stage, everyone on it, nobody in the spotlight');
    ok(v.tags.includes('Lena <b>')&&v.plates.join()==='Linnea,Mr. Sukizo,Someone New','names are shown as typed, on the stage and on the judges’ table');
    ok(/Linnea: Voltage 0 of 5/.test(v.label)&&/Someone New: Voltage 5 of 5/.test(v.label),'the picture says each judge’s Voltage in words');

    // an appeal: spotlight, then the result stays until the next call
    await click(p,{act:'cs_start'});await W(p);
    ok((await V(p)).sign==='Who steps up next?','between appeals the sign asks who steps up');
    await click(p,{act:'cs_now',e:'p_u1'});await W(p);
    v=await V(p);ok(v.on===1&&/Now appealing: Mira & Gyarados/.test(v.sign)&&v.tags.length===4,'the one appealing has the spotlight; the other four wait at the sides');
    await p.evaluate(n=>{S.ui.csa={e:'p_u1',j:'2',m0:n,m1:'',tf:'0',any:'',st:'',real:false,sum:''};},phb[1]);
    await click(p,{act:'cs_go',e:'p_u1'});await W(p);
    v=await V(p);const last=await p.evaluate(()=>{const l=S.contest.log;return l[l.length-1];});
    ok(v.on===1&&v.pop==='♥ +'+last.tot&&!!v.say,'after the appeal they keep the spotlight with the Heart Points they won, and the judge says something');
    await click(p,{act:'cs_now',e:'n_a'});await W(p,300);
    ok((await V(p)).pop!=='','the next call still plays the last result for a moment');
    await W(p,4300);v=await V(p);
    ok(v.pop===''&&/Saffi/.test(v.sign)&&v.crowd===1,'then it clears by itself and the crowd watches the next one');

    // curtain and backdrop; undoing an appeal leaves both alone
    await click(p,{act:'csv_cur'});await W(p);v=await V(p);
    ok(v.cur===1&&v.mons===0&&/curtain is closed/.test(v.label),'the GM closes the curtain and nobody shows');
    await p.selectOption('[data-csx="vstg"]','festival');await W(p);
    ok((await V(p)).src.includes('stage-festival.svg'),'the GM swaps the backdrop');
    await click(p,{act:'cs_undo'});await W(p);
    v=await V(p);ok(v.cur===1&&v.hall==='festival','Undo takes back the contest, not the curtain or backdrop');
    await click(p,{act:'csv_cur'});await W(p);await p.selectOption('[data-csx="vstg"]','');await W(p);
    v=await V(p);ok(v.cur===0&&v.hall==='solaceon','and both go back');

    // hidden on this device only
    await click(p,{act:'csv_show',v:'0'});await W(p);
    ok(!(await V(p))&&/Show the stage view/.test(await p.evaluate(()=>document.getElementById('main').innerText)),'it can be hidden, with a button to bring it back');
    await click(p,{act:'csv_show',v:'1'});await W(p);
    ok(!errs.length,'no page errors as the GM '+errs.join('; '));
    await b.close();return halls.halls;
  })();

  // a player, on a phone
  {
    const {b,p,errs}=await open({uid:'u1',tab:'contest',w:390,h:844,seedFn:seedFn({stage:'awards',round:5,aw:{J:[],X:[],stars:{p_u1:2,n_a:2,n_b:0,n_c:0,n_d:0},rank:['p_u1','n_a','n_b','n_c','n_d']}})});
    await live(p);await W(p,800);
    const v=await V(p);
    ok(v.on===2&&/Winners: Mira and Saffi/.test(v.sign)&&v.conf===1&&v.crowd===3,'a tie at the awards lights both winners under confetti');
    const m=await p.evaluate(()=>({cur:!!document.querySelector('[data-act="csv_cur"],[data-csx="vstg"]'),wide:document.documentElement.scrollWidth>innerWidth+1,fs:Math.min(...[...document.querySelectorAll('.csvplate b,.csvtag')].map(x=>parseFloat(getComputedStyle(x).fontSize)))}));
    ok(!m.cur&&!m.wide&&m.fs>=9,'a player has no curtain or backdrop controls; on a phone it fits and the names stay legible');
    ok(!errs.length,'no page errors as a player '+errs.join('; '));
    await b.close();
  }

  // the stage window, open on the GM's second screen while a player's appeal comes in
  {
    const ap={id:'c1',r:1,e:'p_u1',j:0,m0:phb[1],m1:'',tf:0,any:'',st:0,sum:'',at:5};
    const seed2=S=>{seedFn({stage:'appeal',round:1,cur:'p_u1'})(S);S['trainers/u1'].ctap=ap;return S;};
    const {b,p,errs}=await open({admin:true,uid:'u1',tab:'contest',seedFn:seed2});
    ok(await p.evaluate(()=>S.contest.log.length===1),'the GM’s own page scores a player’s appeal');
    const url=p.url();
    await p.goto('about:blank');await p.goto(url+'#stagewin');await W(p,2500);
    const r=await p.evaluate(()=>{const s=document.querySelector('.csvwin .csvs');const a=s&&s.getBoundingClientRect();return {ok:!!s,in:a&&a.width<=innerWidth+1&&a.height<=innerHeight+1,strip:!!s&&s.querySelector('.csvstrip').offsetHeight>0,log:S.contest.log.length,mode:S.mapWin,ctl:!!document.querySelector('.csvwin [data-act^="cs"],.csvwin [data-csx]')};});
    ok(r.ok&&r.mode==='s'&&r.in&&r.strip&&!r.ctl,'the stage window shows the whole picture and the scores, with no contest controls');
    ok(r.log===0,'and it never scores an appeal itself, so nothing is counted twice');
    ok(!errs.length,'no page errors in the stage window '+errs.join('; '));
    await b.close();
  }
  console.log(fails?fails+' FAILED':'done');process.exit(fails?1:0);
})();
