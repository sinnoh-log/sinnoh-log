/* Test helper (Updates 75 and 76): a battle on a blank 20 × 15 grid with water, rough ground and a wall. Not a test file itself. */
/* a battle on a blank grass grid: Gyarados (Huge, Swimmer + Hover), Magikarp (Flopper + Swimmer), trainer Mira; foes Ponyta (Sinker, Firestarter) and Chinchou (Glow) */
const ROWS=15,COLS=20;
function ter(){const r=[];for(let y=0;y<ROWS;y++){let s='';for(let x=0;x<COLS;x++)s+=(x>=6&&x<=9)?'W':(x>=14&&x<=15&&y<8)?'D':(x===17&&y>=3&&y<=10)?'B':'.';r.push(s);}return r;}
const zs={atk:0,def:0,spa:0,spd:0,spe:0};
const foe=(sp,ty,sz,sk,spe,pn)=>({sp,ty,sz,wt:'Medium',hp:{cur:30,max:30},base:{atk:5,def:5,spa:5,spd:5,spe},sk,ps:[],mv:[{name:'Tackle',freq:'At-Will',kind:'Physical',range:'Melee',type:'Normal',dice:'2d6',text:'',used:0}],nick:'',bonus:Object.assign({},zs),stages:Object.assign({},zs),st:'',notes:'',sh:{name:1,pic:1,types:1,hp:2,st:1,item:1,mega:1},pn});
module.exports=function(S,o){
  o=o||{};
  Object.assign(S['trainers/u1/pokemon/p1'],{nick:'Tide',size:'Huge',skills:'Fountain (can create water), Gilled (can breathe underwater), Swimmer (can swim), Hover (can hover)',base:{atk:13,def:8,spa:6,spd:10,spe:8},passives:[{name:'Swift Swim',text:'While in Raining Weather or in water, you get Speed▲ at the start of your turn.'}],bpos:{x:2,y:3,v:5}});
  Object.assign(S['trainers/u1/pokemon/p2'],{nick:'Flop',size:'Small',skills:'Flopper (treats dry land as special terrain), Fountain (can create water), Gilled (can breathe underwater), Swimmer (can swim)',base:{atk:1,def:6,spa:2,spd:2,spe:8},bpos:{x:7,y:9,v:5}});
  S['trainers/u1'].bpos={x:5,y:4,v:5};
  S['gm/battle']={foes:{cF1:foe('Ponyta',['Fire',''],'Medium','Firestarter (can create fire), Sinker (can’t swim), Heater (always warm)',9,'A'),cF2:foe('Chinchou',['Water','Electric'],'Small','Glow (can produce light), Swimmer (can swim), Flopper (treats dry land as special terrain)',6,'B')}};
  S['meta/battle']={on:true,bid:7,round:1,mode:'speed',turn:o.turn||'cA1',order:['cA1','cF1','cA2','cT1','cF2'],c:{cA1:{s:'a',r:'u1/p1',ini:8},cA2:{s:'a',r:'u1/p2',ini:8},cT1:{s:'t',u:'u1',ini:3},cF1:{s:'f',pub:{n:'Foe A'},ini:9},cF2:{s:'f',pub:{n:'Foe B'},ini:6}}};
  S['gm/bmap']=Object.assign({v:5,name:'Test field',w:COLS*50,h:ROWS*50,blank:true,n:0,gx:50,ox:0,oy:0,grid:true,live:false,f:{cF1:{x:12,y:4,vis:1},cF2:{x:11,y:11,vis:1}},th:'grass',ter:ter()},o.bmap||{});
  return S;
};
