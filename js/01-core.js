'use strict';
/* Sinnoh Trainer Log · 01-core. The files in js/ are classic scripts that share one scope: load them in order (see index.html). */
const BUILD='2026-11-30 · Update 77';

/* ---------- reference data (labels only) ---------- */
const STATS=[['atk','Attack','Atk'],['def','Defense','Def'],['spa','Sp. Attack','SpAtk'],['spd','Sp. Defense','SpDef'],['spe','Speed','Spd']];
const STAT_KEYS=['atk','def','spa','spd','spe'];
const STAT_NAME={atk:'Attack',def:'Defense',spa:'Sp. Attack',spd:'Sp. Defense',spe:'Speed'};
const SKILLS=[
  ['athletics','Athletics','atk'],
  ['concentration','Concentration','def'],['constitution','Constitution','def'],
  ['engineering','Engineering/Operation','spa'],['history','History','spa'],['investigate','Investigate','spa'],
  ['medicine','Medicine','spa'],['nature','Nature','spa'],['programming','Programming','spa'],
  ['bluff','Bluff/Deception','spd'],['diplomacy','Diplomacy/Persuasion','spd'],['insight','Insight','spd'],
  ['perception','Perception','spd'],['perform','Perform','spd'],['handling','Pokémon Handling','spd'],
  ['acrobatics','Acrobatics','spe'],['sleight','Sleight of Hand','spe'],['stealth','Stealth','spe']
];
const CLASSES={
  'Ace Trainer':['Stat Ace','Strategist','Tag Battler','Type Ace','Underdog'],
  'Breeder':['Botanist','Chef','Evolver','Medic','Move Tutor'],
  'Coordinator':['Choreographer','Coach','Designer','Groomer','Rising Star'],
  'Ranger':['Invoker','Officer','Rider','Special Operative','Survivalist'],
  'Researcher':['Archeologist','Ball Smith','Photographer','Scientist','Watcher']
};
const TYPES=['Normal','Fire','Water','Electric','Grass','Ice','Fighting','Poison','Ground','Flying','Psychic','Bug','Rock','Ghost','Dragon','Dark','Steel','Fairy'];
const SIZES=['Tiny','Small','Medium','Large','Huge','Gigantic'];
const WEIGHTS=['Featherweight','Light','Medium','Heavy','Superweight'];
const DICE=['d4','d6','d8','d10','d12'];
const KINDS=['Physical','Special','Effect','Style'];
/* Styles (PTA 3.5) have a type but never roll to hit or deal damage, so they work like Effect moves in the maths and get no Roll button */
const isEff=k=>k==='Effect'||k==='Style';
const GENDERS=['Male','Female','Genderless'];
const genPill=g=>g==='Male'||g==='Female'?h`<span class="pill gen ${g.toLowerCase()}" title="${g}"><span aria-hidden="true">${g==='Male'?'♂':'♀'}</span> ${g}</span>`:g==='Genderless'?h`<span class="pill gen none">Genderless</span>`:'';
const BADGES=[
  ['coal','Coal','Roark'],['forest','Forest','Gardenia'],['cobble','Cobble','Maylene'],['fen','Ring','Klevin'],
  ['relic','Relic','Fantina'],['mine','Mine','Byron'],['icicle','Icicle','Candice'],['beacon','Gull','Marina']
];
const HONOR_TYPES=['Trial Medal','Frontier Symbol','Contest Ribbon','Certificate','Emblem of Recognition','Loyal Partner','Moment of Destiny','Other'];
const ATTITUDES=[['unknown','Unknown'],['friendly','Friendly'],['neutral','Neutral'],['wary','Wary'],['hostile','Hostile']];
/* npc-cats: one clear list of kinds of NPC, shared by the People page and the GM's NPC trainers */
const NPC_CATS=[['gym','Gym Leader'],['league','League'],['rival','Rival'],['trainer','Trainer'],['coord','Coordinator'],['ranger','Ranger'],['research','Researcher'],['farm','Farm and co-op'],['heal','Healer'],['shop','Shopkeeper'],['local','Local official'],['other','Other']];
const NPC_CAT_GM=[['villain','Villain faction']];
const npcCatName=k=>{const a=NPC_CATS.concat(NPC_CAT_GM).find(x=>x[0]===k);return a?a[1]:'';};
/* the list a person can pick from: Villain faction is only ever offered to the GM, for NPC trainers */
const npcCatList=gm=>gm?NPC_CATS.slice(0,-1).concat(NPC_CAT_GM,NPC_CATS.slice(-1)):NPC_CATS;
const NPC_GUESS=[
  ['villain',/villain|grunt|admin\b|faction/i,1],['gym',/\bgym\b/i],['league',/elite four|champion|league|conference|referee/i],['rival',/rival/i],
  ['coord',/coordinator|contest|performer|stylist|showcase/i],['ranger',/ranger/i],
  ['research',/professor|research|scientist|naturalist|botanist|biologist|assistant|aide/i],['heal',/nurse|\bjoy\b|doctor|medic|healer|\bvet\b/i],
  ['farm',/farm|breeder|rancher|grower|berry|orchard|co-?op|gardener/i],['shop',/shop|clerk|merchant|vendor|trader|store|\bmart\b/i],
  ['local',/mayor|council|sheriff|police|officer|guard|official/i],['trainer',/trainer|battler|youngster|lass|\bace\b|tamer/i]
];
/* a guess from what the entry already says about itself; Villain faction is only guessed for the GM's own NPCs */
function npcCatGuess(text,gm){
  const s=String(text||'');
  for(const g of NPC_GUESS){if(g[2]&&!gm)continue;if(g[1].test(s))return g[0];}
  return '';
}
/* the category that counts: the one picked, else the guess, else none (''). */
function npcCatOf(cat,text,gm){
  const ok=npcCatList(gm).some(x=>x[0]===cat);
  return ok?cat:npcCatGuess(text,gm);
}
/* end npc-cats */
const LEAD_STATES=[['open','Open'],['chasing','Chasing'],['resolved','Resolved'],['dead','Dead end']];
const LOY_WORDS=['Defiant','Distrustful','Obedient','Trusting','Devoted','Bonded'];
const DEF_META={campaign:'Sinnoh Trainer Log',subtitle:'Post-game Sinnoh · ten years after Team Galactic',gm:'',session:1,pinned:'',ribbonNeed:5,hb:false};
const NAV=[
  ['Narrative',[['overview','Overview'],['journal','Journal'],['timeline','Timeline'],['cal','Calendar']]],
  ['World',[['people','People'],['leads','Leads'],['map','Map']]],
  ['Table',[['trainer','Trainer'],['pokemon','Pokémon'],['dex','Pokédex'],['battle','Battle'],['moves','Moves'],['contest','Contests'],['rank','Rankings'],['shop','Shop']]]
];
const GM_NAV=['Game Master',[['dash','GM Dashboard'],['gm','GM Desk'],['npc','NPC Trainers'],['sig','Balls & seals']]];
const FEED_NAME_DEF='Chatter';
const PAGE_LABEL={cal:'Calendar',overview:'Overview',journal:'Journal',timeline:'Timeline',people:'People',leads:'Leads',map:'Map',place:'Place',trainer:'Trainer sheet',pokemon:'Pokémon',dex:'Pokédex',battle:'Battle',moves:'Moves',contest:'Contests',rank:'Rankings',sig:'Balls & seals',feed:'Feed',shop:'Shop',dash:'GM Dashboard',gm:'GM Desk',npc:'NPC Trainers',account:'Account'};
const PIN_KINDS=[['place','Place'],['party','Party'],['danger','Danger'],['lead','Lead']];
const AWARD_TYPES=['Gym Badge','Trial Medal','Frontier Symbol','Contest Ribbon','Certificate','Emblem of Recognition','Loyal Partner','Moment of Destiny','Other'];

/* ---------- tiny helpers ---------- */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
class Safe{constructor(s){this.s=s}}
const raw=s=>new Safe(s);
const val=v=>v instanceof Safe?v.s:Array.isArray(v)?v.map(val).join(''):(v==null||v===false)?'':esc(v);
const h=(st,...v)=>new Safe(st.reduce((a,s,i)=>a+s+(i<v.length?val(v[i]):''),''));
const num=v=>{const n=Number(v);return Number.isFinite(n)?n:0};
const mod=v=>Math.max(0,Math.floor(num(v)/2));
const sgn=n=>(n<0?'−':'+')+Math.abs(n);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const getIn=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
const setIn=(obj,parts,v)=>{
  if(!parts.length)return v;
  const k=parts[0];
  const base=Array.isArray(obj)?obj.slice():Object.assign({},obj||{});
  base[k]=setIn(obj?obj[k]:undefined,parts.slice(1),v);
  return base;
};
const dt=ts=>ts?new Date(ts).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'';
const ago=ts=>{
  if(!ts)return '';
  const s=Math.max(1,Math.round((Date.now()-ts)/1000));
  if(s<60)return 'just now';
  const m=Math.round(s/60);
  if(m<60)return m+' min ago';
  const hr=Math.round(m/60);
  if(hr<24)return hr+' h ago';
  const d=Math.round(hr/24);
  return d+(d===1?' day ago':' days ago');
};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
/* CFG is set only by the standalone (GitHub Pages) build; the claude.ai artifact leaves it null. */
const CFG=window.APP_CFG||null;
const use=n=>{try{return window.claude&&window.claude.use?window.claude.use(n):Promise.resolve(null)}catch(e){return Promise.resolve(null)}};

/* ---------- state ---------- */
const S={
  ready:false,noDb:false,db:null,user:null,dl:null,
  me:{id:null,admin:false,canWrite:true},
  tab:'overview',viewUid:null,
  megaOk:{},battle:{},battleGm:{},trainers:{},pokemon:{},people:{},journal:{},leads:{},notes:{},meta:Object.assign({},DEF_META),gmLoy:{},gmNpc:{},gmNt:{},npcPub:{},shopPub:{},shopGm:{},roadGm:{},teamGm:{},dashGm:{},contest:{},contestGm:{},eggPub:{},feedGm:{},feedPub:{},chatter:{},snImgGm:{},
  awards:{},timeline:{},pins:{},banner:{},cond:{},places:{},gmPl:{},placeId:null,members:{},invite:null,mapChunks:{},mapSrc:'',room:null,peers:[],avatars:{},
  pick:null,names:{},save:{cls:'',text:'Saved'},rolls:[],_tsig:'',
  ui:{open:{},flip:{},sheetTab:'',lbx:null,adv:'normal',q:{},f:{places:'all'},zoom:1,mapSub:'places',sub:'party',confirm:null,writeFail:false,rollHidden:false,toTop:false,pinMode:'',selPin:null,navOpen:false,inv:{code:null},acct:{name:null,msg:''},delT:{uid:null,text:''},pop:null,megaPop:null,
    award:{uids:{},type:'Gym Badge',badge:'coal',ribbon:null,title:'',note:'',levelUp:true}}
};

/* ---------- look: type colours, species list, sprites ---------- */
const TYPE_HEX={normal:'#A8A878',fire:'#F08030',water:'#6890F0',electric:'#F8D030',grass:'#78C850',ice:'#98D8D8',fighting:'#C03028',poison:'#A040A0',ground:'#E0C068',flying:'#A890F0',psychic:'#F85888',bug:'#A8B820',rock:'#B8A038',ghost:'#705898',dragon:'#7038F8',dark:'#705848',steel:'#B8B8D0',fairy:'#EE99AC'};
const DEXN="Bulbasaur|Ivysaur|Venusaur|Charmander|Charmeleon|Charizard|Squirtle|Wartortle|Blastoise|Caterpie|Metapod|Butterfree|Weedle|Kakuna|Beedrill|Pidgey|Pidgeotto|Pidgeot|Rattata|Raticate|Spearow|Fearow|Ekans|Arbok|Pikachu|Raichu|Sandshrew|Sandslash|Nidoran♀|Nidorina|Nidoqueen|Nidoran♂|Nidorino|Nidoking|Clefairy|Clefable|Vulpix|Ninetales|Jigglypuff|Wigglytuff|Zubat|Golbat|Oddish|Gloom|Vileplume|Paras|Parasect|Venonat|Venomoth|Diglett|Dugtrio|Meowth|Persian|Psyduck|Golduck|Mankey|Primeape|Growlithe|Arcanine|Poliwag|Poliwhirl|Poliwrath|Abra|Kadabra|Alakazam|Machop|Machoke|Machamp|Bellsprout|Weepinbell|Victreebel|Tentacool|Tentacruel|Geodude|Graveler|Golem|Ponyta|Rapidash|Slowpoke|Slowbro|Magnemite|Magneton|Farfetch'd|Doduo|Dodrio|Seel|Dewgong|Grimer|Muk|Shellder|Cloyster|Gastly|Haunter|Gengar|Onix|Drowzee|Hypno|Krabby|Kingler|Voltorb|Electrode|Exeggcute|Exeggutor|Cubone|Marowak|Hitmonlee|Hitmonchan|Lickitung|Koffing|Weezing|Rhyhorn|Rhydon|Chansey|Tangela|Kangaskhan|Horsea|Seadra|Goldeen|Seaking|Staryu|Starmie|Mr. Mime|Scyther|Jynx|Electabuzz|Magmar|Pinsir|Tauros|Magikarp|Gyarados|Lapras|Ditto|Eevee|Vaporeon|Jolteon|Flareon|Porygon|Omanyte|Omastar|Kabuto|Kabutops|Aerodactyl|Snorlax|Articuno|Zapdos|Moltres|Dratini|Dragonair|Dragonite|Mewtwo|Mew|Chikorita|Bayleef|Meganium|Cyndaquil|Quilava|Typhlosion|Totodile|Croconaw|Feraligatr|Sentret|Furret|Hoothoot|Noctowl|Ledyba|Ledian|Spinarak|Ariados|Crobat|Chinchou|Lanturn|Pichu|Cleffa|Igglybuff|Togepi|Togetic|Natu|Xatu|Mareep|Flaaffy|Ampharos|Bellossom|Marill|Azumarill|Sudowoodo|Politoed|Hoppip|Skiploom|Jumpluff|Aipom|Sunkern|Sunflora|Yanma|Wooper|Quagsire|Espeon|Umbreon|Murkrow|Slowking|Misdreavus|Unown|Wobbuffet|Girafarig|Pineco|Forretress|Dunsparce|Gligar|Steelix|Snubbull|Granbull|Qwilfish|Scizor|Shuckle|Heracross|Sneasel|Teddiursa|Ursaring|Slugma|Magcargo|Swinub|Piloswine|Corsola|Remoraid|Octillery|Delibird|Mantine|Skarmory|Houndour|Houndoom|Kingdra|Phanpy|Donphan|Porygon2|Stantler|Smeargle|Tyrogue|Hitmontop|Smoochum|Elekid|Magby|Miltank|Blissey|Raikou|Entei|Suicune|Larvitar|Pupitar|Tyranitar|Lugia|Ho-Oh|Celebi|Treecko|Grovyle|Sceptile|Torchic|Combusken|Blaziken|Mudkip|Marshtomp|Swampert|Poochyena|Mightyena|Zigzagoon|Linoone|Wurmple|Silcoon|Beautifly|Cascoon|Dustox|Lotad|Lombre|Ludicolo|Seedot|Nuzleaf|Shiftry|Taillow|Swellow|Wingull|Pelipper|Ralts|Kirlia|Gardevoir|Surskit|Masquerain|Shroomish|Breloom|Slakoth|Vigoroth|Slaking|Nincada|Ninjask|Shedinja|Whismur|Loudred|Exploud|Makuhita|Hariyama|Azurill|Nosepass|Skitty|Delcatty|Sableye|Mawile|Aron|Lairon|Aggron|Meditite|Medicham|Electrike|Manectric|Plusle|Minun|Volbeat|Illumise|Roselia|Gulpin|Swalot|Carvanha|Sharpedo|Wailmer|Wailord|Numel|Camerupt|Torkoal|Spoink|Grumpig|Spinda|Trapinch|Vibrava|Flygon|Cacnea|Cacturne|Swablu|Altaria|Zangoose|Seviper|Lunatone|Solrock|Barboach|Whiscash|Corphish|Crawdaunt|Baltoy|Claydol|Lileep|Cradily|Anorith|Armaldo|Feebas|Milotic|Castform|Kecleon|Shuppet|Banette|Duskull|Dusclops|Tropius|Chimecho|Absol|Wynaut|Snorunt|Glalie|Spheal|Sealeo|Walrein|Clamperl|Huntail|Gorebyss|Relicanth|Luvdisc|Bagon|Shelgon|Salamence|Beldum|Metang|Metagross|Regirock|Regice|Registeel|Latias|Latios|Kyogre|Groudon|Rayquaza|Jirachi|Deoxys|Turtwig|Grotle|Torterra|Chimchar|Monferno|Infernape|Piplup|Prinplup|Empoleon|Starly|Staravia|Staraptor|Bidoof|Bibarel|Kricketot|Kricketune|Shinx|Luxio|Luxray|Budew|Roserade|Cranidos|Rampardos|Shieldon|Bastiodon|Burmy|Wormadam|Mothim|Combee|Vespiquen|Pachirisu|Buizel|Floatzel|Cherubi|Cherrim|Shellos|Gastrodon|Ambipom|Drifloon|Drifblim|Buneary|Lopunny|Mismagius|Honchkrow|Glameow|Purugly|Chingling|Stunky|Skuntank|Bronzor|Bronzong|Bonsly|Mime Jr.|Happiny|Chatot|Spiritomb|Gible|Gabite|Garchomp|Munchlax|Riolu|Lucario|Hippopotas|Hippowdon|Skorupi|Drapion|Croagunk|Toxicroak|Carnivine|Finneon|Lumineon|Mantyke|Snover|Abomasnow|Weavile|Magnezone|Lickilicky|Rhyperior|Tangrowth|Electivire|Magmortar|Togekiss|Yanmega|Leafeon|Glaceon|Gliscor|Mamoswine|Porygon-Z|Gallade|Probopass|Dusknoir|Froslass|Rotom|Uxie|Mesprit|Azelf|Dialga|Palkia|Heatran|Regigigas|Giratina|Cresselia|Phione|Manaphy|Darkrai|Shaymin|Arceus|Victini|Snivy|Servine|Serperior|Tepig|Pignite|Emboar|Oshawott|Dewott|Samurott|Patrat|Watchog|Lillipup|Herdier|Stoutland|Purrloin|Liepard|Pansage|Simisage|Pansear|Simisear|Panpour|Simipour|Munna|Musharna|Pidove|Tranquill|Unfezant|Blitzle|Zebstrika|Roggenrola|Boldore|Gigalith|Woobat|Swoobat|Drilbur|Excadrill|Audino|Timburr|Gurdurr|Conkeldurr|Tympole|Palpitoad|Seismitoad|Throh|Sawk|Sewaddle|Swadloon|Leavanny|Venipede|Whirlipede|Scolipede|Cottonee|Whimsicott|Petilil|Lilligant|Basculin|Sandile|Krokorok|Krookodile|Darumaka|Darmanitan|Maractus|Dwebble|Crustle|Scraggy|Scrafty|Sigilyph|Yamask|Cofagrigus|Tirtouga|Carracosta|Archen|Archeops|Trubbish|Garbodor|Zorua|Zoroark|Minccino|Cinccino|Gothita|Gothorita|Gothitelle|Solosis|Duosion|Reuniclus|Ducklett|Swanna|Vanillite|Vanillish|Vanilluxe|Deerling|Sawsbuck|Emolga|Karrablast|Escavalier|Foongus|Amoonguss|Frillish|Jellicent|Alomomola|Joltik|Galvantula|Ferroseed|Ferrothorn|Klink|Klang|Klinklang|Tynamo|Eelektrik|Eelektross|Elgyem|Beheeyem|Litwick|Lampent|Chandelure|Axew|Fraxure|Haxorus|Cubchoo|Beartic|Cryogonal|Shelmet|Accelgor|Stunfisk|Mienfoo|Mienshao|Druddigon|Golett|Golurk|Pawniard|Bisharp|Bouffalant|Rufflet|Braviary|Vullaby|Mandibuzz|Heatmor|Durant|Deino|Zweilous|Hydreigon|Larvesta|Volcarona|Cobalion|Terrakion|Virizion|Tornadus|Thundurus|Reshiram|Zekrom|Landorus|Kyurem|Keldeo|Meloetta|Genesect|Chespin|Quilladin|Chesnaught|Fennekin|Braixen|Delphox|Froakie|Frogadier|Greninja|Bunnelby|Diggersby|Fletchling|Fletchinder|Talonflame|Scatterbug|Spewpa|Vivillon|Litleo|Pyroar|Flabébé|Floette|Florges|Skiddo|Gogoat|Pancham|Pangoro|Furfrou|Espurr|Meowstic|Honedge|Doublade|Aegislash|Spritzee|Aromatisse|Swirlix|Slurpuff|Inkay|Malamar|Binacle|Barbaracle|Skrelp|Dragalge|Clauncher|Clawitzer|Helioptile|Heliolisk|Tyrunt|Tyrantrum|Amaura|Aurorus|Sylveon|Hawlucha|Dedenne|Carbink|Goomy|Sliggoo|Goodra|Klefki|Phantump|Trevenant|Pumpkaboo|Gourgeist|Bergmite|Avalugg|Noibat|Noivern|Xerneas|Yveltal|Zygarde|Diancie|Hoopa|Volcanion|Rowlet|Dartrix|Decidueye|Litten|Torracat|Incineroar|Popplio|Brionne|Primarina|Pikipek|Trumbeak|Toucannon|Yungoos|Gumshoos|Grubbin|Charjabug|Vikavolt|Crabrawler|Crabominable|Oricorio|Cutiefly|Ribombee|Rockruff|Lycanroc|Wishiwashi|Mareanie|Toxapex|Mudbray|Mudsdale|Dewpider|Araquanid|Fomantis|Lurantis|Morelull|Shiinotic|Salandit|Salazzle|Stufful|Bewear|Bounsweet|Steenee|Tsareena|Comfey|Oranguru|Passimian|Wimpod|Golisopod|Sandygast|Palossand|Pyukumuku|Type: Null|Silvally|Minior|Komala|Turtonator|Togedemaru|Mimikyu|Bruxish|Drampa|Dhelmise|Jangmo-o|Hakamo-o|Kommo-o|Tapu Koko|Tapu Lele|Tapu Bulu|Tapu Fini|Cosmog|Cosmoem|Solgaleo|Lunala|Nihilego|Buzzwole|Pheromosa|Xurkitree|Celesteela|Kartana|Guzzlord|Necrozma|Magearna|Marshadow|Poipole|Naganadel|Stakataka|Blacephalon|Zeraora|Meltan|Melmetal|Grookey|Thwackey|Rillaboom|Scorbunny|Raboot|Cinderace|Sobble|Drizzile|Inteleon|Skwovet|Greedent|Rookidee|Corvisquire|Corviknight|Blipbug|Dottler|Orbeetle|Nickit|Thievul|Gossifleur|Eldegoss|Wooloo|Dubwool|Chewtle|Drednaw|Yamper|Boltund|Rolycoly|Carkol|Coalossal|Applin|Flapple|Appletun|Silicobra|Sandaconda|Cramorant|Arrokuda|Barraskewda|Toxel|Toxtricity|Sizzlipede|Centiskorch|Clobbopus|Grapploct|Sinistea|Polteageist|Hatenna|Hattrem|Hatterene|Impidimp|Morgrem|Grimmsnarl|Obstagoon|Perrserker|Cursola|Sirfetch'd|Mr. Rime|Runerigus|Milcery|Alcremie|Falinks|Pincurchin|Snom|Frosmoth|Stonjourner|Eiscue|Indeedee|Morpeko|Cufant|Copperajah|Dracozolt|Arctozolt|Dracovish|Arctovish|Duraludon|Dreepy|Drakloak|Dragapult|Zacian|Zamazenta|Eternatus|Kubfu|Urshifu|Zarude|Regieleki|Regidrago|Glastrier|Spectrier|Calyrex|Wyrdeer|Kleavor|Ursaluna|Basculegion|Sneasler|Overqwil|Enamorus|Sprigatito|Floragato|Meowscarada|Fuecoco|Crocalor|Skeledirge|Quaxly|Quaxwell|Quaquaval|Lechonk|Oinkologne|Tarountula|Spidops|Nymble|Lokix|Pawmi|Pawmo|Pawmot|Tandemaus|Maushold|Fidough|Dachsbun|Smoliv|Dolliv|Arboliva|Squawkabilly|Nacli|Naclstack|Garganacl|Charcadet|Armarouge|Ceruledge|Tadbulb|Bellibolt|Wattrel|Kilowattrel|Maschiff|Mabosstiff|Shroodle|Grafaiai|Bramblin|Brambleghast|Toedscool|Toedscruel|Klawf|Capsakid|Scovillain|Rellor|Rabsca|Flittle|Espathra|Tinkatink|Tinkatuff|Tinkaton|Wiglett|Wugtrio|Bombirdier|Finizen|Palafin|Varoom|Revavroom|Cyclizar|Orthworm|Glimmet|Glimmora|Greavard|Houndstone|Flamigo|Cetoddle|Cetitan|Veluza|Dondozo|Tatsugiri|Annihilape|Clodsire|Farigiraf|Dudunsparce|Kingambit|Great Tusk|Scream Tail|Brute Bonnet|Flutter Mane|Slither Wing|Sandy Shocks|Iron Treads|Iron Bundle|Iron Hands|Iron Jugulis|Iron Moth|Iron Thorns|Frigibax|Arctibax|Baxcalibur|Gimmighoul|Gholdengo|Wo-Chien|Chien-Pao|Ting-Lu|Chi-Yu|Roaring Moon|Iron Valiant|Koraidon|Miraidon|Walking Wake|Iron Leaves|Dipplin|Poltchageist|Sinistcha|Okidogi|Munkidori|Fezandipiti|Ogerpon|Archaludon|Hydrapple|Gouging Fire|Raging Bolt|Iron Boulder|Iron Crown|Terapagos|Pecharunt";
const dexKey=s=>String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/♀/g,'f').replace(/♂/g,'m').replace(/[^a-z0-9]/g,'');
const DEXMAP=(()=>{const m=new Map();DEXN.split('|').forEach((n,i)=>m.set(dexKey(n),i+1));return m;})();
/* "Pikachu", "alolan raichu" and "Shiny Lucario" all find a species; anything else gets no sprite */
function dexId(sp){
  const full=dexKey(sp);
  if(!full)return 0;
  if(DEXMAP.has(full))return DEXMAP.get(full);
  const words=String(sp).split(/[^A-Za-z0-9À-ɏ]+/).filter(Boolean);
  for(let i=words.length-1;i>=0;i--){const k=dexKey(words[i]);if(DEXMAP.has(k))return DEXMAP.get(k);}
  return 0;
}
const SPR_BASE='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
/* Pictures that failed to load (Update 121). A picture that fails is tried from the mirror, a CDN copy of the same files; if both fail it is
   tried again after a wait that doubles each time (20 seconds up to 5 minutes), or as soon as the device is back online. */
