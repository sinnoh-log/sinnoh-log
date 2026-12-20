/* Update 94: the table copies (eggs, feed) must not be sent again just because the database hands their keys back in another
   order. With two GM windows open, each sorted copy one window got made the other publish again, back and forth, so the page
   kept "Saving…" and every save redrew the page, shutting open dropdowns. The fake database now returns keys sorted, like Firestore. */
const {open}=require('./lib');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const W=(p,n)=>p.waitForTimeout(n||500);
const sorted=o=>Array.isArray(o)?o.map(sorted):o&&typeof o==='object'?Object.keys(o).sort().reduce((a,k)=>(a[k]=sorted(o[k]),a),{}):o;
(async()=>{
  const seedFn=S=>{S['meta/conditions']={date:'2026-07-12'};S['gm/dash']={eggs:[{k:'e1',uid:'u1',sp:'Elekid',gender:'Female',days:10,due:'2026-07-21',from:'A gift from home',show:true}]};return S;};
  const {b,p,errs}=await open({admin:true,uid:'u1',tab:'pokemon',seedFn});
  await W(p,2500);
  ok(await p.evaluate(()=>Array.isArray((window.__store.get('meta/eggs')||{}).eggs)&&window.__store.get('meta/eggs').eggs.length===1),'the GM page publishes the egg to the table');
  /* another GM window saves the same copy: it comes back with its keys sorted */
  for(let i=0;i<3;i++){
    const n0=await p.evaluate(()=>window.__writes.length);
    const d=sorted(await p.evaluate(()=>JSON.parse(JSON.stringify(window.__store.get('meta/eggs')))));
    await p.evaluate(d=>window.__db.doc('meta/eggs').set(d),d);
    await W(p,1500);
    const w=await p.evaluate(n=>window.__writes.slice(n).map(x=>x[0]+' '+x[1]),n0);
    ok(w.length===1,'round '+(i+1)+': the same eggs in another key order are not sent again ('+JSON.stringify(w)+')');
  }
  ok(/Saved/.test(await p.evaluate(()=>document.getElementById('savestate').textContent)),'the save note settles on “Saved”');
  ok(!errs.length,'no page errors '+JSON.stringify(errs.slice(0,2)));
  await b.close();
  console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);
})();
