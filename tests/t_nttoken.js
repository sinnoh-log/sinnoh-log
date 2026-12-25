/* NPC trainers' pictures on their battle map tokens (Update 105): the GM's own copy, the table's published copy, and none for a hidden NPC. */
const {open}=require('./lib');const seedB=require('./bmseed');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
/* two tiny JPEGs: a white dot on red, and on blue */
const RED='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAyACgDASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAAUGAQf/xAAmEAABAwMCBgMBAAAAAAAAAAAAAQIDBRESISIGExUWUdExUnGh/8QAGQEBAAMBAQAAAAAAAAAAAAAAAAMEBQIG/8QAHREAAgICAwEAAAAAAAAAAAAAAAECAwQREhMxIf/aAAwDAQACEQMRAD8AkgFWh0WSqyuVXLHAxdz7aqvhCkk29I9NOcYR5S8JQN52tS+Xjy5L/bNb+jMVyiyUqVqo5ZIHrtfbVF8KdyrcVsgqyq7ZcV6SgARlkG84SRnQ2Y/Kvdl+39WMGVaHWpKVI5qtWSB67mX1RfKElclF/StlVStr1H09BIvFqM6G/L5R7cf2/q5zuqmcrPOXL6Ya+v6ZmuVqSqyNajVjgYu1l9VXypLOa0Z2NjWdibWkiUACsbQAAAAAAAAAAAAAAAAAB//Z',
  BLUE='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAyACgDASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAAUHBgH/xAAnEAABAwIEBQUAAAAAAAAAAAAAAQIDBREEBhITFiFRYdEiMlJxof/EABoBAQACAwEAAAAAAAAAAAAAAAACAwEEBQb/xAAcEQACAgMBAQAAAAAAAAAAAAAAAQIDBBExEhP/2gAMAwEAAhEDEQA/AOZALOXqBJWZnK5yx4eNfW+3NV6J3PTTnGEfUuFPSMDR+D6PtaNqTV89xb+Pw5HMNAko0zVRyyYeRfQ+3NF6L3KKsqu2XldMuLRGABskQaPkpGJl6PR7le7X938WM4LOXq/LRpXNc1ZcNIt3svzReqdzWyqpW16j0lF6ZppAzqjFy9Jr9yPbo+7+LnnGVI2teuXV8Ntb+P05LMNflrMrWo1YsNGt2MvzVeq9znY2NZ9E2tJE21ojAA7RUAAAAAAAAAAAAAAAAAAf/9k=';
const nt=(name,img,on)=>({name,role:'Rival',hp:{cur:20,max:20},stats:{spe:3},img,imgc:{x:50,y:30,z:1.5},rev:{on,pic:on},team:[],order:1,createdAt:1});
const seedFn=pl=>S=>{
  seedB(S);S['gm/battle'].foes.cF1.sz='Huge';const b=S['meta/battle'];
  S['gm/nt_n1']=nt('Kenji',RED,true);S['gm/nt_n2']=nt('Gardenia',BLUE,false);
  S['meta/npcs']={n:{n1:{n:'Kenji',m:[]}}};S['mapimg/npc_n1']={d:RED,c:{x:50,y:30,z:1.5},v:1};
  [['cN1','n1','Kenji'],['cN2','n2','Trainer A']].forEach(([c,id,n])=>{S['gm/battle'].foes[c]={tr:true,nick:n,nt:id,hp:{cur:20,max:20},base:{spe:3},sh:{},pn:n,ty:[]};b.c[c]={s:'f',tr:1,g:'n:'+id,pub:{n,ty:[]}};b.order.push(c);});
  S['gm/bmap'].tn={n1:{x:3,y:12,vis:1},n2:{x:5,y:12,vis:1}};
  if(pl){S['meta/bmap']={on:true,v:5,w:1000,h:750,blank:true,n:0,gx:50,ox:0,oy:0,grid:true,th:'grass',f:{},tn:{n1:{x:3,y:12,n:'Kenji'},n2:{x:5,y:12,n:'Trainer'}}};Object.keys(S).filter(k=>k.startsWith('gm/')).forEach(k=>delete S[k]);}
  return S;};
(async()=>{
  for(const gm of [true,false]){
    const {b,p,errs}=await open({admin:gm,uid:'u1',tab:'battle',seedFn:seedFn(!gm)}),who=gm?'GM':'player';
    await p.evaluate(()=>{S.ui.bt.view='map';render();});await p.waitForTimeout(900);
    const look=id=>p.evaluate(([id,R,B])=>{const e=document.querySelector('[data-bmt="nt_'+id+'"] .bmt-pic'),i=e.querySelector('img');return {src:i&&i.src,red:!!i&&i.src===imgSrc(R),blue:!!i&&i.src===imgSrc(B),ok:!!i&&i.complete&&i.naturalWidth>0,w:i&&i.getBoundingClientRect().width,box:e.getBoundingClientRect().width,txt:e.innerText.trim()};},[id,RED,BLUE]);
    const a=await look('n1'),c=await look('n2');
    ok(a.red&&a.ok&&a.w>=a.box*.8,who+': a shown NPC has their picture, filling the token');
    ok(gm?c.blue&&c.ok:!c.src&&c.txt==='T',who+(gm?': a hidden NPC has their picture too':': a hidden NPC stays a letter'));
    if(gm){await p.locator('#bmmap').screenshot({path:__dirname+'/out/nttoken.png'});
      await p.evaluate(()=>{edit('bg','bmap','tn.n1',{x:12,y:4,vis:1,ride:'cF1'});render();});await p.waitForTimeout(900);
      const r=await look('n1');ok(r.red&&await p.locator('.bmt.rider[data-bmt="nt_n1"]').count()===1,'riding: still their picture');}
    ok(!errs.length,who+': no page errors '+JSON.stringify(errs.slice(0,2)));
    await b.close();
  }
  console.log(fails?'FAILURES '+fails:'ALL PASSED');process.exit(fails?1:0);
})();
