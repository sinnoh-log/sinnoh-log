/* Update 107: the field guide link on a Pokédex entry. */
const {open,seed}=require('./lib.js');
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(c||x===undefined?'':' '+JSON.stringify(x)));};
(async()=>{
  const seedFn=S=>{S['trainers/u1'].dx={n393:2,n25:1};S['trainers/u1'].dxv=2;return S;};
  const {b,p,errs}=await open({tab:'dex',uid:'u1',w:390,h:844,seedFn});
  const show=async id=>{await p.evaluate(i=>{S.ui.dx.sel=i;render();},id);await p.waitForTimeout(400);
    return p.evaluate(()=>{const a=document.querySelector('.dxwop a');return a&&{href:a.href,t:a.textContent,target:a.target,rel:a.rel};});};
  const a=await show(393);
  ok('a caught species links to its own field guide page',a&&a.href==='https://theworldofpokemon.com/entryPages/entryPage_393.html'&&/Piplup/.test(a.t),a);
  ok('the link opens in a new tab',a&&a.target==='_blank'&&/noopener/.test(a.rel),a);
  ok('the page does not scroll sideways on a phone',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.locator('.dxwop').scrollIntoViewIfNeeded();
  await p.screenshot({path:__dirname+'/out/dexguide.png'});
  await p.evaluate(()=>{S.megaOk=Object.assign({},S.megaOk,{dx_lock:true});});
  ok('a caught species keeps its link when the Pokédex is locked',!!(await show(393)));
  ok('a species only seen has no link when it is locked',!(await show(25)));
  ok('no page errors',!errs.length,errs);
  await b.close();process.exit(bad?1:0);
})().catch(e=>{console.log('FAILED '+e.stack);process.exit(1);});