const SPR_MIRROR=['https://raw.githubusercontent.com/PokeAPI/sprites/master/','https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/'];
const SPR_WAIT=20000,SPR_WAIT_MAX=300000;
const SPR_BAD={
  m:new Map(),   /* address → {n: failures, t: when to try again} */
  has(u){const f=this.m.get(u);return !!f&&f.t>Date.now();},
  add(u){const f=this.m.get(u),n=f?f.n+1:1;this.m.set(u,{n,t:Date.now()+Math.min(SPR_WAIT_MAX,SPR_WAIT*2**(n-1))});},
  clear(){this.m.clear();}
};
/* the addresses worth trying for a picture, best first: each one is followed by its mirror */
function sprOk(l){
  const out=[];
  l.forEach(u=>{
    const alt=u.startsWith(SPR_MIRROR[0])?SPR_MIRROR[1]+u.slice(SPR_MIRROR[0].length):'';
    [u,alt].forEach(x=>{if(x&&!out.includes(x)&&!SPR_BAD.has(x))out.push(x);});
  });
  return out;
}
/* a picture with nothing left to try left a gap: redraw once it may be tried again */
const sprGone=new Set();
let sprTimer=0;
function sprRetryLater(){
  if(sprTimer||!sprGone.size)return;
  const at=Math.max(...[...sprGone].map(u=>(SPR_BAD.m.get(u)||{t:0}).t));
  sprTimer=setTimeout(()=>{
    sprTimer=0;
    sprGone.forEach(u=>{if(!SPR_BAD.has(u))sprGone.delete(u);});
    scheduleRender();sprRetryLater();
  },Math.max(0,at-Date.now())+200);
}
window.addEventListener('online',()=>{SPR_BAD.clear();if(sprGone.size){sprGone.clear();scheduleRender();}});
function spriteSrcs(id,shiny){
  const l=[];
  if(shiny){
    if(id>0&&id<=493)l.push(SPR_BASE+'versions/generation-iv/platinum/shiny/'+id+'.png');
    if(id>0)l.push(SPR_BASE+'shiny/'+id+'.png');
  }
  if(id>0&&id<=493)l.push(SPR_BASE+'versions/generation-iv/platinum/'+id+'.png');
  if(id>0)l.push(SPR_BASE+id+'.png');
  return sprOk(l);
}
/* ---------- look: bag items ---------- */
const ITEMSL="ability-capsule|ability-urge|abomasite|absolite|absorb-bulb|acro-bike|adamant-orb|adrenaline-orb|adventure-rules|aerodactylite|aggronite|aguav-berry|air-balloon|air-mail|alakazite|altarianite|amaze-mulch|ampharosite|amulet-coin|antidote|apicot-berry|apricorn-box|aqua-suit|armor-fossil|aspear-berry|assault-vest|audinite|auroraticket|awakening|azure-flute|babiri-berry|balm-mushroom|banettite|basement-key|bead-mail|beast-ball|beedrillite|belue-berry|berry-juice|berry-pots|berry-pouch|bicycle|big-malasada|big-mushroom|big-nugget|big-pearl|big-root|bike-voucher|binding-band|black-apricorn|black-belt|black-flute|black-glasses|black-sludge|blastoisinite|blazikenite|bloom-mail|blue-apricorn|blue-card|blue-flute|blue-orb|blue-petal|blue-scarf|blue-shard|bluk-berry|boost-mulch|bottle-cap|brick-mail|bridge-mail-d|bridge-mail-m|bridge-mail-s|bridge-mail-t|bridge-mail-v|bright-powder|bubble-mail|bug-gem|bug-memory|burn-drive|burn-heal|calcium|cameruptite|carbos|card-key|casteliacone|cell-battery|charcoal|charizardite-x|charizardite-y|charti-berry|cheri-berry|cherish-ball|chesto-berry|chilan-berry|chill-drive|choice-band|choice-scarf|choice-specs|chople-berry|claw-fossil|cleanse-tag|clear-bell|clever-wing|coba-berry|coin-case|colbur-berry|colress-machine|comet-shard|common-stone|contest-pass|cornn-berry|coupon-1|coupon-2|coupon-3|cover-fossil|custap-berry|damp-mulch|damp-rock|dark-gem|dark-memory|dark-stone|data-card-01|data-card-02|data-card-03|data-card-04|data-card-05|data-card-06|data-card-07|data-card-08|data-card-09|data-card-10|data-card-11|data-card-12|data-card-13|data-card-14|data-card-15|data-card-16|data-card-17|data-card-18|data-card-19|data-card-20|data-card-21|data-card-22|data-card-23|data-card-24|data-card-25|data-card-26|data-card-27|dawn-stone|deep-sea-scale|deep-sea-tooth|destiny-knot|devon-goods|devon-parts|devon-scope|devon-scuba-gear|diancite|dire-hit|dire-hit-2|dire-hit-3|discount-coupon|dive-ball|dna-splicers|dome-fossil|douse-drive|dowsing-machine|draco-plate|dragon-fang|dragon-gem|dragon-memory|dragon-scale|dragon-skull|dread-plate|dream-ball|dream-mail|dropped-item|dubious-disc|durin-berry|dusk-ball|dusk-stone|earth-plate|eject-button|electirizer|electric-gem|electric-memory|electric-seed|elevator-key|elixir|energy-powder|energy-root|enigma-berry|enigma-stone|enigmatic-card|eon-flute|eon-ticket|escape-rope|ether|everstone|eviolite|exp-share|expert-belt|explorer-kit|fab-mail|fairy-gem|fairy-memory|fame-checker|fashion-case|fast-ball|favored-mail|festival-ticket|fighting-gem|fighting-memory|figy-berry|fire-gem|fire-memory|fire-stone|fishing-rod|fist-plate|flame-mail|flame-orb|flame-plate|float-stone|fluffy-tail|flying-gem|flying-memory|focus-band|focus-sash|forage-bag|fresh-water|friend-ball|full-heal|full-incense|full-restore|galactic-key|galladite|ganlon-berry|garchompite|gardevoirite|gb-sounds|gengarite|genius-wing|ghost-gem|ghost-memory|glalitite|glitter-mail|go-goggles|god-stone|gold-bottle-cap|gold-teeth|good-rod|gooey-mulch|gracidea|gram-1|gram-2|gram-3|grass-gem|grass-mail|grass-memory|grassy-seed|great-ball|green-apricorn|green-petal|green-scarf|green-shard|greet-mail|grepa-berry|grip-claw|griseous-orb|ground-gem|ground-memory|growth-mulch|grubby-hanky|guard-spec|gyaradosite|haban-berry|harbor-mail|hard-stone|heal-ball|heal-powder|health-wing|heart-mail|heart-scale|heat-rock|heavy-ball|helix-fossil|heracronite|hm01|hm02|hm03|hm04|hm05|hm06|hm07|holo-caster|hondew-berry|honey|honor-of-kalos|houndoominite|hp-up|hyper-potion|iapapa-berry|ice-gem|ice-heal|ice-memory|ice-stone|icicle-plate|icy-rock|ilimas-normalium-z|inquiry-mail|insect-plate|intriguing-stone|iron|iron-ball|iron-plate|item-drop|item-urge|jaboca-berry|jade-orb|jaw-fossil|journal|kangaskhanite|kasib-berry|kebia-berry|kee-berry|kelpsy-berry|key-stone|key-to-room-1|key-to-room-2|key-to-room-4|key-to-room-6|kings-rock|lafeather-ball|lagging-tail|lagigaton-ball|lagreat-ball|laheavy-ball|lajet-ball|laleaden-ball|lansat-berry|laorigin-ball|lapoke-ball|lastrange-ball|latiasite|latiosite|laultra-ball|lava-cookie|lawing-ball|lax-incense|leaf-stone|left-poke-ball|leftovers|lemonade|lens-case|leppa-berry|letter|level-ball|liberty-pass|liechi-berry|life-orb|lift-key|light-ball|light-clay|light-stone|like-mail|lock-capsule|looker-ticket|loot-sack|lopunnite|lost-item|love-ball|lucarionite|luck-incense|lucky-egg|lucky-punch|lum-berry|luminous-moss|lumiose-galette|lunar-wing|lure-ball|lustrous-orb|luxury-ball|mach-bike|machine-part|macho-brace|magma-emblem|magma-stone|magma-suit|magmarizer|magnet|mago-berry|magost-berry|makeup-bag|manectite|maranga-berry|master-ball|mawilite|max-elixir|max-ether|max-potion|max-repel|max-revive|meadow-plate|mech-mail|medal-box|medichamite|mega-anchor|mega-anklet|mega-bracelet|mega-charm|mega-cuff|mega-glasses|mega-glove|mega-pendant|mega-ring|mega-stickpin|mega-tiara|member-card|mental-herb|metagrossite|metal-coat|metal-powder|meteorite|meteorite-shard|metronome|mewtwonite-x|mewtwonite-y|micle-berry|mind-plate|miracle-seed|misty-seed|moomoo-milk|moon-ball|moon-flute|moon-stone|mosaic-mail|muscle-band|muscle-wing|mystery-egg|mystic-water|mysticticket|nanab-berry|nest-ball|net-ball|never-melt-ice|nomel-berry|normal-gem|nugget|oaks-letter|oaks-parcel|occa-berry|odd-incense|odd-keystone|old-amber|old-charm|old-gateau|old-rod|old-sea-map|oran-berry|orange-mail|orange-petal|oval-charm|oval-stone|pair-of-tickets|pal-pad|pamtre-berry|paralyze-heal|parcel|park-ball|pass|pass-orb|passho-berry|payapa-berry|pearl|pearl-string|pecha-berry|permit|persim-berry|petaya-berry|photo-album|pidgeotite|pinap-berry|pink-apricorn|pink-nectar|pink-petal|pink-scarf|pinsirite|pixie-plate|plasma-card|plume-fossil|poffin-case|point-card|poison-barb|poison-gem|poison-memory|poke-ball|poke-doll|poke-flute|poke-radar|poke-toy|pokeblock-case|pokeblock-kit|pomeg-berry|potion|powder-jar|power-anklet|power-band|power-belt|power-bracer|power-herb|power-lens|power-plant-pass|power-weight|pp-max|pp-up|premier-ball|pretty-wing|prism-scale|prison-bottle|professors-mask|profs-letter|prop-case|protective-pads|protector|protein|psychic-gem|psychic-memory|psychic-seed|pure-incense|purple-nectar|purple-petal|qualot-berry|quick-ball|quick-claw|quick-powder|rabuta-berry|rage-candy-bar|rainbow-flower|rainbow-pass|rainbow-wing|rare-bone|rare-candy|rawst-berry|razor-claw|razor-fang|razz-berry|reaper-cloth|red-apricorn|red-card|red-chain|red-flute|red-nectar|red-orb|red-petal|red-scale|red-scarf|red-shard|relic-band|relic-copper|relic-crown|relic-gold|relic-silver|relic-statue|relic-vase|repeat-ball|repel|reply-mail|reset-urge|resist-wing|retro-mail|reveal-glass|revival-herb|revive|rich-mulch|ride-pager|rindo-berry|ring-target|rm-1-key|rm-2-key|rm-4-key|rm-6-key|rock-gem|rock-incense|rock-memory|rocky-helmet|roller-skates|root-fossil|rose-incense|roseli-berry|roto-bargain|roto-boost|roto-catch|roto-encounter|roto-exp-points|roto-friendship|roto-hatch|roto-hp-restore|roto-pp-restore|roto-prize-money|roto-stealth|rowap-berry|rsvp-mail|ruby|rule-book|sablenite|sachet|sacred-ash|safari-ball|safety-goggles|sail-fossil|salac-berry|salamencite|sapphire|scanner|sceptilite|scizorite|scope-lens|sea-incense|seal-bag|seal-case|secret-key|secret-potion|shadow-mail|shalour-sable|sharp-beak|sharpedonite|shed-shell|shell-bell|shiny-charm|shiny-stone|shoal-salt|shoal-shell|shock-drive|shuca-berry|silk-scarf|silph-scope|silver-powder|silver-wing|sitrus-berry|skull-fossil|sky-plate|slowbronite|slowpoke-tail|smoke-ball|smooth-rock|snow-mail|snowball|soda-pop|soft-sand|soot-sack|soothe-bell|soul-dew|space-mail|sparkling-stone|spell-tag|spelon-berry|splash-plate|spooky-plate|sport-ball|sprayduck|sprinklotad|squirt-bottle|ss-ticket|stable-mulch|star-piece|stardust|starf-berry|steel-gem|steel-mail|steel-memory|steelixite|stick|sticky-barb|stone-plate|storage-key|strange-souvenir|suite-key|sun-flute|sun-stone|super-potion|super-repel|super-rod|surge-badge|surprise-mulch|swampertite|sweet-heart|swift-wing|tamato-berry|tanga-berry|tea|teachy-tv|terrain-extender|thanks-mail|thick-club|thunder-stone|tidal-bell|timer-ball|tiny-mushroom|tm-case|tmv-pass|town-map|toxic-orb|toxic-plate|travel-trunk|tri-pass|tropic-mail|tunnel-mail|twisted-spoon|tyranitarite|ultra-ball|unown-report|up-grade|venusaurite|vs-recorder|vs-seeker|wacan-berry|wailmer-pail|water-gem|water-memory|water-stone|watmel-berry|wave-incense|wave-mail|weakness-policy|wepear-berry|whipped-dream|white-apricorn|white-flute|white-herb|wide-lens|wiki-berry|wise-glasses|wood-mail|works-key|x-accuracy|x-accuracy-2|x-accuracy-3|x-accuracy-6|x-attack|x-attack-2|x-attack-3|x-attack-6|x-defense|x-defense-2|x-defense-3|x-defense-6|x-sp-atk|x-sp-atk-2|x-sp-atk-3|x-sp-atk-6|x-sp-def|x-sp-def-2|x-sp-def-3|x-sp-def-6|x-speed|x-speed-2|x-speed-3|x-speed-6|xtransceiver|yache-berry|yellow-apricorn|yellow-flute|yellow-nectar|yellow-petal|yellow-scarf|yellow-shard|z-power-ring|z-ring|zap-plate|zinc|zoom-lens|zygarde-cube";
const ITEM_BASE='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/';
const ITEMMAP=(()=>{const m=new Map();ITEMSL.split('|').forEach(s=>m.set(dexKey(s),s));return m;})();
/* "Poké Ball", "great balls", "Oran" and "Mega Bracelet" all find an icon; anything else gets none */
function itemSlug(name){
  const k=dexKey(name);
  if(!k)return '';
  const tries=[k];
  if(k.slice(-3)==='ies')tries.push(k.slice(0,-3)+'y');
  if(k.slice(-2)==='es')tries.push(k.slice(0,-2));
  if(k.slice(-1)==='s')tries.push(k.slice(0,-1));
  tries.push(k+'berry');
  for(let i=0;i<tries.length;i++)if(ITEMMAP.has(tries[i]))return ITEMMAP.get(tries[i]);
  return '';
}
const ITEM_CAPS={pp:'PP',hp:'HP',tm:'TM',hm:'HM',tr:'TR',x:'X',z:'Z',xl:'XL'};
const BALLS=ITEMSL.split('|').filter(s=>/-ball$/.test(s)&&!/^(la|left)/.test(s));
const itemLabel=slug=>slug.split('-').map(w=>w==='poke'?'Poké':(ITEM_CAPS[w]||w.charAt(0).toUpperCase()+w.slice(1))).join(' ');
/* ---------- species info: types and base stats for all 1025 species, plus every official Mega form. Generated by gen_dex.js from @pkmn/dex. ---------- */
const DEXD="4.7.49.49.65.65.45|4.7.62.63.80.80.60|4.7.82.83.100.100.80|1..52.43.60.50.65|1..64.58.80.65.80|1.9.84.78.109.85.100|2..48.65.50.64.43|2..63.80.65.80.58|2..83.100.85.105.78|11..30.35.20.20.45|11..20.55.25.25.30|11.9.45.50.90.80.70|11.7.35.30.20.20.50|11.7.25.50.25.25.35|11.7.90.40.45.80.75|0.9.45.40.35.35.56|0.9.60.55.50.50.71|0.9.80.75.70.70.101|0..56.35.25.35.72|0..81.60.50.70.97|0.9.60.30.31.31.70|0.9.90.65.61.61.100|7..60.44.40.54.55|7..95.69.65.79.80|3..55.40.50.50.90|3..90.55.90.80.110|8..75.85.20.30.40|8..100.110.45.55.65|7..47.52.40.40.41|7..62.67.55.55.56|7.8.92.87.75.85.76|7..57.40.40.40.50|7..72.57.55.55.65|7.8.102.77.85.75.85|17..45.48.60.65.35|17..70.73.95.90.60|1..41.40.50.65.65|1..76.75.81.100.100|0.17.45.20.45.25.20|0.17.70.45.85.50.45|7.9.45.35.30.40.55|7.9.80.70.65.75.90|4.7.50.55.75.65.30|4.7.65.70.85.75.40|4.7.80.85.110.90.50|11.4.70.55.45.55.25|11.4.95.80.60.80.30|11.7.55.50.40.55.45|11.7.65.60.90.75.90|8..55.25.35.45.95|8..100.50.50.70.120|0..45.35.40.40.90|0..70.60.65.65.115|2..52.48.65.50.55|2..82.78.95.80.85|6..80.35.35.45.70|6..105.60.60.70.95|1..70.45.70.50.60|1..110.80.100.80.95|2..50.40.40.40.90|2..65.65.50.50.90|2.6.95.95.70.90.70|10..20.15.105.55.90|10..35.30.120.70.105|10..50.45.135.95.120|6..80.50.35.35.35|6..100.70.50.60.45|6..130.80.65.85.55|4.7.75.35.70.30.40|4.7.90.50.85.45.55|4.7.105.65.100.70.70|2.7.40.35.50.100.70|2.7.70.65.80.120.100|12.8.80.100.30.30.20|12.8.95.115.45.45.35|12.8.120.130.55.65.45|1..85.55.65.65.90|1..100.70.80.80.105|2.10.65.65.40.40.15|2.10.75.110.100.80.30|3.16.35.70.95.55.45|3.16.60.95.120.70.70|0.9.90.55.58.62.60|0.9.85.45.35.35.75|0.9.110.70.60.60.110|2..45.55.45.70.45|2.5.70.80.70.95.70|7..80.50.40.50.25|7..105.75.65.100.50|2..65.100.45.25.40|2.5.95.180.85.45.70|13.7.35.30.100.35.80|13.7.50.45.115.55.95|13.7.65.60.130.75.110|12.8.45.160.30.45.70|10..48.45.43.90.42|10..73.70.73.115.67|2..105.90.25.25.50|2..130.115.50.50.75|3..30.50.55.55.100|3..50.70.80.80.150|4.10.40.80.60.45.40|4.10.95.85.125.75.55|8..50.95.40.50.35|8..80.110.50.80.45|6..120.53.35.110.87|6..105.79.35.110.76|0..55.75.60.75.30|7..65.95.60.45.35|7..90.120.85.70.60|8.12.85.95.30.30.25|8.12.130.120.45.45.40|0..5.5.35.105.50|4..55.115.100.40.60|0..95.80.40.80.90|2..40.70.70.25.60|2..65.95.95.45.85|2..67.60.35.50.63|2..92.65.65.80.68|2..45.55.70.55.85|2.10.75.85.100.85.115|10.17.45.65.100.120.90|11.9.110.80.55.80.105|5.10.50.35.115.95.95|3..83.57.95.85.105|1..95.57.100.85.93|11..125.100.55.70.85|0..100.95.40.70.110|2..10.55.15.20.80|2.9.125.79.60.100.81|2.5.85.80.85.95.60|0..48.48.48.48.48|0..55.50.45.65.55|2..65.60.110.95.65|3..65.60.110.95.130|1..130.60.95.110.65|0..60.70.85.75.40|12.2.40.100.90.55.35|12.2.60.125.115.70.55|12.2.80.90.55.45.55|12.2.115.105.65.70.80|12.9.105.65.60.75.130|0..110.65.65.110.30|5.9.85.100.95.125.85|3.9.90.85.125.90.100|1.9.100.90.125.85.90|14..64.45.50.50.50|14..84.65.70.70.70|14.9.134.95.100.100.80|10..110.90.154.90.130|10..100.100.100.100.100|4..49.65.49.65.45|4..62.80.63.80.60|4..82.100.83.100.80|1..52.43.60.50.65|1..64.58.80.65.80|1..84.78.109.85.100|2..65.64.44.48.43|2..80.80.59.63.58|2..105.100.79.83.78|0..46.34.35.45.20|0..76.64.45.55.90|0.9.30.30.36.56.50|0.9.50.50.86.96.70|11.9.20.30.40.80.55|11.9.35.50.55.110.85|11.7.60.40.40.40.30|11.7.90.70.60.70.40|7.9.90.80.70.80.130|2.3.38.38.56.56.67|2.3.58.58.76.76.67|3..40.15.35.35.60|17..25.28.45.55.15|0.17.30.15.40.20.15|17..20.65.40.65.20|17.9.40.85.80.105.40|10.9.50.45.70.45.70|10.9.75.70.95.70.95|3..40.40.65.45.35|3..55.55.80.60.45|3..75.85.115.90.55|4..80.95.90.100.50|2.17.20.50.20.50.40|2.17.50.80.60.80.50|12..100.115.30.65.30|2..75.75.90.100.70|4.9.35.40.35.55.50|4.9.45.50.45.65.80|4.9.55.70.55.95.110|0..70.55.40.55.85|4..30.30.30.30.30|4..75.55.105.85.30|11.9.65.45.75.45.95|2.8.45.45.25.25.15|2.8.85.85.65.65.35|10..65.60.130.95.110|15..65.110.60.130.65|15.9.85.42.85.42.91|2.10.75.80.100.110.30|13..60.60.85.85.85|10..72.48.72.48.48|10..33.58.33.58.33|0.10.80.65.90.65.85|11..65.90.35.35.15|11.16.90.140.60.60.40|0..70.70.65.65.45|8.9.75.105.35.65.85|16.8.85.200.55.65.30|17..80.50.40.40.30|17..120.75.60.60.45|2.7.95.85.55.55.85|11.16.130.100.55.80.65|11.12.10.230.10.230.5|11.6.125.75.40.95.85|15.5.95.55.35.75.115|0..80.50.50.50.40|0..130.75.75.75.55|1..40.40.70.40.20|1.12.50.120.90.80.30|5.8.50.40.30.30.50|5.8.100.80.60.60.50|2.12.55.95.65.95.35|2..65.35.65.35.65|2..105.75.105.75.45|5.9.55.45.65.45.75|2.9.40.70.80.140.70|16.9.80.140.40.70.70|15.1.60.30.80.50.65|15.1.90.50.110.80.95|2.14.95.95.95.95.85|8..60.60.40.40.40|8..120.120.60.60.50|0..80.90.105.95.60|0..95.62.85.65.85|0..20.35.20.45.75|6..35.35.35.35.35|6..95.95.35.110.70|5.10.30.15.85.65.65|3..63.37.65.55.95|1..75.37.70.55.83|0..80.105.40.70.100|0..10.10.75.135.55|3..85.75.115.100.115|1..115.85.90.75.100|2..75.115.90.115.85|12.8.64.50.45.50.41|12.8.84.70.65.70.51|12.15.134.110.95.100.61|10.9.90.130.90.154.110|1.9.130.90.110.154.90|10.4.100.100.100.100.100|4..45.35.65.55.70|4..65.45.85.65.95|4..85.65.105.85.120|1..60.40.70.50.45|1.6.85.60.85.60.55|1.6.120.70.110.70.80|2..70.50.50.50.40|2.8.85.70.60.70.50|2.8.110.90.85.90.60|15..55.35.30.30.35|15..90.70.60.60.70|0..30.41.30.41.60|0..70.61.50.61.100|11..45.35.20.30.20|11..35.55.25.25.15|11.9.70.50.100.50.65|11..35.55.25.25.15|11.7.50.70.50.90.65|2.4.30.30.40.50.30|2.4.50.50.60.70.50|2.4.70.70.90.100.70|4..40.50.30.30.30|4.15.70.40.60.40.60|4.15.100.60.90.60.80|0.9.55.30.30.30.85|0.9.85.60.75.50.125|2.9.30.30.55.30.85|2.9.50.100.95.70.65|10.17.25.25.45.35.40|10.17.35.35.65.55.50|10.17.65.65.125.115.80|11.2.30.32.50.52.65|11.9.60.62.100.82.80|4..40.60.40.60.35|4.6.130.80.60.60.70|0..60.60.35.35.30|0..80.80.55.55.90|0..160.100.95.65.100|11.8.45.90.30.30.40|11.9.90.45.50.50.160|11.13.90.45.30.30.40|0..51.23.51.23.28|0..71.43.71.43.48|0..91.63.91.73.68|6..60.30.20.30.25|6..120.60.40.60.50|0.17.20.40.20.40.20|12..45.135.45.90.30|0..45.45.35.35.50|0..65.65.55.55.90|15.13.75.75.65.65.50|16.17.85.85.55.55.50|16.12.70.100.40.40.30|16.12.90.140.50.50.40|16.12.110.180.60.60.50|6.10.40.55.40.55.60|6.10.60.75.60.75.80|3..45.40.65.40.65|3..75.60.105.60.105|3..50.40.85.75.95|3..40.50.75.85.95|11..73.75.47.85.85|11..47.75.73.85.85|4.7.60.45.100.80.65|7..43.53.43.53.40|7..73.83.73.83.55|2.15.90.20.65.20.65|2.15.120.40.95.40.95|2..70.35.70.35.60|2..90.45.90.45.60|1.8.60.40.65.45.35|1.8.100.70.105.75.40|1..85.140.85.70.20|10..25.35.70.80.60|10..45.65.90.110.80|0..60.60.60.60.60|8..100.45.45.45.10|8.14.70.50.50.50.70|8.14.100.80.80.80.100|4..85.40.85.40.35|4.15.115.60.115.60.55|0.9.40.60.40.75.50|14.9.70.90.70.105.80|0..115.60.60.60.90|7..100.60.100.60.65|12.10.55.65.95.85.70|12.10.95.85.55.65.70|2.8.48.43.46.41.60|2.8.78.73.76.71.60|2..80.65.50.35.35|2.15.120.85.90.55.55|8.10.40.55.40.70.55|8.10.70.105.70.120.75|12.4.41.77.61.87.23|12.4.81.97.81.107.43|12.11.95.50.40.50.75|12.11.125.100.70.80.45|2..15.20.10.55.80|2..60.79.100.125.81|0..70.70.70.70.70|0..90.70.60.120.40|13..75.35.63.33.45|13..115.65.83.63.65|13..40.90.30.90.25|13..70.130.60.130.25|4.9.68.83.72.87.51|10..50.80.95.90.65|15..130.60.75.60.75|10..23.48.23.48.23|5..50.50.50.50.50|5..80.80.80.80.80|5.2.40.50.55.50.25|5.2.60.70.75.70.45|5.2.80.90.95.90.65|2..64.85.74.55.32|2..104.105.94.75.52|2..84.105.114.75.52|2.12.90.130.45.65.55|2..30.55.40.65.97|14..75.60.40.30.50|14..95.100.60.50.50|14.9.135.80.110.80.100|16.10.55.80.35.60.30|16.10.75.100.55.80.50|16.10.135.130.95.90.70|12..100.200.50.100.50|5..50.100.100.200.50|16..75.150.75.150.50|14.10.80.90.110.130.110|14.10.90.80.130.110.110|2..100.90.150.140.90|8..150.140.100.90.90|14.9.150.90.150.90.95|16.10.100.100.100.100.100|10..150.50.150.50.150|4..68.64.45.55.31|4..89.85.55.65.36|4.8.109.105.75.85.56|1..58.44.58.44.61|1.6.78.52.78.52.81|1.6.104.71.104.71.108|2..51.53.61.56.40|2..66.68.81.76.50|2.16.86.88.111.101.60|0.9.55.30.30.30.60|0.9.75.50.40.40.80|0.9.120.70.50.60.100|0..45.40.35.40.31|0.2.85.60.55.60.71|11..25.41.25.41.25|11..85.51.55.51.65|3..65.34.40.34.45|3..85.49.60.49.60|3..120.79.95.79.70|4.7.30.35.50.70.55|4.7.70.65.125.105.90|12..125.40.30.30.58|12..165.60.65.50.58|12.16.42.118.42.88.30|12.16.52.168.47.138.30|11..29.45.29.45.36|11.4.59.85.79.105.36|11.9.94.50.94.50.66|11.9.30.42.30.42.70|11.9.80.102.80.102.40|3..45.70.45.90.95|2..65.35.60.30.85|2..105.55.85.50.115|4..35.45.62.53.35|4..60.70.87.78.85|2..48.48.57.62.34|2.8.83.68.92.82.39|0..100.66.60.66.115|13.9.50.34.60.44.70|13.9.80.44.90.54.80|0..66.44.44.56.85|0..76.84.54.96.105|13..60.60.105.105.105|15.9.125.52.105.52.71|0..55.42.42.37.85|0..82.64.64.59.112|10..30.50.65.50.45|7.15.63.47.41.41.74|7.15.93.67.71.61.84|16.10.24.86.24.86.23|16.10.89.116.79.116.33|12..80.95.10.45.10|10.17.25.45.70.90.60|0..5.5.15.65.30|0.9.65.45.92.42.91|13.15.92.108.92.108.35|14.8.70.45.40.45.42|14.8.90.65.50.55.82|14.8.130.95.80.85.102|0..85.40.40.85.5|6..70.40.35.40.60|6.16.110.70.115.70.90|8..72.78.38.42.32|8..112.118.68.72.47|7.11.50.90.30.55.65|7.15.90.110.60.75.95|7.6.61.40.61.40.50|7.6.106.65.86.65.85|4..100.72.90.72.46|2..49.56.49.61.66|2..69.76.69.86.91|2.9.20.50.60.120.50|4.5.62.50.62.60.40|4.5.92.75.92.85.60|15.5.120.65.45.85.125|3.16.70.115.130.90.60|0..85.95.80.95.50|8.12.140.130.55.55.40|4..100.125.110.50.50|3..123.67.95.85.95|1..95.67.125.95.83|17.9.50.95.120.115.80|11.9.76.86.116.56.95|4..110.130.60.65.95|5..60.110.130.95.65|8.9.95.125.45.75.95|5.8.130.80.70.60.80|0..80.70.135.75.90|10.6.125.65.65.115.80|12.16.55.145.75.150.40|13..100.135.65.135.45|5.13.80.70.80.70.110|3.13.50.77.95.77.91|10..75.130.75.130.95|10..105.105.105.105.80|10..125.70.125.70.115|16.14.120.120.150.100.90|2.14.120.100.150.120.100|1.16.90.106.130.106.77|0..160.110.80.110.100|13.14.100.120.100.120.90|10..70.110.75.120.85|2..80.80.80.80.80|2..100.100.100.100.100|15..90.90.135.90.125|4..100.100.100.100.100|0..120.120.120.120.120|10.1.100.100.100.100.100|4..45.55.45.55.63|4..60.75.60.75.83|4..75.95.75.95.113|1..63.45.45.45.45|1.6.93.55.70.55.55|1.6.123.65.100.65.65|2..55.45.63.45.45|2..75.60.83.60.60|2..100.85.108.70.70|0..55.39.35.39.42|0..85.69.60.69.77|0..60.45.25.45.55|0..80.65.35.65.60|0..110.90.45.90.80|15..50.37.50.37.66|15..88.50.88.50.106|4..53.48.53.48.64|4..98.63.98.63.101|1..53.48.53.48.64|1..98.63.98.63.101|2..53.48.53.48.64|2..98.63.98.63.101|10..25.45.67.55.24|10..55.85.107.95.29|0.9.55.50.36.30.43|0.9.77.62.50.42.65|0.9.115.80.65.55.93|3..60.32.50.32.76|3..100.63.80.63.116|12..75.85.25.25.15|12..105.105.50.40.20|12..135.130.60.80.25|10.9.45.43.55.43.72|10.9.57.55.77.55.114|8..85.40.30.45.68|8.16.135.60.50.65.88|0..60.86.60.86.50|6..80.55.25.35.35|6..105.85.40.50.40|6..140.95.55.65.45|2..50.40.50.40.64|2.8.65.55.65.55.69|2.8.95.75.85.75.74|6..100.85.30.85.45|6..125.75.30.75.85|11.4.53.70.40.60.42|11.4.63.90.50.80.42|11.4.103.80.70.80.92|11.7.45.59.30.39.57|11.7.55.99.40.79.47|11.7.100.89.55.69.112|4.17.27.60.37.50.66|4.17.67.85.77.75.116|4..35.50.70.50.30|4..60.75.110.75.90|2..92.65.80.55.98|8.15.72.35.35.35.65|8.15.82.45.45.45.74|8.15.117.80.65.70.92|1..90.45.15.45.50|1..140.55.30.55.95|4..86.67.106.67.60|11.12.65.85.35.35.55|11.12.105.125.65.75.45|15.6.75.70.35.70.48|15.6.90.115.45.115.58|10.9.58.80.103.80.97|13..30.85.55.65.30|13..50.145.95.105.30|2.12.78.103.53.45.22|2.12.108.133.83.65.32|12.9.112.45.74.45.70|12.9.140.65.112.65.110|7..50.62.40.62.65|7..95.82.60.82.75|15..65.40.80.40.65|15..105.60.120.60.105|0..50.40.40.40.75|0..95.60.65.60.115|10..30.50.55.65.45|10..45.70.75.85.55|10..55.95.95.110.65|10..30.40.105.50.20|10..40.50.125.60.30|10..65.75.125.85.30|2.9.44.50.44.50.55|2.9.87.63.87.63.98|5..50.50.65.60.44|5..65.65.80.75.59|5..95.85.110.95.79|0.4.60.50.40.50.75|0.4.100.70.60.70.95|3.9.75.60.75.60.103|11..75.45.40.45.60|11.16.135.105.60.105.20|4.7.55.45.55.55.15|4.7.85.70.85.80.30|2.13.40.50.65.85.40|2.13.60.70.85.105.60|2..75.80.40.45.65|11.3.47.50.57.50.65|11.3.77.60.97.60.108|4.16.50.91.24.86.10|4.16.94.131.54.116.20|16..55.70.45.60.30|16..80.95.70.85.50|16..100.115.70.85.90|3..55.40.45.40.60|3..85.70.75.70.40|3..115.80.105.80.50|10..55.55.85.55.30|10..75.75.125.95.40|13.1.30.55.65.55.20|13.1.40.60.95.60.55|13.1.55.90.145.90.80|14..87.60.30.40.57|14..117.70.40.50.67|14..147.90.60.70.97|5..70.40.60.40.40|5..130.80.70.80.50|5..50.50.95.135.105|11..40.85.40.65.25|11..70.40.100.60.145|8.3.66.84.81.99.32|6..85.50.55.50.65|6..125.60.95.60.105|14..120.90.60.90.48|8.13.74.50.35.50.35|8.13.124.80.55.80.55|15.16.85.70.40.40.60|15.16.125.100.60.70.70|0..110.95.40.95.55|0.9.83.50.37.50.60|0.9.123.75.57.75.80|15.9.55.75.45.65.60|15.9.65.105.55.95.80|1..97.66.105.66.65|11.16.109.112.48.48.109|15.14.65.50.45.50.38|15.14.85.70.65.70.58|15.14.105.90.125.90.98|11.1.85.55.50.55.60|11.1.60.65.135.105.100|16.6.90.129.90.72.108|12.6.129.90.72.90.108|4.6.90.72.90.129.108|9..115.70.125.80.111|3.9.115.70.125.80.111|14.1.120.100.150.120.90|14.3.150.120.120.100.90|8.9.125.90.115.80.101|14.5.130.90.130.90.95|2.6.72.90.129.90.108|0.10.77.77.128.128.90|11.16.120.95.120.95.99|4..61.65.48.45.38|4..78.95.56.58.57|4.6.107.122.74.75.64|1..45.40.62.60.60|1..59.58.90.70.73|1.10.69.72.114.100.104|2..56.40.62.44.71|2..63.52.83.56.97|2.15.95.67.103.71.122|0..36.38.32.36.57|0.8.56.77.50.77.78|0.9.50.43.40.38.62|1.9.73.55.56.52.84|1.9.81.71.74.69.126|11..35.40.27.25.35|11..22.60.27.30.29|11.9.52.50.90.50.89|1.0.50.58.73.54.72|1.0.68.72.109.66.106|17..38.39.61.79.42|17..45.47.75.98.52|17..65.68.112.154.75|4..65.48.62.57.52|4..100.62.97.81.68|6..82.62.46.48.43|6.15.124.78.69.71.58|0..80.60.65.90.102|10..48.54.63.60.68|10..48.76.83.81.104|16.13.80.100.35.37.28|16.13.110.150.45.49.35|16.13.50.140.50.140.60|17..52.60.63.65.23|17..72.72.99.89.29|17..48.66.59.57.49|17..80.86.85.75.72|15.10.54.53.37.46.45|15.10.92.88.68.75.73|12.2.52.67.39.56.50|12.2.105.115.54.86.68|7.2.60.60.60.60.30|7.14.75.90.97.123.44|2..53.62.58.63.44|2..73.88.120.89.59|3.0.38.33.61.43.70|3.0.55.52.109.94.109|12.14.89.77.45.45.48|12.14.121.119.69.59.71|12.5.59.50.67.63.46|12.5.77.72.99.92.58|17..65.65.110.130.60|6.9.92.75.74.63.118|3.17.58.57.81.67.101|12.17.50.150.50.150.50|14..50.35.55.75.40|14..75.53.83.113.60|14..100.70.110.150.80|16.17.80.91.80.87.75|13.4.70.48.50.60.38|13.4.110.76.65.82.56|13.4.66.70.44.55.51|13.4.90.122.58.75.84|5..69.85.32.35.28|5..117.184.44.46.28|9.14.30.35.45.40.55|9.14.70.80.97.80.123|17..131.95.131.98.99|15.9.131.95.131.98.99|14.8.100.121.81.95.95|12.17.100.150.100.150.50|10.13.110.60.150.130.70|1.2.110.120.130.90.70|4.9.55.55.50.50.42|4.9.75.75.70.70.52|4.13.107.75.100.100.70|1..65.40.60.40.70|1..85.50.80.50.90|1.15.115.90.80.90.60|2..54.54.66.56.40|2..69.69.91.81.50|2.17.74.74.126.116.60|0.9.75.30.30.30.65|0.9.85.50.40.50.75|0.9.120.75.75.75.60|0..70.30.30.30.45|0..110.60.55.60.45|11..62.45.55.45.46|11.3.82.95.55.75.36|11.3.70.90.145.75.43|6..82.57.42.47.63|6.5.132.77.62.67.43|1.9.70.70.98.70.93|11.17.45.40.55.40.84|11.17.55.60.95.70.124|12..65.40.30.40.60|12..115.65.55.65.112|2..20.20.25.25.40|7.2.53.62.43.52.45|7.2.63.152.53.142.35|8..100.70.45.55.45|8..125.100.55.85.35|2.11.40.52.40.72.27|2.11.70.92.50.132.42|4..55.35.50.35.35|4..105.90.80.90.45|4.17.35.55.65.75.15|4.17.45.80.90.100.30|7.1.44.40.71.40.77|7.1.64.60.111.60.117|0.6.75.50.45.50.50|0.6.125.80.55.60.60|4..30.38.30.38.32|4..40.48.40.48.62|4..120.98.50.98.72|17..52.90.82.110.100|0.10.60.80.90.110.60|6..120.90.40.60.80|11.2.35.40.20.30.80|11.2.125.140.60.90.40|13.8.55.80.70.45.15|13.8.75.110.100.75.35|2..60.130.30.130.5|0..95.95.95.95.59|0..95.95.95.95.95|12.9.100.60.100.60.120|0..115.65.75.95.65|1.14.78.135.91.85.36|3.16.98.63.40.73.96|13.17.90.80.50.105.96|2.10.105.70.70.70.92|0.14.60.85.135.91.36|13.4.131.100.86.90.40|14..55.65.45.45.45|14.6.75.90.65.70.65|14.6.110.125.100.105.85|3.17.115.85.95.75.130|10.17.85.75.130.115.95|4.17.130.115.85.95.75|2.17.75.115.95.130.85|10..29.31.29.31.37|10..29.131.29.131.37|10.16.137.107.113.89.97|10.13.113.89.137.107.97|12.7.53.47.127.131.103|11.6.139.139.53.53.79|11.6.137.37.137.37.151|3..89.71.173.71.83|16.9.101.103.107.101.61|4.16.181.131.59.31.109|15.14.101.53.97.53.43|10..107.101.127.89.79|16.17.95.115.130.115.65|6.13.125.80.90.90.125|7..73.67.73.67.73|7.14.73.73.127.73.121|12.16.131.211.53.101.13|1.13.127.53.151.79.107|3..112.75.102.80.143|16..65.65.55.35.34|16..143.143.80.65.34|4..65.50.40.40.65|4..85.70.55.60.80|4..125.90.60.70.85|1..71.40.40.40.69|1..86.60.55.60.94|1..116.75.65.75.119|2..40.40.70.40.70|2..60.55.95.55.90|2..85.65.125.65.120|0..55.55.35.35.25|0..95.95.55.75.20|9..47.35.33.35.57|9..67.55.43.55.77|9.16.87.105.53.85.67|11..20.20.25.45.45|11.10.35.80.50.90.30|11.10.45.110.80.120.90|15..28.28.47.52.50|15..58.58.87.92.90|4..40.60.40.60.10|4..50.90.80.120.60|0..40.55.40.45.48|0..80.100.60.90.88|2..64.50.38.38.44|2.12.115.90.48.68.74|3..45.50.40.50.26|3..90.60.90.60.121|12..40.50.40.50.30|12.1.60.90.60.70.50|12.1.80.120.80.90.30|4.14.40.80.40.40.20|4.14.110.80.95.60.70|4.14.85.80.100.80.30|8..57.75.35.50.46|8..107.125.65.70.71|9.2.85.55.85.95.85|2..63.40.40.30.66|2..123.60.60.50.136|3.7.38.35.54.35.40|3.7.98.70.114.70.75|1.11.65.45.50.50.45|1.11.115.65.90.90.65|6..68.60.50.50.32|6..118.90.70.80.42|13..45.45.74.54.50|13..65.65.134.114.70|10..30.45.56.53.39|10..40.65.86.73.49|10.17.90.95.136.103.29|15.17.45.30.55.40.50|15.17.60.45.75.55.70|15.17.120.65.95.75.60|15.0.90.101.60.81.95|16..110.100.50.60.50|13..95.50.145.130.30|6..135.95.68.82.65|5.10.85.75.110.100.70|8.13.95.145.50.105.30|17..40.40.50.61.34|17..60.75.110.121.64|6..100.100.70.60.75|3..101.95.91.85.15|5.11.25.35.45.30.20|5.11.65.60.125.90.65|12..125.135.20.20.70|5..80.110.65.90.50|10.0.65.55.105.95.95|3.15.95.58.70.58.97|16..80.49.40.49.40|16..130.69.80.69.30|3.14.100.90.80.70.75|3.5.100.90.90.80.55|2.14.90.100.70.80.75|2.5.90.100.80.90.55|16.14.95.115.120.50.85|14.13.60.30.40.30.82|14.13.80.50.60.50.102|14.13.120.75.100.75.142|17..120.115.80.115.138|6..120.115.80.115.138|7.14.85.95.145.95.130|6..90.60.53.50.72|6.15.130.100.63.60.97|15.4.120.105.70.95.105|3..100.50.100.50.200|14..100.50.100.50.80|5..145.130.65.110.30|13..65.60.145.80.130|10.4.80.80.80.80.80|0.10.105.72.105.75.65|11.12.135.95.45.70.85|8.0.140.105.45.80.50|2.13.112.65.80.75.78|6.7.130.60.40.80.120|15.7.115.95.65.65.85|17.9.115.70.135.80.106|4..61.54.45.45.65|4..80.63.60.63.83|4.15.110.70.81.70.123|1..45.59.63.40.36|1..55.78.90.58.49|1.13.75.100.110.75.66|2..65.45.50.45.50|2..85.65.65.60.65|2.6.120.80.85.75.85|0..45.40.35.45.35|0..100.75.59.80.65|11..41.45.29.40.20|11..79.92.52.86.35|11..46.40.21.25.45|11.15.102.78.52.55.92|3..50.20.40.25.60|3.6.75.40.50.40.85|3.6.115.70.70.60.105|0..50.45.40.45.75|0..75.70.65.75.111|17..55.70.30.55.65|17..80.115.50.80.95|4.0.35.45.58.51.30|4.0.53.60.78.78.33|4.0.69.90.125.109.39|0.9.96.51.45.51.92|12..55.75.35.35.25|12..60.100.35.65.35|12..100.130.45.90.35|1..50.40.50.40.35|1.10.60.100.125.80.75|1.13.125.80.60.100.85|3..31.41.59.35.45|3..64.91.103.83.45|3.9.40.35.55.40.70|3.9.70.60.105.60.125|15..78.60.40.51.51|15..120.90.60.70.85|7.0.65.35.40.35.75|7.0.95.65.80.72.110|4.13.65.30.45.35.60|4.13.115.70.80.70.90|8.4.40.35.50.100.70|8.4.70.65.80.120.100|12..100.115.35.55.75|4..62.40.62.40.50|4.1.108.65.108.65.75|11..50.60.31.58.30|11.10.50.85.115.100.45|10..35.30.55.30.75|10..60.60.101.60.105|17.16.45.45.35.64.58|17.16.55.55.45.82.78|17.16.75.77.70.105.94|2..55.25.35.25.95|2..100.50.50.70.120|9.15.103.85.60.85.82|2..45.40.45.40.75|2..70.72.53.62.100|16.7.70.63.30.45.47|16.7.119.90.54.67.90|14.0.95.65.85.65.121|16..85.145.60.55.65|12.7.35.42.105.60.60|12.7.55.90.130.81.86|13..61.60.30.55.34|13..101.100.50.97.68|9.6.115.74.75.64.90|5..68.45.30.40.43|5..113.65.45.55.73|2.10.102.73.78.65.70|2..100.115.65.65.35|14.2.50.60.120.95.82|6.13.115.80.50.90.90|7.8.75.60.45.100.20|0.10.90.70.110.70.60|0..100.80.85.75.55|15.16.135.120.60.85.50|8.6.131.131.53.53.87|17.10.65.99.65.115.111|4.15.127.99.79.99.55|13.17.55.55.135.135.135|11.6.135.79.85.105.81|3.8.81.97.121.85.101|8.16.112.120.72.70.106|5.2.80.114.124.60.136|6.3.140.108.50.68.50|15.9.80.86.122.80.108|1.7.70.60.140.110.110|12.3.134.110.70.84.72|14.5.75.45.35.45.55|14.5.95.66.45.65.62|14.5.145.92.75.86.87|13..30.70.75.70.10|16.13.60.95.133.91.84|15.4.85.100.95.135.70|15.5.120.80.90.65.135|15.8.110.125.55.80.45|15.1.80.80.135.120.100|14.15.139.71.55.101.119|17.6.130.90.120.60.116|6.14.135.115.85.100.135|3.14.85.100.135.115.135|2.14.83.91.125.83.109|4.10.130.88.70.108.104|4.14.80.110.95.80.40|4.13.45.45.74.54.50|4.13.60.106.121.80.70|7.6.128.115.58.86.80|7.10.75.66.130.90.106|7.17.91.82.70.125.99|4..120.84.60.96.110|16.14.105.130.125.65.85|4.14.80.110.120.80.44|1.14.115.121.65.93.91|3.14.73.91.137.89.75|12.10.120.80.68.108.124|16.10.72.100.122.108.98|0..65.85.65.85.60|7.13.88.160.88.88.88";
const MEGAS=[{"b":3,"f":"Mega Venusaur","st":"Venusaurite","t":[4,7],"s":[100,123,122,120,80],"a":"Thick Fat","i":10033},{"b":6,"f":"Mega Charizard X","st":"Charizardite X","t":[1,14],"s":[130,111,130,85,100],"a":"Tough Claws","i":10034},{"b":6,"f":"Mega Charizard Y","st":"Charizardite Y","t":[1,9],"s":[104,78,159,115,100],"a":"Drought","i":10035},{"b":9,"f":"Mega Blastoise","st":"Blastoisinite","t":[2],"s":[103,120,135,115,78],"a":"Mega Launcher","i":10036},{"b":15,"f":"Mega Beedrill","st":"Beedrillite","t":[11,7],"s":[150,40,15,80,145],"a":"Adaptability","i":10090},{"b":18,"f":"Mega Pidgeot","st":"Pidgeotite","t":[0,9],"s":[80,80,135,80,121],"a":"No Guard","i":10073},{"b":26,"f":"Mega Raichu X","st":"Raichunite X","t":[3],"s":[135,95,90,95,110],"a":"Electric Surge","i":10304},{"b":26,"f":"Mega Raichu Y","st":"Raichunite Y","t":[3],"s":[100,55,160,80,130],"a":"No Guard","i":10305},{"b":36,"f":"Mega Clefable","st":"Clefablite","t":[17,9],"s":[80,93,135,110,70],"a":"Magic Bounce","i":10278},{"b":65,"f":"Mega Alakazam","st":"Alakazite","t":[10],"s":[50,65,175,105,150],"a":"Trace","i":10037},{"b":71,"f":"Mega Victreebel","st":"Victreebelite","t":[4,7],"s":[125,85,135,95,70],"a":"Innards Out","i":10279},{"b":80,"f":"Mega Slowbro","st":"Slowbronite","t":[2,10],"s":[75,180,130,80,30],"a":"Shell Armor","i":10071},{"b":94,"f":"Mega Gengar","st":"Gengarite","t":[13,7],"s":[65,80,170,95,130],"a":"Shadow Tag","i":10038},{"b":115,"f":"Mega Kangaskhan","st":"Kangaskhanite","t":[0],"s":[125,100,60,100,100],"a":"Parental Bond","i":10039},{"b":121,"f":"Mega Starmie","st":"Starminite","t":[2,10],"s":[100,105,130,105,120],"a":"Huge Power","i":10280},{"b":127,"f":"Mega Pinsir","st":"Pinsirite","t":[11,9],"s":[155,120,65,90,105],"a":"Aerilate","i":10040},{"b":130,"f":"Mega Gyarados","st":"Gyaradosite","t":[2,15],"s":[155,109,70,130,81],"a":"Mold Breaker","i":10041},{"b":142,"f":"Mega Aerodactyl","st":"Aerodactylite","t":[12,9],"s":[135,85,70,95,150],"a":"Tough Claws","i":10042},{"b":149,"f":"Mega Dragonite","st":"Dragoninite","t":[14,9],"s":[124,115,145,125,100],"a":"Multiscale","i":10281},{"b":150,"f":"Mega Mewtwo X","st":"Mewtwonite X","t":[10,6],"s":[190,100,154,100,130],"a":"Steadfast","i":10043},{"b":150,"f":"Mega Mewtwo Y","st":"Mewtwonite Y","t":[10],"s":[150,70,194,120,140],"a":"Insomnia","i":10044},{"b":154,"f":"Mega Meganium","st":"Meganiumite","t":[4,17],"s":[92,115,143,115,80],"a":"Mega Sol","i":10282},{"b":160,"f":"Mega Feraligatr","st":"Feraligite","t":[2,14],"s":[160,125,89,93,78],"a":"Dragonize","i":10283},{"b":181,"f":"Mega Ampharos","st":"Ampharosite","t":[3,14],"s":[95,105,165,110,45],"a":"Mold Breaker","i":10045},{"b":208,"f":"Mega Steelix","st":"Steelixite","t":[16,8],"s":[125,230,55,95,30],"a":"Sand Force","i":10072},{"b":212,"f":"Mega Scizor","st":"Scizorite","t":[11,16],"s":[150,140,65,100,75],"a":"Technician","i":10046},{"b":214,"f":"Mega Heracross","st":"Heracronite","t":[11,6],"s":[185,115,40,105,75],"a":"Skill Link","i":10047},{"b":227,"f":"Mega Skarmory","st":"Skarmorite","t":[16,9],"s":[140,110,40,100,110],"a":"Stalwart","i":10284},{"b":229,"f":"Mega Houndoom","st":"Houndoominite","t":[15,1],"s":[90,90,140,90,115],"a":"Solar Power","i":10048},{"b":248,"f":"Mega Tyranitar","st":"Tyranitarite","t":[12,15],"s":[164,150,95,120,71],"a":"Sand Stream","i":10049},{"b":254,"f":"Mega Sceptile","st":"Sceptilite","t":[4,14],"s":[110,75,145,85,145],"a":"Lightning Rod","i":10065},{"b":257,"f":"Mega Blaziken","st":"Blazikenite","t":[1,6],"s":[160,80,130,80,100],"a":"Speed Boost","i":10050},{"b":260,"f":"Mega Swampert","st":"Swampertite","t":[2,8],"s":[150,110,95,110,70],"a":"Swift Swim","i":10064},{"b":282,"f":"Mega Gardevoir","st":"Gardevoirite","t":[10,17],"s":[85,65,165,135,100],"a":"Pixilate","i":10051},{"b":302,"f":"Mega Sableye","st":"Sablenite","t":[15,13],"s":[85,125,85,115,20],"a":"Magic Bounce","i":10066},{"b":303,"f":"Mega Mawile","st":"Mawilite","t":[16,17],"s":[105,125,55,95,50],"a":"Huge Power","i":10052},{"b":306,"f":"Mega Aggron","st":"Aggronite","t":[16],"s":[140,230,60,80,50],"a":"Filter","i":10053},{"b":308,"f":"Mega Medicham","st":"Medichamite","t":[6,10],"s":[100,85,80,85,100],"a":"Pure Power","i":10054},{"b":310,"f":"Mega Manectric","st":"Manectite","t":[3],"s":[75,80,135,80,135],"a":"Intimidate","i":10055},{"b":319,"f":"Mega Sharpedo","st":"Sharpedonite","t":[2,15],"s":[140,70,110,65,105],"a":"Strong Jaw","i":10070},{"b":323,"f":"Mega Camerupt","st":"Cameruptite","t":[1,8],"s":[120,100,145,105,20],"a":"Sheer Force","i":10087},{"b":334,"f":"Mega Altaria","st":"Altarianite","t":[14,17],"s":[110,110,110,105,80],"a":"Pixilate","i":10067},{"b":354,"f":"Mega Banette","st":"Banettite","t":[13],"s":[165,75,93,83,75],"a":"Prankster","i":10056},{"b":358,"f":"Mega Chimecho","st":"Chimechite","t":[10,16],"s":[50,110,135,120,65],"a":"Levitate","i":10306},{"b":359,"f":"Mega Absol","st":"Absolite","t":[15],"s":[150,60,115,60,115],"a":"Magic Bounce","i":10057},{"b":362,"f":"Mega Glalie","st":"Glalitite","t":[5],"s":[120,80,120,80,100],"a":"Refrigerate","i":10074},{"b":373,"f":"Mega Salamence","st":"Salamencite","t":[14,9],"s":[145,130,120,90,120],"a":"Aerilate","i":10089},{"b":376,"f":"Mega Metagross","st":"Metagrossite","t":[16,10],"s":[145,150,105,110,110],"a":"Tough Claws","i":10076},{"b":380,"f":"Mega Latias","st":"Latiasite","t":[14,10],"s":[100,120,140,150,110],"a":"Levitate","i":10062},{"b":381,"f":"Mega Latios","st":"Latiosite","t":[14,10],"s":[130,100,160,120,110],"a":"Levitate","i":10063},{"b":384,"f":"Mega Rayquaza","st":"","t":[14,9],"s":[180,100,180,100,115],"a":"Delta Stream","i":10079,"mv":"Dragon Ascent"},{"b":398,"f":"Mega Staraptor","st":"Staraptite","t":[6,9],"s":[140,100,60,90,110],"a":"Contrary","i":10308},{"b":428,"f":"Mega Lopunny","st":"Lopunnite","t":[0,6],"s":[136,94,54,96,135],"a":"Scrappy","i":10088},{"b":445,"f":"Mega Garchomp","st":"Garchompite","t":[14,8],"s":[170,115,120,95,92],"a":"Sand Force","i":10058},{"b":448,"f":"Mega Lucario","st":"Lucarionite","t":[6,16],"s":[145,88,140,70,112],"a":"Adaptability","i":10059},{"b":460,"f":"Mega Abomasnow","st":"Abomasite","t":[4,5],"s":[132,105,132,105,30],"a":"Snow Warning","i":10060},{"b":475,"f":"Mega Gallade","st":"Galladite","t":[10,6],"s":[165,95,65,115,110],"a":"Inner Focus","i":10068},{"b":478,"f":"Mega Froslass","st":"Froslassite","t":[5,13],"s":[80,70,140,100,120],"a":"Snow Warning","i":10285},{"b":485,"f":"Mega Heatran","st":"Heatranite","t":[1,16],"s":[120,106,175,141,67],"a":"Flash Fire","i":10311},{"b":491,"f":"Mega Darkrai","st":"Darkranite","t":[15],"s":[120,130,165,130,85],"a":"Bad Dreams","i":10312},{"b":500,"f":"Mega Emboar","st":"Emboarite","t":[1,6],"s":[148,75,110,110,75],"a":"Mold Breaker","i":10286},{"b":530,"f":"Mega Excadrill","st":"Excadrite","t":[8,16],"s":[165,100,65,65,103],"a":"Piercing Drill","i":10287},{"b":531,"f":"Mega Audino","st":"Audinite","t":[0,17],"s":[60,126,80,126,50],"a":"Healer","i":10069},{"b":545,"f":"Mega Scolipede","st":"Scolipite","t":[11,7],"s":[140,149,75,99,62],"a":"Shell Armor","i":10288},{"b":560,"f":"Mega Scrafty","st":"Scraftinite","t":[15,6],"s":[130,135,55,135,68],"a":"Intimidate","i":10289},{"b":604,"f":"Mega Eelektross","st":"Eelektrossite","t":[3],"s":[145,80,135,90,80],"a":"Eelevate","i":10290},{"b":609,"f":"Mega Chandelure","st":"Chandelurite","t":[13,1],"s":[75,110,175,110,90],"a":"Infiltrator","i":10291},{"b":623,"f":"Mega Golurk","st":"Golurkite","t":[8,13],"s":[159,105,70,105,55],"a":"Unseen Fist","i":10313},{"b":652,"f":"Mega Chesnaught","st":"Chesnaughtite","t":[4,6],"s":[137,172,74,115,44],"a":"Bulletproof","i":10292},{"b":655,"f":"Mega Delphox","st":"Delphoxite","t":[1,10],"s":[69,72,159,125,134],"a":"Levitate","i":10293},{"b":658,"f":"Mega Greninja","st":"Greninjite","t":[2,15],"s":[125,77,133,81,142],"a":"Protean","i":10294},{"b":668,"f":"Mega Pyroar","st":"Pyroarite","t":[1,0],"s":[88,92,129,86,126],"a":"Fire Mane","i":10295},{"b":670,"f":"Mega Floette","st":"Floettite","t":[17],"s":[85,87,155,148,102],"a":"Fairy Aura","i":10296},{"b":687,"f":"Mega Malamar","st":"Malamarite","t":[15,10],"s":[102,88,98,120,88],"a":"Contrary","i":10297},{"b":689,"f":"Mega Barbaracle","st":"Barbaracite","t":[12,6],"s":[140,130,64,106,88],"a":"Tough Claws","i":10298},{"b":691,"f":"Mega Dragalge","st":"Dragalgite","t":[7,14],"s":[85,105,132,163,44],"a":"Regenerator","i":10299},{"b":701,"f":"Mega Hawlucha","st":"Hawluchanite","t":[6,9],"s":[137,100,74,93,118],"a":"No Guard","i":10300},{"b":718,"f":"Mega Zygarde","st":"Zygardite","t":[14,8],"s":[70,91,216,85,100],"a":"Aura Break","i":10301},{"b":719,"f":"Mega Diancie","st":"Diancite","t":[12,17],"s":[160,110,160,110,110],"a":"Magic Bounce","i":10075},{"b":740,"f":"Mega Crabominable","st":"Crabominite","t":[6,5],"s":[157,122,62,107,33],"a":"Iron Fist","i":10315},{"b":768,"f":"Mega Golisopod","st":"Golisopite","t":[11,16],"s":[150,175,70,120,40],"a":"Emergency Exit","i":10316},{"b":780,"f":"Mega Drampa","st":"Drampanite","t":[0,14],"s":[85,110,160,116,36],"a":"Berserk","i":10302},{"b":801,"f":"Mega Magearna","st":"Magearnite","t":[16,17],"s":[125,115,170,115,95],"a":"Soul-Heart","i":10317},{"b":807,"f":"Mega Zeraora","st":"Zeraorite","t":[3],"s":[157,75,147,80,153],"a":"Volt Absorb","i":10319},{"b":870,"f":"Mega Falinks","st":"Falinksite","t":[6],"s":[135,135,70,65,100],"a":"Defiant","i":10303},{"b":952,"f":"Mega Scovillain","st":"Scovillainite","t":[4,1],"s":[138,85,138,85,75],"a":"Spicy Spray","i":10320},{"b":970,"f":"Mega Glimmora","st":"Glimmoranite","t":[12,7],"s":[90,105,150,96,101],"a":"Adaptability","i":10321},{"b":998,"f":"Mega Baxcalibur","st":"Baxcalibrite","t":[14,5],"s":[175,117,105,101,87],"a":"Thermal Exchange","i":10325}];
const FORMS=[{"b":19,"r":"Alola","n":"Alolan Rattata","t":[15,0],"s":[56,35,25,35,72],"i":10091},{"b":20,"r":"Alola","n":"Alolan Raticate","t":[15,0],"s":[71,70,40,80,77],"i":10092},{"b":26,"r":"Alola","n":"Alolan Raichu","t":[3,10],"s":[85,50,95,85,110],"i":10100},{"b":27,"r":"Alola","n":"Alolan Sandshrew","t":[5,16],"s":[75,90,10,35,40],"i":10101},{"b":28,"r":"Alola","n":"Alolan Sandslash","t":[5,16],"s":[100,120,25,65,65],"i":10102},{"b":37,"r":"Alola","n":"Alolan Vulpix","t":[5],"s":[41,40,50,65,65],"i":10103},{"b":38,"r":"Alola","n":"Alolan Ninetales","t":[5,17],"s":[67,75,81,100,109],"i":10104},{"b":50,"r":"Alola","n":"Alolan Diglett","t":[8,16],"s":[55,30,35,45,90],"i":10105},{"b":51,"r":"Alola","n":"Alolan Dugtrio","t":[8,16],"s":[100,60,50,70,110],"i":10106},{"b":52,"r":"Alola","n":"Alolan Meowth","t":[15],"s":[35,35,50,40,90],"i":10107},{"b":52,"r":"Galar","n":"Galarian Meowth","t":[16],"s":[65,55,40,40,40],"i":10161},{"b":53,"r":"Alola","n":"Alolan Persian","t":[15],"s":[60,60,75,65,115],"i":10108},{"b":58,"r":"Hisui","n":"Hisuian Growlithe","t":[1,12],"s":[75,45,65,50,55],"i":10229},{"b":59,"r":"Hisui","n":"Hisuian Arcanine","t":[1,12],"s":[115,80,95,80,90],"i":10230},{"b":74,"r":"Alola","n":"Alolan Geodude","t":[12,3],"s":[80,100,30,30,20],"i":10109},{"b":75,"r":"Alola","n":"Alolan Graveler","t":[12,3],"s":[95,115,45,45,35],"i":10110},{"b":76,"r":"Alola","n":"Alolan Golem","t":[12,3],"s":[120,130,55,65,45],"i":10111},{"b":77,"r":"Galar","n":"Galarian Ponyta","t":[10],"s":[85,55,65,65,90],"i":10162},{"b":78,"r":"Galar","n":"Galarian Rapidash","t":[10,17],"s":[100,70,80,80,105],"i":10163},{"b":79,"r":"Galar","n":"Galarian Slowpoke","t":[10],"s":[65,65,40,40,15],"i":10164},{"b":80,"r":"Galar","n":"Galarian Slowbro","t":[7,10],"s":[100,95,100,70,30],"i":10165},{"b":83,"r":"Galar","n":"Galarian Farfetch’d","t":[6],"s":[95,55,58,62,55],"i":10166},{"b":88,"r":"Alola","n":"Alolan Grimer","t":[7,15],"s":[80,50,40,50,25],"i":10112},{"b":89,"r":"Alola","n":"Alolan Muk","t":[7,15],"s":[105,75,65,100,50],"i":10113},{"b":100,"r":"Hisui","n":"Hisuian Voltorb","t":[3,4],"s":[30,50,55,55,100],"i":10231},{"b":101,"r":"Hisui","n":"Hisuian Electrode","t":[3,4],"s":[50,70,80,80,150],"i":10232},{"b":103,"r":"Alola","n":"Alolan Exeggutor","t":[4,14],"s":[105,85,125,75,45],"i":10114},{"b":105,"r":"Alola","n":"Alolan Marowak","t":[1,13],"s":[80,110,50,80,45],"i":10115},{"b":110,"r":"Galar","n":"Galarian Weezing","t":[7,17],"s":[90,120,85,70,60],"i":10167},{"b":122,"r":"Galar","n":"Galarian Mr. Mime","t":[5,10],"s":[65,65,90,90,100],"i":10168},{"b":128,"r":"Paldea","n":"Paldean Tauros (Combat)","t":[6],"s":[110,105,30,70,100],"i":10250,"x":"combat"},{"b":128,"r":"Paldea","n":"Paldean Tauros (Aqua)","t":[6,2],"s":[110,105,30,70,100],"i":10252,"x":"aqua"},{"b":128,"r":"Paldea","n":"Paldean Tauros (Blaze)","t":[6,1],"s":[110,105,30,70,100],"i":10251,"x":"blaze"},{"b":144,"r":"Galar","n":"Galarian Articuno","t":[10,9],"s":[85,85,125,100,95],"i":10169},{"b":145,"r":"Galar","n":"Galarian Zapdos","t":[6,9],"s":[125,90,85,90,100],"i":10170},{"b":146,"r":"Galar","n":"Galarian Moltres","t":[15,9],"s":[85,90,100,125,90],"i":10171},{"b":157,"r":"Hisui","n":"Hisuian Typhlosion","t":[1,13],"s":[84,78,119,85,95],"i":10233},{"b":194,"r":"Paldea","n":"Paldean Wooper","t":[7,8],"s":[45,45,25,25,15],"i":10253},{"b":199,"r":"Galar","n":"Galarian Slowking","t":[7,10],"s":[65,80,110,110,30],"i":10172},{"b":211,"r":"Hisui","n":"Hisuian Qwilfish","t":[15,7],"s":[95,85,55,55,85],"i":10234},{"b":215,"r":"Hisui","n":"Hisuian Sneasel","t":[6,7],"s":[95,55,35,75,115],"i":10235},{"b":222,"r":"Galar","n":"Galarian Corsola","t":[13],"s":[55,100,65,100,30],"i":10173},{"b":263,"r":"Galar","n":"Galarian Zigzagoon","t":[15,0],"s":[30,41,30,41,60],"i":10174},{"b":264,"r":"Galar","n":"Galarian Linoone","t":[15,0],"s":[70,61,50,61,100],"i":10175},{"b":503,"r":"Hisui","n":"Hisuian Samurott","t":[2,15],"s":[108,80,100,65,85],"i":10236},{"b":549,"r":"Hisui","n":"Hisuian Lilligant","t":[4,6],"s":[105,75,50,75,105],"i":10237},{"b":554,"r":"Galar","n":"Galarian Darumaka","t":[5],"s":[90,45,15,45,50],"i":10176},{"b":555,"r":"Galar","n":"Galarian Darmanitan","t":[5],"s":[140,55,30,55,95],"i":10177},{"b":562,"r":"Galar","n":"Galarian Yamask","t":[8,13],"s":[55,85,30,65,30],"i":10179},{"b":570,"r":"Hisui","n":"Hisuian Zorua","t":[0,13],"s":[60,40,85,40,70],"i":10238},{"b":571,"r":"Hisui","n":"Hisuian Zoroark","t":[0,13],"s":[100,60,125,60,110],"i":10239},{"b":618,"r":"Galar","n":"Galarian Stunfisk","t":[8,16],"s":[81,99,66,84,32],"i":10180},{"b":628,"r":"Hisui","n":"Hisuian Braviary","t":[10,9],"s":[83,70,112,70,65],"i":10240},{"b":705,"r":"Hisui","n":"Hisuian Sliggoo","t":[16,14],"s":[75,83,83,113,40],"i":10241},{"b":706,"r":"Hisui","n":"Hisuian Goodra","t":[16,14],"s":[100,100,110,150,60],"i":10242},{"b":713,"r":"Hisui","n":"Hisuian Avalugg","t":[5,12],"s":[127,184,34,36,38],"i":10243},{"b":724,"r":"Hisui","n":"Hisuian Decidueye","t":[4,6],"s":[112,80,95,95,60],"i":10244}];
/* alternate forms with their own art, and campaign-only forms that have none: base species number -> [name, art number] / [name] */
const DXALT={"128":[["Tauros (Aqua Breed)",10252],["Tauros (Blaze Breed)",10251],["Tauros (Combative)",128]],"351":[["Castform (Rainy)",10014],["Castform (Sandy)",351],["Castform (Snowy)",10015],["Castform (Sunny)",10013]],"382":[["Kyogre (Primal Reversion)",10077]],"386":[["Deoxys (Attack)",10001],["Deoxys (Balance)",386],["Deoxys (Defense)",10002],["Deoxys (Speed)",10003]],"413":[["Wormadam (Plant Cloak)",413],["Wormadam (Sand Cloak)",10004],["Wormadam (Trash Cloak)",10005]],"479":[["Rotom (Mechanical Possesstion)",479]],"483":[["Dialga (Altered Form)",483],["Dialga (Origin Form)",10245]],"484":[["Palkia (Altered Form)",484],["Palkia (Origin Form)",10246]],"487":[["Giratina (Altered Form)",487],["Giratina (Origin Form)",10007]],"492":[["Shaymin (Land Form)",492],["Shaymin (Sky Form)",10006]],"550":[["Basculin (Blue-striped)",10016],["Basculin (Red-striped)",550],["Basculin (White-striped)",10247]],"555":[["Darmanitan (Zen mode)",10017]],"646":[["Kyurem (Black Fusion)",10022],["Kyurem (White Fusion)",10023]],"648":[["Meloetta (Aria Form)",648],["Meloetta (Pirouette Form)",10018]],"678":[["Meowstic (Female)",10025],["Meowstic (Male)",678]],"681":[["Aegislash (Shield)",681],["Aegislash (Sword)",10026]],"710":[["Pumpkaboo (Large)",10028],["Pumpkaboo (Medium)",710],["Pumpkaboo (Small)",10027]],"711":[["Gourgeist (Large)",10031],["Gourgeist (Medium)",711],["Gourgeist (Small)",10030]],"718":[["Zygarde (10%)",10181],["Zygarde (50%)",718],["Zygarde (Complete)",10120]],"720":[["Hoopa (Bound)",720],["Hoopa (Unbound)",10086]],"741":[["Oricorio (Baile)",741],["Oricorio (Pa'u)",10124],["Oricorio (Pom-Pom)",10123],["Oricorio (Sensu)",10125]],"745":[["Lycanroc (Day)",745],["Lycanroc (Dusk)",10152],["Lycanroc (Night)",10126]],"746":[["Wishiwashi (School)",10127],["Wishiwashi (Solo)",746]],"774":[["Minior (Core Revealed)",10136]],"800":[["Necrozma (Dawn Wings)",10156],["Necrozma (Dusk Mane)",10155],["Necrozma (Ultra Mantle)",10157]],"875":[["Eiscue (Ice Face)",875],["Eiscue (No Ice)",10185]],"876":[["Indeedee (Female)",10186],["Indeedee (Male)",876]],"877":[["Morpeko (Full Belly)",877],["Morpeko (Hangry)",10187]],"888":[["Zacian (Crowned Sword)",10188],["Zacian (Hero of Many Battles)",888]],"889":[["Zamazenta (Crowned Shield)",10189],["Zamazenta (Hero of Many Battles)",889]],"890":[["Eternatus (Eternamax)",10190]],"892":[["Urshifu (Rapid Strike)",10191],["Urshifu (Single Strike)",892]],"898":[["Calyrex (Ice Rider)",10193],["Calyrex (Shadow Rider)",10194]],"902":[["Basculegion (Female)",10248],["Basculegion (Male)",902]],"916":[["Oinkologne (Female)",10254],["Oinkologne (Male)",916]],"931":[["Squawkabilly (Blue)",10260],["Squawkabilly (Green)",931],["Squawkabilly (White)",10262],["Squawkabilly (Yellow)",10261]],"964":[["Palafin (Hero)",10256],["Palafin (Zero)",964]],"978":[["Tatsugiri (Curly)",978],["Tatsugiri (Droopy)",10258],["Tatsugiri (Stretchy)",10259]],"999":[["Gimmighoul (Chest)",999],["Gimmighoul (Roaming)",10263]],"1007":[["Koraidon (Winged King)",1007]],"1008":[["Miraidon (Iron Serpent)",1008]],"1017":[["Ogerpon (Cornerstone Mask)",10275],["Ogerpon (Hearthflame Mask)",10274],["Ogerpon (Teal Mask)",1017],["Ogerpon (Wellspring Mask)",10273]],"1024":[["Terapagos (Normal Form)",1024],["Terapagos (Stellar Form)",10277],["Terapagos (Tera Form)",10276]]};
const DXNOART={"19":["Rattata (Island)"],"20":["Raticate (Island)"],"26":["Raichu (Island)"],"27":["Sandshrew (Icy Mountain)"],"28":["Sandslash (Icy Mountain)"],"37":["Vulpix (Icy Mountain)"],"38":["Ninetales (Icy Mountain)"],"50":["Diglett (Volcanic)"],"51":["Dugtrio (Volcanic)"],"52":["Meowth (Tropical)","Meowth (Cold Climate)"],"53":["Persian (Tropical)"],"58":["Growlithe (Ancient)"],"59":["Arcanine (Ancient)"],"74":["Geodude (Iron-rich)"],"75":["Graveler (Iron-rich)"],"76":["Golem (Iron-rich)"],"77":["Ponyta (Forest Glade)"],"78":["Rapidash (Forest Glade)"],"79":["Slowpoke (Spice Diet)"],"80":["Slowbro (Spice Diet)"],"83":["Farfetch'd (Massive Leek)"],"88":["Grimer (Oil Polluted)"],"89":["Muk (Oil Polluted)"],"100":["Voltorb (Antique)"],"101":["Electrode (Antique)"],"103":["Exeggutor (Island)"],"105":["Marowak (Volcanic)"],"110":["Weezing (Heavy Pollution)"],"122":["Mr. Mime (Icy Mountain)"],"144":["Articuno (Remote Isles)"],"145":["Zapdos (Remote Isles)"],"146":["Moltres (Remote Isles)"],"157":["Typhlosion (Legend)"],"194":["Wooper (High Ground)"],"199":["Slowking (Spice Diet)"],"211":["Qwilfish (Dark Waters)"],"215":["Sneasel (Badlands)"],"222":["Corsola (Dead Seas)"],"263":["Zigzagoon (Urban)"],"264":["Linoone (Urban)"],"503":["Samurott (Legend)"],"549":["Lilligant (High Mountain)"],"554":["Darumaka (Icy Mountain)"],"555":["Darmanitan (Icy Mountain)","Darmanitan (Icy Mountain Zen Mode)"],"562":["Yamask (Stone Ruins)"],"570":["Zorua (Icy Mountain)"],"571":["Zoroark (Icy Mountain)"],"618":["Stunfisk (Iron rich)"],"628":["Braviary (Tundra)"],"705":["Sliggoo (Iron-rich)"],"706":["Goodra (Iron-rich)"],"713":["Avalugg (Mountainous)"],"724":["Decidueye (Legend)"]};
/* ---------- Pokédex reference: evolution links and the Sinnoh regional order. Generated by gen_dex2.js (evolutions from @pkmn/dex, regional list from PokeAPI's extended-sinnoh Pokédex). ---------- */
const DEXPRE="2:1,3:2,5:4,6:5,8:7,9:8,11:10,12:11,14:13,15:14,17:16,18:17,20:19,22:21,24:23,25:172,26:25,28:27,30:29,31:30,33:32,34:33,35:173,36:35,38:37,39:174,40:39,42:41,44:43,45:44,47:46,49:48,51:50,53:52,55:54,57:56,59:58,61:60,62:61,64:63,65:64,67:66,68:67,70:69,71:70,73:72,75:74,76:75,78:77,80:79,82:81,85:84,87:86,89:88,91:90,93:92,94:93,97:96,99:98,101:100,103:102,105:104,106:236,107:236,110:109,112:111,113:440,117:116,119:118,121:120,122:439,124:238,125:239,126:240,130:129,134:133,135:133,136:133,139:138,141:140,143:446,148:147,149:148,153:152,154:153,156:155,157:156,159:158,160:159,162:161,164:163,166:165,168:167,169:42,171:170,176:175,178:177,180:179,181:180,182:44,183:298,184:183,185:438,186:61,188:187,189:188,192:191,195:194,196:133,197:133,199:79,202:360,205:204,208:95,210:209,212:123,217:216,219:218,221:220,224:223,226:458,229:228,230:117,232:231,233:137,237:236,242:113,247:246,248:247,253:252,254:253,256:255,257:256,259:258,260:259,262:261,264:263,266:265,267:266,268:265,269:268,271:270,272:271,274:273,275:274,277:276,279:278,281:280,282:281,284:283,286:285,288:287,289:288,291:290,292:290,294:293,295:294,297:296,301:300,305:304,306:305,308:307,310:309,315:406,317:316,319:318,321:320,323:322,326:325,329:328,330:329,332:331,334:333,340:339,342:341,344:343,346:345,348:347,350:349,354:353,356:355,358:433,362:361,364:363,365:364,367:366,368:366,372:371,373:372,375:374,376:375,388:387,389:388,391:390,392:391,394:393,395:394,397:396,398:397,400:399,402:401,404:403,405:404,407:315,409:408,411:410,413:412,414:412,416:415,419:418,421:420,423:422,424:190,426:425,428:427,429:200,430:198,432:431,435:434,437:436,444:443,445:444,448:447,450:449,452:451,454:453,457:456,460:459,461:215,462:82,463:108,464:112,465:114,466:125,467:126,468:176,469:193,470:133,471:133,472:207,473:221,474:233,475:281,476:299,477:356,478:361,496:495,497:496,499:498,500:499,502:501,503:502,505:504,507:506,508:507,510:509,512:511,514:513,516:515,518:517,520:519,521:520,523:522,525:524,526:525,528:527,530:529,533:532,534:533,536:535,537:536,541:540,542:541,544:543,545:544,547:546,549:548,552:551,553:552,555:554,558:557,560:559,563:562,565:564,567:566,569:568,571:570,573:572,575:574,576:575,578:577,579:578,581:580,583:582,584:583,586:585,589:588,591:590,593:592,596:595,598:597,600:599,601:600,603:602,604:603,606:605,608:607,609:608,611:610,612:611,614:613,617:616,620:619,623:622,625:624,628:627,630:629,634:633,635:634,637:636,651:650,652:651,654:653,655:654,657:656,658:657,660:659,662:661,663:662,665:664,666:665,668:667,670:669,671:670,673:672,675:674,678:677,680:679,681:680,683:682,685:684,687:686,689:688,691:690,693:692,695:694,697:696,699:698,700:133,705:704,706:705,709:708,711:710,713:712,715:714,723:722,724:723,726:725,727:726,729:728,730:729,732:731,733:732,735:734,737:736,738:737,740:739,743:742,745:744,748:747,750:749,752:751,754:753,756:755,758:757,760:759,762:761,763:762,768:767,770:769,773:772,783:782,784:783,790:789,791:790,792:790,804:803,811:810,812:811,814:813,815:814,817:816,818:817,820:819,822:821,823:822,825:824,826:825,828:827,830:829,832:831,834:833,836:835,838:837,839:838,841:840,842:840,844:843,847:846,849:848,851:850,853:852,855:854,857:856,858:857,860:859,861:860,862:264,863:52,864:222,865:83,866:122,867:562,869:868,873:872,879:878,886:885,887:886,892:891,899:234,900:123,901:217,902:550,903:215,904:211,907:906,908:907,910:909,911:910,913:912,914:913,916:915,918:917,920:919,922:921,923:922,925:924,927:926,929:928,930:929,933:932,934:933,936:935,937:935,939:938,941:940,943:942,945:944,947:946,949:948,952:951,954:953,956:955,958:957,959:958,961:960,964:963,966:965,970:969,972:971,975:974,979:57,980:194,981:203,982:206,983:625,997:996,998:997,1000:999,1011:840,1013:1012,1018:884,1019:1011";
const DEXSIN="387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,63,64,65,129,130,406,315,407,41,42,169,74,75,76,95,208,408,409,410,411,66,67,68,54,55,412,413,414,265,266,267,268,269,415,416,417,418,419,420,421,422,423,214,190,424,425,426,427,428,92,93,94,200,429,198,430,431,432,118,119,339,340,433,358,434,435,307,308,436,437,77,78,438,185,439,122,440,113,242,173,35,36,441,172,25,26,163,164,442,443,444,445,446,143,201,447,448,194,195,278,279,203,449,450,298,183,184,451,452,453,454,455,223,224,456,457,72,73,349,350,458,226,459,460,215,461,480,481,482,483,484,490,479,207,472,299,476,280,281,282,475,108,463,133,134,135,136,196,197,470,471,333,334,175,176,468,228,229,81,82,462,114,465,193,469,357,111,112,464,355,356,477,137,233,474,123,212,239,125,466,240,126,467,220,221,473,361,362,478,359,487";

