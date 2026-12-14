/* The in-world social feed (Update 91): hidden from players until the GM switches it on, GM drafts and publishing,
   heat-driven numbers that grow with the calendar, players' likes and reposts, players' posts waiting for the GM's OK,
   and the GM's notes never reaching a player. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const click=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');Object.entries(a).forEach(([k,v])=>b.dataset[k]=v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();},a);
const W=(p,n)=>p.waitForTimeout(n||500);
const get=(p,path)=>p.evaluate(a=>{const v=window.__store.get(a);return v==null?v:JSON.parse(JSON.stringify(v));},path);
const txt=p=>p.evaluate(()=>document.getElementById('main').innerText);
const navHas=(p,s)=>p.evaluate(s=>[...document.querySelectorAll('.nv')].some(x=>x.textContent.includes(s)),s);
(async()=>{
  /* ----- hidden: a player has no Feed ----- */
  let {b,p,errs}=await open({admin:false,uid:'u1',tab:'feed'});
  await W(p,1200);
  ok(!(await navHas(p,'Chatter')),'a player has no feed in the menu while it is hidden');
  ok(/nothing here yet/i.test(await txt(p)),'opening it anyway shows nothing');
  await b.close();

  /* ----- the GM writes a draft, a live post with a clip, and switches the feed on ----- */
  const seedFn=S=>{S['meta/conditions']={date:'2026-07-12'};return S;};
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'feed',seedFn}));
  await W(p,1200);
  ok(await navHas(p,'Chatter'),'the GM always has the feed in the menu');
  let t=await txt(p);
  ok(/Hidden from players/.test(t),'it starts hidden from players');
  await click(p,{act:'sn_anew'});await W(p,300);
  await p.evaluate(()=>Object.assign(S.ui.sna,{n:'Jubilife TV News',h:'JubilifeTV',v:true,kind:'news',bio:'Sinnoh first.'}));
  await click(p,{act:'sn_asave'});await W(p,900);
  let g=await get(p,'gm/feed');
  const tv=(g.acc||[]).find(a=>a.h==='JubilifeTV');
  ok(tv&&tv.v&&tv.kind==='news','an account is saved to gm/feed');
  await click(p,{act:'sn_new',a:tv.k});await W(p,300);
  await p.evaluate(()=>Object.assign(S.ui.sne,{x:'BREAKING: smoke over the #Solaceon Day Care',heat:'viral',cl:true,len:'0:42',cd:'A Ditto bolts out of the smoke',gm:'Publish after the raid'}));
  await click(p,{act:'sn_save',v:'live'});await W(p,500);
  await click(p,{act:'sn_new',a:tv.k});await W(p,300);
  await p.evaluate(()=>Object.assign(S.ui.sne,{x:'SECRET draft about the Ditto COO',heat:'hot'}));
  await click(p,{act:'sn_save'});await W(p,900);
  g=await get(p,'gm/feed');
  const live=g.posts.find(x=>x.st==='live'),dr=g.posts.find(x=>x.st==='draft');
  ok(live&&live.at==='2026-07-12'&&live.cl&&live.cl.len==='0:42','publishing dates the post from the calendar and keeps the clip');
  ok(dr&&!dr.at,'a draft has no date until it is published');
  let pub=await get(p,'meta/feed');
  ok(!pub||!pub.on&&!(pub.posts||[]).length,'while hidden, nothing goes to the table copy');
  await click(p,{act:'sn_on'});await W(p,700);
  pub=await get(p,'meta/feed');
  ok(pub&&pub.on&&pub.posts.length===1&&pub.posts[0].x.includes('BREAKING'),'switching it on publishes only the live post');
  ok(!JSON.stringify(pub).includes('Publish after the raid')&&!JSON.stringify(pub).includes('SECRET'),'GM notes and drafts never reach the table copy');
  const c1=await p.evaluate(k=>snCounts(snPosts().find(x=>x.k===k),0).l,live.k);
  ok(c1>=150000*0.5,'a viral post has a viral number of likes on day one ('+c1+')');
  t=await txt(p);
  ok(/Trending in Sinnoh/.test(t)&&/#Solaceon/.test(t),'its hashtag is trending');
  ok(!errs.length,'no page errors (GM) '+JSON.stringify(errs.slice(0,2)));
  const store=await p.evaluate(()=>{const o={};window.__store.forEach((v,k)=>{o[k]=v;});return o;});
  await b.close();

  /* ----- the player sees it, likes it, posts something ----- */
  ({b,p,errs}=await open({admin:false,uid:'u2',tab:'feed',seedFn:S=>Object.assign(S,store,{'meta/conditions':{date:'2026-07-14'}})}));
  await W(p,1200);
  ok(await navHas(p,'Chatter'),'once on, the player has the feed in the menu');
  t=await txt(p);
  ok(/BREAKING/.test(t)&&/0:42/.test(t)&&!/SECRET/.test(t),'the player sees the live post and its clip, not the draft');
  ok(await p.evaluate(()=>!S.feedGm||!S.feedGm.posts),'the GM data never reaches a player');
  const later=await p.evaluate(k=>snCounts(snPosts().find(x=>x.k===k),0).l,live.k);
  ok(later>c1,'two days later it has more likes ('+later+' > '+c1+')');
  await click(p,{act:'sn_lk',k:live.k});await W(p,900);
  const tr=await get(p,'trainers/u2');
  ok(tr.sn&&tr.sn.lk&&tr.sn.lk[live.k],'a like is saved on the player’s own sheet');
  await p.evaluate(()=>{S.ui.sn.x='I was THERE. #Solaceon';});
  await click(p,{act:'sn_send'});await W(p,900);
  const sub=(await get(p,'trainers/u2')).sn.sub;
  ok(sub.length===1&&sub[0].st==='','the post waits for the GM');
  t=await txt(p);
  ok(/Waiting for the GM/.test(t),'the player sees it is waiting');
  ok(!errs.length,'no page errors (player) '+JSON.stringify(errs.slice(0,2)));
  const store2=await p.evaluate(()=>{const o={};window.__store.forEach((v,k)=>{o[k]=v;});return o;});
  await b.close();

  /* ----- the GM approves it ----- */
  ({b,p,errs}=await open({admin:true,uid:'u1',tab:'feed',seedFn:S=>Object.assign(S,store2)}));
  await W(p,1200);
  ok(/1/.test(await p.evaluate(()=>[...document.querySelectorAll('.nv')].find(x=>x.textContent.includes('Chatter')).textContent)),'the menu counts one post waiting');
  await click(p,{act:'sn_v',v:'wait'});await W(p,300);
  ok(/I was THERE/.test(await txt(p)),'it is listed under Waiting for you');
  await click(p,{act:'sn_ok',uid:'u2',k:sub[0].k});await W(p,800);
  g=await get(p,'gm/feed');pub=await get(p,'meta/feed');
  const mine=g.posts.find(x=>x.src==='u2|'+sub[0].k);
  ok(mine&&mine.st==='live'&&pub.posts.some(x=>x.k===mine.k),'approving posts it for everyone, from the player’s account');
  ok((await get(p,'trainers/u2')).sn.sub[0].st==='ok','the player’s copy is marked approved');
  ok(!errs.length,'no page errors (approve) '+JSON.stringify(errs.slice(0,2)));
  await b.close();

  console.log(fails?fails+' FAILED':'all passed');
  process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL crashed: '+e.message);process.exit(1);});
