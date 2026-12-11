'use strict';
/* Sinnoh Trainer Log · 09j-plan. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
/* ---------- The travel plan (Update 83) ----------
   A ready-made route for the GM's calendar: eight Gyms by early March, a contest at a new hall roughly every month, the
   festivals, races and tournaments along the road, the Lily of the Valley Conference in June, then a summer on the Valor
   Circuit that ends at the Grand Festival in September. It sits on top of Sinnoh's yearly calendar (CL_PRESET, CL_HOLY):
   the plan does not repeat a yearly event, it adds the party's own stops (target Gym dates, which contest to enter, when to
   set out and by which road) with what everyone sees and, where there is one, a GM note.
   Dates follow the journey's start: year 1 runs from the July the journey began in, so a table that started in July 3000
   gets the same dates as the schedule doc. A contest stop names its hall and month, and its date comes from that hall's
   monthly rule (CT_HALLS), so it lands on the right weekend in any year. Plan events carry pp:1 so they can be removed
   together if the party goes its own way.
   Each row: [year (0 = the July the journey began, 1 = the next calendar year), when ('MM-DD' or 'hall@MM'), ends ('MM-DD',
   optional; earlier than the start means the next year), place id, category, name, description everyone sees, GM note]. */
const CL_PLAN=[
  [0,'07-01','','solaceon-town','plan','Set out: Solaceon to Hearthome','The League season opens. Route 209 to Hearthome, 4 to 6 days on foot. Emeragrove is half a day off the road by the Garden Lane.','Session One. The Lantern Shrine already has its Poketch pillar: the scripted opening beat.'],
  [0,'07-05','07-06','hearthome-city','plan','Arrive in Hearthome on Super Contest weekend','The party walks into Hearthome on the Super Contest weekend. Watch the hardest field in Sinnoh, scout it, and meet the town.','Too hard a field for a first contest. Seed the Terano name and the April homecoming.'],
  [0,'07-11','','hearthome-city','league','Gym 1: Fantina (Relic Badge)','Target date for the first Gym battle, the night before Lantern Night.','Fantina leads the Contest resistance to Licensed Sinnoh, and she will notice Impala.'],
  [0,'07-13','','solaceon-town','plan','Set out: home to Solaceon with the first badge','Route 209 back to Solaceon, 4 to 6 days, for the home hall\'s contest: the farm, the Day Care and a night in your own beds.','Ezra Quill and the eggs the party owes him. He is a hidden Purple Rocket.'],
  [0,'solaceon@07','','solaceon-town','contest','Contest 1: Solaceon Contest Center','Any category, beginner-friendly. The first ribbon attempt, in front of a home crowd.',''],
  [0,'07-20','','majolica-town','plan','Set out: Solaceon to Majolica','Route 209 to Hearthome (4 to 6 days), then the Kiln Line bus down Route 240 (two long days). Arrive by July 27.',''],
  [0,'08-01','08-03','majolica-town','festival','Showcase Festival (Majolica)','Three days of stalls, kilns open to visitors and the town scavenger hunt, which starts at noon on Lucky Coin Day. Teams of up to three.','Aaron\'s informant Gil Ferro is arrested during the festival.'],
  [0,'majolica@08','','majolica-town','contest','Contest 2: the Glaze Hall, Majolica','Majolica\'s monthly contest: the category changes every month, and the ribbons are ceramic.',''],
  [0,'08-11','','pastoria-city','plan','Set out: Majolica to Pastoria','Route 242, 6 days on foot or 4 by the Gate Line bus. The Safari Zone is half a day off the road.',''],
  [0,'08-29','','pastoria-city','league','Gym 2: Klevin (Ring Badge)','Target date, after two weeks in the delta: the Great Marsh, the Safari Zone and the canals.','Pastoria\'s shrine is in Poketch\'s second wave (d6).'],
  [0,'09-05','','grand-marsh','festival','Croak Day marsh race','The main event of Croak Day: Croagunk and anything else that can cross mud race through the reed channels. Open entry, three heats and a final.','New detail for Croak Day. The prize: a season of luck poultices and a favour from the town.'],
  [0,'09-06','','valor-lakefront-and-grand-festival','plan','Set out: Pastoria to Lake Valor','Route 213 to Neighborly (8 days on foot, 4 by the coastal bus), then 2 days up Route 214 to Lake Valor. Arrive by September 16.',''],
  [0,'09-18','09-21','valor-lakefront-and-grand-festival','plan','Watch Festival Week at Lake Valor','The party comes as spectators. This year\'s Festival is Impala\'s goal a year from now. Tickets are scarce, and the Lakecrest Grand Hotel gala is where to be seen.','Show the stakes: the coordinators at the top of the board, and Contest-world politics over Licensed Sinnoh.'],
  [0,'09-22','','daybreak-town','plan','Set out: Lake Valor to Daybreak','Route 214 to Neighborly (2 days), Route 222 to the Sunrise Fork (6) and on to Daybreak (1). Arrive by September 30.',''],
  [0,'daybreak@10','','daybreak-town','contest','Contest 3: Sunrise Hall, Daybreak','Cool. The final round is held on the headland at first light.',''],
  [0,'10-06','','sunyshore-city','plan','Set out: Daybreak to Sunyshore','Back to the Sunrise Fork, through Camellia and on to Sunyshore: about 4 days.',''],
  [0,'10-10','','sunyshore-city','league','Gym 3: Marina (Gull Badge)','Target date. In June the Valerian sails from this harbour to the Lily of the Valley.',''],
  [0,'10-11','','veilstone-city','plan','Set out: Sunyshore to Veilstone','Route 225 to Arrowroot (4 days) and Crown City (2 to 4), then the Crown Spur and Route 214 to Veilstone (6). Arrive by October 23.',''],
  [0,'10-24','','veilstone-city','league','Gym 4: Maylene (Cobble Badge)','Target date.','Veilstone\'s shrine is in Poketch\'s second wave (d6).'],
  [0,'10-25','','celestic-town','plan','Set out: Veilstone to Celestic','Route 215 west (8 days), a night at home in Solaceon, then Route 210 north to Celestic (4). Arrive by November 8.','Spend Distortion Day at Celestic rather than Jubilife: the creation trio\'s shrine, and pilgrims who climb the closed summit that night.'],
  [0,'11-09','','celestic-town','plan','Distortion Day at the Celestic shrine','The tenth anniversary, at Celestic: the Still Hour at 4 PM, names read at the trio shrine, two candles. The Jubilife memorial plays on every screen afterwards.','That night a few pilgrims sneak up toward Spear Pillar, which is forbidden. Following them is the party\'s first look at the Coronet Crown site. Lake trio d6: lights over the Pillar.'],
  [0,'11-10','','eterna-city','plan','Set out: Celestic to Eterna','Mt. Coronet Pass (Route 211), 2 days. The pass needs 2 badges or a hired guide.',''],
  [0,'11-14','','eterna-city','league','Gym 5: Gardenia (Forest Badge)','Target date.','Eterna\'s shrine is in Poketch\'s second wave (d6).'],
  [0,'11-15','','jubilife-city','plan','Set out: Eterna to Jubilife','Route 205 through Eterna Forest to Floaroma (4 days), then Route 204 to Jubilife (2). Arrive by November 21.',''],
  [0,'11-22','','jubilife-city','league','Bottle Cap alley tournament','Word on the street: an unlicensed knockout in the Jubilife alleys the night before the televised contest. No licence checks, and bottle caps for badges.','The Bottle Cap Circuit. If its clock is at d8, Cap uses the next day\'s broadcast for the announcement.'],
  [0,'jubilife@11','','jubilife-city','contest','Contest 4: Jubilife Contest Hall','Cool, televised from the Broadcast District. The biggest audience of the year so far.','Poketch Tower, the Rewind clinic and the Anchor band kiosks are all a short walk away.'],
  [0,'11-24','','canalave-city','plan','Set out: Jubilife to Canalave','The Canalave Coach: two long days on Route 218.',''],
  [0,'11-28','','canalave-city','league','Gym 6: Byron (Mine Badge)','Target date. The Ironwright sails to Iron Island on Monday, Wednesday and Friday at dawn, for anyone who wants a detour.',''],
  [0,'11-29','','floaroma-town','plan','Set out: Canalave to Floaroma','The coach back to Jubilife (2 days), then Route 204 to Floaroma (2). Arrive by December 3.',''],
  [0,'floaroma@12','','floaroma-town','contest','Contest 5: Floaroma Contest Hall','Cute.',''],
  [0,'12-08','','snowpoint-city','plan','Set out: Floaroma to Snowpoint','North before the deep snow: Route 205 to Eterna (4 days), the coach to Sandalstraw (2), Route 229 to Shelter Town (4), Route 228 to Greenstation (2 to 4; a blizzard warning needs 5 badges or a guide), the Lilypad Line train, and Route 226 to Snowpoint (2 to 4). Arrive by December 22.','No slack on this leg. If the party is late, drop the Floaroma contest.'],
  [0,'12-23','','snowpoint-city','contest','Contest 6: the Midwinter Appeal Cup','Snowpoint\'s winter cup in the Frost Hall: Cool, with the ski crowd watching.',''],
  [0,'12-24','01-07','snowpoint-city','plan','Winter in Snowpoint','Two weeks of ski season, training, eggs and rest before the Frost Festival.',''],
  [1,'01-09','','snowpoint-city','league','Gym 7: Candice (Icicle Badge)','Target date, inside the Frost Festival (January 8 to 11).',''],
  [1,'01-10','','snowpoint-city','festival','Frost Festival sled race','On the morning of the Tree-Waking, teams of one trainer and one Pokémon pull a sled down the snow-pines course. Open entry.','New event.'],
  [1,'01-19','','lilypad-town','plan','Set out: Snowpoint to Lilypad','Route 226 south, 2 to 4 days. Snowpoint\'s own contest (January 17 and 18) is there for anyone who wants it first.',''],
  [1,'lilypad@01','','lilypad-town','contest','Contest 7: the Steam Hall, Lilypad','Beauty and Cute.',''],
  [1,'01-25','02-13','lilypad-town','plan','Winter break at Lilypad','Hot springs, the Steam Halt and Greenstation. Eggs hatch, Pokémon train, and the party gets ready for the Lily Cup.','With 7 badges the party is Vanguard, so Route 217 and the Acuity Lakefront are open. If the Lake trio die is at d8 or smaller, swap the Lily Cup for the Vigil at Acuity on February 20.'],
  [1,'02-14','02-15','lilypad-town','contest','Contest 8: the Lily Cup','Lilypad\'s February cup at the Steam Hall.',''],
  [1,'02-16','','oreburgh-city','plan','Set out: Lilypad to Oreburgh','The Lilypad Line to Greenstation, Route 228 to Shelter (2 to 4 days), Route 229 to Sandalstraw (4), the coach to Eterna (2), and the Cycling Road (Route 206) by bike to Oreburgh (4 to 6). Arrive by March 3.',''],
  [1,'02-28','','206-bridge','festival','Cycling Road time trial','A time trial across the 206 Bridge, glass span and all: trainers and their Pokémon against the clock.','New event.'],
  [1,'03-05','','oreburgh-city','league','Gym 8: Roark (Coal Badge)','Target date for the eighth badge, the night before Candle Night. That leaves two months of slack before registration for the Valley closes on May 13.',''],
  [1,'03-07','','jubilife-city','plan','Set out: Oreburgh to Jubilife','Route 203, 2 to 4 days, for Chatter Day on March 14.','Jubilife\'s shrine was Poketch\'s first restoration: the prototype relay.'],
  [1,'03-15','','floaroma-town','plan','Set out: Jubilife to Floaroma','Route 204, 2 days, for the Spring Flower Festival (March 20 to 22).',''],
  [1,'03-23','','hearthome-city','plan','Set out: Floaroma to Hearthome','Back through Jubilife (2 days), Route 203 to Oreburgh (2 to 4), then the Route 207 tunnel and Route 208 to Hearthome (4 to 6). Arrive by April 2.',''],
  [1,'hearthome@04','','hearthome-city','contest','Contest 9: Hearthome Super Contest','All categories, the hardest field in Sinnoh, and Impala\'s home stage.','The homecoming. Who from the Terano family is in the audience?'],
  [1,'04-06','','solaceon-town','plan','Set out: Hearthome to Solaceon','Route 209, 4 to 6 days. Two quiet weeks at home before the Ascent.',''],
  [1,'solaceon@04','','solaceon-town','contest','Contest 10 (optional): Solaceon Contest Center','A second try at the home hall, or a first ribbon for whoever skipped it in July.',''],
  [1,'04-26','','celestic-town','plan','Set out: Solaceon to Celestic','Route 210, 4 days. Ascent Eve is April 30.',''],
  [1,'05-07','','mt-coronet-and-spear-pillar','plan','Origin Dawn at the Last Gate','The pilgrims, and the party with them, reach the Last Gate below Spear Pillar at dawn.','Poketch\'s endgame site: the Coronet Crown under construction and the League\'s promise to reopen the path.'],
  [1,'05-08','','emeragrove-town','plan','Set out: Celestic to Emeragrove','Down to Celestic, Route 210 to Solaceon (4 days) and the Garden Lane to Emeragrove. Register for the Valley at any Pokémon Center by May 13.',''],
  [1,'05-19','','sunyshore-city','plan','Set out: Emeragrove to Sunyshore','Route 215 to Veilstone (about 10 days), then the Badge Ferry by Dandelion Island to Champion\'s Port and the Halcyon to Sunyshore. Arrive in early June.',''],
  [1,'daybreak@06','','daybreak-town','contest','Contest 11 (optional): Sunrise Hall, Daybreak','One more ribbon before the Valley, a day\'s walk from the Sunrise Fork.',''],
  [1,'06-12','','sunyshore-city','plan','Set out: Sunyshore to the Valley','The Halcyon to Champion\'s Port (daily, 5 AM), then the summer ferry to the Lily of the Valley. The Valerian sails from Sunyshore once the opening day comes.',''],
  [1,'06-22','06-26','resort-area','plan','A week at the Battle Resort','The ferry from the Valley to the Resort Area: rest, the Fight Area\'s scoreboard and the Survival Area\'s summer cohorts.',''],
  [1,'06-28','','arrowroot-town','plan','Set out: Sunyshore to Arrowroot','Route 225, 4 days. Summer on the Valor Circuit begins.',''],
  [1,'arrowroot@07','','arrowroot-town','contest','Contest 12: Millhall, Arrowroot','Tough, on the stage in front of the waterwheel.',''],
  [1,'brussel@07','','brussel-town','contest','Contest 13: the Greenhouse Hall, Brussel','Beauty.',''],
  [1,'07-25','07-26','valor-lakefront-and-grand-festival','contest','Contest 14: the Wallace Cup','Invitations go to the top of the Contest board. Without one, the party watches from the shore.',''],
  [1,'07-27','09-17','valor-lakefront-and-grand-festival','plan','Summer on the Valor Circuit','Seven weeks around Lake Valor: the four Valor Circuit qualifiers (Arrowroot August 15, Brussel August 25, Neighborly September 4, Daybreak September 12), training at the lake, and the Ladder Finals at the Battle Resort (August 20 to 23) for anyone who would rather battle.','Five ribbons already qualify for the Festival. The qualifiers decide seeding.']
];
/* the year-1 July a plan hangs from: the July on or before the journey's start (or today) */
function clPlanBase(){
  const s=clStart()||clToday();
  if(!s)return +CL_YEAR;
  const y=+s.slice(0,4),m=+s.slice(5,7);
  return m>=7?y:y-1;
}
/* the plan as calendar events for a base year: [{k,n,d,to,y:false,pl,c,ds,pp:1}, gm note] */
function clPlanEvents(base){
  const out=[];
  CL_PLAN.forEach(([o,when,to,pl,c,n,ds,gn])=>{
    const y=base+o;let d='',end='';
    const hm=/^(\w+)@(\d{2})$/.exec(when);
    if(hm){
      const hl=CT_HALLS.find(x=>x[0]===hm[1]),r=hl&&hl[5];
      if(!r)return;
      const st=clNth(y,+hm[2]-1,r.n,r.wd);
      if(!st)return;
      d=clFmt(st);
      if((r.len||1)>1)end=clAdd(d,r.len-1);
    }else{
      d=y+'-'+when;
      if(to)end=(to<when?y+1:y)+'-'+to;
    }
    if(!clParse(d))return;
    const e={k:Math.random().toString(36).slice(2,9),n,d,to:end,y:false,pl:PD_BY[pl]?pl:'',c,pp:1};
    if(ds)e.ds=ds;
    out.push([e,gn||'']);
  });
  return out;
}
const clPlanCount=()=>clEvents().filter(e=>e.pp).length;
