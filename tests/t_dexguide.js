/* Update 107: the field guide panel on a Pokédex entry. The site's files are replaced by made-up ones, so no test needs the site. */
const {open}=require('./lib.js');
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(c||x===undefined?'':' '+JSON.stringify(x)));};
const FILES={
  OverviewText:`var overviewResearchLink=[];overviewResearchLink[393]='393';overviewResearchLink[394]='393';overviewResearchLink[144]='';
    var overviewSN=[];overviewSN[393]='Testus birdus';overviewSN[394]='Wrongus slipus';overviewSN[144]='ARTICUNO';
    var overviewNickname=[];overviewNickname[393]='Testbird';
    var overviewHtType=[],overviewHtImp=[],overviewHtMet=[],overviewWtImp=[],overviewWtMet=[];
    overviewHtType[393]='Ht';overviewHtImp[393]='9′09″';overviewHtMet[393]='9.9';overviewWtImp[393]='88.8';overviewWtMet[393]='7.7';
    overviewHtType[144]='Ws';overviewHtImp[144]='5′05″';overviewHtMet[144]='5.5';overviewWtImp[144]='11';overviewWtMet[144]='4';
    function behaviorFormatter(n){return '<b>Test '+n+'</b> is calm. <font size=2><a href="x">(-1 / 0 / 1)</a></font><br><br>Second mood.';}`,
  pkmnDBEntry:`var overviewEntry=[];overviewEntry[393]='Test overview <i>one</i>.<br>Second <img src=x onerror="parent.HACK=1">part.';overviewEntry[394]='Next stage.';overviewEntry[144]='Bird text.';overviewEntry[25]='Secret text';
    try{parent.document.title='broken in'}catch(e){} try{parent.HACK=1}catch(e){}`,
  pkmnDBHabitat:`var overviewHabitat=[];overviewHabitat[393]='Test shore.';`,
  pkmnDBDiet:`var overviewDiet=[];overviewDiet[393]='Test diet.';overviewDiet[144]='ARTICUNO';`,
  pkmnDBCare:`var overviewCare=[];overviewCare[393]='Test care.';`,
  pkmnDBCaution:`var overviewCaution=[];overviewCaution[393]='Test caution.';`,
  pkmnDBNotes:`var overviewResearch=[];overviewResearch[393]='Test research.';overviewResearch[144]='ARTICUNO';`};
(async()=>{
  const seedFn=S=>{S['trainers/u1'].dx={n393:2,n25:1};S['trainers/u1'].dxv=2;return S;};
  const {b,p,errs}=await open({tab:'dex',uid:'u1',w:390,h:844,seedFn});
  let down=true;
  await p.context().route('https://theworldofpokemon.com/**',r=>down?r.abort():r.fulfill({contentType:'application/javascript',body:FILES[r.request().url().match(/(\w+)\.js/)[1]]}));
  const show=async id=>{await p.evaluate(i=>{S.ui.dx.sel=i;render();},id);await p.waitForTimeout(700);
    return p.evaluate(()=>{const s=document.querySelector('.dxguide');return s&&s.innerText;});};
  let t=await show(393);
  ok('when the site cannot be reached the panel says so and offers Retry',/could not be loaded/.test(t)&&/Retry/.test(t),t);
  down=false;await p.click('[data-act=dx_gretry]');await p.waitForTimeout(900);
  t=await show(393);
  ok('the overview and habitat show',/Test overview one\./.test(t)&&/Second part\./.test(t)&&/Test shore\./.test(t),t);
  ok('diet, care, caution and behavior show',['Test diet.','Test care.','Test caution.','Test 393 is calm.','Second mood.'].every(x=>t.includes(x))&&!/-1 \/ 0/.test(t),t);
  let hd=await p.evaluate(()=>document.querySelector('.dxinfo').innerText);
  ok('height, weight and the kind of Pokémon show by the name',/Height 9′09″ \(9\.9 m\) · Weight 88\.8 lbs \(7\.7 kg\)/.test(hd)&&/Testbird Pokémon/.test(hd),hd);
  ok('the Latin name and research notes show',/Testus birdus/.test(hd)&&/Research notes\s+Test research\./.test(t),[hd,t]);
  ok('there is no Game entry panel',!(await p.evaluate(()=>/Game entry/.test(document.getElementById('main').innerText))));
  ok('the author is credited with a link to the entry',await p.evaluate(()=>{const a=document.querySelector('.dxguide a');return a.href==='https://theworldofpokemon.com/entryPages/entryPage_393.html'&&/noopener/.test(a.rel);})&&!/permission/.test(t));
  ok('the site’s code cannot reach the page and its tags are dropped',await p.evaluate(()=>!window.HACK&&document.title!=='broken in'&&!document.querySelector('.dxguide img')));
  ok('the page does not scroll sideways on a phone',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.locator('.dxguide').scrollIntoViewIfNeeded();
  await p.screenshot({path:__dirname+'/out/dexguide.png'});
  t=await show(394);
  ok('an evolution shows its family’s notes',/Next stage\./.test(t)&&/Test diet\./.test(t)&&/Test research\./.test(t)&&await p.evaluate(()=>/Testus birdus/.test(document.querySelector('.dxinfo').innerText)),t);
  t=await show(144);hd=await p.evaluate(()=>document.querySelector('.dxinfo').innerText);
  ok('a legendary with no notes says so, and wingspan is named',/no diet, care or caution notes/.test(t)&&!/ARTICUNO/.test(t+hd)&&!/Research notes/.test(t)&&/Wingspan 5′05″/.test(hd),[t,hd]);
  ok('a species with no entry says so',/no entry/.test(await show(1)));
  await p.evaluate(()=>{S.megaOk=Object.assign({},S.megaOk,{dx_lock:true});});
  ok('a caught species keeps its field guide when the Pokédex is locked',/Test overview/.test(await show(393)));
  ok('a species only seen shows none when it is locked',!(await show(25))&&!(await p.evaluate(()=>document.body.innerText.includes('Secret text')||!!DXW.t[25])));
  ok('no page errors',!errs.length,errs);
  await b.close();process.exit(bad?1:0);
})().catch(e=>{console.log('FAILED '+e.stack);process.exit(1);});
