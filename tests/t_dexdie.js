/* Update 109: a Pokédex entry shows the species' Monster die, for players and the GM, and nothing when the handbook has none. */
const {open}=require('./lib.js');
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(c||x===undefined?'':' '+JSON.stringify(x)));};
const rec=(n,o)=>Object.assign({n,ty:['Electric'],sz:'Small',wt:'Medium',hp:40,at:10,df:5,sa:6,sd:5,sp:6,mv:[],ps:[],sk:[]},o);
(async()=>{
  const seedFn=S=>{
    S['trainers/u1'].dx={n404:2,n144:2,n50:2};S['trainers/u1'].dxv=2;
    S['meta/pta_idx']={v:6,t:1,j:JSON.stringify(['Luxio','Articuno','Diglett','Diglett (Volcanic)'])};
    S['meta/pta_l']={v:1,j:JSON.stringify({luxio:rec('Luxio',{dm:'1d8'})})};
    S['meta/pta_a']={v:1,j:JSON.stringify({articuno:rec('Articuno',{ty:['Ice','Flying'],dm:null})})};
    S['meta/pta_d']={v:1,j:JSON.stringify({diglett:rec('Diglett',{ty:['Ground'],dm:'1d4'}),'diglettvolcanic':rec('Diglett (Volcanic)',{ty:['Ground','Steel'],dm:'1d6'})})};
    return S;};
  for(const admin of [false,true]){
    const {b,p,errs}=await open({admin,uid:'u1',tab:'dex',w:390,h:844,seedFn});
    const show=async id=>{await p.evaluate(i=>{S.ui.dx.sel=i;render();},id);await p.waitForTimeout(600);
      return p.evaluate(()=>[...document.querySelectorAll('.dxrec')].map(r=>r.innerText.replace(/\s+/g,' ')));};
    const who=admin?'GM':'player';
    let t=await show(404);
    ok(who+': Luxio shows its Monster die',t.length===1&&/Monster die d8/i.test(t[0]),t);
    ok(who+': no sideways scrolling on a phone',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(!admin){await p.locator('.dxrec').scrollIntoViewIfNeeded();await p.screenshot({path:__dirname+'/out/dexdie.png'});}
    t=await show(50);
    ok(who+': each form shows its own die',t.length===2&&/Monster die d4/i.test(t[0])&&/Monster die d6/i.test(t[1]),t);
    t=await show(144);
    ok(who+': an entry with no die leaves it out',t.length===1&&!/Monster die/i.test(t[0]),t);
    ok(who+': no page errors',!errs.length,errs);
    await b.close();
  }
  process.exit(bad?1:0);
})();