/* ---------- place data: markers and routes traced from the Sinnoh map (2048 x 1763 px); text from the world notes, player-safe ---------- */
const MAP_W=2048,MAP_H=1763;
const PD=[{"id":"acuity-lakefront","name":"Acuity Lakefront","t":"p","g":"land","kind":"landmark","x":828,"y":260,"sum":"A broad white bowl of ice with a dark blue fringe where the shore keeps its water open. After days of wind on the Drift Fields, Acuity feels unnervingly still. People talk quietly here. The ice ticks and booms at night in long, slow phrases.","facts":[["Access","only by Route 217; about 8 days from Greenstation, 4–8 days from Snowpoint"],["Clearance","Vanguard (7+ badges) (reached only by Route 217). Wardens (5+) may come with a Greenstation guide or on a research permit"]],"cx":828,"cy":260,"bb":[758,210,898,310]},{"id":"snowpoint-city","name":"Snowpoint City","t":"p","g":"settle","kind":"city","x":892,"y":202,"sum":"Sinnoh's northernmost city, a stepped town of timber houses, steam vents and warm stone streets at the end of the road. Cheerful, practical and genuinely used to the dark.","facts":[["Gym","Candice · Ice-type · Icicle Badge"]],"cx":892,"cy":202,"bb":[822,152,962,252]},{"id":"mt-stark","name":"Mt. Stark","t":"p","g":"land","kind":"landmark","x":1543,"y":280,"sum":"The island's chimney. Mt. Stark is a restless volcano, its crater lip ringed with yellow rock and steam, its slopes black with cinder and white with salt. The League's volcano watch keeps a station on the rim.","facts":[["Clearance","Vanguard (7+ badges). Wardens (5+) may go with a volcano-watch escort or on a research permit"]],"cx":1543,"cy":280,"bb":[1473,230,1613,330]},{"id":"fullmoon-island","name":"Fullmoon Island","t":"p","g":"land","kind":"island","x":428,"y":312,"sum":"A long pale island with a spine of grey slate, silver-leaved scrub, a shell-white beach and a quiet most visitors describe as \"the kind you can hear.\" Cold, bright and strangely lit even on cloudy nights, it is Sinnoh's best-known legend-island and one of its least visited places.","facts":[["Access","League and Ranger permit only (Moon Islands Conservation Order)"]],"cx":428,"cy":312,"bb":[358,262,498,362]},{"id":"newmoon-island","name":"Newmoon Island","t":"p","g":"land","kind":"island","x":500,"y":364,"sum":"A pale, curved island that sailors steer around. Its bay is the shape of a crescent and its water is unusually still. Ranger charts mark everything within five kilometers of its coast as the League's Closed Water.","facts":[["Access","no landing is permitted under any category; the surrounding sea is the League's Closed Water"]],"cx":500,"cy":364,"bb":[430,314,570,414]},{"id":"greenstation-town","name":"Greenstation Town","t":"p","g":"settle","kind":"town","x":837,"y":432,"sum":"A mountain-pass railhead where four routes meet. It is the last stop of the narrow-gauge Lilypad Line and the first stop of everything harder. In a white landscape, the only green is the station roof.","facts":[],"cx":837,"cy":432,"bb":[767,382,907,482]},{"id":"lilypad-town","name":"Lilypad Town","t":"p","g":"settle","kind":"town","x":960,"y":337,"sum":"A steaming hot-spring town on the snow country's east flank, where open pools never freeze and lily pads float in January. Home of the Steam Hall, a plow depot, and the north's best soup.","facts":[],"cx":960,"cy":337,"bb":[890,287,1030,387]},{"id":"battle-resort-survival-area","name":"Battle Resort Survival Area","t":"p","g":"settle","kind":"area","x":1378,"y":387,"sum":"A League-run wilderness school on the north end of the Battle Resort's west arm: a log palisade, a ten-station course, a lighthouse, and an unshakable rule that nobody here is impressed by your badges.","facts":[],"cx":1378,"cy":387,"bb":[1308,337,1448,437]},{"id":"sandalstraw-town","name":"Sandalstraw Town","t":"p","g":"settle","kind":"town","x":719,"y":585,"sum":"A cold-country craft town of about 5,500 at the north knuckle of the west ring road, famous for woven straw, trail footwear and moon-watching. A Contest Center, a Ranger marine office and a very old straw giant share its small streets.","facts":[],"cx":719,"cy":585,"bb":[649,535,789,635]},{"id":"shelter-town","name":"Shelter Town","t":"p","g":"settle","kind":"town","x":800,"y":500,"sum":"A refuge town built around one rule: nobody is turned away from a storm. Its Long Hall can shelter eight hundred people, and its bell can be heard across the foothills.","facts":[],"cx":800,"cy":500,"bb":[730,450,870,550]},{"id":"iron-island","name":"Iron Island","t":"p","g":"settle","kind":"island","x":438,"y":719,"sum":"A red-brown rock island with one village, two mines and a standing argument about the future. About 1,300 miners, wranglers and families live on it, and a handful of Steelix are closer to colleagues than livestock.","facts":[],"cx":438,"cy":719,"bb":[368,669,508,769]},{"id":"lucario-kingdom","name":"Lucario Kingdom","t":"p","g":"land","kind":"landmark","x":1134,"y":648,"sum":"Six limestone terraces rise from oak and birch forest to a bare plateau above the sea. From Route 226 the massif looks like a stair leading to a throne. Locals call it the Stair; the plateau is the Crown; and the community living on it is the Kingdom.","facts":[["Access","from the Kingdom Gate Post on Route 226; a day to the lower terraces. The upper terraces are closed."]],"cx":1134,"cy":648,"bb":[1064,598,1204,698]},{"id":"battle-resort-fight-area","name":"Battle Resort Fight Area","t":"p","g":"settle","kind":"area","x":1330,"y":611,"sum":"The Resort's arena district: floodlit stadiums, rows of dojos and a public scoreboard that ranks everybody. A city of sparring yards around one great stadium, where reputation is the only currency nobody inflates.","facts":[],"cx":1330,"cy":611,"bb":[1260,561,1400,661]},{"id":"battle-resort-port","name":"Battle Resort Port","t":"p","g":"land","kind":"landmark","x":1588,"y":606,"sum":"The Gate. Everyone and almost everything that enters the Battle Resort comes through Port Head. It is a plain, busy harbor: gray piers, rust-streaked cranes, a stack of fruit crates, and a long low building called the Gate Hall, where staff check passes and Pokémon.","facts":[],"cx":1588,"cy":606,"bb":[1518,556,1658,656]},{"id":"resort-area","name":"Resort Area","t":"p","g":"settle","kind":"area","x":1690,"y":666,"sum":"The Battle Resort's holiday town at the island's southeastern tip: white-sand coves, terraced hotels, a spa fed by volcanic springs, and the people who keep all of it running. Where Sinnoh's winners go to rest, and where those who would like to be mistaken for them go to be seen.","facts":[],"cx":1690,"cy":666,"bb":[1620,616,1760,716]},{"id":"lily-of-the-valley-conference","name":"Lily of the Valley Conference","t":"p","g":"land","kind":"landmark","x":1700,"y":741,"sum":"The Stage. Lily of the Valley is a pretty island with a purpose. The whole of it, a low green hill, a sandy shore and a ring of paths, was cleared and planted for one event: the League's annual public tournament. The rest of the year it is a caretaker's village and a very quiet garden.","facts":[],"cx":1700,"cy":741,"bb":[1630,691,1770,791]},{"id":"squallville","name":"Squallville","t":"p","g":"settle","kind":"town","x":558,"y":771,"sum":"A slate-roofed headland harbor of about 4,000, where the sea weather arrives first and everyone lives by forecast. Fishers, ore haulers and weather-watchers share a harbor too small for all of them.","facts":[],"cx":558,"cy":771,"bb":[488,721,628,821]},{"id":"eterna-forest","name":"Eterna Forest","t":"p","g":"land","kind":"landmark","x":625,"y":795,"sum":"A dense old-growth forest, dim even at noon. The canopy is heavy, the trails narrow, and on a windless day it is among the quietest places in Sinnoh.","facts":[["Clearance","Open on the old forest road. Off it or after dark: Pathfinder (2+ badges), a research permit, or a hired guide"]],"cx":625,"cy":795,"bb":[555,745,695,845]},{"id":"eterna-city","name":"Eterna City","t":"p","g":"settle","kind":"city","x":781,"y":754,"sum":"An old forest-edge city of about 30,000, proud of its history and its greenery. Quieter than Jubilife, older than Hearthome, and a bit stuck in its ways.","facts":[["Gym","Gardenia · Grass-type · Forest Badge"]],"cx":781,"cy":754,"bb":[711,704,851,804]},{"id":"celestic-town","name":"Celestic Town","t":"p","g":"settle","kind":"town","x":1051,"y":768,"sum":"A small, stubborn town of stone houses, wind bells and long memories on Mt. Coronet's east shoulder. Sinnoh's keeper of old stories, and a place that has never once been in a hurry.","facts":[],"cx":1051,"cy":768,"bb":[981,718,1121,818]},{"id":"veilstone-city","name":"Veilstone City","t":"p","g":"settle","kind":"city","x":1498,"y":858,"sum":"A fast-growing coastal city on Sinnoh's eastern cliffs. Department stores, cranes, wind and the sea, with a Gym that still thinks mountains are the best teachers.","facts":[["Gym","Maylene · Fighting-type · Cobble Badge"]],"cx":1498,"cy":858,"bb":[1428,808,1568,908]},{"id":"dandelion-island","name":"Dandelion Island","t":"p","g":"settle","kind":"island","x":1618,"y":870,"sum":"A small island in the east sea, a short ferry hop from Veilstone, where about nine hundred people live among wind-mills, seed vaults and drifting fluff, and where every spring the sky fills with Hoppip.","facts":[],"cx":1618,"cy":870,"bb":[1548,820,1688,920]},{"id":"champions-port","name":"Champion's Port","t":"p","g":"settle","kind":"town","x":1723,"y":894,"sum":"A tidy, nervous harbor town on the southwest shore of the League's island, where every challenger spends three days being patient. The ferry brings hopefuls in; the Pavilion road takes the survivors out.","facts":[],"cx":1723,"cy":894,"bb":[1653,844,1793,944]},{"id":"elite-four-island","name":"Elite Four Island","t":"p","g":"settle","kind":"island","x":1734,"y":854,"sum":"The Pokémon League's headquarters island in the east sea: a small administrative city on a mountain's skirt, where the Elite Four and the Champion work and where Sinnoh's best trainers are tested and recorded.","facts":[],"cx":1734,"cy":854,"bb":[1664,804,1804,904]},{"id":"chocovine-town","name":"Chocovine Town","t":"p","g":"settle","kind":"town","x":457,"y":901,"sum":"A terraced coast town of about 8,000 built on cocoa, Poffins and the memory of a failed vineyard. Warm brick, warm air, and a roasting smell you can follow from three miles away. A Contest Center sits at its heart.","facts":[],"cx":457,"cy":901,"bb":[387,851,527,951]},{"id":"floaroma-flower-fields","name":"Floaroma Flower Fields","t":"p","g":"land","kind":"landmark","x":531,"y":928,"sum":"A gentle quilt of terraced flower beds, dye plots and wild meadow that supplies half of Sinnoh's cut flowers. In summer the whole slope is a color-field: lavender, lily, poppy, marigold and an unreasonable amount of clover. In winter it is brown stubble and quiet fields under snow.","facts":[],"cx":531,"cy":928,"bb":[461,878,601,978]},{"id":"floaroma-town","name":"Floaroma Town","t":"p","g":"settle","kind":"town","x":556,"y":989,"sum":"A flower-and-honey town of a few thousand people, north of Jubilife. Pretty by design, practical underneath. Floaroma lives off flowers, honey, dye plants and herbal remedies. Every wall has a window box, every corner has a planter, and the whole town smells like three different honeys at once.","facts":[],"cx":556,"cy":989,"bb":[486,939,626,1039]},{"id":"valley-windworks","name":"Valley Windworks","t":"p","g":"land","kind":"landmark","x":691,"y":996,"sum":"Sinnoh's largest renewable power complex: two wind ridges and a small pumped-storage reservoir that together supply Jubilife, Floaroma, Eterna and Oreburgh. It is publicly owned, run by the Coronet Valley Power Authority (CVPA), and one of the few places in the region where every citizen thinks the same thing: thank goodness it is there.","facts":[],"cx":691,"cy":996,"bb":[621,946,761,1046]},{"id":"206-bridge","name":"206 Bridge","t":"p","g":"land","kind":"landmark","x":788,"y":931,"sum":"A long steel deck on older stone piers across a river gorge: the single most photographed object on the Cycling Road. The stone is centuries old and part of the original trade road; the deck and cables were added forty years ago, and a glass-floored viewing span was added five years later because tourists would not stop asking for one.","facts":[],"cx":788,"cy":931,"bb":[718,881,858,981]},{"id":"mt-coronet-and-spear-pillar","name":"Mt. Coronet and Spear Pillar","t":"p","g":"land","kind":"landmark","x":938,"y":1001,"sum":"Mt. Coronet is the backbone of Sinnoh and the reason most of its maps have a gap in the middle. It is not one peak but a long, broken massif of cold rock, hanging valleys, glaciers and snowfields, riddled with caves and magnetic ground, and ringed by towns that argue about what it means.","facts":[["Access","the mountain is crossed by three maintained tunnels (Mt. Coronet Pass, the Coronet Spine, Route 207); the summit is closed by League order"],["Clearance","Tunnels: Pathfinder (2+ badges), or a hired guide. Off the marked routes: Warden (5+ badges), or Pathfinders on a research permit with a Ranger escort. Summit: closed to everyone"]],"cx":938,"cy":1001,"bb":[868,951,1008,1051]},{"id":"gracidea-flower-garden","name":"Gracidea Flower Garden","t":"p","g":"land","kind":"landmark","x":1002,"y":1047,"sum":"A bowl of meadow tucked into a fold of the mountain, protected from wind on three sides and open to the south. Sunlight pools there for hours after it has left the valley below. In late spring the whole bowl turns pink, in a bloom that lasts roughly three weeks, and the slopes around it hum.","facts":[["Access","the Meadow Path, about four days on foot from Emeragrove; Garden Society permit required in bloom season"]],"cx":1002,"cy":1047,"bb":[932,997,1072,1097]},{"id":"michina-ruins","name":"Michina Ruins","t":"p","g":"land","kind":"landmark","x":1089,"y":943,"sum":"The Ruins are a stepped complex of stone courts and galleries, cut into the slope above the Mirror Tarn's inlet, with the Old Road running straight into its gate. It is silent most of the day. Visitors tend to lower their voices without being asked.","facts":[["Access","a day on the Pilgrims' Spur from town; open to visitors with a Dig House pass"]],"cx":1089,"cy":943,"bb":[1019,893,1159,993]},{"id":"michina-town","name":"Michina Town","t":"p","g":"settle","kind":"town","x":1119,"y":937,"sum":"A stone-and-wool town in a high bowl on Mt. Coronet's east face, built for the road to the Ruins and still arguing about who the road belongs to.","facts":[],"cx":1119,"cy":937,"bb":[1049,887,1189,987]},{"id":"emeragrove-town","name":"Emeragrove Town","t":"p","g":"settle","kind":"town","x":1154,"y":1037,"sum":"A terraced garden town on the slope above Route 209, famous for its hedges, glasshouses, honey, and an annual festival of saying thank you. The people here are kind, a little competitive, and absolutely certain about compost.","facts":[],"cx":1154,"cy":1037,"bb":[1084,987,1224,1087]},{"id":"solaceon-town","name":"Solaceon Town","t":"p","g":"settle","kind":"town","x":1222,"y":984,"sum":"A quiet valley town of scholars, breeders and travelers. Famous for its Day Care and its ruins, and the hinge on which the Hearthome-to-Veilstone road turns.","facts":[],"cx":1222,"cy":984,"bb":[1152,934,1292,1034]},{"id":"crown-city","name":"Crown City","t":"p","g":"settle","kind":"city","x":1575,"y":1017,"sum":"The richest and most polished city in eastern Sinnoh: white bluffs, a deep harbor, trading houses, private academies and excellent restaurants. It has a very large number of opinions about Gyms and does not have one.","facts":[],"cx":1575,"cy":1017,"bb":[1505,967,1645,1067]},{"id":"canalave-city","name":"Canalave City","t":"p","g":"settle","kind":"city","x":321,"y":1058,"sum":"A canal-cut harbor city of salt wind, steel and old paper. Shipwrights and librarians share one hill and rarely agree on the budget.","facts":[["Gym","Byron · Steel-type · Mine Badge"]],"cx":321,"cy":1058,"bb":[251,1008,391,1108]},{"id":"jubilife-city","name":"Jubilife City","t":"p","g":"settle","kind":"city","x":550,"y":1162,"sum":"Sinnoh's largest city and its primary center for media, technology, communications, commerce, and League administration. Jubilife is fast-growing, ambitious, expensive, noisy, and seemingly always under construction.","facts":[],"cx":550,"cy":1162,"bb":[480,1112,620,1212]},{"id":"alamos-town","name":"Alamos Town","t":"p","g":"settle","kind":"town","x":677,"y":1099,"sum":"A poplar-lined hill town on a small lake, famous for lake-aged cheese, quarry stone and a very stubborn preservation society. Alamos is where Oreburgh's miners go on their rest-week and where Jubilife people go to feel like they are in the country. The town clings to a terraced hillside above the lake, with poplars in rows along every path and cheese caves cut into the quarry wall.","facts":[],"cx":677,"cy":1099,"bb":[607,1049,747,1149]},{"id":"oreburgh-city","name":"Oreburgh City","t":"p","g":"settle","kind":"city","x":774,"y":1172,"sum":"A coal-and-fossil mining city in the south-west, home of Roark and the Coal Badge. Miners, a mining museum and a lot of dust.","facts":[["Gym","Roark · Rock-type · Coal Badge"]],"cx":774,"cy":1172,"bb":[704,1122,844,1222]},{"id":"hearthome-city","name":"Hearthome City","t":"p","g":"settle","kind":"city","x":1124,"y":1120,"sum":"Sinnoh's cultural capital: theaters, Contests, fashion, music and a central plaza that never quite empties. Larger and warmer than Eterna, less corporate than Jubilife.","facts":[["Gym","Fantina · Ghost-type · Relic Badge"]],"cx":1124,"cy":1120,"bb":[1054,1070,1194,1170]},{"id":"majolica-town","name":"Majolica Town","t":"p","g":"settle","kind":"town","x":1223,"y":1165,"sum":"A tile-roofed pottery town of kiln smoke, glazed streets and a Contest hall famous for its trophies. Where Hearthome comes to buy plates and Coordinators come to be seen.","facts":[],"cx":1223,"cy":1165,"bb":[1153,1115,1293,1215]},{"id":"valor-lakefront-and-grand-festival","name":"Valor Lakefront and Grand Festival","t":"p","g":"land","kind":"landmark","x":1519,"y":1200,"sum":"A broad cold lake, a grand old hotel, and the stage where the year's best Coordinators compete for the Grand Festival title. The most glamorous address in the east for one week a year, and a plain, pretty lakeshore for the other fifty-one.","facts":[],"cx":1519,"cy":1200,"bb":[1449,1150,1589,1250]},{"id":"brussel-town","name":"Brussel Town","t":"p","g":"settle","kind":"town","x":1598,"y":1175,"sum":"A ridgeline town of glasshouses and sawmills at the edge of the Brusselwood, where the whole slope glows amber at night and the Contest Hall used to be a greenhouse.","facts":[],"cx":1598,"cy":1175,"bb":[1528,1125,1668,1225]},{"id":"arrowroot-town","name":"Arrowroot Town","t":"p","g":"settle","kind":"town","x":1639,"y":1116,"sum":"A river-mill town that smells of warm starch and baked sugar, where the Poffin ovens are always on and the Contest Hall stage is backed by a working waterwheel.","facts":[],"cx":1639,"cy":1116,"bb":[1569,1066,1709,1166]},{"id":"camellia-town","name":"Camellia Town","t":"p","g":"settle","kind":"town","x":1733,"y":1194,"sum":"A small hill town of tea terraces, camellia-oil presses and a shrine that blooms in the dead of winter. It has no Contest hall and is the quietest rest stop on the eastern peninsula.","facts":[],"cx":1733,"cy":1194,"bb":[1663,1144,1803,1244]},{"id":"sunyshore-city","name":"Sunyshore City","t":"p","g":"settle","kind":"city","x":1791,"y":1166,"sum":"A bright, breezy harbor city that runs on sunlight and argues about it. The last stop before the sea crossings to the Elite Four island and the Conference island, and home to the Gull Badge.","facts":[["Gym","Marina · Flying-type · Gull Badge"]],"cx":1791,"cy":1166,"bb":[1721,1116,1861,1216]},{"id":"verity-lakefront","name":"Verity Lakefront","t":"p","g":"land","kind":"landmark","x":388,"y":1345,"sum":"A broad, shallow, quiet lake in the southwest corner of Sinnoh, ringed with reedbeds and low hills. Twinleaf children grow up swimming and skipping stones here; nearly every famous trainer from the town has a story about the water.","facts":[],"cx":388,"cy":1345,"bb":[318,1295,458,1395]},{"id":"sandgem-town","name":"Sandgem Town","t":"p","g":"settle","kind":"town","x":557,"y":1345,"sum":"A seaside town and home of the Sandgem Pokémon Research Laboratory, now directed by Professor Lydia Hawthorne.","facts":[],"cx":557,"cy":1345,"bb":[487,1295,627,1395]},{"id":"bewilder-forest","name":"Bewilder Forest","t":"p","g":"land","kind":"landmark","x":581,"y":1257,"sum":"A broad belt of old oak and beech woodland that has never been properly surveyed. The Rangers say that is on purpose. It is not a hostile forest: it is confusing, a place where trails split, hollows echo and nobody agrees on which way north is.","facts":[],"cx":581,"cy":1257,"bb":[511,1207,651,1307]},{"id":"grand-marsh","name":"Grand Marsh","t":"p","g":"land","kind":"landmark","x":1124,"y":1345,"sum":"Sinnoh's great wetland: a licensed, guided wildlife area of reed seas, boardwalks, mud flats and drowned orchards, feeding the Pastoria delta. The best place in the region to see out-of-region species living a legal, supervised life.","facts":[["Clearance","Open on the boardwalks. Off them: Pathfinder (2+ badges), a research permit, or a licensed Wetlands Trust guide"]],"cx":1124,"cy":1345,"bb":[1054,1295,1194,1395]},{"id":"safari-zone","name":"Safari Zone","t":"p","g":"land","kind":"landmark","x":1172,"y":1284,"sum":"A fenced, licensed preserve of savanna, rainforest and wetland east of the Grand Marsh, stocked with species from every region. It is the legal home of Sinnoh's out-of-region Pokémon, and the likeliest source when one turns up on a road.","facts":[],"cx":1172,"cy":1284,"bb":[1102,1234,1242,1334]},{"id":"neighborly-town","name":"Neighborly Town","t":"p","g":"settle","kind":"town","x":1541,"y":1240,"sum":"The east's great crossroads and its friendliest address. Five roads meet at a bell tower, strangers are expected to eat at the community table, and the Contest crowd fills every bed in town.","facts":[],"cx":1541,"cy":1240,"bb":[1471,1190,1611,1290]},{"id":"daybreak-town","name":"Daybreak Town","t":"p","g":"settle","kind":"town","x":1753,"y":1261,"sum":"A fishing village at the eastern tip of the peninsula, where the sun first touches Sinnoh and the Contest stage is a headland that faces the dawn.","facts":[],"cx":1753,"cy":1261,"bb":[1683,1211,1823,1311]},{"id":"twinleaf-town","name":"Twinleaf Town","t":"p","g":"settle","kind":"town","x":432,"y":1399,"sum":"A small, quiet town in south-western Sinnoh, at the start of Route 201 and a short walk from Lake Verity.","facts":[],"cx":432,"cy":1399,"bb":[362,1349,502,1449]},{"id":"sandgem-port","name":"Sandgem Port","t":"p","g":"land","kind":"landmark","x":560,"y":1392,"sum":"The southwest's passenger door to the world. Sandgem Port is a working harbor of seven quays, a fish market, a customs shed and a lighthouse on a long breakwater. It handles Oreburgh's ore (via Route 237), Sandgem's fish and berries, and every overseas passenger who prefers a ship to a plane.","facts":[],"cx":560,"cy":1392,"bb":[490,1342,630,1442]},{"id":"pastoria-city","name":"Pastoria City","t":"p","g":"settle","kind":"city","x":1280,"y":1394,"sum":"A delta city of boardwalks, canals and stilted roofs where the Grand Marsh drains into the sea. Rain is the weather, water is the road, and nobody here is surprised by mud.","facts":[["Gym","Klevin · Fairy-type · Ring Badge"]],"cx":1280,"cy":1394,"bb":[1210,1344,1350,1444]},{"id":"sage-town","name":"Sage Town","t":"p","g":"settle","kind":"town","x":928,"y":1598,"sum":"A quiet southern coast town of herb terraces, salt pans and smokehouses, famous for sage bundles, spice blends and a Contest hall that judges cooking as seriously as appeal. Smells of smoke, salt and something green.","facts":[],"cx":928,"cy":1598,"bb":[858,1548,998,1648]},{"id":"south-sinnoh-port","name":"South Sinnoh Port","t":"p","g":"land","kind":"landmark","x":1050,"y":1679,"sum":"The region's main freight and international port, at the far southern tip: cranes, container stacks, a quarantine yard, and a thousand small tales of what came in the hold. Foreign species arrive here, legally and otherwise.","facts":[],"cx":1050,"cy":1679,"bb":[980,1629,1120,1729]},{"id":"route-201","name":"Route 201","t":"r","g":"route","kind":"route","nick":"The First Road","sum":"One of Sinnoh's gentlest trainer routes and, for generations of children from Twinleaf, the first stretch of wilderness that feels truly independent. Most beginners spend a night on it, usually at Willowbank Camp.","facts":[["Connects","Twinleaf Town ↔ Sandgem Town"],["Travel time","4 days on foot"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Verity Ranger Hut, at the Lake Verity turn-off"]],"segs":[[[432,1388],[429,1365],[439,1357],[455,1356],[491,1342],[544,1345],[554,1334],[557,1335]]],"bb":[429,1334,557,1388],"cx":493,"cy":1361},{"id":"route-202","name":"Route 202","t":"r","g":"route","kind":"route","nick":"","sum":"Route 202 is where Sinnoh's beginner journey becomes a real expedition. Leaving Sandgem Town, the route passes through coastal farmland and gradually enters a broad belt of mixed woodland before emerging into the increasingly developed outskirts of Jubilife City. The route is well traveled and maintained, but its length means trainers must manage food, camps, weather, and their Pokémon for several consecutive days.","facts":[["Connects","Sandgem Town ↔ Jubilife City"],["Travel time","6–8 days on foot"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at the League Route House, two-thirds of the way to Jubilife"]],"segs":[[[557,1335],[553,1312],[543,1295],[542,1274],[546,1267],[546,1256],[538,1246],[536,1232],[546,1222],[546,1215],[556,1192],[557,1175],[562,1166],[559,1154],[552,1151]]],"bb":[536,1151,562,1335],"cx":549,"cy":1243},{"id":"route-203","name":"Route 203","t":"r","g":"route","kind":"route","nick":"","sum":"Route 203 is where Sinnoh stops feeling gentle. The farmland east of Jubilife gives out quickly, replaced by scrubland, exposed rock and a haze of mine dust that hangs over the approach to Oreburgh on still days.","facts":[["Connects","Jubilife City ↔ Oreburgh City"],["Travel time","2–4 days on foot"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Oreburgh Gate Ranger Post, at the Oreburgh end"]],"segs":[[[552,1151],[564,1163],[595,1161],[605,1173],[610,1175],[617,1175],[630,1164],[635,1164],[641,1170],[652,1171],[663,1163],[671,1164],[685,1157],[687,1159],[695,1157],[715,1169],[758,1168],[781,1164]]],"bb":[552,1151,781,1175],"cx":666,"cy":1163},{"id":"route-204","name":"Route 204","t":"r","g":"route","kind":"route","nick":"The Flower Road","sum":"The short, gentle stretch where Jubilife's noise fades and the countryside returns. It is the League's easiest second route, heavily patrolled and well signed.","facts":[["Connects","Jubilife City ↔ Floaroma Town"],["Travel time","2 days on foot"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Floaroma Road Ranger Hut, at the Floaroma end"]],"segs":[[[552,1151],[549,1138],[541,1130],[532,1107],[530,1078],[533,1067],[549,1046],[550,1036],[546,1029],[546,1013],[551,1003],[551,988],[558,980]]],"bb":[530,980,558,1151],"cx":544,"cy":1065},{"id":"route-205","name":"Route 205","t":"r","g":"route","kind":"route","nick":"The River Path","sum":"A gentle riverside walk through meadow and light woodland, then the long, dim passage through Eterna Forest. It is the last easy route before the heart of Sinnoh.","facts":[["Connects","Floaroma Town ↔ Eterna Forest ↔ Eterna City"],["Travel time","4 days on foot"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Forest Gate Ranger Post, at the Eterna Forest entrance"]],"segs":[[[558,980],[584,980],[587,977],[587,972],[599,958],[600,945],[605,937],[605,928],[621,902],[628,877],[628,854],[620,831],[618,805],[634,804],[635,792],[631,788],[635,789],[639,786],[650,785],[659,775],[660,763],[668,756],[675,756],[684,766],[686,772],[702,784],[715,787],[732,787],[741,777],[742,757],[750,747],[755,747],[765,755],[788,744],[793,755]],[[558,980],[564,987],[564,996],[583,1006],[612,1007],[631,1014],[671,1016],[684,1005],[698,1004]]],"bb":[558,744,793,1016],"cx":675,"cy":880},{"id":"route-206","name":"Route 206","t":"r","g":"route","kind":"route","nick":"The Cycling Road","sum":"Two lanes of tarmac for wheels and a gravel verge for walkers, laid on a long steady grade down the mountain's western flank. Eterna sits higher than Oreburgh, so southbound riders coast for a day and northbound riders earn every kilometer.","facts":[["Connects","Eterna City ↔ Oreburgh City, via the 206 Bridge"],["Travel time","10–12 days on foot; 4–6 days by bicycle"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Larch Post (Route House); bike patrols on the Cycling Road"]],"segs":[[[793,755],[794,759],[783,770],[783,784],[791,798],[791,822],[796,830],[796,849],[791,859],[791,893],[787,898],[787,917],[796,926],[797,937],[792,943],[792,964],[805,979],[805,988],[798,996],[798,999],[811,1008],[811,1018],[805,1025],[805,1032],[816,1043],[816,1053],[806,1062],[786,1062],[782,1067],[782,1073],[787,1079],[787,1086],[780,1093],[779,1098],[789,1108],[789,1116],[784,1123],[784,1141],[776,1156],[781,1164]]],"bb":[776,755,816,1164],"cx":796,"cy":959},{"id":"route-207","name":"Route 207","t":"r","g":"route","kind":"route","nick":"The Southern Crossing","sum":"A maintained tunnel and cut-through that connects Oreburgh's mining country with Hearthome's meadows. Cooler, darker and louder than Route 211, but far more trafficked: ore haulers, couriers and miners use it daily.","facts":[["Connects","Oreburgh City ↔ Route 208 ↔ Hearthome City"],["Travel time","2–4 days (mostly underground)"],["Danger","★★★☆☆"],["Clearance","Pathfinder (2+ badges), or 0–1 badges with a hired tunnel guide from the Oreburgh portal"],["Ranger station","West Portal Ranger Post, at the Oreburgh tunnel mouth"]],"segs":[[[781,1164],[788,1160],[804,1137],[809,1137],[821,1130],[827,1133],[831,1132],[834,1135],[842,1133],[848,1136],[853,1133],[856,1134],[863,1128],[892,1127],[897,1131],[900,1129],[908,1133],[919,1132],[929,1134],[933,1130],[944,1129]]],"bb":[781,1127,944,1164],"cx":862,"cy":1145},{"id":"route-208","name":"Route 208","t":"r","g":"route","kind":"route","nick":"The Meadow Road","sum":"After the cold stone of the southern tunnel on Route 207, Route 208 opens into a river valley of meadows and berry patches with Hearthome's skyline in the distance. It is the first place travelers feel warmth in a day.","facts":[["Connects","Route 207 (southern Coronet tunnel from Oreburgh City) ↔ Hearthome City"],["Travel time","2 days on foot"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Junction Ranger Hut, where Route 208 meets the Route 207 tunnel"]],"segs":[[[944,1129],[947,1127],[965,1140],[972,1142],[983,1139],[992,1132],[1003,1131],[1007,1136],[1018,1140],[1049,1138],[1068,1128],[1104,1129],[1109,1127],[1118,1134],[1128,1134],[1136,1127],[1136,1118],[1132,1112]]],"bb":[944,1112,1136,1142],"cx":1040,"cy":1127},{"id":"route-209","name":"Route 209","t":"r","g":"route","kind":"route","nick":"The Quiet Road","sum":"Open country, rolling hills and low stone walls, with a very old place at its center: the Lost Tower, a haunting memorial that locals visit and tourists avoid.","facts":[["Connects","Hearthome City ↔ Solaceon Town"],["Travel time","4–6 days on foot"],["Danger","★★☆☆☆ (★★★☆☆ near the Lost Tower at night)"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Lost Tower Ranger Hut, below the Lost Tower"]],"segs":[[[1132,1112],[1159,1112],[1167,1104],[1173,1091],[1182,1081],[1206,1070],[1216,1059],[1219,1051],[1219,1041],[1216,1038],[1214,1029],[1214,1017],[1220,999],[1219,989],[1215,983],[1222,975]],[[1132,1112],[1126,1107],[1126,1099],[1144,1080],[1144,1068],[1140,1064],[1138,1054],[1145,1047],[1156,1045],[1162,1031]],[[1162,1031],[1170,1026],[1194,1002],[1202,998],[1222,975]]],"bb":[1126,975,1222,1112],"cx":1174,"cy":1043},{"id":"route-210","name":"Route 210","t":"r","g":"route","kind":"route","nick":"The Moor Road","sum":"Wind-swept hills, heather and fog on the mountain's eastern flank. It feels remote, though it is not far from civilization. This is the road pilgrims, scholars and mountain travelers take when they leave Celestic Town.","facts":[["Connects","Celestic Town ↔ Solaceon Town ↔ Route 215 junction"],["Travel time","4 days (Celestic to Solaceon); 2 days (Solaceon to the Route 215 junction)"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger radio at the Café Cabin; the Tunnel Gate post in Celestic covers the north end"]],"segs":[[[1061,769],[1071,772],[1081,770],[1092,772],[1098,779],[1118,771],[1127,782],[1132,783],[1137,788],[1144,802],[1151,809],[1172,816],[1188,827],[1203,830],[1214,840],[1217,851],[1213,856],[1213,867],[1226,883],[1228,899],[1222,912],[1222,924],[1231,935],[1232,940],[1229,962],[1222,969],[1222,975]]],"bb":[1061,769,1232,975],"cx":1146,"cy":872},{"id":"route-211","name":"Route 211","t":"r","g":"route","kind":"route","nick":"The Mountain Road","sum":"A steady climb out of Eterna's greenery into bare rock, scree and wind. It marks the end of the \"gentle\" part of Sinnoh. Here the mountain starts to dictate the pace.","facts":[["Connects","Eterna City ↔ Mt. Coronet Pass ↔ Celestic Town"],["Travel time","2 days on foot through Mt. Coronet Pass; the Coronet Spine from the Crossing to Southgate takes 16–20 days"],["Danger","★★★☆☆"],["Clearance","Pathfinder (2+ badges), or a hired guide. The Spine section past the Crossing Post needs Warden (5+ badges) and a Ranger permit; Pathfinders may cross it with a Greenstation guide"],["Ranger station","Cairn Station Ranger Post (shelter, weather board); Tunnel Gate post at Celestic"]],"segs":[[[793,755],[806,756],[811,754],[821,756],[831,767],[840,767],[845,763],[885,761],[889,764],[897,764],[908,761],[922,771],[934,771],[939,767],[943,768],[962,763],[974,778],[995,776],[997,771],[1017,774],[1020,771],[1024,772],[1029,767],[1056,764],[1061,769]],[[953,598],[956,604],[947,618],[942,638],[954,652],[958,651],[963,659],[963,666],[957,668],[955,677],[958,685],[965,692],[964,703],[970,725],[969,729],[978,743],[976,754],[980,776],[966,780],[967,784],[963,794],[966,812],[963,819],[956,824],[952,833],[965,861],[975,870],[985,888],[985,906],[975,933],[982,937],[982,942],[986,944],[983,971],[992,982],[988,994],[980,1000],[980,1005],[976,1009],[975,1029],[980,1035],[969,1048],[966,1056],[961,1058],[957,1071],[957,1086],[947,1097],[941,1111],[944,1129]]],"bb":[793,598,1061,1129],"cx":927,"cy":863},{"id":"route-212","name":"Route 212","t":"r","g":"route","kind":"route","nick":"The Reed Road","sum":"South of Hearthome the farmland dissolves into drainage country: reed beds, braided creeks, old dikes and raised log causeways. The ground is never quite solid and never quite water. Two boundaries press on the road: the Safari Zone's tall perimeter wall to the east, and the Grand Marsh's open boardwalk edge to the west.","facts":[["Connects","Hearthome City ↔ Pastoria City"],["Travel time","12–16 days on foot (about 10 days by the paved Route 240 and Route 242 detour through Majolica Town)"],["Danger","★★★☆☆"],["Clearance","Pathfinder (2+ badges), or a research permit, or a licensed Wetlands Trust guide"],["Ranger station","Ranger desk at Heron Post (Route House); Wetlands Trust wardens on the boardwalks"]],"segs":[[[1132,1112],[1132,1130],[1146,1145],[1144,1164],[1152,1178],[1154,1193],[1144,1205],[1143,1222],[1139,1235],[1119,1256],[1112,1267],[1110,1285],[1118,1293],[1128,1298],[1141,1311],[1144,1319],[1146,1342],[1170,1363],[1174,1371],[1188,1383],[1218,1395],[1225,1390],[1231,1390],[1235,1385],[1280,1388],[1285,1384]]],"bb":[1110,1112,1285,1395],"cx":1197,"cy":1253},{"id":"route-213","name":"Route 213","t":"r","g":"route","kind":"route","nick":"The Sea Road","sum":"A paved coastal highway of delta flats, red sea cliffs, humming dunes and long empty beaches, always with the East Sea on the right-hand side. It is the most beautiful road in the south and the easiest to underestimate: the sea is close, the storms are sudden, and the cliffs are softer than they look.","facts":[["Connects","Pastoria City ↔ Neighborly Town"],["Travel time","8 days on foot (4 by bike or coastal bus)"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Cape Gannet Light (Route House)"]],"segs":[[[1285,1384],[1283,1380],[1302,1365],[1329,1337],[1340,1331],[1359,1329],[1396,1292],[1444,1279],[1466,1264],[1482,1257],[1523,1249],[1530,1243],[1530,1238],[1538,1230],[1541,1230]]],"bb":[1283,1230,1541,1384],"cx":1412,"cy":1307},{"id":"route-214","name":"Route 214","t":"r","g":"route","kind":"route","nick":"The Gold Road","sum":"Locals call it that because every second vehicle has a sponsor's name on the door. Eastern Sinnoh's main artery: freight trucks, Contest coaches, commuter buses, cyclists in team colors, Gym challengers with sore knees and, in the summer, a steady line of Coordinators heading for the Grand Festival.","facts":[["Connects","Veilstone City ↔ Crown City (by the Crown Spur) ↔ Valor Lakefront and Grand Festival ↔ Neighborly Town"],["Travel time","6 days on foot Veilstone to Crown City; 12 days Veilstone to Neighborly by the Lake Road (about half that by bicycle or bus)"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Windbreak House (Route House)"]],"segs":[[[1510,858],[1509,866],[1530,882],[1547,883],[1552,880],[1562,879],[1567,884],[1568,921],[1565,924],[1565,930],[1548,951],[1548,984],[1566,1007],[1579,1006],[1584,1011]],[[1584,1011],[1579,1006],[1566,1007],[1562,998],[1551,987],[1546,987],[1536,999],[1534,1005],[1533,1043],[1522,1061],[1522,1091],[1534,1113],[1534,1137],[1523,1157],[1522,1164],[1526,1169],[1522,1182],[1528,1187],[1526,1193],[1528,1195],[1527,1212],[1530,1226],[1541,1230]]],"bb":[1509,858,1584,1230],"cx":1546,"cy":1044},{"id":"route-215","name":"Route 215","t":"r","g":"route","kind":"route","nick":"The Highland Road","sum":"A long, rain-prone highland trail that climbs out of the Solaceon valley and descends toward Veilstone's cliffs. Wind farms appear first as flickering lights on the horizon and later as a forest of slow white blades.","facts":[["Connects","Route 210 junction (near Solaceon Town) ↔ Veilstone City"],["Travel time","8 days on foot"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Gale Post (Route House, radio)"]],"segs":[[[1225,928],[1234,932],[1269,932],[1281,928],[1309,928],[1329,919],[1336,919],[1348,928],[1356,928],[1371,917],[1393,914],[1417,889],[1431,882],[1456,881],[1468,878],[1488,866],[1501,866],[1510,858]]],"bb":[1225,858,1510,932],"cx":1367,"cy":895},{"id":"route-216","name":"Route 216","t":"r","g":"route","kind":"route","nick":"The Back Door","sum":"Where Route 217 crosses the snow country in the open, Route 216 goes into the mountain. A hard climb up a frozen gully ends in a cave mouth, and beyond it lies the North Gallery: a lit, roped, ice-glazed tunnel that runs for days toward the heart of Mt. Coronet.","facts":[["Connects","Greenstation Town ↔ the north junction of the Route 211 spine (Mt. Coronet)"],["Travel time","6–8 days on foot"],["Danger","★★★★☆"],["Clearance","Warden (5+ badges), plus a Ranger permit past the Crossing. Pathfinders (2+) may go with a Greenstation guide"],["Ranger station","The Crossing Post (permit desk) and the Portal House (Ranger Tilda Brook)"]],"segs":[[[847,432],[858,443],[860,462],[889,505],[889,529],[887,534],[893,559],[890,565],[896,576],[904,583],[915,588],[945,589],[953,598]]],"bb":[847,432,953,598],"cx":900,"cy":515},{"id":"route-217","name":"Route 217","t":"r","g":"route","kind":"route","nick":"The Long White Road","sum":"Route 217 is the north's answer to anyone who thinks Sinnoh is a chain of neighboring towns. For a week there is no town: only red marker poles, wind, a frozen lake that groans at night, and one lodge.","facts":[["Connects","Greenstation Town ↔ Acuity Lakefront ↔ Snowpoint City"],["Travel time","12–16 days on foot in settled weather; 20+ if a storm cycle pins you"],["Danger","★★★★★"],["Clearance","Vanguard (7+ badges). Wardens (5+) may go with a Greenstation guide, or on a research permit as far as the Acuity Lakefront station"],["Ranger station","Stillwater Hut (Route House warden, radio); Acuity Lakefront Ranger post"]],"segs":[[[847,432],[835,439],[811,414],[809,370],[812,304],[807,291],[806,274],[817,268],[833,269],[836,266],[834,250],[837,247],[837,232],[843,226],[859,221],[871,215],[877,209],[893,209],[901,201],[901,195],[893,190]]],"bb":[806,190,901,439],"cx":853,"cy":314},{"id":"route-218","name":"Route 218","t":"r","g":"route","kind":"route","nick":"The Western Road","sum":"Sinnoh's busiest freight corridor outside Jubilife: steel, canned fish, lumber and ship's stores roll east, and passengers, machinery and Pokémon-care goods roll west. The road is fully paved, well lit at junctions and shared by trucks, coaches, cyclists and the occasional walker.","facts":[["Connects","Jubilife City ↔ Canalave City"],["Travel time","6–8 days on foot; about 4 by bicycle; the Canalave Coach (bus) takes two long days"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Westbank Waystation (Route House, radio)"]],"segs":[[[552,1151],[544,1151],[537,1157],[507,1158],[488,1168],[474,1170],[454,1177],[434,1175],[419,1168],[411,1160],[409,1142],[415,1127],[412,1120],[362,1120],[350,1110],[348,1090],[343,1085],[333,1082],[325,1074],[331,1067],[329,1051]]],"bb":[325,1051,552,1177],"cx":438,"cy":1114},{"id":"route-219","name":"Route 219","t":"r","g":"route","kind":"route","nick":"The Port Road","sum":"A short, flat, busy road of salt air and trucks, running through tidal flats and market gardens to the water. Almost everything that enters or leaves Sandgem by sea passes along it, and about once a week something comes down it that nobody has seen before.","facts":[["Connects","Sandgem Town ↔ Sandgem Port"],["Travel time","2 days on foot; 1 day by bicycle"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Port Road Ranger Kiosk, at the Sandgem Port gate"]],"segs":[[[557,1335],[564,1339],[568,1346],[567,1353],[558,1360],[559,1380]]],"bb":[557,1335,568,1380],"cx":562,"cy":1357},{"id":"route-220","name":"Route 220","t":"r","g":"route","kind":"route","nick":"The Long Coast Road","sum":"Sinnoh's longest unbroken seaside walk: cliffs, dunes, salt pans and fishing hamlets strung along a paved road that never quite leaves earshot of the sea. Slower than it looks. The road is paved and safe, but the villages are far apart and the weather is rarely on your side.","facts":[["Connects","Sandgem Port ↔ Sage Town"],["Travel time","10–12 days on foot; about 6 by bicycle"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Driftwood Rest (Route House)"]],"segs":[[[559,1380],[558,1359],[563,1356],[570,1356],[603,1383],[614,1389],[614,1393],[626,1394],[632,1399],[654,1402],[670,1414],[725,1467],[739,1476],[757,1483],[789,1513],[853,1550],[879,1571],[914,1587],[917,1585],[925,1585],[929,1588],[934,1586],[944,1595],[945,1602],[949,1604],[951,1610],[968,1617],[1002,1651],[1042,1674],[1057,1673]]],"bb":[558,1356,1057,1674],"cx":807,"cy":1515},{"id":"route-221","name":"Route 221","t":"r","g":"route","kind":"route","nick":"The Freight Road","sum":"This is Sinnoh's busiest trucking corridor outside Jubilife: container trucks, refrigerated vans, buses, couriers and the odd lost tourist. The road crosses the Grand Marsh's delta on a long causeway, then runs for days along cliffs and estuaries toward the cranes of the southern port.","facts":[["Connects","Pastoria City ↔ South Sinnoh Port"],["Travel time","10 days on foot (4–6 by bike or bus; trucks do it in 2 days)"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Salt Pan Rest (Route House)"]],"segs":[[[1285,1384],[1281,1381],[1272,1382],[1263,1395],[1240,1399],[1216,1399],[1182,1438],[1168,1445],[1154,1448],[1141,1460],[1139,1471],[1153,1482],[1159,1483],[1170,1494],[1176,1504],[1176,1514],[1142,1545],[1114,1593],[1104,1604],[1094,1636],[1057,1673]]],"bb":[1057,1381,1285,1673],"cx":1171,"cy":1527},{"id":"route-222","name":"Route 222","t":"r","g":"route","kind":"route","nick":"The Sunrise Road","sum":"It runs along the south coast where the land flattens into tide flats, salt pans, dunes and low wind-bent scrub, and because it points east, travelers walk toward the dawn for much of every morning. Locals measure distances in tides, not hours: \"two tides to Daybreak\" is the Neighborly way of saying a day and a half.","facts":[["Connects","Neighborly Town ↔ the Sunrise Fork ↔ Daybreak Town and Camellia Town (with a paved link on from Camellia to Sunyshore City)"],["Travel time","6 days on foot Neighborly to the Sunrise Fork; 1 day on to Daybreak or Camellia; 2 more days from Camellia to Sunyshore (about half that by bicycle)"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Salt Gate House (Route House)"]],"segs":[[[1541,1230],[1548,1228],[1558,1237],[1568,1230],[1628,1229],[1643,1226],[1645,1234],[1645,1226],[1656,1223],[1672,1223],[1681,1225],[1684,1228],[1699,1230],[1730,1228],[1741,1240],[1743,1248],[1758,1248],[1761,1251],[1761,1261],[1763,1263]],[[1644,1234],[1646,1225],[1656,1223],[1672,1223],[1681,1225],[1684,1228],[1699,1230],[1722,1230],[1730,1222],[1732,1207],[1743,1197],[1742,1190],[1745,1187],[1767,1187],[1779,1176],[1788,1180],[1796,1179],[1801,1174],[1803,1166]]],"bb":[1541,1166,1803,1263],"cx":1672,"cy":1214},{"id":"route-224","name":"Route 224","t":"r","g":"route","kind":"route","nick":"The Green Road","sum":"It is the spine of the eastern peninsula, running through a belt of orchards, millstreams and the wooded ridge locals call the Brusselwood. Greenhouses glow on the ridgetop at night, timber trucks rumble through the forest margin, and anyone heading for a Contest in Arrowroot, Brussel or Neighborly eventually travels it.","facts":[["Connects","Arrowroot Town ↔ Brussel Town ↔ Neighborly Town (meeting Route 214 and Route 213 at the Neighborly junction)"],["Travel time","6 days on foot end to end (2–4 days Arrowroot to Brussel, 2–4 days Brussel to Neighborly); about 2–4 days by bicycle"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Timber Stop (Route House)"]],"segs":[[[1633,1107],[1640,1105],[1644,1115],[1644,1124],[1639,1130],[1637,1159],[1621,1173],[1614,1173],[1602,1163],[1596,1165],[1589,1173],[1587,1182],[1566,1198],[1550,1214],[1549,1226],[1541,1230]]],"bb":[1541,1105,1644,1230],"cx":1592,"cy":1167},{"id":"route-225","name":"Route 225","t":"r","g":"route","kind":"route","nick":"The Feeder Road","sum":"Named for the pylons that carry Sunyshore's solar power to Crown City, which march beside it the whole way. Cable, coastline and sunlight define the route: white cliffs and gull-colored sea in the first half, wide shore and glittering panels in the second.","facts":[["Connects","Crown City ↔ Arrowroot Town ↔ Sunyshore City"],["Travel time","8 days on foot end to end (Crown to Arrowroot 2–4 days, Arrowroot to Sunyshore 4 days); about 4 by bicycle"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Pylon Nine Station (Route House)"]],"segs":[[[1584,1011],[1587,1020],[1582,1029],[1583,1036],[1603,1061],[1616,1085],[1625,1094],[1625,1099],[1633,1107],[1648,1104],[1655,1112],[1656,1130],[1660,1134],[1668,1137],[1742,1136],[1752,1145],[1752,1151],[1758,1157],[1772,1158],[1777,1164],[1777,1173],[1788,1180],[1796,1179],[1801,1174],[1803,1166]]],"bb":[1582,1011,1803,1180],"cx":1692,"cy":1095},{"id":"route-226","name":"Route 226","t":"r","g":"route","kind":"route","nick":"The Long Road","sum":"An ordinary highway that happens to cross four climates in ten days. It leaves Snowpoint through steam and geothermal-heated pavement, descends past Lilypad's hot springs, crosses the Thaw Line where the snow finally stops, and ends in wind and salt spray on the cliffs above Veilstone.","facts":[["Connects","Snowpoint City ↔ Lilypad Town ↔ Lucario Kingdom ↔ Veilstone City"],["Travel time","18–22 days on foot end to end; 8–12 by bicycle or mount; about 6 by long-haul coach when the road is plowed"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Thaw Line Station (Route House); the Kingdom Gate Post (Ranger hut)"]],"segs":[[[893,190],[900,194],[901,201],[900,208],[891,217],[891,230],[913,253],[927,272],[934,295],[944,307],[947,321],[951,325],[959,326],[966,336],[966,360],[975,380],[979,384],[981,414],[1008,467],[1016,488],[1025,497],[1043,508],[1063,529],[1080,560],[1084,575],[1102,592],[1119,598],[1131,610],[1141,634],[1141,641],[1145,641],[1158,650],[1162,649],[1171,658],[1175,657],[1188,668],[1201,674],[1222,695],[1232,708],[1242,736],[1267,777],[1296,803],[1313,808],[1329,808],[1353,797],[1370,797],[1395,824],[1426,828],[1453,851],[1478,856],[1492,871],[1505,870],[1509,866],[1510,858]]],"bb":[891,190,1510,871],"cx":1200,"cy":530},{"id":"route-227","name":"Route 227","t":"r","g":"route","kind":"route","nick":"The Warm Gallery","sum":"In a country defined by cold, Route 227 is a rare place that is warm. The tunnel was bored for the narrow-gauge Lilypad Line, a freight railway that once carried ore and now carries passengers, mail, geothermal pipe and frozen fish. Heat from the mountain's hot springs runs through the rock, so the middle of the tunnel is damp, foggy and mild, with ferns growing near the lamps.","facts":[["Connects","Greenstation Town ↔ Lilypad Town"],["Travel time","4 days on foot (overnights at the Steam Halt); about 10 hours by the Lilypad Line train"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at the Steam Halt (signal station and bunkhouse)"]],"segs":[[[847,432],[886,433],[907,413],[916,394],[916,387],[930,372],[931,361],[949,344],[950,329],[955,325],[960,328]]],"bb":[847,325,960,433],"cx":903,"cy":379},{"id":"route-228","name":"Route 228","t":"r","g":"route","kind":"route","nick":"The Rope Road","sum":"Route 228 is paved, short and ordinary on a clear day. In a storm it becomes the reason Shelter Town exists. A guide-rope runs the whole length of the road, threaded through numbered bell posts every two hundred paces, each with a brass bell. When the snow comes in sideways, travelers hold the rope, ring the nearest bell, and walk toward the sound of the next.","facts":[["Connects","Shelter Town ↔ Greenstation Town"],["Travel time","2–4 days on foot (two long days with early starts; most parties take four)"],["Danger","★★☆☆☆ (★★★★☆ in a blizzard)"],["Clearance","Open. While a blizzard warning is posted: Warden (5+ badges), or a Greenstation guide"],["Ranger station","Bell-post rope line, run by the Northern District Ranger Station in Greenstation"]],"segs":[[[801,490],[808,459],[816,452],[825,455],[836,454],[837,448],[846,438],[847,432]]],"bb":[801,432,847,490],"cx":824,"cy":461},{"id":"route-229","name":"Route 229","t":"r","g":"route","kind":"route","nick":"The Snow Line Road","sum":"On Route 229 you can walk from autumn into winter in an afternoon. The road leaves Sandalstraw's orchards and farms, climbs to the grey foothills, ducks into the Foothill Cut, a long tunnel through the ridge, and emerges on the other side into snow.","facts":[["Connects","Sandalstraw Town ↔ Shelter Town"],["Travel time","4 days on foot"],["Danger","★☆☆☆☆ (★★★☆☆ once the snow closes in)"],["Clearance","Open. Once the snow closes in: Pathfinder (2+ badges), or a hired guide"],["Ranger station","Ranger desk at the Halfway House (Route House)"]],"segs":[[[719,575],[729,587],[743,587],[767,564],[795,530],[796,518],[803,511],[801,490]]],"bb":[719,490,803,587],"cx":761,"cy":538},{"id":"route-230","name":"Route 230","t":"r","g":"route","kind":"route","nick":"The Timber Road","sum":"Eterna's beams, barrels and charcoal come down this road, and Sandalstraw's straw goods go with them. The countryside is working woodland: larch and pine plantations in rows, sawmills on the river, charcoal clamps in clearings, and logging roads that climb into the hills on either side. It is not wilderness, and its Pokémon have adapted to saws and lorries with the cheerful pragmatism of a population that has lived beside industry for generations.","facts":[["Connects","Sandalstraw Town ↔ Eterna City"],["Travel time","4 days on foot; two days by coach"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","North Gate Ranger Post (vine-mat warnings)"]],"segs":[[[719,575],[724,581],[724,595],[721,598],[720,663],[749,689],[749,698],[741,707],[741,715],[744,718],[753,718],[755,716],[762,726],[767,726],[790,746],[790,752],[793,755]]],"bb":[719,575,793,755],"cx":756,"cy":665},{"id":"route-231","name":"Route 231","t":"r","g":"route","kind":"route","nick":"The Heathway","sum":"This is where the ring road leaves the coast and the country gets large. The pavement crosses salt meadow, high heath, a reedy lake and a long run of hay and straw land, with no shelter except two Route Houses and the occasional herdsman's hut. Wind is constant. Sheep are everywhere.","facts":[["Connects","Squallville ↔ Sandalstraw Town"],["Travel time","6 days on foot; four by coach or bicycle"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Heath Gate (Route House)"]],"segs":[[[561,762],[564,753],[588,730],[603,729],[608,732],[616,732],[622,726],[637,695],[644,688],[644,682],[652,663],[681,636],[689,610],[701,597],[704,576],[714,571],[719,575]]],"bb":[561,571,719,762],"cx":640,"cy":666},{"id":"route-232","name":"Route 232","t":"r","g":"route","kind":"route","nick":"The Salt Road","sum":"Where Route 233 smells of honey and cocoa, Route 232 smells of kelp, tar and cold iron. It runs along the Long Strand and over the dune ridge, past salt pans and sea stacks, to the tidal causeway into Squallville. The wind arrives from the west with nothing between it and the horizon, and everyone on the road checks the sky as a habit.","facts":[["Connects","Chocovine Town ↔ Squallville"],["Travel time","4–6 days on foot; two long days by coach in fair weather"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Stormglass Post (Route House)"]],"segs":[[[457,891],[459,884],[464,883],[471,876],[479,862],[524,822],[530,811],[536,790],[561,762]]],"bb":[457,762,561,891],"cx":509,"cy":826},{"id":"route-233","name":"Route 233","t":"r","g":"route","kind":"route","nick":"The Sweet Road","sum":"Honey wagons and cut-flower trucks roll one way; cocoa lorries and tins of confectionery roll the other. Coach drivers announce it as the Sweet Road at every stop, and hauliers will tell you it is the only road in Sinnoh with a smell timetable: lavender and clover near Floaroma, warm blossom through the orchards, and then, long before any chimney is visible, the dark roasted smell of Chocovine coming down the terraces on a south wind.","facts":[["Connects","Floaroma Town ↔ the Ring Junction (meeting Route 234 from Canalave City) ↔ Chocovine Town"],["Travel time","4 days on foot; two long days by coach or bicycle"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Orchard Mile Ranger Hut, by the berry-grading shed"]],"segs":[[[558,980],[542,994],[522,1001],[511,1008],[497,1011],[483,986],[475,960],[458,938],[457,916],[447,903],[447,898],[454,891],[457,891]]],"bb":[447,891,558,1011],"cx":502,"cy":951},{"id":"route-234","name":"Route 234","t":"r","g":"route","kind":"route","nick":"The Orchard Road","sum":"A gently rolling coastal plain of berry orchards, hedgerows and wind-bent poplars, with the sea visible on the left for the first half-day. This is the route Canalave's fishermen and shipwrights use to reach Floaroma's markets, and the route Floaroma's flower growers use to ship cut flowers to the port.","facts":[["Connects","the Route 218 fork (east of Canalave) ↔ the Route 233 ring-road junction near Floaroma Town"],["Travel time","4 days on foot; 2 by bicycle (about 6 from Canalave itself)"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Berry Row Ranger Hut, at the ring-road junction"]],"segs":[[[412,1120],[415,1112],[438,1089],[451,1083],[456,1078],[459,1070],[481,1047],[485,1035],[491,1029],[492,1017],[497,1011]]],"bb":[412,1011,497,1120],"cx":454,"cy":1065},{"id":"route-235","name":"Route 235","t":"r","g":"route","kind":"route","nick":"The Hairpin Road","sum":"A paved mining road from an older age, once the only way to haul ore down to Jubilife, now kept open by Alamos's cheesemakers, Oreburgh's courier guild and a stubborn preservation society. It climbs more than it needs to, because the engineers who laid it were routing around two long-vanished quarries.","facts":[["Connects","Jubilife City (north-east outskirts) ↔ Alamos Town spur ↔ Oreburgh City (north gate)"],["Travel time","8 days on foot; about 4 by bicycle"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Cheesewright's Rest (Route House)"]],"segs":[[[552,1151],[559,1149],[572,1138],[588,1133],[601,1120],[601,1104],[597,1096],[597,1085],[602,1079],[609,1079],[613,1087],[622,1096],[640,1101],[657,1114],[672,1116],[677,1111],[682,1118],[703,1131],[729,1131],[745,1147],[762,1147],[781,1164]]],"bb":[552,1079,781,1164],"cx":666,"cy":1121},{"id":"route-236","name":"Route 236","t":"r","g":"route","kind":"route","nick":"The Coach Road","sum":"For most of Sinnoh's civilians, this is the way to Oreburgh: paved, signed and scheduled. Coaches leave Jubilife's south terminal hourly. Ore haulers, schoolchildren and business travelers ride the same road as walkers, and the trainers who take it are usually the ones who got a refund on the Route 203 tunnel.","facts":[["Connects","Jubilife City ↔ Oreburgh City, joining Route 237 for the last stretch"],["Travel time","6–8 days on foot; about 2 days by bicycle; the coach takes twelve hours"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Dustman's Rest (Route House)"]],"segs":[[[552,1151],[559,1154],[562,1166],[561,1172],[572,1183],[572,1190],[609,1219],[628,1222],[679,1221],[687,1225],[710,1248],[740,1248],[751,1244],[765,1229],[767,1216],[772,1208],[774,1191],[790,1175],[788,1167],[781,1164]]],"bb":[552,1151,790,1248],"cx":671,"cy":1199},{"id":"route-237","name":"Route 237","t":"r","g":"route","kind":"route","nick":"The Ore Road","sum":"Oreburgh's coal and ore leave the city by this route for Sandgem Port, so the road is built for weight: broad lanes, deep gravel shoulders, weighbridges and truck stops with wash bays for Pokémon. It is the working spine of the southwest, and nobody who lives on it ever calls it quiet.","facts":[["Connects","Sandgem Town ↔ Oreburgh City, joining Route 236 for the last stretch"],["Travel time","6–8 days on foot; about 3 days by bicycle; ore trucks do it in two long days"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ore Road Ranger Post, at the Oreburgh truck stop"]],"segs":[[[557,1335],[569,1339],[580,1338],[594,1327],[605,1323],[627,1301],[632,1301],[638,1297],[664,1271],[678,1262],[690,1258],[702,1258],[710,1248],[740,1248],[751,1244],[765,1229],[767,1216],[772,1208],[774,1191],[790,1175],[788,1167],[781,1164]]],"bb":[557,1164,790,1339],"cx":673,"cy":1251},{"id":"route-238","name":"Route 238","t":"r","g":"route","kind":"route","nick":"The Woodcutters' Way","sum":"A rough track through drover's lanes, then a long wooded stretch under the broad oaks of Bewilder Forest, then out into hedged pasture on Sandgem's doorstep. Slower than Route 202, wilder, and the one where it is easiest to get lost.","facts":[["Connects","Jubilife City (south edge, near Route 202) ↔ Bewilder Forest ↔ Sandgem Town (north edge)"],["Travel time","6–8 days on foot"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Woodcutters' Ranger Hut, at the Bewilder Forest edge"]],"segs":[[[552,1151],[564,1163],[570,1164],[568,1207],[573,1220],[570,1246],[574,1250],[573,1270],[565,1285],[563,1304],[568,1317],[568,1328],[561,1335],[557,1335]]],"bb":[552,1151,574,1335],"cx":563,"cy":1243},{"id":"route-239","name":"Route 239","t":"r","g":"route","kind":"route","nick":"The Meltwater Road","sum":"Route 239 climbs out of Solaceon's sheltered valley into the foothills on the east face of Mt. Coronet, following a cold, milk-pale stream that begins as glacier melt on the white plateau above. It is the only way to Michina Town, and nearly everyone on it is going for one of four reasons: wool, stone, scholarship, or a question they hope the Ruins will answer.","facts":[["Connects","Solaceon Town ↔ Michina Town (with the Pilgrims' Spur on to Michina Ruins)"],["Travel time","4–6 days on foot"],["Danger","★★☆☆☆ (★★★☆☆ in spring melt, or above the Cairn Gallery after dark)"],["Clearance","Open. During spring melt: Pathfinder (2+ badges), or a hired guide"],["Ranger station","Ranger desk at Terrace Rest (Route House)"]],"segs":[[[1222,975],[1209,982],[1182,979],[1175,976],[1153,954],[1144,949],[1137,949],[1128,941]]],"bb":[1128,941,1222,982],"cx":1175,"cy":961},{"id":"route-240","name":"Route 240","t":"r","g":"route","kind":"route","nick":"The Potters' Road","sum":"A broad paved highway across gentle plain, busy with clay carts, couriers and the Kiln Line bus. Every mile is marked by a hand-glazed mile tile, and no two are alike. Locals can tell a stranger by whether they look at the tiles.","facts":[["Connects","Hearthome City ↔ Majolica Town"],["Travel time","4 days on foot (two long days by bike or the Kiln Line bus)"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Tilework Station (Route House)"]],"segs":[[[1132,1112],[1136,1123],[1147,1132],[1158,1135],[1183,1152],[1204,1159],[1214,1153],[1220,1153],[1223,1156]]],"bb":[1132,1112,1223,1159],"cx":1177,"cy":1135},{"id":"route-241","name":"Route 241","t":"r","g":"route","kind":"route","nick":"The Millpond Road","sum":"A paved road over low rolling country of mill ponds, hill orchards and chalk cuttings. Windpumps turn in every field. It is the pleasant way to leave the clay country: wide verges, cider stalls, and a sense that nobody is in a hurry.","facts":[["Connects","Majolica Town (via the Route 242 junction) ↔ Route 213 at Three Gulls Crossing"],["Travel time","4–6 days on foot (two long days by bike)"],["Danger","★☆☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Wheelhouse (Route House)"]],"segs":[[[1223,1156],[1228,1166],[1228,1178],[1246,1194],[1254,1197],[1259,1202],[1273,1202],[1307,1211],[1324,1220],[1328,1224],[1330,1232],[1331,1252],[1379,1300]]],"bb":[1223,1156,1379,1300],"cx":1301,"cy":1228},{"id":"route-242","name":"Route 242","t":"r","g":"route","kind":"route","nick":"The Gate Road","sum":"The fast, safe way into Pastoria: a paved highway across farmland, then wet pasture, then reed wall and delta. It is the road the Safari Zone's buses take, so it carries more tourists than any road in the south.","facts":[["Connects","Majolica Town ↔ Pastoria City"],["Travel time","6 days on foot (four by bike or the Gate Line bus)"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Greenbrook Crossing (Route House, radio)"]],"segs":[[[1223,1156],[1228,1166],[1228,1182],[1236,1192],[1244,1212],[1248,1239],[1252,1243],[1269,1243],[1258,1243],[1253,1249],[1253,1278],[1261,1318],[1264,1321],[1265,1363],[1285,1384]]],"bb":[1223,1156,1285,1384],"cx":1254,"cy":1270},{"id":"battle-resort-route-225","name":"Battle Resort Route 225","t":"r","g":"route","kind":"route","nick":"The Training Road","sum":"Everyone on this road is walking toward a test. At the south end is the Fight Area, where trainers learn to win; at the north end is the Survival Area, where they learn to endure; the Resort's \"Full Circuit\" program sells the road between them as the part where the two lessons meet.","facts":[["Connects","Battle Resort Fight Area ↔ Battle Resort Survival Area"],["Travel time","8–10 days on foot (about half that with bikes or mounts, which the Training Pass discourages)"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger radio at Ferndrop Station (Route House)"]],"segs":[[[1325,600],[1322,594],[1321,570],[1334,555],[1330,528],[1339,517],[1335,478],[1342,469],[1354,465],[1364,455],[1368,445],[1368,430],[1378,411],[1379,404],[1383,400],[1386,383]]],"bb":[1321,383,1386,600],"cx":1353,"cy":491},{"id":"battle-resort-route-226","name":"Battle Resort Route 226","t":"r","g":"route","kind":"route","nick":"The Bay Road","sum":"A route of crossings. Where Stark's meltwater meets the tide of the Inner Sound, the north shore becomes salt meadow, mudflat, reed bank and braided river, and the trail is a patient sequence of causeways, fords and rope-lines. It is quiet compared to Battle Resort Route 225: fewer cadets, more herons, long horizons, and fog that turns the Bay into a pale wall.","facts":[["Connects","Battle Resort Survival Area ↔ Stark Fork (the three-way junction with Battle Resort Route 227 and Battle Resort Route 228)"],["Travel time","6–8 days on foot"],["Danger","★★★☆☆"],["Clearance","Pathfinder (2+ badges), or a Survival Area instructor as guide"],["Ranger station","Ford House (Route House and rope-line crew)"]],"segs":[[[1386,383],[1385,380],[1390,370],[1400,361],[1438,361],[1447,368],[1462,370],[1471,365],[1478,365],[1488,373],[1500,373],[1513,367]]],"bb":[1385,361,1513,383],"cx":1449,"cy":372},{"id":"battle-resort-route-227","name":"Battle Resort Route 227","t":"r","g":"route","kind":"route","nick":"The Ash Road","sum":"The only way up Mt. Stark on foot. Heather moor gives way to wind-bent pine, then to black cinder, steam and sulfur-yellow rock. The League's volcano watch keeps the road open, marked, and monitored; it does not keep it safe.","facts":[["Connects","Stark Fork (junction with Battle Resort Route 226 and Battle Resort Route 228) ↔ Mt. Stark"],["Travel time","4–6 days up, 2–4 days down"],["Danger","★★★★☆"],["Clearance","Vanguard (7+ badges). Wardens (5+) may go with a volcano-watch escort or on a research permit"],["Ranger station","Cinder Hut (Route House); volcano-watch station on the rim"]],"segs":[[[1513,367],[1513,355],[1520,350],[1529,349],[1534,342],[1528,326],[1537,316],[1535,287]]],"bb":[1513,287,1537,367],"cx":1525,"cy":327},{"id":"battle-resort-route-228","name":"Battle Resort Route 228","t":"r","g":"route","kind":"route","nick":"The Spine","sum":"The east arm's ridge is a country of waterfalls, terraced orchards, and warm caves, and it is the island's quiet side. The Resort's glossy edge never quite reaches it. The people here are the Terrace families: the island's original farmers, who grow the berries, honey and fruit the Resort restaurants advertise as \"island-grown\" and who regard the advertising with a mixture of pride and suspicion.","facts":[["Connects","Stark Fork (junction with Battle Resort Route 226 and Battle Resort Route 227) ↔ Battle Resort Port"],["Travel time","10–12 days on foot (the island's longest route)"],["Danger","★★★☆☆"],["Clearance","Pathfinder (2+ badges), or a Survival Area instructor as guide"],["Ranger station","Ranger desk at Overlook Post (Route House)"]],"segs":[[[1513,367],[1529,371],[1555,372],[1566,383],[1572,394],[1575,413],[1596,433],[1596,451],[1605,463],[1603,487],[1606,492],[1606,512],[1603,517],[1603,527],[1613,544],[1613,558],[1609,570],[1611,597],[1601,609]]],"bb":[1513,367,1613,609],"cx":1563,"cy":488},{"id":"battle-resort-route-229","name":"Battle Resort Route 229","t":"r","g":"route","kind":"route","nick":"The Shell Road","sum":"The island's gentle end: dunes, tide pools, grassy headlands, and a long beach where the Resort's villas look down on the water. It feels like a holiday. Trainers who have just walked the Spine arrive tanned and blistered and feel a bit ridiculous, and the Resort is perfectly happy to sell them a spa towel.","facts":[["Connects","Battle Resort Port ↔ Resort Area"],["Travel time","4 days on foot (the Resort's sea shuttle still takes an hour)"],["Danger","★★☆☆☆"],["Clearance","Open: Trailhand (0+ badges)"],["Ranger station","Ranger desk at Shell Station (Route House)"]],"segs":[[[1601,609],[1612,608],[1619,615],[1623,615],[1629,624],[1649,643],[1664,648],[1678,662]]],"bb":[1601,608,1678,662],"cx":1639,"cy":635},{"id":"pavilion-road","name":"Pavilion Road","t":"r","g":"route","kind":"route","nick":"","sum":"The short natural track from Champion's Port to Elite Four Island, about a day on foot. Challengers walk it with a League escort after ringing the Challenger's Bell at the gate.","facts":[["Connects","Champion's Port ↔ Elite Four Island"],["Travel time","about 2 days on foot"],["Clearance","Eight badges and a Challenge Pass from the Registrar"],["Ranger station","League security posts at the Challenger's Bell gate and the Pavilion"]],"segs":[[[1724,883],[1729,868],[1746,854]]],"bb":[1724,854,1746,883],"cx":1735,"cy":868}];
const PD_BY={};PD.forEach(f=>{PD_BY[f.id]=f;});
const PLACES=PD.map(f=>f.name).sort();

/* ---------- store: refs, local copies, write queue ---------- */
const SET_ALWAYS=new Set(['meta','gl','gn','bn','pl','gp','mg','bt','gb','gt','np','bm','bg','sh','sg','gr','gf','gd','cd','cs','cg','eg','gs','fd','ch']);
function refFor(sc,id){
  const db=S.db;
  switch(sc){
    case 't':return db.collection('trainers').doc(id);
    case 'p':{const i=id.indexOf('/');return db.collection('trainers').doc(id.slice(0,i)).collection('pokemon').doc(id.slice(i+1));}
    case 'ppl':return db.collection('people').doc(id);
    case 'j':return db.collection('journal').doc(id);
    case 'l':return db.collection('leads').doc(id);
    case 'n':return db.doc('data/users/'+S.me.id+'/profile').collection('notes').doc(id);
    case 'meta':return db.collection('meta').doc('table');
    case 'gl':return db.collection('gm').doc('loy_'+id);
    case 'gn':return db.collection('gm').doc('npc_'+id);
    case 'tl':return db.collection('timeline').doc(id);
    case 'pin':return db.collection('pins').doc(id);
    case 'aw':return db.collection('awards').doc(id);
    case 'bn':return db.collection('meta').doc('banner');
    case 'mg':return db.collection('meta').doc('mega');
    case 'bt':return db.collection('meta').doc('battle');
    case 'gb':return db.collection('gm').doc('battle');
    case 'pl':return db.collection('places').doc(id);
    case 'gp':return db.collection('gm').doc('place_'+id);
    case 'gt':return db.collection('gm').doc('nt_'+id);
    case 'np':return db.collection('meta').doc('npcs');
    case 'bm':return db.collection('meta').doc('bmap');
    case 'bg':return db.collection('gm').doc('bmap');
    case 'sh':return db.collection('meta').doc('shops');
    case 'sg':return db.collection('gm').doc('shops');
    case 'gr':return db.collection('gm').doc('road');
    case 'gf':return db.collection('gm').doc('teams');
    case 'gd':return db.collection('gm').doc('dash');
    case 'cd':return db.collection('meta').doc('conditions');
    case 'cs':return db.collection('meta').doc('contest');
    case 'cg':return db.collection('gm').doc('contest');
    case 'eg':return db.collection('meta').doc('eggs');
    case 'gs':return db.collection('gm').doc('feed');
    case 'fd':return db.collection('meta').doc('feed');
    case 'ch':return db.collection('chatter').doc(id);
  }
}
function getLocal(sc,id){
  switch(sc){
    case 't':return S.trainers[id];
    case 'p':{const i=id.indexOf('/');const m=S.pokemon[id.slice(0,i)];return m&&m[id.slice(i+1)];}
    case 'ppl':return S.people[id];
    case 'j':return S.journal[id];
    case 'l':return S.leads[id];
    case 'n':return S.notes[id];
    case 'meta':return S.meta;
    case 'gl':return S.gmLoy[id];
    case 'gn':return S.gmNpc[id];
    case 'tl':return S.timeline[id];
    case 'pin':return S.pins[id];
    case 'aw':return S.awards[id];
    case 'bn':return S.banner;
    case 'mg':return S.megaOk;
    case 'bt':return S.battle;
    case 'gb':return S.battleGm;
    case 'pl':return S.places[id];
    case 'gp':return S.gmPl[id];
    case 'gt':return S.gmNt[id];
    case 'np':return S.npcPub;
    case 'bm':return S.bmap;
    case 'bg':return S.bmGm;
    case 'sh':return S.shopPub;
    case 'sg':return S.shopGm;
    case 'gr':return S.roadGm;
    case 'gf':return S.teamGm;
    case 'gd':return S.dashGm;
    case 'cd':return S.cond;
    case 'cs':return S.contest;
    case 'cg':return S.contestGm;
    case 'eg':return S.eggPub;
    case 'gs':return S.feedGm;
    case 'fd':return S.feedPub;
    case 'ch':return S.chatter[id];
  }
}
function putLocal(sc,id,d){
  switch(sc){
    case 't':S.trainers[id]=d;break;
    case 'p':{const i=id.indexOf('/');const u=id.slice(0,i);(S.pokemon[u]||(S.pokemon[u]={}))[id.slice(i+1)]=d;break;}
    case 'ppl':S.people[id]=d;break;
    case 'j':S.journal[id]=d;break;
    case 'l':S.leads[id]=d;break;
    case 'n':S.notes[id]=d;break;
    case 'meta':S.meta=d;break;
    case 'gl':S.gmLoy[id]=d;break;
    case 'gn':S.gmNpc[id]=d;break;
    case 'tl':S.timeline[id]=d;break;
    case 'pin':S.pins[id]=d;break;
    case 'aw':S.awards[id]=d;break;
    case 'bn':S.banner=d;break;
    case 'mg':S.megaOk=d;break;
    case 'bt':S.battle=d;break;
    case 'gb':S.battleGm=d;break;
    case 'pl':S.places[id]=d;break;
    case 'gp':S.gmPl[id]=d;break;
    case 'gt':S.gmNt[id]=d;break;
    case 'np':S.npcPub=d;break;
    case 'bm':S.bmap=d;break;
    case 'bg':S.bmGm=d;break;
    case 'sh':S.shopPub=d;break;
    case 'sg':S.shopGm=d;break;
    case 'gr':S.roadGm=d;break;
    case 'gf':S.teamGm=d;break;
    case 'gd':S.dashGm=d;break;
    case 'cd':S.cond=d;break;
    case 'cs':S.contest=d;break;
    case 'cg':S.contestGm=d;break;
    case 'eg':S.eggPub=d;break;
    case 'gs':S.feedGm=d;break;
    case 'fd':S.feedPub=d;break;
    case 'ch':S.chatter[id]=d;break;
  }
}
function dropLocal(sc,id){
  switch(sc){
    case 't':delete S.trainers[id];break;
    case 'p':{const i=id.indexOf('/');const m=S.pokemon[id.slice(0,i)];if(m)delete m[id.slice(i+1)];break;}
    case 'ppl':delete S.people[id];break;
    case 'j':delete S.journal[id];break;
    case 'l':delete S.leads[id];break;
    case 'n':delete S.notes[id];break;
    case 'gl':delete S.gmLoy[id];break;
    case 'gn':delete S.gmNpc[id];break;
    case 'tl':delete S.timeline[id];break;
    case 'pin':delete S.pins[id];break;
    case 'aw':delete S.awards[id];break;
    case 'pl':delete S.places[id];break;
    case 'gp':delete S.gmPl[id];break;
    case 'gt':delete S.gmNt[id];break;
    case 'bg':S.bmGm={};break;
  }
}

const Q=new Map();
function setStatus(kind,msg){
  /* a fresh note stays readable; the plain "Saved" that follows a write waits until it has had its few seconds */
  if(kind==='saved'&&S.noteUntil>Date.now())return;
  S.save=kind==='busy'?{cls:'busy',text:'Saving…'}:kind==='err'?{cls:'err',text:msg||'Could not save'}:kind==='note'?{cls:'',text:msg}:{cls:'',text:'Saved'};
  const el=document.getElementById('savestate');
  if(el){el.className='save '+S.save.cls;el.textContent=S.save.text;}
}
function fail(e){
  const code=(e&&e.code)||'error';
  if(code==='invalid_argument'||code==='permission-denied'){S.ui.writeFail=true;scheduleRender();}
  setStatus('err','Could not save ('+code+')');
}
function save(sc,id,patch,o){
  o=o||{};
  const key=sc+'|'+id;
  let q=Q.get(key);
  if(!q){q={patch:{},inflight:null,timer:0,busy:false,create:false};Q.set(key,q);}
  Object.assign(q.patch,patch);
  if(o.create)q.create=true;
  setStatus('busy');
  clearTimeout(q.timer);
  q.timer=setTimeout(()=>flush(key,sc,id),o.create?0:450);
}
async function flush(key,sc,id){
  const q=Q.get(key);
  if(!q)return;
  if(q.busy){q.timer=setTimeout(()=>flush(key,sc,id),120);return;}
  const patch=q.patch;
  const whole=q.create||SET_ALWAYS.has(sc);
  q.patch={};q.create=false;q.busy=true;q.inflight=patch;
  let err=null;
  try{
    const ref=refFor(sc,id);
    const full=getLocal(sc,id);
    const clean=full?JSON.parse(JSON.stringify(full)):null;
    if(whole){if(clean){if(q.create||LOADED.has(key))await ref.set(clean);else await ref.set(clean,{merge:true});}}
    else{
      try{await ref.update(patch);}
      catch(e){if(e&&e.code==='invalid_argument'&&clean){await ref.set(clean);}else throw e;}
    }
  }catch(e){err=e;}
  q.busy=false;q.inflight=null;
  if(err){Q.delete(key);fail(err);return;}
  if(Object.keys(q.patch).length||q.create){q.timer=setTimeout(()=>flush(key,sc,id),0);}
  else Q.delete(key);
  if(!Q.size)setStatus('saved');
}
/* docs this page has had from the database at least once (Update 92). A shared doc is saved whole from the local copy;
   until that copy has come from the database it may be empty, so a save then merges instead of replacing what is there. */
const LOADED=new Set();
function withPending(sc,id,d){
  LOADED.add(sc+'|'+id);
  const base=Object.assign({},d);
  const q=Q.get(sc+'|'+id);
  if(q)Object.assign(base,q.inflight||{},q.patch);
  return base;
}
function edit(sc,id,path,v){
  let doc=getLocal(sc,id);
  if(!doc){
    if(sc==='gl'||sc==='gn'||sc==='pl'||sc==='gp'||sc==='mg'||sc==='bt'||sc==='gb'||sc==='np'||sc==='bm'||sc==='sh'||sc==='sg'||sc==='gr'||sc==='gf'||sc==='gd'||sc==='cd'||sc==='cs'||sc==='cg'||sc==='eg'||sc==='gs'||sc==='fd'||sc==='ch'){doc={};putLocal(sc,id,doc);}
    else return;
  }
  const parts=path.split('.');
  const top=parts[0];
  const nv=setIn(doc[top],parts.slice(1),v);
  doc[top]=nv;
  save(sc,id,{[top]:nv});
  if(sc==='sg')shPubSoon();
  if(sc==='gt'&&(top==='name'||top==='place'))ntSyncRank(id);
  if(sc==='t'&&top==='badges')ntBadgeChanged();
  if(sc==='gd'&&top==='eggs')egPubSoon();
  if(sc==='gs')snPubSoon();   /* Update 91: the feed's table copy follows the GM's */
}
function newDoc(sc,id,doc){putLocal(sc,id,doc);save(sc,id,doc,{create:true});}
async function removeDoc(sc,id){
  const key=sc+'|'+id;
  const q=Q.get(key);
  if(q){clearTimeout(q.timer);Q.delete(key);}
  dropLocal(sc,id);
  scheduleRender();
  try{
    await refFor(sc,id).delete();
    if(S.me.admin){
      if(sc==='p')await refFor('gl',id.slice(id.indexOf('/')+1)).delete();
      if(sc==='ppl')await refFor('gn',id).delete();
    }
  }catch(e){fail(e);}
}

/* ---------- live subscriptions ---------- */
let rq=0;
/* a redraw from live data waits while a button is held down: replacing the button mid-press would lose the click (Update 114) */
let rHeld=false,rWait=false,rHoldT=0;
function rRelease(){clearTimeout(rHoldT);rHeld=false;if(rWait){rWait=false;scheduleRender();}}
document.addEventListener('pointerdown',e=>{
  const t=e.target;
  if(!t||!t.closest||!t.closest('button,summary,a,[data-act]')||t.closest('#bmview'))return;   /* the battle map has its own drags */
  rHeld=true;clearTimeout(rHoldT);rHoldT=setTimeout(rRelease,1500);
},true);
['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,()=>{if(rHeld)setTimeout(rRelease,0);},true));
function scheduleRender(){
  if(rHeld){rWait=true;return;}
  if(rq)return;
  rq=requestAnimationFrame(()=>{rq=0;if(rHeld){rWait=true;return;}render();});
}
function markReady(){if(!S.ready){S.ready=true;scheduleRender();}}
function snapMap(snap,sc,keep,prefix){
  const m={};
  snap.docs.forEach(d=>{m[d.id]=withPending(sc,(prefix||'')+d.id,d.data());});
  Object.keys(keep||{}).forEach(id=>{if(!(id in m)&&Q.has(sc+'|'+(prefix||'')+id))m[id]=keep[id];});
  return m;
}
function watch(query,onSnap,label){
  return query.onSnapshot(s=>{onSnap(s);scheduleRender();},e=>{console.warn(label,e&&e.code);markReady();});
}
const pokeSubs={};
function startWatches(){
  const db=S.db;
  watch(db.collection('trainers'),snap=>{
    S.trainers=snapMap(snap,'t',S.trainers);
    const have=new Set(Object.keys(S.trainers));
    have.forEach(uid=>{
      if(pokeSubs[uid])return;
      pokeSubs[uid]=db.collection('trainers').doc(uid).collection('pokemon').onSnapshot(s=>{
        S.pokemon[uid]=snapMap(s,'p',S.pokemon[uid],uid+'/');
        bmFogSoon();
        scheduleRender();
      },e=>console.warn('pokemon',e&&e.code));
    });
    Object.keys(pokeSubs).forEach(uid=>{
      if(!have.has(uid)){pokeSubs[uid]();delete pokeSubs[uid];delete S.pokemon[uid];}
    });
    markReady();
  },'trainers');
  watch(db.collection('people'),s=>{S.people=snapMap(s,'ppl',S.people);},'people');
  watch(db.collection('journal'),s=>{S.journal=snapMap(s,'j',S.journal);},'journal');
  watch(db.collection('leads'),s=>{S.leads=snapMap(s,'l',S.leads);},'leads');
  watch(db.collection('awards'),s=>{S.awards=snapMap(s,'aw',S.awards);},'awards');
  watch(db.collection('timeline'),s=>{S.timeline=snapMap(s,'tl',S.timeline);},'timeline');
  watch(db.collection('pins'),s=>{S.pins=snapMap(s,'pin',S.pins);},'pins');
  watch(db.collection('places'),s=>{S.places=snapMap(s,'pl',S.places);},'places');
  watch(db.collection('meta').doc('banner'),s=>{
    if(s.exists)S.banner=withPending('bn','banner',s.data());
    else if(!Q.has('bn|banner'))S.banner={};
  },'banner');
  watch(db.collection('meta').doc('conditions'),s=>{
    if(s.exists)S.cond=withPending('cd','conditions',s.data());
    else{LOADED.add('cd|conditions');if(!Q.has('cd|conditions'))S.cond={};}
  },'conditions');
  watch(db.collection('meta').doc('mega'),s=>{
    if(s.exists)S.megaOk=withPending('mg','mega',s.data());
    else if(!Q.has('mg|mega'))S.megaOk={};
  },'mega');
  watch(db.collection('meta').doc('battle'),s=>{
    if(s.exists)S.battle=withPending('bt','battle',s.data());
    else if(!Q.has('bt|battle'))S.battle={};
  },'battle');
  /* the live contest stage (Update 66): what the table sees */
  watch(db.collection('meta').doc('contest'),s=>{
    if(s.exists)S.contest=withPending('cs','contest',s.data());
    else if(!Q.has('cs|contest'))S.contest={};
  },'contest');
  /* the eggs players carry (Update 78): what the table sees of the GM's egg list in gm/dash */
  watch(db.collection('meta').doc('eggs'),s=>{
    if(s.exists)S.eggPub=withPending('eg','eggs',s.data());
    else if(!Q.has('eg|eggs'))S.eggPub={};
    egPubSoon();
  },'eggs');
  /* the in-world social feed (Update 91): what the table sees of the GM's feed in gm/feed */
  watch(db.collection('meta').doc('feed'),s=>{
    if(s.exists)S.feedPub=withPending('fd','feed',s.data());
    else if(!Q.has('fd|feed'))S.feedPub={};
  },'feed');
  /* Chatter for players without a trainer sheet (Update 126): their likes, reposts and posts waiting for the GM */
  watch(db.collection('chatter'),s=>{S.chatter=snapMap(s,'ch',S.chatter);},'chatter');
  watch(db.collection('meta').doc('npcs'),s=>{
    if(s.exists)S.npcPub=withPending('np','npcs',s.data());
    else if(!Q.has('np|npcs'))S.npcPub={};
  },'npcs');
  watch(db.collection('meta').doc('shops'),s=>{
    if(s.exists)S.shopPub=withPending('sh','shops',s.data());
    else if(!Q.has('sh|shops'))S.shopPub={};
    shPubSoon();
  },'shops');
  watch(db.collection('meta').doc('bmap'),s=>{
    if(s.exists)S.bmap=withPending('bm','bmap',s.data());
    else if(!Q.has('bm|bmap'))S.bmap={};
    bmAssemble();
  },'bmap');
  watch(db.collection('meta').doc('pta_idx'),s=>{ptaSetIdx(s.exists?s.data():null);},'pta');
  watch(db.collection('mapimg'),s=>{
    const o={};
    s.docs.forEach(d=>{o[d.id]=d.data();});
    S.mapChunks=o;
    assembleMap();
    bmAssemble();
  },'mapimg');
  watch(db.collection('meta').doc('table'),s=>{
    if(s.exists)S.meta=Object.assign({},DEF_META,withPending('meta','table',s.data()));
    else if(!Q.has('meta|table'))S.meta=Object.assign({},DEF_META);
  },'meta');
  if(S.me.admin){
    watch(db.collection('gm'),s=>{
      const loy={},npc={},gpl={},gnt={},bch={};
      let gbat=null,gbm=null,gsh=null,grd=null,gtm=null,gds=null,gct=null,gfd=null;const sni={};
      s.docs.forEach(d=>{
        if(d.id==='battle')gbat=withPending('gb','battle',d.data());
        else if(d.id==='shops')gsh=withPending('sg','shops',d.data());
        else if(d.id==='road')grd=withPending('gr','road',d.data());
        else if(d.id==='teams')gtm=withPending('gf','teams',d.data());
        else if(d.id==='dash')gds=withPending('gd','dash',d.data());
        else if(d.id==='contest')gct=withPending('cg','contest',d.data());
        else if(d.id==='feed')gfd=withPending('gs','feed',d.data());
        else if(d.id.indexOf('sni_')===0)sni[d.id.slice(4)]=d.data().d||'';
        else if(d.id==='bmap')gbm=withPending('bg','bmap',d.data());
        else if(d.id.indexOf('bmi_')===0)bch[+d.id.slice(4)]=d.data();
        else if(d.id.indexOf('loy_')===0)loy[d.id.slice(4)]=withPending('gl',d.id.slice(4),d.data());
        else if(d.id.indexOf('npc_')===0)npc[d.id.slice(4)]=withPending('gn',d.id.slice(4),d.data());
        else if(d.id.indexOf('place_')===0)gpl[d.id.slice(6)]=withPending('gp',d.id.slice(6),d.data());
        else if(d.id.indexOf('nt_')===0)gnt[d.id.slice(3)]=withPending('gt',d.id.slice(3),d.data());
      });
      Object.keys(S.gmPl).forEach(id=>{if(!(id in gpl)&&Q.has('gp|'+id))gpl[id]=S.gmPl[id];});
      Object.keys(S.gmLoy).forEach(id=>{if(!(id in loy)&&Q.has('gl|'+id))loy[id]=S.gmLoy[id];});
      Object.keys(S.gmNpc).forEach(id=>{if(!(id in npc)&&Q.has('gn|'+id))npc[id]=S.gmNpc[id];});
      Object.keys(S.gmNt).forEach(id=>{if(!(id in gnt)&&Q.has('gt|'+id))gnt[id]=S.gmNt[id];});
      S.gmLoy=loy;S.gmNpc=npc;S.gmPl=gpl;S.gmNt=gnt;
      if(gbat)S.battleGm=gbat;else if(!Q.has('gb|battle'))S.battleGm={};
      if(gbm)S.bmGm=gbm;else if(!Q.has('bg|bmap'))S.bmGm={};
      if(gsh)S.shopGm=gsh;else if(!Q.has('sg|shops'))S.shopGm={};
      if(grd)S.roadGm=grd;else if(!Q.has('gr|road'))S.roadGm={};
      if(gtm)S.teamGm=gtm;else if(!Q.has('gf|teams'))S.teamGm={};
      if(gds)S.dashGm=gds;else if(!Q.has('gd|dash'))S.dashGm={};
      if(gct)S.contestGm=gct;else if(!Q.has('cg|contest'))S.contestGm={};
      if(gfd)S.feedGm=gfd;else if(!Q.has('gs|feed'))S.feedGm={};
      S.snImgGm=Object.assign(sni,snImgPending());
      if(!S.gmIn)setTimeout(()=>{try{grEnsure();}catch(e){}},2500);
      S.gmIn=true;   /* the GM's own documents have arrived at least once */
      shPubSoon();egPubSoon();snPubSoon();
      S.bmGmCh=bch;
      bmAssembleGm();
    },'gm');
  }
  if(CFG&&S.me.admin){
    /* the GM's library of saved battle maps: one small document each; their pictures are fetched only when one is used */
    watch(db.collection('config').where('kind','==','bscene'),s=>{
      const o={};
      s.docs.forEach(d=>{if(d.id.indexOf('bsc_')===0)o[d.id.slice(4)]=d.data();});
      S.bmLib=o;
    },'bscenes');
    watch(db.collection('config').doc('invite'),s=>{S.invite=s.exists?s.data():null;},'invite');
    watch(db.collection('members'),s=>{const m={};s.docs.forEach(d=>{m[d.id]=d.data();});S.members=m;},'members');
  }
  if(S.me.id){
    watch(db.doc('data/users/'+S.me.id+'/profile').collection('notes'),s=>{S.notes=snapMap(s,'n',S.notes);},'notes');
  }
}

async function startRoom(){
  const room=await use('room');
  if(!room)return;
  S.room=room;
  try{
    room.onPeers(ch=>{S.peers=ch.peers.filter(p=>p.kind==='viewer');renderHead();ensureNames();},()=>{});
    setPresence();
  }catch(e){}
}

/* ---------- derived lists and permissions ---------- */
const tids=()=>Object.keys(S.trainers).sort((a,b)=>{
  if(a===S.me.id)return -1;
  if(b===S.me.id)return 1;
  return num(S.trainers[a].createdAt)-num(S.trainers[b].createdAt);
});
const monsOf=uid=>Object.entries(S.pokemon[uid]||{}).map(([id,m])=>Object.assign({id},m)).sort((a,b)=>num(a.order)-num(b.order)||num(a.createdAt)-num(b.createdAt));
const partyOf=uid=>monsOf(uid).filter(m=>m.slot!=='box');
const boxOf=uid=>monsOf(uid).filter(m=>m.slot==='box');
const canEditT=uid=>S.me.canWrite&&(uid===S.me.id||S.me.admin);
const canShared=()=>S.me.canWrite;
const canOwn=e=>S.me.canWrite&&(S.me.admin||e.addedBy===S.me.id);
const nm=uid=>uid===S.me.id?'you':(S.names[uid]||'a player');
const tName=t=>(t&&t.name)||'Unnamed trainer';
const mName=m=>m.nick||m.species||'Unnamed Pokémon';
const badgeCount=t=>BADGES.filter(b=>t&&t.badges&&t.badges[b[0]]).length;

/* ---------- field builders ---------- */
const bd=(sc,id,path)=>raw('data-b="'+esc(sc+'|'+id+'|'+path)+'"');
const bp=(sc,id,path)=>raw('data-p="'+esc(sc+'|'+id+'|'+path)+'"');
const dis=ro=>ro?raw('disabled'):'';
const attr=(n,v)=>v==null||v===''?'':raw(n+'="'+esc(v)+'"');

function fText(label,sc,id,path,doc,o){
  o=o||{};
  return h`<label class="fld ${o.cls||''}"><span class="fl">${label}</span><input type="text" ${bd(sc,id,path)} value="${getIn(doc,path)}" ${attr('list',o.list)} ${attr('placeholder',o.ph)} ${dis(o.ro)} data-nr></label>`;
}
function fNum(label,sc,id,path,doc,o){
  o=o||{};
  return h`<label class="fld ${o.cls||''}"><span class="fl">${label}</span><input type="number" inputmode="numeric" ${bd(sc,id,path)} value="${getIn(doc,path)}" ${attr('min',o.min)} ${attr('data-min',o.min)} ${attr('max',o.max)} ${attr('data-max',o.max)} ${dis(o.ro)}></label>`;
}
function fSel(label,sc,id,path,doc,opts,o){
  o=o||{};
  const cur=getIn(doc,path);
  const curS=cur==null?'':String(cur);
  return h`<label class="fld ${o.cls||''}"><span class="fl">${label}</span><select ${bd(sc,id,path)} ${dis(o.ro)}>${o.blank!==undefined?h`<option value="">${o.blank}</option>`:''}${opts.map(op=>{const v=Array.isArray(op)?op[0]:op;const l=Array.isArray(op)?op[1]:op;return h`<option value="${v}" ${v===curS?raw('selected'):''}>${l}</option>`;})}</select></label>`;
}
function fArea(label,sc,id,path,doc,o){
  o=o||{};
  return h`<label class="fld ${o.cls||''}"><span class="fl">${label}</span><textarea ${bd(sc,id,path)} rows="${o.rows||2}" ${attr('placeholder',o.ph)} ${dis(o.ro)} data-nr>${raw('\n')}${getIn(doc,path)}</textarea></label>`;
}
function fCheck(label,sc,id,path,doc,ro){
  return h`<label class="row"><input type="checkbox" ${bd(sc,id,path)} ${getIn(doc,path)?raw('checked'):''} ${dis(ro)}><span>${label}</span></label>`;
}

/* ---------- shared pieces ---------- */
const chipsOf=a=>(a||[]).filter(Boolean).map(t=>h`<span class="ty ${String(t).toLowerCase()}">${t}</span>`);
const typeChips=m=>chipsOf(effTypes(m));
const hpCls=hp=>{const mx=Math.max(1,num(hp&&hp.max));const r=num(hp&&hp.cur)/mx;return r>0.5?'':r>0.25?'warn':'bad';};
function hpBar(hp){
  const mx=Math.max(1,num(hp&&hp.max));
  return h`<progress class="hp ${hpCls(hp)}" max="${mx}" value="${clamp(num(hp&&hp.cur),0,mx)}"></progress>`;
}
function hpTile(sc,id,hp,ro){
  hp=hp||{cur:0,max:0};
  return h`<div class="hpbox lcd"><span class="sl">HP</span>
    <div class="nums"><input type="number" inputmode="numeric" aria-label="Current HP" ${bd(sc,id,'hp.cur')} value="${hp.cur}" ${attr('data-min',0)} ${dis(ro)}><span>/</span><input type="number" inputmode="numeric" aria-label="Maximum HP" ${bd(sc,id,'hp.max')} value="${hp.max}" ${attr('data-min',1)} ${dis(ro)}></div>
    ${hpBar(hp)}
    ${ro?'':h`<div class="hpbtns">${[-5,-1,1,5].map(d=>h`<button data-act="hp" data-sc="${sc}" data-id="${id}" data-d="${d}">${d>0?'+'+d:'−'+Math.abs(d)}</button>`)}</div>`}
  </div>`;
}
function rowBtns(sc,id,path,i,len,ro){
  if(ro)return '';
  return h`<span class="ibtns"><button class="btn sm ghost" data-act="mv" ${bp(sc,id,path)} data-i="${i}" data-d="-1" ${i===0?raw('disabled'):''} aria-label="Move up">↑</button><button class="btn sm ghost" data-act="mv" ${bp(sc,id,path)} data-i="${i}" data-d="1" ${i===len-1?raw('disabled'):''} aria-label="Move down">↓</button><button class="btn sm danger" data-act="del" ${bp(sc,id,path)} data-i="${i}" aria-label="Remove">×</button></span>`;
}
function delBtn(sc,id,label){
  const key=sc+'|'+id;
  const armed=S.ui.confirm===key;
  return h`<button class="btn sm danger ${armed?'armed':''}" data-act="delDoc" data-sc="${sc}" data-id="${id}">${armed?'Tap again to confirm':label}</button>`;
}
function emptyState(title,body,btn){
  return h`<div class="empty"><h3>${title}</h3><p>${body}</p>${btn||''}</div>`;
}
function trainerPicker(){
  const ids=tids();
  if(ids.length<2)return '';
  return h`<div class="seg" role="group" aria-label="Choose trainer">${ids.map(uid=>h`<button data-act="view" data-uid="${uid}" aria-pressed="${String(uid===S.viewUid)}">${tName(S.trainers[uid])}</button>`)}</div>`;
}
function createCta(){
  if(!S.me.id||!S.me.canWrite)return '';
  return h`<button class="btn primary" data-act="newTrainer">Create my trainer</button>`;
}
function emptyTrainer(){
  const mine=S.me.id&&S.trainers[S.me.id];
  if(!mine&&S.me.canWrite&&S.me.id&&!S.me.admin){
    return emptyState('No trainer sheet yet','Create yours to start tracking stats, skills, honors, and your Pokémon. Only you and the GM can edit it.',createCta());
  }
  return emptyState('No trainers yet','Players appear here once they create a sheet.',S.me.id&&S.me.canWrite?createCta():'');
}

/* templates for list rows */
const TPL={
  move:()=>({name:'',freq:'At-Will',kind:'Physical',range:'Melee',type:'Normal',dice:'',text:'',used:0}),
  passive:()=>({name:'',text:''}),
  feature:()=>({name:'',text:''}),
  item:()=>({name:'',qty:1,note:''}),
  honor:()=>({type:'Other',name:'',note:''}),
  sponsor:()=>({name:'',offer:'',ask:'',until:''})
};
const TPL_MAX={moves:6,passives:8,sponsors:6};

/* ---------- images: downscale to small JPEG data URLs, show through blob URLs ---------- */
const JPEG_RE=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
const blobCache=new Map();
function imgSrc(d){
  if(typeof d!=='string'||d.length<40||d.length>2400000)return '';
  if(blobCache.has(d))return blobCache.get(d);
  let out='';
  if(JPEG_RE.test(d)){
    try{
      const bin=atob(d.slice(23));
      const u8=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
      out=URL.createObjectURL(new Blob([u8],{type:'image/jpeg'}));
    }catch(e){out='';}
  }
  blobCache.set(d,out);
  return out;
}
function fileToImage(file,o){
  return new Promise((res,rej)=>{
    const fr=new FileReader();
    fr.onerror=()=>rej(new Error('read'));
    fr.onload=()=>{
      const im=new Image();
      im.onerror=()=>rej(new Error('decode'));
      im.onload=()=>{
        let tw,th;
        if(o.w&&o.h){tw=o.w;th=o.h;}
        else{const sc=Math.min(1,o.max/Math.max(im.width,im.height));tw=Math.round(im.width*sc);th=Math.round(im.height*sc);}
        const draw=s=>{
          const c=document.createElement('canvas');
          c.width=Math.max(1,Math.round(tw*s));c.height=Math.max(1,Math.round(th*s));
          const x=c.getContext('2d');
          x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
          const k=Math.max(c.width/im.width,c.height/im.height);
          const dw=im.width*k,dh=im.height*k;
          x.drawImage(im,(c.width-dw)/2,(c.height-dh)/2,dw,dh);
          return c;
        };
        let s=1,q=o.q||0.82,out='',c=null;
        for(let i=0;i<10;i++){
          c=draw(s);out=c.toDataURL('image/jpeg',q);
          if(out.length<=o.cap)break;
          if(q>0.5)q-=0.1;else s*=0.85;
        }
        if(out.length<=o.cap)res({url:out,w:c.width,h:c.height});
        else rej(new Error('too big'));
      };
      im.src=fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function assembleMap(){
  const m=S.mapChunks.meta;
  S.mapSrc='';
  if(!m||!num(m.n))return;
  let out='';
  for(let i=0;i<num(m.n);i++){
    const c=S.mapChunks['c'+i];
    if(!c||typeof c.d!=='string'||c.v!==m.v)return;
    out+=c.d;
  }
  S.mapSrc=imgSrc(out);
}
function pimg(d,name,cls,crop){
  const s=imgSrc(d);
  const fr=s&&crop?ntCrop(crop):null;
  if(fr&&(fr.z!==1||fr.x!==50||fr.y!==50))return h`<span class="pimg ${cls||''} pfr" role="img" aria-label="${name||''}" ${raw('style="--x:'+fr.x+'%;--y:'+fr.y+'%;--z:'+fr.z+'"')}><img src="${s}" alt="" draggable="false"></span>`;
  if(s)return h`<img class="pimg ${cls||''}" src="${s}" alt="${name||''}">`;
  return h`<div class="pimg ${cls||''} ini" aria-hidden="true">${(String(name||'?').trim().charAt(0)||'?').toUpperCase()}</div>`;
}
/* a Pokémon's picture: the player's own upload, else the Platinum-era sprite for its species, else its first letter */
function monPic(m){
  const own=imgSrc(m.img);
  if(own)return h`<img class="pimg" src="${own}" alt="${mName(m)}">`;
  const letter=(String(mName(m)||'?').trim().charAt(0)||'?').toUpperCase();
  const srcs=monSprites(m);
  if(!srcs.length)return h`<span class="sp-ini" aria-hidden="true">${letter}</span>`;
  return h`<img class="sp" src="${srcs[0]}" data-fb="${srcs.slice(1).join('|')}" data-ini="${letter}" alt="${mName(m)}" width="80" height="80" decoding="async">`;
}
/* ----- battle pictures (Update 112): the sharp HOME artwork with its empty edges trimmed off, so a small Pokémon is as easy to see as a big one.
   The plain sprite shows until the artwork is ready, and stays if it can't be loaded. An upload is shown as it is. ----- */
const FIG_MAX=256,FIG_RETRY=60000;
const figCache=new Map();   /* sprite list → {u} once trimmed, {t} when it last failed, or {} while loading */
function figSrcs(srcs){
  const out=[];
  srcs.forEach(u=>{
    const m=/(?:^|\/)(shiny\/)?(\d+)\.png$/.exec(u);
    const art=m?SPR_BASE+'other/home/'+(m[1]||'')+m[2]+'.png':'';
    if(art)out.push(art);
    out.push(u);
  });
  return sprOk(out);
}
function figTrim(img,max){
  const k=Math.min(1,(max||FIG_MAX)/Math.max(img.naturalWidth,img.naturalHeight,1));
  const w=Math.max(1,Math.round(img.naturalWidth*k)),ht=Math.max(1,Math.round(img.naturalHeight*k));
  const c=document.createElement('canvas');c.width=w;c.height=ht;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,ht);
  const d=g.getImageData(0,0,w,ht).data;
  let x0=w,y0=ht,x1=-1,y1=-1;
  for(let y=0;y<ht;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0)return null;
  const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;
  o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
  return new Promise(res=>o.toBlob(b=>res(b?URL.createObjectURL(b):null),'image/png'));
}
async function figLoad(key,srcs){
  figCache.set(key,{});
  for(const u of figSrcs(srcs)){
    try{
      const img=new Image();img.crossOrigin='anonymous';img.src=u;
      await img.decode();
      const t=await figTrim(img);
      if(!t)continue;
      const pix=!u.includes('/other/home/');
      figCache.set(key,{u:t,pix});
      document.querySelectorAll('img[data-fig]').forEach(i=>{
        if(i.getAttribute('data-fig')!==key)return;
        i.removeAttribute('data-fb');i.classList.add('fig');i.classList.toggle('pix',pix);i.src=t;
      });
      return;
    }catch(e){/* try the next picture */}
  }
  figCache.set(key,{t:Date.now()});
}
function monFig(m){
  const srcs=imgSrc(m.img)?[]:monSprites(m);
  if(!srcs.length)return monPic(m);
  const key=srcs[0],f=figCache.get(key);
  if(!f||(f.t&&Date.now()-f.t>FIG_RETRY))figLoad(key,srcs);
  const letter=(String(mName(m)||'?').trim().charAt(0)||'?').toUpperCase();
  if(f&&f.u)return h`<img class="sp fig ${f.pix?'pix':''}" src="${f.u}" data-fig="${key}" data-ini="${letter}" alt="${mName(m)}" width="80" height="80" decoding="sync">`;
  return h`<img class="sp" src="${srcs[0]}" data-fig="${key}" data-fb="${srcs.slice(1).join('|')}" data-ini="${letter}" alt="${mName(m)}" width="80" height="80" decoding="async">`;
}
function monIcon(m){
  const srcs=monSprites(m);
  return srcs.length?h`<img class="sp mi" src="${srcs[0]}" data-fb="${srcs.slice(1).join('|')}" alt="" width="40" height="40" decoding="async">`:h`<span class="mi-ph" aria-hidden="true"></span>`;
}
/* a bag item's icon: the 30px item sprite shown at double size, else its first letter */
function itemPic(name){
  const slug=itemSlug(name);
  const letter=(String(name||'').trim().charAt(0)||'').toUpperCase();
  const srcs=slug?sprOk([ITEM_BASE+slug+'.png']):[];
  if(srcs.length)return h`<img class="sp it" src="${srcs[0]}" data-fb="${srcs.slice(1).join('|')}" data-ini="${letter}" alt="" width="60" height="60" decoding="async">`;
  return letter?h`<span class="sp-ini" aria-hidden="true">${letter}</span>`:'';
}
const itemTile=name=>h`<span class="itile" data-slug="${itemSlug(name)}">${itemPic(name)}</span>`;
function itemMini(name){
  const slug=itemSlug(name);
  const srcs=slug?sprOk([ITEM_BASE+slug+'.png']):[];
  return srcs.length?h`<img class="sp it mini" src="${srcs[0]}" data-fb="${srcs.slice(1).join('|')}" data-ini="" alt="" width="30" height="30" decoding="async">`:'';
}
/* typing in an item's name swaps its icon at once, without redrawing the page under the cursor */
function liveItemIcon(input){
  const box=input.closest&&input.closest('.item');
  const tile=box&&box.querySelector('.itile');
  if(!tile)return;
  const slug=itemSlug(input.value);
  if((tile.getAttribute('data-slug')||'')===slug)return;
  tile.setAttribute('data-slug',slug);
  tile.innerHTML=itemPic(input.value).s;
}
document.addEventListener('error',e=>{
  const i=e.target;
  if(!i||i.tagName!=='IMG'||!i.classList.contains('sp'))return;
  SPR_BAD.add(i.getAttribute('src'));
  const fb=(i.getAttribute('data-fb')||'').split('|').filter(u=>u&&!SPR_BAD.has(u));
  if(fb.length){i.setAttribute('data-fb',fb.slice(1).join('|'));i.src=fb[0];return;}
  sprGone.add(i.getAttribute('src'));sprRetryLater();
  if(i.classList.contains('mini')){i.remove();return;}
  if(i.classList.contains('mi')){const p=document.createElement('span');p.className='mi-ph';p.setAttribute('aria-hidden','true');i.replaceWith(p);return;}
  const s=document.createElement('span');
  s.className='sp-ini';s.setAttribute('aria-hidden','true');s.textContent=i.getAttribute('data-ini')||(i.classList.contains('it')?'':'?');
  i.replaceWith(s);
},true);
const typeVars=m=>{
  const ts=effTypes(m).map(x=>String(x||'').toLowerCase()).filter(x=>TYPE_HEX[x]);
  return ts.length?raw('style="--t1:'+TYPE_HEX[ts[0]]+';--t2:'+TYPE_HEX[ts[1]||ts[0]]+'"'):'';
};
/* theme: "auto" follows the device; Day and Night are remembered on this device */
const themeEff=()=>{
  const a=document.documentElement.getAttribute('data-theme');
  if(a==='dark'||a==='light')return a;
  try{return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}catch(e){return 'light';}
};
const themePref=()=>{const v=lsGet('stl.theme');return v==='dark'||v==='light'?v:'auto';};
function applyTheme(v){
  const r=document.documentElement;
  if(v==='dark'||v==='light')r.setAttribute('data-theme',v);else r.removeAttribute('data-theme');
}
function setTheme(v){lsSet('stl.theme',v==='auto'?'':v);applyTheme(v);render();}
const ICON_SUN=raw('<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>');
const ICON_MOON=raw('<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/></svg>');
function imgPicker(sc,id,path,doc,w,h2,cap,ro,max){
  if(ro)return '';
  const has=!!getIn(doc,path);
  return h`<div class="row"><button class="btn sm" data-act="pick" data-img="${sc+'|'+id+'|'+path}" data-w="${w}" data-h="${h2}" data-max="${max||0}" data-cap="${cap}">${has?'Change picture':'Upload picture'}</button>${has?h`<button class="btn sm ghost" data-act="rmImg" ${bp(sc,id,path)}>Remove</button>`:''}</div>`;
}
function avatarEl(uid){
  const a=S.avatars[uid];
  const nme=nm(uid);
  if(a&&/^data:image\//.test(a))return h`<img class="av" src="${a}" alt="${nme}" title="${nme}">`;
  return h`<span class="av ini" title="${nme}">${(String(nme).charAt(0)||'?').toUpperCase()}</span>`;
}
function onlineHtml(){
  if(!S.room)return '';
  const seen=new Set(),list=[];
  S.peers.forEach(p=>{const k=p.by||p.peer;if(seen.has(k))return;seen.add(k);list.push(p);});
  if(!list.length)return '';
  return h`<span class="online"><span class="avs">${list.slice(0,6).map(p=>avatarEl(p.by))}</span><span class="mono">${list.length} online</span></span>`;
}
