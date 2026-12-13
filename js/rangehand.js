/* =====================================================================
   RANGEHAND — survival hunting layer (contracts, animals, tracking, bow,
   traps, settlements, story). Everything balance-related lives in data
   tables near the top so it can be tuned later.
   ===================================================================== */
const RH_CFG={
 weightOn:false,          /* weight system switched off for now (user request) */
 weightLimit:60,          /* kg before you slow down (provisional) */
 overweightSlow:.6,       /* speed multiplier when over the limit */
 favourAbandon:-6,favourDeath:-4,favourPerAnimal:2,referFavour:14,
 trapCheckSec:[120,300],  /* real seconds before a set trap can hold a catch */
 shelterUpgradeCost:'incremental', /* UNRESOLVED: 'incremental' (pay the difference) or 'full' (pay the new tier's full cost) */
 innPrice:20,
 killQuietMs:20*60*1000, /* after a kill, that species stays away from the area for this long */
 killQuietR:220,         /* ...within this many blocks of the kill */
};
/* ---------- Animal roster: data-driven, 5 per zone ----------
 lv: Hunting level the animal is usually contracted at. r: rarity weight (higher = more common).
 g:[min,max] group size. tm: flee | defend | aggr. hab: biomes it lives in. base/pal/sc: reuse an existing model with new colours; mdl: one of the new models. */
const B_=BIO;
/* ===== wildlife: seven signature animals per zone, by rarity =====
   internal zone ids run north→south: 1 Far-north tundra & coast · 2 Northern forests & lakes · 3 Northern highlands & snowy mountains
   4 Central fields · 5 Southern forests & highlands · 6 Wetlands & rainforest edge · 7 Deep rainforest
   zr = {zone: rarity}: 1 abundant · 2 common · 3 uncommon · 4 scarce · 5 rare · 6 very rare · 7 extremely rare
   sz = shared meat/bone class (s small, m game, l large); sig = the species' proof drop */
const RARW=[0,8,5,3,1.6,.8,.35,.12],RARN=['','Abundant','Common','Uncommon','Scarce','Rare','Very rare','Extremely rare'];
const ANIM={
 /* 7 · Deep rainforest */
 snake:{n:'Snake',zr:{7:1,6:3},lv:6,g:[1,1],tm:'defend',hab:[B_.JU,B_.SW,B_.FO,B_.SV],mdl:'snake',c1:'#5a6a2a',c2:'#2a2a1a',sc:.45,stat:[4,10],sz:'s',sig:'snake_skin'},
 capybara:{n:'Capybara',zr:{7:2,6:2},lv:12,g:[2,5],tm:'flee',hab:[B_.SW,B_.RV,B_.JU,B_.PL,B_.SV],base:'boar',sc:.8,pal:{'#4a3628':'#8a5e3a','#3a2a1e':'#6a4628','#2a1a10':'#6a4628'},stat:[8,16],sz:'m',sig:'capybara_hide'},
 peccary:{n:'Peccary',zr:{7:3},lv:16,g:[2,4],tm:'defend',hab:[B_.JU,B_.SW,B_.FO],base:'boar',sc:.72,pal:{'#4a3628':'#3a3634','#3a2a1e':'#2a2624','#2a1a10':'#5a5450'},stat:[10,20],sz:'m',sig:'peccary_hide'},
 macaw:{n:'Macaw',zr:{7:2},lv:10,g:[2,4],tm:'flee',hab:[B_.JU],base:'chicken',sc:.8,pal:{'#f4f4f0':'#d0281c','#e0dcd0':'#2a6ad0','#e0a020':'#3a3a3a','#e8a020':'#e8e0c8','#d02020':'#f0c020'},stat:[3,8],sz:'s',sig:'macaw_plumes'},
 tapir:{n:'Tapir',zr:{7:4},lv:34,g:[1,2],tm:'flee',hab:[B_.JU,B_.SW],base:'boar',sc:1.35,pal:{'#4a3628':'#2e2a2a','#3a2a1e':'#1e1c1c','#2a1a10':'#3a3636'},stat:[24,40],sz:'l',sig:'tapir_hide'},
 anaconda:{n:'Anaconda',zr:{7:5,6:6},lv:62,g:[1,1],tm:'aggr',hab:[B_.SW,B_.RV,B_.JU],mdl:'snake',c1:'#4a5a2a',c2:'#2a2a1a',sc:1.4,stat:[40,70],sz:'l',sig:'anaconda_skin',shore:1},
 coati:{n:'Coati',zr:{7:2,6:3},lv:12,g:[3,6],tm:'defend',hab:[B_.JU,B_.FO,B_.SW],base:'wolf',sc:.5,pal:{'#7a7a80':'#8a5a32','#8a8a90':'#a06a3a','#d8d8dc':'#e0c8a0'},stat:[6,12],sz:'s',sig:'coati_pelt'},
 ocelot:{n:'Ocelot',zr:{7:3,6:4},lv:30,g:[1,1],tm:'defend',hab:[B_.JU,B_.SW,B_.FO],mdl:'cat',c1:'#c8a060',c2:'#f0e0c0',spots:1,sc:.62,stat:[16,28],sz:'s',sig:'ocelot_pelt'},
 howler:{n:'Howler monkey',zr:{7:2,6:4},lv:18,g:[3,6],tm:'flee',hab:[B_.JU],base:'bear',sc:.34,pal:{'#6a4a2a':'#2a1a12','#5a3a1e':'#5a2a1a'},stat:[8,14],sz:'s',sig:'howler_fur'},
 toucan:{n:'Toucan',zr:{7:2,6:3},lv:8,g:[1,3],tm:'flee',hab:[B_.JU],base:'chicken',sc:.7,pal:{'#f4f4f0':'#1a1a1a','#e0dcd0':'#f0e8c0','#e0a020':'#f08a20','#e8a020':'#f0a020','#d02020':'#d03020'},stat:[3,7],sz:'s',sig:'toucan_feathers'},
 jaguar:{n:'Jaguar',zr:{7:6,6:7},lv:70,g:[1,1],tm:'aggr',hab:[B_.JU,B_.SW],mdl:'cat',c1:'#c8963a',c2:'#ecd8a8',spots:1,sc:1.2,stat:[48,70],sz:'m',sig:'jaguar_pelt'},
 /* 6 · Wetlands & rainforest edge */
 caiman:{n:'Caiman',zr:{6:2,7:4},lv:40,g:[1,2],tm:'aggr',hab:[B_.SW,B_.RV],mdl:'lizard',c1:'#4a5232',c2:'#8a8a5a',sc:1.8,stat:[28,44],sz:'l',sig:'caiman_scutes',shore:1},
 capuchin:{n:'Capuchin monkey',zr:{6:3,7:4},lv:14,g:[3,6],tm:'flee',hab:[B_.JU,B_.SW,B_.FO],base:'bear',sc:.3,pal:{'#6a4a2a':'#3a2a1e','#5a3a1e':'#e0cfae'},stat:[6,12],sz:'s',sig:'capuchin_fur'},
 jabiru:{n:'Jabiru stork',zr:{6:3},lv:20,g:[1,3],tm:'flee',hab:[B_.SW,B_.RV,B_.PL,B_.SV],base:'chicken',sc:1.5,pal:{'#e0a020':'#1e1e1e','#e8a020':'#1e1e1e','#d02020':'#c02020','#e0dcd0':'#f0ece4'},stat:[6,14],sz:'s',sig:'jabiru_plumes'},
 marshdeer:{n:'Marsh deer',zr:{6:3},lv:26,g:[1,3],tm:'flee',hab:[B_.SW,B_.PL,B_.SV,B_.RV],base:'deer',sc:1.05,pal:{'#9a5a30':'#a8502a','#7a4222':'#8a3e1e'},stat:[14,26],sz:'m',sig:'marsh_deer_hide',antler:1},
 anteater:{n:'Giant anteater',zr:{6:4,5:5},lv:36,g:[1,1],tm:'defend',hab:[B_.SV,B_.PL,B_.FO,B_.SW],base:'boar',sc:1.1,pal:{'#4a3628':'#5a524a','#3a2a1e':'#2a2420','#2a1a10':'#e8e0d0'},stat:[20,30],sz:'m',sig:'anteater_hide'},
 manedwolf:{n:'Maned wolf',zr:{6:5,5:5},lv:32,g:[1,1],tm:'flee',hab:[B_.PL,B_.SV,B_.FO],base:'wolf',sc:.9,pal:{'#7a7a80':'#b8502a','#8a8a90':'#c8602e','#d8d8dc':'#1e1a18'},stat:[16,26],sz:'m',sig:'maned_wolf_pelt'},
 /* 5 · Southern forests & highlands */
 andeanfox:{n:'Andean fox',zr:{5:2},lv:14,g:[1,2],tm:'flee',hab:[B_.HI,B_.MO,B_.SV,B_.PL,B_.FO,B_.MR],base:'wolf',sc:.6,pal:{'#7a7a80':'#8a7a68','#8a8a90':'#a8805a','#d8d8dc':'#e0d4c0'},stat:[5,12],sz:'s',sig:'andean_fox_pelt'},
 guanaco:{n:'Guanaco',zr:{5:2},lv:24,g:[3,6],tm:'flee',hab:[B_.HI,B_.SV,B_.PL,B_.MO,B_.MR],base:'deer',sc:1.05,pal:{'#9a5a30':'#b0804e','#7a4222':'#8a6038','#2e1e14':'#4a3a30'},stat:[14,26],sz:'m',sig:'guanaco_hide'},
 viscacha:{n:'Viscacha',zr:{5:3},lv:10,g:[2,5],tm:'flee',hab:[B_.HI,B_.MO,B_.MR],mdl:'rabbit',c1:'#9a948a',stat:[2,6],sz:'s',sig:'viscacha_fur'},
 vicuna:{n:'Vicuña',zr:{5:3},lv:30,g:[2,5],tm:'flee',hab:[B_.HI,B_.MO],base:'deer',sc:.85,pal:{'#9a5a30':'#d0a066','#7a4222':'#b08048','#2e1e14':'#e8dcc8'},stat:[12,22],sz:'m',sig:'vicuna_fleece'},
 condor:{n:'Andean condor',zr:{5:4},lv:44,g:[1,1],tm:'flee',hab:[B_.MO,B_.HI],base:'chicken',sc:1.6,pal:{'#f4f4f0':'#1e1c1a','#e0dcd0':'#2a2826','#e0a020':'#5a5a5a','#e8a020':'#c8b8a8','#d02020':'#a84a3a'},stat:[10,20],sz:'m',sig:'condor_feathers'},
 puma:{n:'Puma',zr:{5:5,6:6},lv:50,g:[1,1],tm:'aggr',hab:[B_.FO,B_.SV,B_.HI,B_.MO,B_.JU],mdl:'cat',c1:'#a8804e',c2:'#d4bc96',sc:1.1,stat:[34,52],sz:'m',sig:'puma_pelt'},
 specbear:{n:'Spectacled bear',zr:{5:5},lv:54,g:[1,1],tm:'defend',hab:[B_.FO,B_.HI,B_.MO,B_.JU],base:'bear',sc:1.0,pal:{'#6a4a2a':'#241e1a','#5a3a1e':'#1a1614'},stat:[36,58],sz:'l',sig:'spectacled_bear_pelt',bear:1},
 /* 4 · Central fields, hills & forests */
 sheep:{n:'Sheep',zr:{4:1},lv:1,g:[3,6],tm:'flee',hab:[B_.PL,B_.MR,B_.HI],base:'chicken',mdl:'sheep',c1:'#e8e2d4',stat:[3,8],sz:'m',sig:'sheep_fleece',farm:1},
 horse:{n:'Wild horse',zr:{5:3,4:4,3:4},lv:28,g:[3,7],tm:'flee',hab:[B_.PL,B_.SV,B_.HI,B_.MR],base:'deer',sc:1.38,pal:{'#9a5a30':'#6a4228','#7a4222':'#4a2e1a','#2e1e14':'#1a1210','#e8e0d0':'#5a3a22','#f0e8dc':'#6a4228','#f4f0e8':'#6a4228'},stat:[18,32],sz:'l',sig:'horse_hide'},
 hcattle:{n:'Highland cattle',zr:{3:3,4:4},lv:22,g:[3,6],tm:'defend',hab:[B_.HI,B_.MR],mdl:'hcow',c1:'#b8622a',sc:1.05,stat:[14,30],sz:'l',sig:'highland_hide'},
 cow:{n:'Cattle',zr:{4:2},lv:5,g:[2,5],tm:'defend',hab:[B_.PL],base:'cow',stat:[6,16],sz:'l',sig:'cattle_hide',farm:1},
 deer:{n:'Deer',zr:{4:2,5:4,3:4},lv:12,g:[2,4],tm:'flee',hab:[B_.FO,B_.AU,B_.PL,B_.MR],base:'deer',stat:[8,22],sz:'m',sig:'deer_hide',antler:1},
 fox:{n:'Red fox',zr:{4:2,3:4},lv:8,g:[1,1],tm:'flee',hab:[B_.MR,B_.FO,B_.PL,B_.AU,B_.TG],base:'wolf',sc:.62,pal:{'#7a7a80':'#b8602a','#8a8a90':'#c8703a','#d8d8dc':'#f0e8dc'},stat:[5,12],sz:'s',sig:'fox_pelt'},
 pheasant:{n:'Pheasant',zr:{4:3},lv:6,g:[1,3],tm:'flee',hab:[B_.PL,B_.FO,B_.AU,B_.MR],base:'chicken',sc:.75,pal:{'#f4f4f0':'#8a4a22','#e0dcd0':'#6a3a1a','#d02020':'#c02a1a','#e8a020':'#d8c8a0'},stat:[2,6],sz:'s',sig:'pheasant_feathers'},
 boar:{n:'Wild boar',zr:{4:3,5:4},lv:22,g:[1,3],tm:'defend',hab:[B_.FO,B_.AU,B_.MR,B_.PL],base:'boar',sc:1.15,stat:[14,30],sz:'m',sig:'boar_tusk'},
 wolf:{n:'Grey wolf',zr:{4:6,3:6,2:6},lv:34,g:[2,4],tm:'aggr',hab:[B_.TG,B_.SN,B_.HI,B_.FO,B_.MR,B_.MO],base:'wolf',sc:1.15,stat:[20,34],sz:'m',sig:'wolf_pelt'},
 /* 3 · Northern highlands & snowy mountains */
 hare:{n:'Mountain hare',zr:{3:2,2:4,1:4},lv:4,g:[1,2],tm:'flee',hab:[B_.HI,B_.MO,B_.SN,B_.TG,B_.MR],mdl:'rabbit',c1:'#d8d2c4',stat:[1,4],sz:'s',sig:'hare_pelt'},
 ptarmigan:{n:'Ptarmigan',zr:{3:2,1:4},lv:8,g:[2,5],tm:'flee',hab:[B_.HI,B_.MO,B_.SN,B_.TG],base:'chicken',sc:.7,pal:{'#e0dcd0':'#d8d0c0','#d02020':'#c03a2a','#e0a020':'#e8e4dc','#e8a020':'#2a2826'},stat:[2,6],sz:'s',sig:'ptarmigan_feathers'},
 moose:{n:'Moose',zr:{3:3,2:2},lv:52,g:[1,2],tm:'defend',hab:[B_.TG,B_.SW,B_.FO,B_.RV,B_.SN,B_.HI],base:'moose',sc:1.35,stat:[34,46],sz:'l',sig:'moose_antlers',extra:'moose_hide',antler:1},
 eagle:{n:'Golden eagle',zr:{3:4},lv:38,g:[1,1],tm:'flee',hab:[B_.MO,B_.HI],base:'chicken',sc:1.15,pal:{'#f4f4f0':'#4a3222','#e0dcd0':'#3a2618','#e0a020':'#e0b030','#e8a020':'#e0b030','#d02020':'#c8a050'},stat:[8,16],sz:'s',sig:'eagle_feathers'},
 grizzly:{n:'Grizzly bear',zr:{3:5,2:5},lv:62,g:[1,1],tm:'aggr',hab:[B_.TG,B_.FO,B_.AU,B_.RV,B_.PL,B_.SW,B_.MR],maxAlt:48,watchHab:[B_.TG,B_.FO,B_.AU],base:'bear',sc:1.3,stat:[48,80],sz:'l',sig:'grizzly_pelt',fish:1,bear:1},
 goat:{n:'White mountain goat',zr:{3:6,2:6},climb:1,lv:58,g:[2,4],tm:'flee',hab:[B_.MO,B_.HI],base:'deer',sc:.8,pal:{'#9a5a30':'#ece8de','#7a4222':'#d8d2c4','#e8e0d0':'#3a3632','#f0e8dc':'#f4f0e8','#f4f0e8':'#f4f0e8','#d8c8a8':'#2a2622'},stat:[30,44],sz:'m',sig:'goat_horn',extra:'goat_fleece'},
 /* 2 · Northern forests & lakes */
 beaver:{n:'Beaver',zr:{2:2},lv:16,g:[1,3],tm:'flee',hab:[B_.TG,B_.FO,B_.SW,B_.RV],base:'boar',sc:.5,pal:{'#4a3628':'#5a3a22','#3a2a1e':'#4a2e1a','#2a1a10':'#2a1a10'},stat:[6,14],sz:'s',sig:'beaver_pelt'},
 grouse:{n:'Spruce grouse',zr:{2:2},lv:6,g:[1,3],tm:'flee',hab:[B_.TG,B_.FO],base:'chicken',sc:.7,pal:{'#f4f4f0':'#4a3e34','#e0dcd0':'#3a302a','#d02020':'#c82a1a','#e8a020':'#2a2622'},stat:[2,6],sz:'s',sig:'grouse_feathers'},
 lynx:{n:'Lynx',zr:{2:4},lv:42,g:[1,1],tm:'defend',hab:[B_.TG,B_.FO,B_.SN],mdl:'cat',c1:'#a89878',c2:'#d8ccb4',spots:1,sc:.8,stat:[22,36],sz:'m',sig:'lynx_pelt'},
 wolverine:{n:'Wolverine',zr:{2:5},lv:56,g:[1,1],tm:'aggr',hab:[B_.TG,B_.SN,B_.HI,B_.FO],base:'wolf',sc:.95,pal:{'#7a7a80':'#3a2a1e','#8a8a90':'#4a3424','#d8d8dc':'#b08a5a'},stat:[26,40],sz:'m',sig:'wolverine_pelt'},
 /* 1 · Far-north tundra & coast */
 reindeer:{n:'Reindeer',zr:{1:2},lv:46,g:[3,6],tm:'flee',hab:[B_.SN,B_.TG],base:'deer',sc:1.25,pal:{'#9a5a30':'#8a7a68','#7a4222':'#6a5a4a','#e8e0d0':'#e8e2d8','#f0e8dc':'#f0ece4'},stat:[30,48],sz:'l',sig:'reindeer_antlers',antler:1},
 arcticfox:{n:'Arctic fox',zr:{1:3},lv:20,g:[1,2],tm:'flee',hab:[B_.SN,B_.TG,B_.BE],base:'wolf',sc:.55,pal:{'#7a7a80':'#ece8e0','#8a8a90':'#f4f0ea','#d8d8dc':'#ffffff'},stat:[6,14],sz:'s',sig:'arctic_fox_pelt'},
 owl:{n:'Snowy owl',zr:{1:4},lv:26,g:[1,1],tm:'flee',hab:[B_.SN,B_.TG],base:'chicken',sc:.85,pal:{'#e0dcd0':'#e8e4dc','#d02020':'#f0f0f0','#e0a020':'#2a2826','#e8a020':'#e8c040'},stat:[5,12],sz:'s',sig:'owl_feathers'},
 muskox:{n:'Musk ox',zr:{1:4},lv:50,g:[3,6],tm:'defend',hab:[B_.SN,B_.TG],base:'cow',sc:1.2,pal:{'#f0ece4':'#3a2a1e','#262626':'#2a1e16','#e8e4dc':'#4a3628','#f0b8b8':'#3a2a1e','#e8a0a0':'#2a1e16','#3a3a3a':'#1e1612'},stat:[30,50],sz:'l',sig:'musk_ox_wool'},
 seal:{n:'Seal',zr:{1:5},lv:44,g:[1,3],tm:'flee',hab:[B_.BE,B_.SN],mdl:'seal',c1:'#6a6a6e',c2:'#9a9a9e',stat:[18,36],sz:'m',sig:'seal_pelt',shore:1},
 polar:{n:'Polar bear',zr:{1:7},lv:86,g:[1,1],tm:'aggr',hab:[B_.SN,B_.BE],base:'polar',sc:1.35,stat:[68,110],sz:'l',sig:'polar_pelt',bear:1},
 whale:{n:'Blue whale',zr:{1:7},lv:90,g:[1,1],tm:'flee',hab:[B_.OC],mdl:'whale',sc:20,dy:-6.5,c1:'#4a5a6e',c2:'#8a96a4',stat:[80,400],sz:'l',sig:'whale_baleen',aq:1},
 orca:{n:'Killer whale',zr:{1:5,2:6},lv:80,g:[2,4],tm:'flee',hab:[B_.OC],mdl:'whale',sc:3.2,dy:-1.2,c1:'#151515',c2:'#f0f0ee',stat:[60,140],sz:'l',sig:'orca_tooth',aq:1,deep:1},
};
for(const k in ANIM){const A=ANIM[k];A.z=Object.keys(A.zr).map(Number).sort((a,b)=>A.zr[a]-A.zr[b]);A.rar=Math.min(...Object.values(A.zr));A.r=RARW[A.rar]}
/* legend animals: oversized, aggressive versions placed at authored sites */
const LEGENDS={
 whitemaw:{n:'The White Maw',sp:'polar',sc:2.1,hp:420,lv:120,str:2.1,zone:1,near:'perch',dx:170,dz:-260,story:1,tell:'An enormous polar bear haunts the glacier valleys beyond Three Fingers Lookout.'},
 oldgrizzly:{n:'The Old Grizzly',sp:'grizzly',sc:2.0,hp:320,lv:110,str:1.8,zone:2,near:'pineglass',dx:-160,dz:110,tell:'Loggers near Pineglass find claw marks far too high up the trees, and shelters torn apart.'},
 longtooth:{n:'Manhunter wolf',sp:'wolf',sc:1.9,hp:200,lv:92,str:1.7,zone:3,near:'heatherfold',dx:190,dz:-90,pair:1,tell:'Heatherfold shepherds speak of two wolves as big as ponies — and of a herder who went out after them and never came back.'},
 rivercoil:{n:'The River Coil',sp:'anaconda',sc:2.8,hp:300,lv:105,str:1.8,zone:7,near:'tideglass',dx:-140,dz:-260,tell:'Ferrymen tell of a wake as wide as a raft and drag marks into the flooded forest.'},
 blackcrown:{n:'The Black Crown',sp:'jaguar',sc:1.95,hp:300,lv:105,str:1.8,zone:6,near:'greenfall',dx:150,dz:120,dark:1,tell:'Near Greenfall: paw prints the size of plates, and prey dragged high into the trees.'},
};
/* ---------- materials, meat and MON entries generated from the roster ---------- */
const MEATV={};
/* shared meat and bones by size class; each species adds its own proof drop (signature) */
const SIG={coati_pelt:'Coati pelt',ocelot_pelt:'Ocelot pelt',howler_fur:'Howler monkey fur',toucan_feathers:'Toucan feathers',horse_hide:'Wild horse hide',highland_hide:'Highland cattle hide',snake_skin:'Snake skin',capybara_hide:'Capybara hide',peccary_hide:'Peccary hide',macaw_plumes:'Macaw plumes',tapir_hide:'Tapir hide',anaconda_skin:'Anaconda skin',jaguar_pelt:'Jaguar pelt',
 caiman_scutes:'Caiman scutes',capuchin_fur:'Capuchin fur',jabiru_plumes:'Jabiru plumes',marsh_deer_hide:'Marsh deer hide',anteater_hide:'Anteater hide',maned_wolf_pelt:'Maned wolf pelt',
 andean_fox_pelt:'Andean fox pelt',guanaco_hide:'Guanaco hide',viscacha_fur:'Viscacha fur',vicuna_fleece:'Vicuña fleece',condor_feathers:'Condor flight feathers',puma_pelt:'Puma pelt',spectacled_bear_pelt:'Spectacled bear pelt',
 sheep_fleece:'Sheep fleece',cattle_hide:'Cattle hide',deer_hide:'Deer hide',fox_pelt:'Fox pelt',pheasant_feathers:'Pheasant tail feathers',boar_tusk:'Boar tusk',wolf_pelt:'Wolf pelt',
 hare_pelt:'Hare pelt',ptarmigan_feathers:'Ptarmigan feathers',moose_antlers:'Moose antlers',eagle_feathers:'Eagle flight feathers',grizzly_pelt:'Grizzly pelt',goat_horn:'Mountain goat horn',
 beaver_pelt:'Beaver pelt',grouse_feathers:'Grouse feathers',lynx_pelt:'Lynx pelt',wolverine_pelt:'Wolverine pelt',
 reindeer_antlers:'Reindeer antlers',arctic_fox_pelt:'Arctic fox pelt',owl_feathers:'Snowy owl feathers',musk_ox_wool:'Musk ox wool',seal_pelt:'Seal pelt',polar_pelt:'Polar bear pelt',whale_baleen:'Whale baleen',orca_tooth:'Orca tooth',
 moose_hide:'Moose hide',goat_fleece:'Mountain goat fleece'};
const SIGIMG={condor_feathers:'condor-flight-feathers',eagle_feathers:'eagle-flight-feathers',owl_feathers:'snowy-owl-feathers',polar_pelt:'polar-bear-pelt',goat_horn:'mountain-goat-horn'};
const NOIMG=new Set(['orca_tooth','moose_hide','goat_fleece','coati_pelt','ocelot_pelt','howler_fur','toucan_feathers','horse_hide','highland_hide','orca_skin']);const sigImg=id=>NOIMG.has(id)?null:`icons/loot/${(SIGIMG[id]||id).replace(/_/g,'-')}.png`;
const SZ={s:{meat:'small_meat',bone:'bones'},m:{meat:'game_meat',bone:'big_bones'},l:{meat:'large_meat',bone:'huge_bones'}};
it('small_meat',{n:'Small game meat',ic:'meat',c:'#c86a5a',img:'icons/loot/small-game-meat.png',v:6,heal:1,wt:.4,ex:'Raw. Cook it over a fire — raw meat barely fills you.'});
it('game_meat',{n:'Game meat',ic:'meat',c:'#b85a4a',img:'icons/loot/game-meat.png',v:14,heal:1,wt:1,ex:'Raw. Cook it over a fire — raw meat barely fills you.'});
it('large_meat',{n:'Large game meat',ic:'meat',c:'#a84a3a',img:'icons/loot/large-game-meat.png',v:26,heal:2,wt:2,ex:'Raw. Cook it over a fire — raw meat barely fills you.'});
it('small_cmeat',{n:'Cooked small game',ic:'meat',c:'#7a4a2a',v:12,heal:5,wt:.3,ex:'Cooked over an open fire.'});
it('game_cmeat',{n:'Cooked game meat',ic:'meat',c:'#6a3e22',v:24,heal:9,wt:.8,ex:'Cooked over an open fire.'});
it('large_cmeat',{n:'Cooked large game',ic:'meat',c:'#5a321a',v:40,heal:14,wt:1.6,ex:'Cooked over an open fire. A proper meal.'});
it('bones',{n:'Bones',ic:'bones',c:'#e8e0c8',img:'icons/loot/bones.png',v:4,wt:.3,ex:'Small bones. Crafters use them.'});
it('big_bones',{n:'Big bones',ic:'bones',c:'#e0d8c0',img:'icons/loot/big-bones.png',v:12,wt:1,ex:'Heavy bones from a mid-sized animal.'});
it('huge_bones',{n:'Huge bones',ic:'bones',c:'#d8d0b8',img:'icons/loot/huge-bones.png',v:30,wt:2.5,ex:'Massive bones from a big animal.'});
for(const id in SIG){const A=Object.values(ANIM).find(a=>a.sig===id||a.extra===id)||{lv:10,n:''};
 it(id,{n:SIG[id],ic:id.includes('feather')||id.includes('plume')?'feather':id.includes('antler')||id.includes('horn')||id.includes('tooth')||id.includes('tusk')?'bones':'hide',c:A.c1||'#8a6a48',img:sigImg(id),v:Math.round(10+A.lv*A.lv*.09),wt:1,sig:1,ex:`From a ${A.n.toLowerCase()}. Proof for contracts; crafters and traders buy it too.`})}
for(const k in ANIM){const A=ANIM[k];const[lo,hi]=A.stat,lvl=Math.round((lo+hi)/2);const S=SZ[A.sz||'m'];
 const drops=[[S.meat,1,1,1],[S.bone,1,1,1],[A.sig,1,1,1]];if(A.extra)drops.push([A.extra,1,1,1]);A.drops=drops;
 const old=MON[k]||{};MON[k]=Object.assign({},old,{n:A.n,lvl,hp:hi,att:Math.round(lo*.9),str:Math.round(lo*.95),def:Math.round(lo*.8),ab:0,sb:Math.round(lo*.2),db:Math.round(lo*.1),spd:A.tm==='aggr'?4:5,agg:A.tm==='aggr'?1:0,resp:99,drops});
 if(A.sc&&!mobSizeOv[k])mobSizeOv[k]=A.sc;if(A.slow)MSPD[k]=.9;if(A.tm==='aggr'&&!MSPD[k])MSPD[k]=3.3;if(A.tm==='flee'&&!MSPD[k])MSPD[k]=3.6}
Object.assign(MEATV,{small_meat:'small_cmeat',game_meat:'game_cmeat',large_meat:'large_cmeat'});
/* old per-species items still in saves turn into the shared ones */
const OLDMAP={};for(const k of['rabbit','rat','deer','fox','boar','blackbear','lion','wolf','moose','grizzly','goat','wolverine','caribou','seal','polar','whale','manedwolf','anteater','capybara','caiman','puma','jaguar','tapir','sloth','anaconda','specbear','tiger','tortoise','iguana','sealion','booby','sheep','cow']){OLDMAP[k+'_meat']='game_meat';OLDMAP[k+'_cmeat']='game_cmeat';OLDMAP[k+'_antler']='big_bones'}
Object.assign(OLDMAP,{deer_pelt:'deer_hide',fox_pelt:'fox_pelt',wolf_pelt:'wolf_pelt',grizzly_pelt:'grizzly_pelt',polar_pelt:'polar_pelt',seal_pelt:'seal_pelt',sheep_pelt:'sheep_fleece',cow_pelt:'cattle_hide',moose_pelt:'moose_hide',goat_pelt:'goat_fleece',caribou_pelt:'reindeer_antlers',boar_pelt:'boar_tusk',jaguar_pelt:'jaguar_pelt',puma_pelt:'puma_pelt',wolverine_pelt:'wolverine_pelt',whale_pelt:'whale_baleen',anaconda_pelt:'anaconda_skin',capybara_pelt:'capybara_hide',tapir_pelt:'tapir_hide',anteater_pelt:'anteater_hide',manedwolf_pelt:'maned_wolf_pelt',caiman_pelt:'caiman_scutes',specbear_pelt:'spectacled_bear_pelt',deer_cmeat:'game_cmeat'});
for(const k of['moose','grizzly','polar','specbear','muskox','jaguar','puma','wolf','boar','reindeer','tapir','caiman','anaconda','wolverine'])if(ANIM[k].sc)mobSizeOv[k]=ANIM[k].sc;/* these are bigger than before */
/* every wild animal hits a bit harder */for(const k in ANIM)if(MON[k]&&ANIM[k].tm!=='flee')MON[k].str=Math.round(MON[k].str*1.3);
/* big dangerous animals hit much harder */for(const[k,m]of[['grizzly',1.7],['polar',1.9],['specbear',1.4],['moose',1.6],['muskox',1.4],['jaguar',1.6],['puma',1.4],['wolf',1.35],['boar',1.35],['caiman',1.5],['anaconda',1.5],['wolverine',1.35],['lynx',1.2]])if(MON[k]){MON[k].str=Math.round(MON[k].str*m);MON[k].att=Math.round(MON[k].att*(1+(m-1)*.5))}
MON.bear=MON.grizzly;MON.cow.agg=0;MON.caribou=MON.reindeer;MON.sheep=MON.sheep||MON.chicken;
/* legendary trophies (each crafts its own reward) */
const TROPHY={whitemaw:'white_maw_pelt',oldgrizzly:'giant_grizzly_claw',longtooth:'manhunter_fang',rivercoil:'giant_anaconda_skin',blackcrown:'giant_jaguar_pelt'};
it('white_maw_pelt',{n:'White Maw\'s pelt',ic:'hide',c:'#f4f0e8',img:'icons/loot/polar-bear-pelt.png',v:9000,wt:4,trophy:1,ex:'The hide of the White Maw. A tailor could make something extraordinary from it.'});
it('giant_grizzly_claw',{n:'Giant grizzly claw',ic:'bones',c:'#3a2e24',v:6000,wt:.5,trophy:1,ex:'A claw longer than your hand. A smith could set it as a blade.'});
it('manhunter_fang',{n:'Manhunter wolf fang',ic:'bones',c:'#e8e0c8',v:4000,wt:.2,trophy:1,ex:'One of the man-hunting wolves\' fangs. You need one from each wolf.'});
it('giant_anaconda_skin',{n:'Giant anaconda skin',ic:'hide',c:'#4a5a2a',img:'icons/loot/anaconda-skin.png',v:6000,wt:3,trophy:1,ex:'Scales the size of coins. Waterproof and impossibly tough.'});
it('giant_jaguar_pelt',{n:'Giant jaguar pelt',ic:'hide',c:'#c8963a',img:'icons/loot/jaguar-pelt.png',v:6000,wt:2,trophy:1,ex:'Soft, dark and silent. A hood from this would let you move like a shadow.'});
for(const k in LEGENDS){const L=LEGENDS[k],b=MON[L.sp];MON['lg_'+k]=Object.assign({},b,{n:L.n,lvl:L.lv,hp:L.hp,att:Math.round(b.att*L.str),str:Math.round(b.str*L.str),def:Math.round(b.def*1.6),agg:1,legend:k,drops:[[TROPHY[k],1,1,1],[SZ.l.meat,2,2,1],[SZ.l.bone,2,2,1]]});
 it('legend_'+k,{n:`Proof: ${L.n}`,ic:'bones',c:'#e8e0c8',v:5000,wt:1,ex:`Proof you killed ${L.n}. People will want to hear about this.`});mobSizeOv['lg_'+k]=(ANIM[L.sp].sc||1)*L.sc;ANIM['lg_'+k]=Object.assign({},ANIM[L.sp],{n:L.n,sc:(ANIM[L.sp].sc||1)*L.sc,tm:'aggr',legend:k})}
/* ---------- clothing: one animal material per tier, four independent slots ---------- */
const CLOTH=[{mat:'wool',src:'sheep_fleece',n:'Wool',lvl:1,col:'#d8d0bc'},{mat:'hare',src:'hare_pelt',n:'Hare-pelt',lvl:10,col:'#d8d2c4'},{mat:'deer',src:'deer_hide',n:'Deer-hide',lvl:20,col:'#9a6a40'},{mat:'fox',src:'fox_pelt',n:'Fox-pelt',lvl:30,col:'#c8703a'},
 {mat:'beaver',src:'beaver_pelt',n:'Beaver-pelt',lvl:40,col:'#5a3a22'},{mat:'moose',src:'moose_hide',n:'Moose-hide',lvl:50,col:'#6a4a32'},{mat:'wolf',src:'wolf_pelt',n:'Wolf-pelt',lvl:60,col:'#7a7a80'},
 {mat:'goat',src:'goat_fleece',n:'Goat-fleece',lvl:70,col:'#ece8de'},{mat:'grizzly',src:'grizzly_pelt',n:'Grizzly',lvl:80,col:'#5a3e26'},{mat:'polar',src:'polar_pelt',n:'Polar bear',lvl:90,col:'#f4f0e8'}];
const CLIMG={wool:{head:'wool-cap',body:'wool-tunic',legs:'wool-trousers',feet:'wool-boots'}};
const CSLOT=[['head','hood','cowl',1],['body','coat','body',3],['legs','trousers','legs',2],['feet','boots','boots',1]];/* slot, word, icon, pelts needed */
LEATHER.length=0;
CLOTH.forEach((t,i)=>{const warm=Math.round(1+i*8/9);for(const[slot,word,ic,cnt]of CSLOT){const id=`cl_${t.mat}_${slot}`;
 const img=`icons/clothing/${(CLIMG[t.mat]||{})[slot]||t.mat+'-'+{head:'hood',body:'coat',legs:'leggings',feet:'boots'}[slot]}.png`;it(id,{n:t.mat==='wool'?{head:'Wool cap',body:'Wool tunic',legs:'Wool trousers',feet:'Wool boots'}[slot]:`${t.n} ${word}`,img,ic,c:t.col,v:Math.round(20+t.lvl*t.lvl*.25*cnt),wt:slot==='body'?3:1.2,eq:{slot,d:Math.round(i*.8)+1},warm,heavy:i>=4,ex:`Warmth +${warm}. ${i>=4?'Heavy fur — uncomfortable in tropical heat.':''}`,craft:{lvl:t.lvl,xp:Math.round(10+t.lvl*1.6)*cnt,mat:t.src,cnt}});
 LEATHER.push([id,`${t.n} ${word}`,ic,slot,t.lvl,Math.round(10+t.lvl*1.6)*cnt,{},t.src,cnt,warm,t.col])}});
/* ---------- tools and supplies ---------- */
it('bow',{n:'Hunting bow',ic:'bow',c:'#6a4a2a',v:150,wt:1.2,eq:{slot:'weapon',a:8,s:6,spd:5},bow:1,ex:'Hold the mouse button to draw, release to loose an arrow.'});
it('knife',{n:'Hunting knife',ic:'dagger',c:'#9a9aa0',v:60,wt:.4,eq:{slot:'weapon',a:6,s:5,spd:3},knife:1,ex:'For carving arrows and snares from wood, and working meat.'});
it('arrow',{n:'Arrows',ic:'feather',c:'#c8b080',v:2,wt:.05,arrow:1,dmg:1,ex:'Simple arrows whittled in the field. Most can be recovered.'});
it('arrow_fine',{n:'Fine arrows',ic:'feather',c:'#e8d8a8',v:12,wt:.05,arrow:1,dmg:1.45,ex:'Steel-tipped arrows from Bell\'s Bow & Tool.'});
it('arrow_poison',{n:'Poison arrows',ic:'feather',c:'#7aa04a',v:40,wt:.05,arrow:1,dmg:1.3,poison:1,ex:'Tipped with a slow poison. Supplies are limited.'});
it('snare',{n:'Snare trap',ic:'thread',c:'#8a6a48',v:15,wt:.5,ex:'Set it on open ground, then come back later to check it.'});
it('snow',{n:'Snow',ic:'pbag',c:'#f0f4f8',v:0,wt:1,ex:'Boil it over a fire to get drinkable water.'});
it('toolbox_note',{n:'Toolbox receipt',ic:'pbag',c:'#c8b48a',v:0,wt:0,ex:'Orin Bell will give you a replacement toolbox for this.'});
it('tomas_journal',{n:'Tomas Hale\'s field journal',ic:'pbag',c:'#6a4a2a',v:0,wt:.3,ex:'Your father\'s handwriting. The last pages are about the White Maw.'});
it('keepsake',{n:'Carved keepsake',ic:'pbag',c:'#c8a060',v:0,wt:.1,ex:'A small wooden carving of a stag. You remember it on his belt.'});
it('tomas_remains',{n:'Tomas Hale\'s remains',ic:'bones',c:'#e8e0d0',v:0,wt:3,ex:'Wrapped carefully. He should be brought home to Brackenford.'});
it('alden_journal',{n:'Alden Rook\'s journal',ic:'pbag',c:'#3a3a32',v:0,wt:.3,ex:'Forty years of routes, weather and animal sign across the Far Reach.'});
['letter_sella','letter_jory','letter_mara'].forEach((id,i)=>it(id,{n:'Letter of recommendation',ic:'pbag',c:'#e8dcc0',v:0,wt:0,ex:['To Sella Rusk at the tannery.','To Jory Vale at the Exchange.','To Mara Venn at the Far Reach Expedition Office.'][i]}));
/* item weights for everything else */
const WDEF=id=>{const d=IT[id];if(!d)return 0;if(d.wt!=null)return d.wt;if(id.includes('logs'))return 2;if(d.heal)return .5;if(d.eq)return 1.5;if(id==='coins')return 0;return .4};
/* ---------- models: variants reuse existing shapes; new shapes for animals that need them ---------- */
const NEWMDL={
 sheep(m,now,F,A,k,ls,mv){const W=F(A.c1),D=F('#2a2622');for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*2.4,6,sz*4.5);legR(m,sx,sz,d,1,6);box(-.8,-6,-.8,.8,0,.8,D);X.pop()}
  box(-3.8,6,-6,3.8,12.5,6.5,W);box(-3.2,12.4,-5,3.2,13.4,5.5,F('#f0ece2'));X.push();X.t(0,11,-6);X.r(0,GZ(m,(!(m.spd>.4)&&now-(m.drink||0)<400||!(m.spd>.4)&&Math.sin(now/700+(m.sd??(m.sd=Math.random()*997)))>.5)?1:0)*.8);box(-1.8,-2,-4.5,1.8,2.4,0,D);box(-3,.6,-2,-1.6,1.6,-1,D);box(1.6,.6,-2,3,1.6,-1,D);X.pop()},
 rabbit(m,now,F,A,k,ls,mv){const C=F(A.c1),L=F('#e8dcc8');const hop=mv?Math.abs(Math.sin(m.ph*1.3))*3:0;X.t(0,hop*PXU,0);box(-2,1,-3,2,5,4,C);box(-1.6,4,-5.5,1.6,7,-2.5,C);for(const sd of[-1,1])box(sd*1.1-.5,7,-4.2,sd*1.1+.5,11.5,-3.4,C);box(-1,2.5,4,1,4.5,5.2,L);box(-.5,5,-5.7,.5,5.8,-5.4,F('#2a1a1a'))},
 cat(m,now,F,A,k,ls,mv){const C=F(A.c1),L=F(A.c2),att=now-m.anim<350?-2.5:0;
  for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*2,9,sz*5.5);legR(m,sx,sz,d,1.2,9);box(-1.1,-9,-1.1,1.1,0,1.1,C);box(-1.3,-9,-1.6,1.3,-8,1.2,L);X.pop()}
  box(-2.6,8,-8,2.6,13.2,8,C);box(-2.2,7.7,-6,2.2,8.3,6,L);if(A.spots)for(let i=0;i<9;i++){const zz=-6+i*1.5,xx=(i%3-1)*1.6;box(xx-.5,13.15,zz-.5,xx+.5,13.3,zz+.5,F('#2a1e12'))}
  if(A.stripes)for(let i=0;i<7;i++){const zz=-7+i*2.2;box(-2.7,9.5,zz-.35,2.7,13.3,zz+.35,F('#1e1612'))}
  X.push();X.t(0,12.5,-8+att);box(-2.4,-2.2,-5,2.4,2.4,0,C);box(-1.4,-2,-6.4,1.4,.2,-4.8,L);box(-.5,-.4,-6.6,.5,.3,-6.3,F('#1e1414'));for(const sd of[-1,1])box(sd*1.6-.6,2.4,-2.6,sd*1.6+.6,3.6,-1.4,C);box(-1.8,.6,-5.05,-.8,1.4,-4.9,F('#e8c040'));box(.8,.6,-5.05,1.8,1.4,-4.9,F('#e8c040'));X.pop();
  X.push();X.t(0,12,8);for(let i=0;i<5;i++){X.r(0,.28+Math.sin(now/300+i)*.08);box(-.7,-.7,0,.7,.7,2.2,i===4?F(A.stripes||A.spots?'#1e1612':A.c1):C);X.t(0,0,2.2)}X.pop()},
 seal(m,now,F,A,k,ls,mv){const C=F(A.c1),L=F(A.c2),w=Math.sin(m.ph)*.2*(mv?1:0);X.r(1,w);box(-3,0,-6,3,5,4,C);box(-2.4,.2,4,2.4,4,9,C);box(-1.6,.2,9,1.6,2.6,12,C);box(-2.6,-.1,-5,2.6,.4,8,L);
  X.push();X.t(0,4,-6);X.r(0,-.35);box(-2.2,-1.6,-4.5,2.2,2.4,0,C);box(-1.2,-1.2,-5.8,1.2,.8,-4.5,L);box(-1.6,.8,-4.6,-.8,1.6,-4.4,F('#141414'));box(.8,.8,-4.6,1.6,1.6,-4.4,F('#141414'));X.pop();
  for(const sd of[-1,1]){X.push();X.t(sd*3,1,-2);X.r(1,sd*.5);box(sd>0?0:-4,-.3,-1,sd>0?4:0,.4,1.6,C);X.pop();X.push();X.t(sd*1.4,.8,12);X.r(1,sd*.6);box(-.6,-.3,0,.6,.4,4,C);X.pop()}},
 lizard(m,now,F,A,k,ls,mv){const C=F(A.c1),L=F(A.c2),sw=Math.sin(m.ph*.9)*(mv?.18:0);box(-2.4,1.4,-6,2.4,4,6,C);box(-2.2,1.2,-5.5,2.2,1.5,5.5,L);
  for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*2.4,2.4,sz*4);X.r(1,ls*d*.5);box(sx>0?0:-3,-.6,-.7,sx>0?3:0,.6,.7,C);box(sx>0?2.2:-3,-2.4,-.7,sx>0?3:-2.2,-.6,.7,C);X.pop()}
  X.push();X.t(0,2.6,-6);X.r(1,-sw);box(-1.8,-1.2,-5,1.8,1.4,0,C);box(-1.2,-1,-8.5,1.2,.4,-5,C);box(-1.6,1,-3,-.8,1.8,-2.2,F('#d8c040'));box(.8,1,-3,1.6,1.8,-2.2,F('#d8c040'));X.pop();
  X.push();X.t(0,2.6,6);for(let i=0;i<5;i++){X.r(1,sw*(1+i*.3));const w=1.8-i*.32;box(-w,-1,0,w,1-i*.12,2.6,C);X.t(0,0,2.6)}X.pop();if(A.c1==='#2e2e30')for(let i=0;i<5;i++)box(-.3,4,-4+i*2,.3,5.2,-3.2+i*2,F('#5a5a5a'))},
 snake(m,now,F,A,k,ls,mv){const C=F(A.c1),D=F(A.c2),t=now/260;let x=0,z=-6,a=0;X.push();X.t(0,0,0);box(-2,0,-10,2,2.6,-6,C);box(-1.2,1.6,-9.5,-.4,2.4,-8.8,F('#d8c040'));box(.4,1.6,-9.5,1.2,2.4,-8.8,F('#d8c040'));
  for(let i=0;i<12;i++){const off=Math.sin(t*(mv?1:.25)+i*.7)*2.2*(i/12+.2);const w=2-i*.11;box(off-w,0,z,off+w,2.2-i*.08,z+2.2,i%3?C:D);z+=2.1}X.pop()},
 tortoise(m,now,F,A,k,ls,mv){const C=F(A.c1),S=F(A.c2);for(const[sx,sz,d]of[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]]){X.push();X.t(sx*3.6,4,sz*4);legR(m,sx,sz,d,.4,4);box(-1.2,-4,-1.2,1.2,0,1.2,S);X.pop()}
  box(-5,3,-6,5,8,6,C);box(-4,8,-5,4,10.5,5,lit(C,1.08));box(-3,10.5,-3.5,3,11.6,3.5,lit(C,1.14));for(let i=-1;i<=1;i++)box(i*3-.2,8,-6.05,i*3+.2,10,-5.95,lit(C,.8));
  X.push();X.t(0,6,-6);X.r(0,Math.sin(now/900+(m.sd??(m.sd=Math.random()*997)))*.2);box(-1.3,-1,-5,1.3,1.6,0,S);box(-1.6,-.6,-6.6,1.6,2,-4.4,S);X.pop()},
 whale(m,now,F,A,k,ls,mv){const C=F(A.c1),L=F(A.c2),f=Math.sin(now/900)*.25;box(-9,-4,-28,9,8,10,C);box(-8,-4.4,-26,8,-3.8,8,L);box(-7,-3,-38,7,6,-28,C);box(-6,-3,10,6,5,22,C);box(-4,-2,22,4,3,32,C);
  X.push();X.t(0,0,32);X.r(0,f);box(-14,-.5,0,14,1.2,7,C);X.pop();for(const sd of[-1,1]){X.push();X.t(sd*9,-1,-16);X.r(2,sd*.4);box(sd>0?0:-10,-.6,-3,sd>0?10:0,.6,4,C);X.pop()}
  box(-1.5,8,-2,1.5,10,4,C);if(Math.sin(now/2600+m.home.x)>.92)for(let i=0;i<4;i++)box(-.4+i*.1,8+i*3,-30,.4-i*.1,11+i*3,-29,[1.6,1.7,1.8],1)},
};
const _animal=animal;
animal=function(m,now,flash){const A=ANIM[m.k];if(!A)return _animal(m,now,flash);
 const dark=A.legend&&LEGENDS[A.legend].dark;const pal=dark?Object.assign({},A.pal||{},{[A.c1]:'#1a1614'}):A.pal;
 if(A.mdl){const g=(m.grow||1)*(A.sc||1),k=PXU*g,F=c=>flash?[1,.35,.3]:cc(dark&&c===A.c1?'#1a1614':c),mv=m.spd?1:0,ls=Math.sin(m.ph||0)*.7*mv;X.reset();X.t(m.x,m.y+(A.aq?(A.dy??-.6):0),m.z);X.r(1,m.yaw);if(m.lie){X.t(0,.05,0);X.r(2,1.5)}else{const an=animPose(m,now,A);X.t(0,an.y,an.z);X.r(0,an.p)}X.s(k,k,k);NEWMDL[A.mdl](m,now,F,A,k,ls*(m.__lsK||1),mv);return}
 const mm=Object.create(m);mm.k=A.base;mm.grow=(m.grow||1)*(A.sc||1);if(!m.lie){const an=animPose(m,now,A);mm.y=m.y+an.y;mm.x=m.x-Math.sin(m.yaw)*an.z;mm.z=m.z-Math.cos(m.yaw)*an.z}PAL=pal||null;try{_animal(mm,now,flash)}finally{PAL=null}};
/* =================== state (saved separately) =================== */
const RH={con:null,side:null,fav:{hettie:0,sella:0,jory:0,mara:0},emp:'hettie',letters:{},done:0,story:{heardAlden:0,met:0,told:0,maw:0,remains:0,home:0,stage:0},legends:{},rumours:{},notes:[],traps:[],arrowsG:[],clues:[],toolbox:0,deaths:0};
function rhSave(){try{localStorage.setItem('rh_state',JSON.stringify({con:RH.con,side:RH.side,fav:RH.fav,emp:RH.emp,letters:RH.letters,done:RH.done,story:RH.story,legends:RH.legends,rumours:RH.rumours,notes:RH.notes.slice(-60),traps:RH.traps,toolbox:RH.toolbox,deaths:RH.deaths,kit:RH.kit,welcomed:RH.welcomed,arrowGift:RH.arrowGift}))}catch(e){}}
try{const d=JSON.parse(localStorage.getItem('rh_state')||'null');if(d)Object.assign(RH,d,{arrowsG:[],clues:[]})}catch(e){}
const note=(t,kind='note')=>{if(RH.notes.some(n=>n.t===t))return;RH.notes.push({t,kind,at:Date.now()});rhSave();0};
/* =================== zones & helpers =================== */
const placeById=id=>PLACES.find(p=>p.id===id);
const zoneNow=()=>zoneOf(Math.floor(P.x),Math.floor(P.z));
const dirWord=(x,z)=>{const dz=z,dx=x;if(Math.hypot(dx,dz)<400)return'the Heartlands around Brackenford';const ns=dz<-3750?'the Far North':dz<-300?'the North':dz>3750?'the Far South':dz>300?'the South':'';const ew=Math.abs(dx)>Math.abs(dz)*.6?(dx>0?'east':'west'):'';return ns&&ew?`${ns}, towards the ${ew}`:ns||`the ${ew}`};
const zoneDir=zid=>({1:'the Far North',2:'the Northern Wilds (north)',3:'the Northern Marches (north)',4:'the Heartlands around Brackenford',5:'the Southern Lowlands (south)',6:'the Wild South (south)',7:'the Far South and the islands'})[zid];
/* =================== ecosystem: zone rosters =================== */
/* recent kills: the same species won't turn up again near where one was killed */
const KILLZ=[];function recentKill(k,x,z){const now=Date.now();for(let i=KILLZ.length-1;i>=0;i--){const q=KILLZ[i];if(now-q.t>RH_CFG.killQuietMs){KILLZ.splice(i,1);continue}if(q.k===k&&Math.hypot(q.x-x,q.z-z)<RH_CFG.killQuietR)return true}return false}
function nearFarm(x,z){return MINOR.some(m=>m.kind==='homestead'&&Math.hypot(m.x-x,m.z-z)<260)||Math.hypot(x,z)<650}
function speciesFor(c,zid,x,z){const out=[];for(const k in ANIM){const A=ANIM[k];if(A.legend||!A.zr||!A.zr[zid])continue;if(k==='whale')continue;/* whales only at their grounds (see lookouts) */
 let w=RARW[A.zr[zid]];if(x!=null&&recentKill(k,x,z))continue;
 if(A.aq){if(c.b===BIO.OC&&c.h<(c.cold||A.deep?SEA-8:SEA-2))out.push([k,w]);continue}
 if(A.farm)w*=x!=null&&nearFarm(x,z)?2.5:.15;
 if(A.shore){if(c.b===BIO.BE||c.b===BIO.SW||c.b===BIO.RV||nearWater(c,6))out.push([k,w*(A.hab.includes(c.b)?1:.4)]);continue}if(A.hab.includes(c.b))out.push([k,w])}return out}
function nearWater(c,r){return false}
function pickW(list){let t=0;for(const[,w]of list)t+=w;let r=rnd()*t;for(const[k,w]of list){if((r-=w)<=0)return k}return list.length?list[0][0]:null}
ecoDirector=function(){ECO.t++;
 for(let i=ECO.groups.length-1;i>=0;i--){const g=ECO.groups[i];g.mem=g.mem.filter(m=>m.alive||m.tgt);const far=g.mem.every(m=>Math.hypot(m.x-P.x,m.z-P.z)>(m.k==='whale'?400:150)&&!m.tgt);if(!g.mem.length||far){for(const m of g.mem){const k=MOBS.indexOf(m);if(k>=0)MOBS.splice(k,1)}ECO.groups.splice(i,1)}}
 for(let i=CARC.length-1;i>=0;i--)if(performance.now()-CARC[i].t>(CARC[i].loot?900000:120000))CARC.splice(i,1);
 legendTick();
 const live=ECO.groups.filter(g=>g.kind!=='moose'||!g.hunter).length;const cap=2;if(live>=cap||rnd()>.13||Math.max(Math.abs(P.x),Math.abs(P.z))<70)return;
 const a=P.yaw+(rnd()-.5)*2.6,r=46+rnd()*34,x=Math.round(P.x-Math.sin(a)*r),z=Math.round(P.z-Math.cos(a)*r);const c=col(x,z);const zid=zoneOf(x,z).id;
 const list=speciesFor(c,zid,x,z);if(!list.length)return;
 /* active contract animals appear a little more often, but rare animals stay rare */
 const want=[RH.con&&RH.con.sp,RH.side&&RH.side.sp].filter(Boolean);for(const e of list)if(want.includes(e[0]))e[1]*=1.8;
 const k=pickW(list);if(!k)return;const A=ANIM[k];const rw=RARW[A.zr[zid]]||A.r;if(rw<1&&rnd()>rw)return;
 if(A.aq){ecoHerd(k,1,x,z);return}if(!A.shore&&!ecoOK(x,z))return;
 if(k==='grizzly'&&rnd()<.35){const sh=findShore(x,z,30);if(sh){const g=ecoSpawn('bearfish',sh.x,sh.z,sh);g&&g.mem.forEach(m=>{m.k='grizzly';m.d=MON.grizzly});dropClue('bones','grizzly',sh.x+1,sh.z+1);return}}
 if(k==='wolf'&&rnd()<.4&&zid<=2){const g=ecoSpawn('wolfhunt',x,z);if(g)return}
 ecoHerd(k,ri(A.g[0],A.g[1]),x,z)};
function ecoHerd(k,n,x,z){const g={id:++ECO.id,kind:k,mem:[],state:ANIM[k].tm==='flee'||k==='moose'?'graze':'travel',t:12+rnd()*20,wp:null,prey:null,carc:null};
 for(let i=0;i<n;i++){const m=spawnMob(k,x+(rnd()-.5)*5,z+(rnd()-.5)*5,{x,z,r:8},0,null,null);if(!m)continue;m.eco={g,role:i?'herd':'lead'};m.home={x:m.x,y:m.y,z:m.z};if(ANIM[k].aq){m.aq=1;m.y=SEA-.4}g.mem.push(m)}
 if(g.mem.length)ECO.groups.push(g);return g}
/* =================== legends =================== */
function legendSite(k){const L=LEGENDS[k],p=placeById(L.near);return p?{x:p.x+L.dx,z:p.z+L.dz}:null}
function legendTick(){for(const k in LEGENDS){if(RH.legends[k]==='dead')continue;const s=legendSite(k);if(!s)continue;const d=Math.hypot(P.x-s.x,P.z-s.z);
  if(d<260&&!RH.legends[k+'_ev']){for(let i=0;i<6;i++)dropClue(i%3===0?'claw':i%3===1?'bigprint':'camp',LEGENDS[k].sp,s.x+(rnd()-.5)*60,s.z+(rnd()-.5)*60,1);RH.legends[k+'_ev']=1}
  if(d<120&&!MOBS.some(m=>m.alive&&m.k==='lg_'+k)){const c=col(Math.round(s.x),Math.round(s.z));const g=ecoHerd('lg_'+k,LEGENDS[k].pair?Math.max(1,2-(RH.legends[k+'_n']||0)):1,Math.round(s.x),Math.round(s.z));if(g){g.state='travel';if(LEGENDS[k].pack)for(let i=0;i<LEGENDS[k].pack;i++){const w=spawnMob('wolf',s.x+(rnd()-.5)*6,s.z+(rnd()-.5)*6,{x:s.x,z:s.z,r:8},0,null,null);if(w){w.eco={g,role:'pack'};w.home={x:w.x,y:w.y,z:w.z};g.mem.push(w)}}}
   if(!RH.rumours[k]){RH.rumours[k]=1;note(LEGENDS[k].tell,'rumour')}}}}
/* =================== tracking clues =================== */
const CLUEK={print:'Footprints',bigprint:'Huge footprints',scat:'Scat',claw:'Claw marks',bones:'Feeding remains',plants:'Disturbed plants',camp:'A wrecked camp'};
function dropClue(type,sp,x,z,legend){const y=floorAt(x,z,300);if(!isFinite(y))return;RH.clues.push({type,sp,x,y,z,yaw:rnd()*TAU,t:Date.now(),legend:!!legend});if(RH.clues.length>220)RH.clues.shift()}
function clueTick(){const now=Date.now();RH.clues=RH.clues.filter(c=>now-c.t<(c.legend?3600e3:900e3));
 for(const g of ECO.groups){const L=g.mem.find(m=>m.alive);if(!L||!ANIM[L.k])continue;if(Math.hypot(L.x-P.x,L.z-P.z)>140)continue;g.lastClue=g.lastClue||0;if(now-g.lastClue<3500)continue;g.lastClue=now;
  const r=rnd();const type=r<.7?'print':r<.82?'scat':r<.92&&ANIM[L.k].base==='bear'?'claw':'plants';dropClue(type,L.k,L.x+(rnd()-.5),L.z+(rnd()-.5));const c=RH.clues[RH.clues.length-1];if(c)c.yaw=L.yaw}}
function clueText(c){const T=lv('tracking'),A=ANIM[c.sp]||ANIM.wolf,age=(Date.now()-c.t)/60000;const fresh=age<2?'very fresh':age<6?'fresh':age<12?'a few hours old':'old';
 const big=A.base==='bear'||A.base==='polar'||A.mdl==='cat'||A.base==='moose'||c.legend;const cls=A.mdl==='cat'?'a big cat':A.base==='bear'||A.base==='polar'?'a bear':A.base==='wolf'?'a wolf-like animal':A.base==='deer'||A.base==='moose'?'a hoofed animal':A.base==='boar'?'a pig-like animal':'a small animal';
 const dir=COMPASS?COMPASS[((Math.round(((c.yaw%TAU)+TAU)%TAU/(TAU/8)))+4)%8]:'';
 if(c.type==='camp')return T<20?'Someone camped here. It has been torn apart.':`A camp, torn apart. The damage is ${c.legend?'far beyond anything an ordinary animal does':'heavy'}.`;
 if(T<10)return`Unidentified animal sign (${CLUEK[c.type].toLowerCase()}).`;
 if(T<30)return`${CLUEK[c.type]} — probably ${big?'something large':'something small'}.`;
 if(T<50)return`${CLUEK[c.type]} from ${cls}${c.legend?' — but impossibly large':''}.`;
 if(T<70)return`${CLUEK[c.type]}: likely ${c.legend?'an enormous ':''}${A.n.toLowerCase()}. ${fresh[0].toUpperCase()+fresh.slice(1)}.`;
 return`${CLUEK[c.type]}: ${c.legend?'an enormous ':''}${A.n.toLowerCase()}, ${fresh}${c.type==='print'?`, heading ${dir}`:''}.`}
function examineClue(c){msg(clueText(c),'#5a3a1a');if(!c.seen){c.seen=1;addXP('tracking',8+(ANIM[c.sp]?ANIM[c.sp].lv*.3:5)+(c.legend?40:0))}if(c.legend&&ANIM[c.sp]){const L=Object.keys(LEGENDS).find(k=>LEGENDS[k].sp===c.sp);if(L&&!RH.rumours[L+'_ev']){RH.rumours[L+'_ev']=1;note(`Found signs of ${LEGENDS[L].n} near ${dirWord(c.x,c.z)} (X ${Math.round(c.x)}, Z ${Math.round(c.z)}).`,'rumour')}}}
/* =================== bow & arrows =================== */
const ARROWS=[];/* flying */let BOWD=null;/* {t0} while drawing */
const holdingBow=()=>{const s=INV[SEL];return s&&IT[s.id]&&IT[s.id].bow};
/* arrows come from the quiver stacks, best first */const arrowPick=()=>{for(const id of['arrow_poison','arrow_fine','arrow'])if(invCount(id)>0)return id;return null};const arrowSlot=()=>arrowPick()?0:-1;
function bowDown(){if(P.dead||P.act)return false;if(arrowSlot()<0){msg('You have no arrows. Use your knife on some logs to whittle more.');return true}BOWD={t0:performance.now()};return true}
function bowUp(){if(!BOWD)return;const ch=Math.min(1,(performance.now()-BOWD.t0)/850);BOWD=null;if(ch<.12)return;const id=arrowPick();if(!id)return;invRemove(id,1);
 const o=eye(),d=fwd(),sp=26+34*ch;ARROWS.push({id,x:o.x+d.x*.4,y:o.y+d.y*.4-.05,z:o.z+d.z*.4,vx:d.x*sp,vy:d.y*sp,vz:d.z*sp,ch,t:0});P.swing=performance.now();snd('swing');dirty()}
function arrowStep(dt){for(let i=ARROWS.length-1;i>=0;i--){const a=ARROWS[i];a.t+=dt;a.vy-=17*dt;const steps=4;let hit=false;
  for(let s=0;s<steps&&!hit;s++){const nx=a.x+a.vx*dt/steps,ny=a.y+a.vy*dt/steps,nz=a.z+a.vz*dt/steps;
   for(const m of MOBS){if(!m.alive)continue;const r=Math.max(.35,mobSize(m)*.55),cy=m.y+mobH(m)*.5,hh=mobH(m)*.55+.1;if(Math.abs(nx-m.x)<r&&Math.abs(nz-m.z)<r&&Math.abs(ny-cy)<hh){arrowHit(a,m);hit=true;break}}
   if(!hit){const g=floorAt(nx,nz,ny+1);if(ny<=g||solidB(getB(Math.floor(nx),Math.floor(ny),Math.floor(nz)))){RH.arrowsG.push({id:a.id,x:nx,y:Math.max(ny,g)+.05,z:nz,yaw:Math.atan2(a.vx,a.vz),pitch:Math.atan2(a.vy,Math.hypot(a.vx,a.vz)),t:Date.now()});hit=true}}
   if(!hit){a.x=nx;a.y=ny;a.z=nz}}
  /* near misses: anything the arrow whistles past, or lands beside, panics */
  if(!a.near)a.near=new Set();for(const m of MOBS)if(m.alive&&!a.near.has(m)&&Math.hypot(a.x-m.x,a.z-m.z)<3.2+mobSize(m)*.5&&Math.abs(a.y-(m.y+mobH(m)*.5))<3)a.near.add(m);
  if(hit||a.t>6){for(const m of MOBS)if(m.alive&&Math.hypot(a.x-m.x,a.z-m.z)<5+mobSize(m)*.5)a.near.add(m);for(const m of a.near)if(m.alive)panic(m,a.x,a.z);ARROWS.splice(i,1)}}}
function panic(m,fx,fz){if(m.tgt||m.calm&&m.hp>=m.d.hp)return;const A=ANIM[m.k];if(!A||m.k.startsWith('lg_'))return;const now=performance.now();
 const run=q=>{if(!q.alive||q.tgt)return;q.fleeT=now+14000+rnd()*8000;/* a near miss sends them twice as far */q.panX=P.x*.5+fx*.5;q.panZ=P.z*.5+fz*.5;q.calm=0};

 run(m);if(m.eco&&m.eco.g)for(const q of m.eco.g.mem)run(q)}
function arrowHit(a,m){const D=IT[a.id];const base=4+lv('combat')*.42;let dmg=Math.max(1,Math.round(base*(.35+.85*a.ch)*D.dmg*(invCount('manhunter_bow')?1.5:1)*(.8+rnd()*.4)));if(m.legend||m.k.startsWith('lg_'))dmg=Math.round(dmg*.8);dmg=Math.min(dmg,m.hp);
 m.hp-=dmg;splat(m,dmg);m.flash=performance.now();addXP('combat',dmg*4);burst(m.x,m.y+mobH(m)*.6,m.z,'#a01010',6,.08);
 if(D.poison)m.poison=(m.poison||0)+6;m.arrows=(m.arrows||[]);m.arrows.push(a.id);
 const tm=ANIM[m.k]&&ANIM[m.k].tm;if(tm==='flee'){m.tgt=0;m.fleeT=performance.now()+9000}else m.tgt=1;
 if(m.hp<=0){killM(m);const back=m.arrows.filter(()=>rnd()<.75);if(back.length)dropLoot(m.x,m.y,m.z,back.map(id=>({id,q:1})),1800,.6)}}
function arrowPickup(){/* spent arrows stay where they land for a while, then are gone: they can't be picked back up */const now=Date.now();for(let i=RH.arrowsG.length-1;i>=0;i--)if(now-(RH.arrowsG[i].t||0)>90000)RH.arrowsG.splice(i,1);if(RH.arrowsG.length>60)RH.arrowsG.splice(0,RH.arrowsG.length-60);return;for(let i=RH.arrowsG.length-1;i>=0;i--){const g=RH.arrowsG[i];if(Math.hypot(g.x-P.x,g.z-P.z)<1.6&&Math.abs(g.y-P.y)<2.2){RH.arrowsG.splice(i,1);if(rnd()<.88){invAdd(g.id,1);msg('You pick up an arrow.','#333')}else msg('The arrow snapped.','#555');dirty()}}if(RH.arrowsG.length>120)RH.arrowsG.shift()}
/* capture mouse before the normal handlers when the bow is in hand */
addEventListener('mousedown',e=>{if(e.button!==0||!holdingBow()||!document.pointerLockElement||INVOPEN||MOD||CTX||PAUSED||DLG)return;if(bowDown()){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener('mouseup',e=>{if(e.button!==0||!BOWD)return;if(INVOPEN||MOD||CTX||PAUSED){BOWD=null;return}bowUp();e.stopImmediatePropagation()},true);
/* =================== knife crafting, snow =================== */
function knifeOnLogs(logId){if(!invCount('knife')){msg('You need a knife.');return}const opts_=[['Build a peccary trap (4 logs)',()=>{if(invCount(logId)<4)return msg('You need 4 logs.');invRemove(logId,4);invAdd('peccary_trap',1);addXP('crafting',20);msg('You lash together a drop-door box trap.','#333')}],['Whittle 15 arrows (1 log)',()=>{invRemove(logId,1);invAdd('arrow',15);addXP('crafting',8);msg('You whittle a bundle of arrows.','#333');dirty()}],['Carve a snare (1 log)',()=>{invRemove(logId,1);invAdd('snare',1);addXP('crafting',10);msg('You carve and knot a snare.','#333');dirty()}]];
 rhMenu('Knife',opts_)}
/* =================== traps =================== */
function setTrap(i){const fx=P.x-Math.sin(P.yaw)*1.4,fz=P.z-Math.cos(P.yaw)*1.4;const y=floorAt(fx,fz,P.y+2);const c=col(Math.floor(fx),Math.floor(fz));if(c.zone==='town'){msg('Not inside the town.');return}if(c.b===BIO.OC||c.b===BIO.RV||y<SEA){msg('Not in water.');return}
 invRemove('snare',1);RH.traps.push({x:fx,y,z:fz,t:Date.now(),ready:Date.now()+1000*(RH_CFG.trapCheckSec[0]+rnd()*(RH_CFG.trapCheckSec[1]-RH_CFG.trapCheckSec[0])),zid:zoneOf(fx,fz).id,b:c.b});rhSave();msg('You set the snare. Come back later to check it.','#333');dirty()}
function checkTrap(t){const i=RH.traps.indexOf(t);if(Date.now()<t.ready){msg('Nothing yet. Give it time — overnight is best.');return}
 const small=Object.keys(ANIM).filter(k=>{const A=ANIM[k];return!A.legend&&A.zr[t.zid]&&A.sz==='s'&&!A.aq&&A.base!=='chicken'||(!A.legend&&A.zr[t.zid]&&['capybara','beaver','fox','arcticfox','andeanfox','hare','viscacha'].includes(k))});
 const chance=.32+lv('hunting')/180;RH.traps.splice(i,1);invAdd('snare',1);
 if(small.length&&rnd()<chance){const k=small[ri(0,small.length-1)],A=ANIM[k];for(const[id,q]of A.drops)invAdd(id,q);addXP('hunting',20+A.lv*3);msg(`Your snare caught a ${A.n.toLowerCase()}. You take ${A.drops.map(d=>IT[d[0]].n.toLowerCase()).join(', ')}.`,'#060')}else msg('The snare is empty. Something may have sprung it.','#555');rhSave();dirty()}
/* =================== weight =================== */
function carried(){let w=0;for(const s of INV)if(s)w+=WDEF(s.id)*(s.q||1);for(const k in EQ)if(EQ[k])w+=WDEF(EQ[k])*.5;return w}
/* =================== employers & contracts =================== */
const EMP={
 hettie:{n:'Hettie Marlow',shop:'Marlow\'s Smokehouse & Provisions',band:[1,30],next:'sella',door:[13,-8.4],line:'I don\'t need heroes. I need people who come back with what I asked for.'},
 sella:{n:'Sella Rusk',shop:'Brackenford Tannery',band:[31,50],next:'jory',door:[13,8.4],letter:'letter_sella',line:'Bring me a hide that\'s been skinned properly and you\'ll never want for work.'},
 jory:{n:'Jory Vale',shop:'Vale\'s Range & River Exchange',band:[51,70],next:'mara',door:[19.2,7.5],letter:'letter_jory',line:'Big animals, long rivers, good money. If you\'re steady.'},
 mara:{n:'Mara Venn',shop:'Far Reach Expedition Office',band:[71,99],next:null,door:[33.5,-28.6],letter:'letter_mara',line:'Few people go where I send them. Fewer come back. That\'s why I pay what I pay.'}};
function contractPool(empId){const[a,b]=EMP[empId].band;return Object.keys(ANIM).filter(k=>!ANIM[k].legend&&ANIM[k].lv>=a-8&&ANIM[k].lv<=Math.min(b,lv('hunting')+6)&&!['sheep','cow'].includes(k))}
function newContract(empId){const pool=contractPool(empId);if(!pool.length)return null;const k=pool[ri(0,pool.length-1)],A=ANIM[k];const rare=A.rar>=5;const n=rare?1:ri(3,Math.min(5,A.g[1]+3));
 const item=A.sig;
 const zid=A.z[0];const pay=Math.round(n*(IT[item].v*2.2+A.lv*4+20)*(rare?2.2:1));return{emp:empId,sp:k,item,n,zid,pay,xp:Math.round(n*(A.lv*9+60)*(rare?2:1)),fav:n*RH_CFG.favourPerAnimal+(rare?6:0)}}
function contractText(c){return`${c.n} × ${IT[c.item].n.toLowerCase()} (${ANIM[c.sp].n}). Search ${zoneDir(c.zid)}.`}
function empTalk(id){const E=EMP[id];
 if(E.letter&&!invCount(E.letter)&&!RH.letters[id]){rhSay(E.n,`${E.line} But I don't know you. Come back with a recommendation from someone I trust.`);return}
 if(E.letter&&invCount(E.letter)){invRemove(E.letter,1);RH.letters[id]=1;RH.emp=id;rhSay(E.n,`So ${EMP[Object.keys(EMP).find(k=>EMP[k].next===id)].n} sent you. She doesn't write letters for just anyone. Let's see what you can do.`);rhSave();dirty();return}
 if(RH.con&&RH.con.emp===id){const c=RH.con,have=invCount(c.item);if(have>=c.n){invRemove(c.item,c.n);P.coins+=c.pay;addXP('hunting',c.xp,1);RH.fav[id]=(RH.fav[id]||0)+c.fav;RH.done++;RH.con=null;
   rhSay(E.n,`That's the lot — ${c.n} ${IT[c.item].n.toLowerCase()}. Good work. Here's ${c.pay} coins.`);msg(`Contract complete: +${c.pay} coins, +${c.xp} Hunting XP, favour with ${E.n} rises.`,'#060');referCheck(id);rhSave();dirty();return}
  rhMenu(E.n,[[`About my contract (${have}/${c.n})`,()=>rhSay(E.n,`${contractText(c)} Take as long as you need.`)],['Abandon the contract',()=>{RH.con=null;RH.fav[id]=(RH.fav[id]||0)+RH_CFG.favourAbandon;rhSay(E.n,'Shame. I\'ll find someone else.');rhSave();dirty()}],['Trade',()=>rhShop(id)]]);return}
 if(RH.con){rhMenu(E.n,[['Ask for work',()=>rhSay(E.n,`You're already working for ${EMP[RH.con.emp].n}. Finish that first.`)],['Trade',()=>rhShop(id)]]);return}
 const[a]=E.band;if(lv('hunting')<a-8){rhSay(E.n,'Come back when you\'ve a bit more experience.');return}
 rhMenu(E.n,[['Ask for work',()=>{const c=newContract(id);if(!c){rhSay(E.n,'Nothing suitable today.');return}RH.con=c;rhSay(E.n,`${contractText(c)} Pay is ${c.pay} coins.`);note(`Contract for ${E.n}: ${contractText(c)}`,'contract');rhSave();dirty()}],['Trade',()=>rhShop(id)]])}
function referCheck(id){const E=EMP[id];if(!E.next||RH.letters[E.next]||invCount(EMP[E.next].letter))return;if(lv('hunting')>=EMP[E.next].band[0]-1&&(RH.fav[id]||0)>=RH_CFG.referFavour){invAdd(EMP[E.next].letter,1);
 rhSay(E.n,`You've done right by me. ${EMP[E.next].n} at ${EMP[E.next].shop} needs someone with your nerve — take this letter. I've told them you come back, and that you bring what's asked.`);note(`${E.n} wrote you a letter of recommendation for ${EMP[E.next].n}.`,'story')}}
/* =================== dialogue helpers =================== */
const rhSay=(who,t,next)=>talk(who,t,next);
const rhMenu=(who,list,text)=>ask(who,text||'What do you need?',list.map(([l,f])=>[l,()=>{endDlg();f()}]));
/* =================== shops =================== */
const SHOPS={
 hettie:['bread','cake','waterskin','small_cmeat','game_cmeat','snare'],
 bell:['bow','knife','hammer','bronze_axe','iron_axe','arrow','arrow_fine','arrow_poison','needle','thread','tinderbox','small_net','fly_rod','feather'],
 sella:['cl_wool_head','cl_wool_body','cl_wool_legs','cl_wool_feet','cl_cowhide_body','cl_cowhide_feet','needle','thread'],
 inn:['bread','waterskin','cake','arrow'],
 supply:['bread','waterskin','arrow','snare','peccary_trap','foothold_trap','bait_salmon','salt_lick','tinderbox','cl_wool_head','cl_wool_body'],
 reed:['logs','oak_logs','willow_logs','maple_logs']};
const POISON_LIMIT=10;
function rhShop(id){const map={hettie:'hettie',sella:'sella',jory:'supply',mara:'supply'};const key=map[id]||id;const list=SHOPS[key]||SHOPS.supply;
 const title={hettie:'Marlow\'s Smokehouse & Provisions',sella:'Brackenford Tannery',bell:'Bell\'s Bow & Tool',inn:'Supplies',supply:'Supplies',reed:'Reedmill Yard'}[key]||'Supplies';
 stockGrid(list.filter(x=>IT[x]),buyP,(it_,n)=>{if(it_==='arrow_poison'&&invCount('arrow_poison')+n>POISON_LIMIT){msg(`Orin only sells ${POISON_LIMIT} poison arrows at a time.`);n=Math.max(0,POISON_LIMIT-invCount('arrow_poison'));if(!n)return}buy(it_,n)},title,'shop')}
/* =================== sleeping / skipping to morning =================== */
function skipToMorning(how){if(UI.fade)UI.fade(1);setTimeout(()=>{const c=.03;TIME0=Date.now()-((c-.15+1)%1)*DAYSEC*1000;WX.per.splice(0,3);wEnsure();WX.t0=Date.now();P.hp=lv('hitpoints');WX.warm=Math.max(WX.warm,70);P.food=Math.max(0,(P.food??20)-3);P.water=Math.max(0,(P.water??20)-4);if(UI.fade)UI.fade(0);msg(how||'You sleep through the night and wake at dawn.','#333');dirty()},900)}
function innBed(who){if(P.coins<RH_CFG.innPrice){rhSay(who,`A bed's ${RH_CFG.innPrice} coins. Come back when you have it.`);return}P.coins-=RH_CFG.innPrice;skipToMorning('You sleep soundly in a warm bed and wake at dawn.')}
/* =================== NPCs =================== */
const RHNPC={
 hettie:{n:'Hettie Marlow',emp:'hettie',look:{body:'#7a3a2a',robe:'#7a3a2a',hairS:'long',hair:'#8a6a4a'}},
 sella:{n:'Sella Rusk',emp:'sella',look:{body:'#5a4a3a',robe:'#4a3a2a',hairS:'long',hair:'#2a1e14'}},
 jory:{n:'Jory Vale',emp:'jory',look:{body:'#3a5a4a',hair:'#3a2a1e'}},
 mara:{n:'Mara Venn',emp:'mara',look:{body:'#2a3a5a',robe:'#2a3a5a',hairS:'long',hair:'#c8c0b0'}},
 orin:{n:'Orin Bell',fn:'bell',look:{body:'#5a4030',hair:'#6a6a6a'}},
 nessa:{n:'Nessa Cole',fn:'inn',look:{body:'#6a2a3a',robe:'#6a2a3a',hairS:'long',hair:'#a85a2a'}},
 calder:{n:'Calder Reed',fn:'reed',look:{body:'#4a5a3a',hair:'#8a8a8a'}},
 signe:{n:'Signe Holt',fn:'inn',place:'frosthook',look:{body:'#3a4a6a',robe:'#3a4a6a',hairS:'long',hair:'#e8d8a8'}},
 arvid:{n:'Arvid Noll',fn:'quest',place:'frosthook',look:{body:'#4a4a42',hair:'#c8c0b0'}},
 toren:{n:'Toren Skeld',fn:'quest',place:'pineglass',look:{body:'#7a2a1e',hair:'#4a2a1a'}},
 brynn:{n:'Brynn Alder',fn:'inn',place:'pineglass',look:{body:'#5a6a3a',robe:'#5a6a3a',hairS:'long',hair:'#6a3a1e'}},
 isla:{n:'Isla Fen',fn:'quest',place:'heatherfold',look:{body:'#6a5a7a',robe:'#6a5a7a',hairS:'long',hair:'#3a2a1e'}},
 ruarc:{n:'Ruarc Bell',fn:'inn',place:'heatherfold',look:{body:'#4a3a2a',hair:'#a84a2a'}},
 lio:{n:'Lio Soria',fn:'quest',place:'redwater',look:{body:'#2a5a6a',hair:'#1e1612',skin:'#a87a5a'}},
 vela:{n:'Vela Cruz',fn:'inn',place:'redwater',look:{body:'#a84a2a',robe:'#a84a2a',hairS:'long',hair:'#1e1612',skin:'#b8865e'}},
 amara:{n:'Amara Vale',fn:'inn',place:'greenfall',look:{body:'#3a6a3a',robe:'#3a6a3a',hairS:'long',hair:'#1e1612',skin:'#8a5a3a'}},
 tavi:{n:'Tavi Rell',fn:'quest',place:'greenfall',look:{body:'#6a5a2a',hair:'#2a1e14',skin:'#9a6a4a'}},
 elian:{n:'Elian Shore',fn:'quest',place:'tideglass',look:{body:'#2a4a6a',hair:'#c8a070',skin:'#c89a6a'}},
 junia:{n:'Junia Pell',fn:'inn',place:'tideglass',look:{body:'#c8a040',robe:'#c8a040',hairS:'long',hair:'#5a3a1e',skin:'#c89a6a'}},
 alden:{n:'Alden Rook',fn:'alden',place:'perch',look:{body:'#3a3a32',hair:'#d8d8d0',beard:1}}};
const RHPOS={hettie:[13,-12.5],sella:[13,11.8],jory:[22,7.5],mara:[33.5,-32.5],orin:[-13,12.5],nessa:[33,36.5],calder:[-26,-17]};
function folkLook(base){const L=Object.assign(folk(base.seed||7),base);return L}
function spawnRhNpcs(){/* retire the old RuneScape-style townsfolk who no longer fit */for(let i=NPCS.length-1;i>=0;i--)if(['shop','slayer','sage','cook','smith','knight','paladin','hero'].includes(NPCS[i].k))NPCS.splice(i,1);
 for(const k in RHNPC){const D=RHNPC[k];NPCD[k]={n:D.n,opts:['Talk-to'].concat(D.emp||D.fn==='bell'||D.fn==='reed'?['Trade']:[]),look:folkLook(Object.assign({seed:k.length*13},D.look))};
  let x,z,y=TH;if(D.place){const p=placeById(D.place);if(!p)continue;const i=Object.keys(RHNPC).filter(q=>RHNPC[q].place===D.place).indexOf(k);x=p.x-1.5+i*3;z=p.z+(D.place==='perch'?.5:3.5);y=p.y;if(D.place==='perch'){/* Alden stands by the fire-finder, clear of the bunks */const S_=STRUCTS.find(q=>q.spire)||{ux:1,uz:0},A_=Math.abs(S_.ux)>Math.abs(S_.uz)?[Math.sign(S_.ux),0]:[0,Math.sign(S_.uz)];x=p.x+.5+A_[0]*1.2+A_[1]*.9;z=p.z+.5+A_[1]*1.2-A_[0]*.9}}else[x,z]=RHPOS[k];
  const n=addNpc(k,Math.floor(x),Math.floor(z),D.place?1.5:.8);n.y=y+1;n.home.x=x;n.home.z=z;n.x=x;n.z=z}}
const _npcAct=npcAct;
npcAct=function(n,op){if(!RHNPC[n.k])return _npcAct(n,op);if(dist2(n,P)>4.5){msg('You need to get closer.');return}n.talk=performance.now()+8000;const D=RHNPC[n.k];
 if(op==='Trade')return rhShop(D.emp||D.fn);if(D.emp)return empTalk(D.emp);
 if(D.fn==='bell'){const tb=RH.toolbox>0;return rhMenu(D.n,[['Trade',()=>rhShop('bell')]].concat(tb?[['Collect a replacement toolbox',()=>giveToolbox()]]:[]).concat([['Ask about bows',()=>rhSay(D.n,'Draw slow, breathe out, let go. A full draw flies flat and hits hard. Whittle plain arrows from any log with a knife; fine and poison arrows you buy from me.')]]),'Tools, bows, arrows. What\'ll it be?')}
 if(D.fn==='reed')return rhMenu(D.n,[['Trade',()=>rhShop('reed')],['Talk',()=>rhSay(D.n,'Your father bought his shelter poles from me every spring. Tomas Hale. Best hunter this village had, though he\'d never say so.')]]);
 if(D.fn==='inn')return rhMenu(D.n,[[`Rent a bed until morning (${RH_CFG.innPrice} coins)`,()=>innBed(D.n)],['Buy supplies',()=>rhShop('inn')],['Refill waterskins',()=>{let n_=0;for(let i=0;i<40;i++){const s=INV[i];if(s&&skinN(s.id)>=0&&skinN(s.id)<SKINMAX){INV[i]={id:'waterskin'+SKINMAX,q:1};n_++}}P.water=20;msg(n_?'Your waterskins are filled and you drink your fill.':'You drink your fill.','#333');dirty()}],['Any news?',()=>innNews(n.k)]],'Need a bed?');
 if(D.fn==='quest')return sideTalk(n.k);
 if(D.fn==='alden')return aldenTalk()};
/* =================== settlement side quests (one at a time) =================== */
function sideTalk(k){const D=RHNPC[k],p=placeById(D.place),zid=p.zone;
 if(RH.side&&RH.side.giver===k){const s=RH.side,have=invCount(s.item);if(have>=s.n){invRemove(s.item,s.n);P.coins+=s.pay;addXP('hunting',s.xp,1);RH.side=null;rhSay(D.n,`You did it. Here — ${s.pay} coins, and our thanks.`);msg(`Side quest complete: +${s.pay} coins, +${s.xp} Hunting XP.`,'#060');rumourAfterSide(k);rhSave();dirty();return}
  return rhMenu(D.n,[[`About the job (${have}/${s.n})`,()=>rhSay(D.n,s.text)],['Give it up',()=>{RH.side=null;rhSay(D.n,'Fair enough.');rhSave()}]])}
 if(RH.side)return rhSay(D.n,`You've already promised help to ${RHNPC[RH.side.giver].n}. Come back after.`);
 const pool=Object.keys(ANIM).filter(q=>!ANIM[q].legend&&ANIM[q].z.includes(zid)&&ANIM[q].lv>=8);if(!pool.length)return rhSay(D.n,'Nothing needs doing right now.');
 const sp=pool[ri(0,pool.length-1)],A=ANIM[sp],n=A.rar>=5?1:ri(2,4),item=A.sig;const why={isla:`${A.n}s have been at the flock.`,toren:`My crews keep running into ${A.n.toLowerCase()}s near the timber routes.`,arvid:`I need ${A.n.toLowerCase()} for the boats and the stores before the ice closes in.`,lio:`The ferry folk want ${A.n.toLowerCase()} hides, and there's good coin in it.`,tavi:`${A.n}s have been coming too close to Greenfall.`,elian:`Ships pay well for ${A.n.toLowerCase()} — I can't leave the harbour to get them.`}[k]||'';
 const s={giver:k,sp,item,n,pay:Math.round(n*(IT[item].v*3.5+A.lv*7+60)),xp:Math.round(n*(A.lv*11+80)),text:`${why} Bring me ${n} × ${IT[item].n.toLowerCase()}. They're found around ${D.place?PLACES.find(q=>q.id===D.place).n:'here'}.`};
 rhMenu(D.n,[['Ask about work',()=>{RH.side=s;rhSay(D.n,s.text+` I'll pay ${s.pay} coins.`);note(`Side quest for ${D.n} (${p.n}): ${s.text}`,'side');rhSave()}],['Ask about the area',()=>rhSay(D.n,areaLore(k))]])}
function areaLore(k){return{isla:'The moors look gentle until the mist comes down. Keep to the marked trail.',toren:'North of here the forest gets old and quiet. The cold comes fast after dark.',arvid:'The fjords freeze from the edges in. If your raft goes down out there, the water will kill you before you reach shore.',lio:'The river\'s wide and slow here. Slow isn\'t the same as safe.',tavi:'Above Greenfall the forest goes up into the clouds. Lose the trail and you\'ll walk in circles.',elian:'You\'ll need a raft to reach most of the islands. Build it well.'}[k]||'Keep your fire going and your water full.'}
function rumourAfterSide(k){const map={isla:'longtooth',toren:'oldgrizzly',tavi:'blackcrown',elian:'rivercoil',lio:'rivercoil',arvid:'whitemaw'};const L=map[k];if(!L||RH.rumours[L])return;RH.rumours[L]=1;const s=legendSite(L);
 setTimeout(()=>rhSay(RHNPC[k].n,`One more thing. ${LEGENDS[L].tell} If you go looking — and I wouldn't — it's somewhere ${dirWord(s.x-placeById(LEGENDS[L].near).x,s.z-placeById(LEGENDS[L].near).z).replace('the Heartlands around Brackenford','close by')} of here.`),300);note(LEGENDS[L].tell+` (rumour from ${RHNPC[k].n})`,'rumour')}
function innNews(k){const lines=[];if(!RH.story.heardAlden&&(k==='signe'||k==='brynn'||k==='ruarc')){RH.story.heardAlden=1;lines.push('There\'s an old hunter living alone up past Frosthook\'s trail, at a hut called Three Fingers Lookout — Alden Rook. Knew your father, they say. He doesn\'t come down much.');note('Alden Rook — an old master hunter who knew your father — lives alone at Three Fingers Lookout, high on the trail in the Far North.','story')}
 if(k==='nessa')lines.push(RH.story.home?'The whole village came to the burial. Tomas would have hated the fuss.':'Folk say Tomas was lost in a blizzard up north. Alden Rook came back alone. He never said much.');
 if(!lines.length)lines.push(['Storms have been bad up north this season.','A trader came through saying the river\'s high.','Keep your snares away from the sheep or Isla will have words.'][ri(0,2)]);rhSay(RHNPC[k].n,lines.join(' '))}
/* =================== the main story: Tomas Hale, Alden Rook and the White Maw =================== */
function mawSite(){return legendSite('whitemaw')}
function remainsSite(){const s=mawSite();return s?{x:s.x+18,z:s.z-12}:null}
function aldenTalk(){const S=RH.story,A='Alden Rook',killed=RH.legends.whitemaw==='dead'||invCount('legend_whitemaw')||invCount('white_maw_pelt');
 if(S.home){rhSay(A,'You did right by him. The Far Reach is yours to walk now, Rangehand.');return}
 if(invCount('tomas_remains')&&!S.done){S.done=1;invAdd('alden_journal',1);rhSave();return rhSay(A,'You found him. ... Thank you. Take him home to Brackenford, where he belongs.',()=>rhSay(A,'And take this. Forty years of routes, weather and sign — every page I wrote out here. I can\'t think of anyone better to carry it. You\'re a Rangehand. A real one.',()=>{note('Alden gave you his field journal and called you a true Rangehand. Bring Tomas home to Brackenford — the church will see him buried.','story')}))}
 if(killed&&!S.told){S.told=1;S.met=1;rhSave();const intro=S.met?'':'You don\'t need to tell me what that is. I\'d know that claw anywhere. ';
  return rhSay(A,`${intro}So it\'s dead. ... Then I owe you the truth.`,()=>rhSay(A,'I told Brackenford your father was lost in the storm. That was a lie. The White Maw came into our camp in the blizzard. I was hurt badly. Tomas stood between it and me long enough for me to crawl away.',()=>rhSay(A,'I saw it kill him. I couldn\'t carry him — I could barely walk, and the bear stayed. I told myself I had no proof without a body. The truth is I was ashamed.',()=>rhSay(A,'He\'s still up there — a sheltered cleft just past where the bear made its den. Bring him home.',()=>{S.stage=3;note('Alden told you the truth: the White Maw killed Tomas while he protected Alden. His remains lie in a sheltered cleft near the bear\'s den, north-east of Three Fingers Lookout.','story')}))))}
 if(!S.met){S.met=1;rhSave();return rhSay(A,'Not many climb up here. ... You have his look. Tomas Hale\'s.',()=>rhSay(A,'I knew your father. We hunted together, years back. I don\'t talk about the last trip.',()=>rhSay(A,'Come back when you\'ve proved you can live out here. Then we\'ll talk.',()=>note('You met Alden Rook at Three Fingers Lookout. He knew Tomas, but won\'t talk about the last expedition yet.','story'))))}
 if(lv('hunting')>=60&&S.stage<2){S.stage=2;rhSave();return rhSay(A,'You\'ve been out in the far places and come back. That counts for more than people think.',()=>rhSay(A,'There\'s a bear in the glacier valleys north-east of here. Bigger than any bear has a right to be. They call it the White Maw. It\'s why your father never came home.',()=>rhSay(A,'If you go: take furs, food, fuel for a fire, and every arrow you own. Watch for prints the size of shields. And don\'t camp in the open.',()=>note('Alden told you about the White Maw — a huge polar bear in the glacier valleys north-east of Three Fingers Lookout. He says it is why Tomas never came home.','story'))))}
 rhSay(A,S.stage>=2?'The Maw\'s still out there, north-east, past the ice. Prepare properly.':'Keep working. Keep coming back. That\'s the whole trick.')}
function remainsSearch(){const S=RH.story;if(invCount('tomas_remains')||S.remains)return msg('There is nothing more here.');
 if(RH.legends.whitemaw!=='dead'&&MOBS.some(m=>m.alive&&m.k==='lg_whitemaw'&&Math.hypot(m.x-P.x,m.z-P.z)<60))return msg('Not with the bear this close.','#a00');
 S.remains=1;invAdd('tomas_remains',1);invAdd('tomas_journal',1);invAdd('keepsake',1);rhSave();dirty();
 rhSay('You','Under the overhang: a torn pack, a broken bow... and him. His journal is still in his coat. The little carved stag is still on his belt.',()=>note(RH.story.told?'You found your father\'s remains, his field journal and his carved keepsake. Take them to Alden, then home to Brackenford.':'In a sheltered cleft you found a man\'s remains, a journal signed Tomas Hale, and a carved keepsake. Alden Rook may know more.','story'))}
function churchBurial(){const S=RH.story;if(!invCount('tomas_remains'))return false;invRemove('tomas_remains',1);S.home=1;rhSave();dirty();
 rhSay('Brother at the church','We\'ll lay him to rest beside the old yew. The whole village will come. ... Welcome home, Tomas.',()=>note('You brought Tomas Hale home. He was buried in Brackenford. The story of the White Maw is over — the Far Reach is still out there.','story'));return true}
/* =================== journal (J) =================== */
function openJournal(){let el=$('#journal');if(!el){el=document.createElement('div');el.id='journal';document.body.appendChild(el);el.onclick=e=>{if(e.target===el||e.target.dataset.x)el.style.display='none'}}
 const sec=(t,b)=>`<h4>${t}</h4>${b||'<p class="mt">Nothing yet.</p>'}`;const c=RH.con,s=RH.side;
 const con=c?`<p><b>${EMP[c.emp].n}</b> — ${contractText(c)} <i>${invCount(c.item)}/${c.n} gathered · pay ${c.pay}</i></p>`:'';const side=s?`<p><b>${RHNPC[s.giver].n}</b> — ${s.text} <i>${invCount(s.item)}/${s.n}</i></p>`:'';
 const list=k=>RH.notes.filter(n=>n.kind===k).slice().reverse().map(n=>`<p>${esc(n.t)}</p>`).join('');
 const fav=Object.keys(EMP).filter(k=>k==='hettie'||RH.letters[k]).map(k=>`${EMP[k].n}: ${RH.fav[k]||0}`).join(' · ');
 el.innerHTML=`<div class="jb"><button data-x="1" aria-label="Close">✕</button><h3>Field journal</h3><div class="jcols"><div>${sec('Contract',con)}${sec('Side quest',side)}${sec('Business favour',fav?`<p>${fav}</p>`:'')}${sec('Story',list('story'))}</div><div>${sec('Rumours & legends',list('rumour'))}${sec('Notes',list('contract')+list('side')+list('note'))}<h4>Places</h4><p>${PLACES.filter(p=>p.id!=='perch'||RH.story.heardAlden).map(p=>`${p.n}: X ${p.x}, Z ${p.z}`).join('<br>')}</p></div></div></div>`;el.style.display='grid'}
/* =================== compass (top) & coordinates =================== */
function compassTarget(){if(RH.con){const A=ANIM[RH.con.sp],z=ZONES.find(q=>q.id===RH.con.zid);return{n:A.n+'s',x:0,z:z.c,broad:1}}if(RH.side){const p=placeById(RHNPC[RH.side.giver].place);return p&&{n:p.n,x:p.x,z:p.z}}
 if(RH.story.stage===3&&!RH.story.remains){const r=remainsSite();return r&&{n:'The cleft',x:r.x,z:r.z,broad:1}}if(RH.story.stage>=2&&RH.legends.whitemaw!=='dead'){const r=mawSite();return r&&{n:'The White Maw',x:r.x,z:r.z,broad:1}}
 if(invCount('tomas_remains'))return{n:'Brackenford',x:0,z:0};if(RH.story.heardAlden&&!RH.story.met){const p=placeById('perch');return{n:'Three Fingers Lookout',x:p.x,z:p.z}}return null}
let cmpSig='';function updCompass(){const el=$('#compass');if(!el)return;const h=((-P.yaw*180/Math.PI)%360+360)%360;const T=compassTarget();let mk='',lab='';
 if(T){const ang=(Math.atan2(T.x-P.x,-(T.z-P.z))*180/Math.PI+360)%360;let rel=((ang-h+540)%360)-180;const d=Math.hypot(T.x-P.x,T.z-P.z);const rng=d<150?'close':d<500?'a few hundred paces':d<1200?'about a kilometre':d<2500?'a long way':'very far';
  if(Math.abs(rel)<75)mk=`<i class="tg" style="left:${50+rel/1.5}%"></i>`;lab=`${T.n} · ${T.broad&&d<300?'somewhere around here':rng}`}
 const sig=Math.round(h)+mk+lab+Math.round(P.x)+Math.round(P.z);if(sig===cmpSig)return;cmpSig=sig;let ticks='';for(const[a,l]of[[0,'N'],[45,'NE'],[90,'E'],[135,'SE'],[180,'S'],[225,'SW'],[270,'W'],[315,'NW']]){const rel=((a-h+540)%360)-180;if(Math.abs(rel)<75)ticks+=`<span style="left:${50+rel/1.5}%" class="${l.length>1?'s':''}">${l}</span>`}
 el.innerHTML=`<div class="cb">${ticks}${mk}</div><small>${lab?esc(lab)+' · ':''}X ${Math.round(P.x)}  Z ${Math.round(P.z)}</small>`}
/* =================== death: lose everything, wake in Brackenford =================== */
die=function(){if(P.dead)return;P.dead=1;msg('You have died. Everything you carried is lost.','#c00');for(let i=0;i<40;i++)INV[i]=null;for(const k in EQ)EQ[k]=null;
 if(RH.con)RH.fav[RH.con.emp]=(RH.fav[RH.con.emp]||0)+RH_CFG.favourDeath;RH.deaths++;RH.toolbox=1;MOBS.forEach(m=>m.tgt=0);P.target=null;P.act=null;if(UI.fade)UI.fade(1);rhSave();
 setTimeout(()=>{P.x=.5;P.z=12.5;P.y=TH+1;P.vx=P.vy=P.vz=0;P.hp=lv('hitpoints');P.food=14;P.water=14;WX.warm=80;P.energy=100;P.dead=0;P.stun=0;if(UI.fade)UI.fade(0);msg('You wake up in Brackenford with nothing. Orin Bell at Bell\'s Bow & Tool will give you a replacement toolbox.','#800');dirty()},1300);dirty()};
function giveToolbox(){if(!RH.toolbox)return;RH.toolbox=0;for(const id of['hammer','bow','knife','bronze_axe','tinderbox','waterskin4','bread','bread'])invAdd(id,1);invAdd('arrow',25);invAdd('cl_wool_body',1);invAdd('cl_wool_feet',1);arrangeHotbar();rhSave();rhSay('Orin Bell','Hammer, bow, knife, axe, a few arrows and something warm. Try to bring this lot back next time.');dirty()}
/* =================== fixed hotbar: 1 hammer, 2 bow, 3 knife =================== */
const FIXED=['bow','hammer','axe','knife','tinderbox'];const NFIX=FIXED.length;
function arrangeHotbar(){FIXED.forEach((id,slot)=>{const j=INV.findIndex(s=>s&&s.id===id);if(j<0||j===slot)return;const t=INV[slot];INV[slot]=INV[j];INV[j]=t})}
/* =================== starter kit & /heal =================== */
function starterKit(force){if(RH.kit&&!force)return;RH.kit=1;const want={hammer:1,bow:1,knife:1,axe:1,tinderbox:1,waterskin4:2,game_cmeat:4,bread:3,arrow:60,arrow_fine:20,snare:3,needle:1,thread:10,logs:8};
 for(const id in want){if(!IT[id])continue;const have=invCount(id);if(have<want[id])invAdd(id,want[id]-have)}
 for(const[slot,id]of[['head','cl_wool_head'],['body','cl_wool_body'],['legs','cl_wool_legs'],['feet','cl_wool_feet']]){if(!EQ[slot]){invAdd(id,1);const i=INV.findIndex(s=>s&&s.id===id);if(i>=0)equip(i)}}
 arrangeHotbar();rhSave();dirty()}
function healAll(){P.hp=lv('hitpoints');P.food=20;P.water=20;WX.warm=100;P.energy=100;P.stun=0;for(const m of MOBS)if(m.tgt&&Math.hypot(m.x-P.x,m.z-P.z)<4)m.tgt=0;updBars();msg('You feel fully restored.','#060');dirty()}
function findAnimal(q){q=q.trim().toLowerCase().replace(/s$/,'');if(!q)return null;for(const k in ANIM)if(k===q)return k;for(const k in ANIM)if(ANIM[k].n.toLowerCase()===q)return k;for(const k in ANIM)if(ANIM[k].n.toLowerCase().includes(q)||k.includes(q))return k;return null}
function spawnAt(k,x,z,calm){const A=ANIM[k];if(A.aq){let ok=0;for(let i=0;i<160&&!ok;i++){const a=k==='whale'?Math.atan2(-Math.cos(P.yaw),-Math.sin(P.yaw))+(rnd()-.5)*1.4:rnd()*TAU,r=(k==='whale'?60:8)+i*1.5,wx=Math.round(P.x+Math.cos(a)*r),wz=Math.round(P.z+Math.sin(a)*r);const c=col(wx,wz);if(c.b===BIO.OC&&c.h<(c.cold||k==='whale'?SEA-8:SEA-2)){x=wx;z=wz;ok=1}}if(!ok)return null}
 const g=ecoHerd(k,1,Math.round(x),Math.round(z));if(!g)return null;g.state='graze';g.t=1e6;for(const m of g.mem){m.calm=calm?1:0;m.tgt=0;m.yaw=Math.atan2(-(P.x-m.x),-(P.z-m.z))}return g}
function spawnCmd(arg){if(arg==='all'){const ks=Object.keys(ANIM).filter(k=>!k.startsWith('lg_'));ks.forEach((k,i)=>{const a=i/ks.length*TAU,r=11+(i%3)*4;spawnAt(k,P.x+Math.cos(a)*r,P.z+Math.sin(a)*r,1)});msg(`Spawned ${ks.length} animals around you. They stay calm until you hurt them.`,'#060');return}
 const k=findAnimal(arg);if(!k){msg('Unknown animal. Try e.g. /spawn grizzly, /spawn jaguar, /spawn white maw, or /spawn all. Animals: '+Object.keys(ANIM).filter(q=>!q.startsWith('lg_')).join(', '),'#a40');return}
 const fx=P.x-Math.sin(P.yaw)*7,fz=P.z-Math.cos(P.yaw)*7;const g=spawnAt(k,fx,fz,1);msg(g?`A ${ANIM[k].n.toLowerCase()} appears in front of you. It stays calm until you hurt it.`:'Couldn\'t spawn that here.',g?'#060':'#a40')}
function runCommand(t){const raw=t.trim(),c=raw.toLowerCase();if(c==='/heal')return healAll();if(c==='/home'){P.raft=null;P.fly=0;P.x=.5;P.z=12.5;P.y=TH+1;P.vx=P.vy=P.vz=0;msg('You are back in Brackenford.','#060');return}if(c.startsWith('/teleport')||c.startsWith('/tp'))return teleportCmd(c.replace(/^\/(teleport|tp)/,'').trim());if(c.startsWith('/spawn storm'))return runCommand('/storm '+(c.slice(12).trim()||'1'));if(c.startsWith('/spawn clear'))return runCommand('/storm 0');if(c.startsWith('/spawn'))return spawnCmd(c.slice(6).trim());if(c.startsWith('/storm')){const n=parseInt(c.slice(6))||0;const cur=WX.per[0];if(n<=0){cur.c='clear';cur.lv=0;msg('Skies cleared (test).','#060');return}cur.c='storm';cur.lv=Math.min(5,n);WX.k=Math.max(.3,Math.min(.6,WX.k||.4));msg(`Level ${cur.lv} storm (test). /storm 0 to clear.`,'#060');return}if(c==='/kit')return starterKit(1);if(c==='/pos')return msg(`X ${Math.round(P.x)}, Y ${Math.round(P.y)}, Z ${Math.round(P.z)} — ${zoneNow().n}`);msg('Commands: /heal, /home, /spawn <animal|all>, /kit, /journal, /pos','#555')}
/* =================== world interactions (hover targets & options) =================== */
function remainsObj(){const r=remainsSite();if(!r)return null;if(!r.y)r.y=floorAt(r.x,r.z,300);return r}
function extraCand(cand){const near=(o,R)=>Math.abs(o.x-P.x)<R&&Math.abs(o.z-P.z)<R;
 for(const c of RH.clues)if(near(c,8)){const s=c.type==='camp'?1:.45;cand.push({e:c,type:'clue',b:{x0:c.x-s,x1:c.x+s,y0:c.y-.1,y1:c.y+(c.type==='claw'?1:.35),z0:c.z-s,z1:c.z+s}})}
 for(const t of RH.traps)if(near(t,8))cand.push({e:t,type:'trap',b:{x0:t.x-.4,x1:t.x+.4,y0:t.y,y1:t.y+.5,z0:t.z-.4,z1:t.z+.4}});
 const r=remainsObj();if(r&&near(r,10)&&!RH.story.remains)cand.push({e:r,type:'remains',b:{x0:r.x-.8,x1:r.x+.8,y0:r.y,y1:r.y+.8,z0:r.z-.8,z1:r.z+.8}});
 const pcx=Math.floor(P.x/CH),pcz=Math.floor(P.z/CH);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=CHUNKS.get(ck(pcx+dx,pcz+dz));if(!c||!c.objs)continue;for(const o of c.objs)if(o.t==='well'&&near(o,6))cand.push({e:o,type:'well',b:{x0:o.x-.7,x1:o.x+.7,y0:o.y,y1:o.y+1.4,z0:o.z-.7,z1:o.z+.7}})}}
const EXTRA_OPTS={
 clue:tg=>[{a:'Study',t:CLUEK[tg.e.type]||'Animal sign',tc:'#c8a060',fn:()=>examineClue(tg.e)}],
 trap:tg=>[{a:'Check',t:'Snare',tc:'#0ff',fn:()=>checkTrap(tg.e)},{a:'Pick up',t:'Snare',tc:'#0ff',fn:()=>{const i=RH.traps.indexOf(tg.e);if(i>=0){RH.traps.splice(i,1);invAdd('snare',1);rhSave();dirty()}}}],
 remains:tg=>[{a:'Search',t:'Sheltered cleft',tc:'#c8a060',fn:remainsSearch}],
 well:tg=>[{a:'Drink',t:'Well',tc:'#0ff',fn:()=>{P.water=20;updBars();msg('Cold, clean well water.','#333')}},{a:'Fill waterskins',t:'Well',tc:'#0ff',fn:()=>fillSkins({x:tg.e.x,z:tg.e.z,well:1})}]};
function blockExtra(o,b,T_){if(false)o.unshift({a:'Gather',t:b===ICE?'Clear ice':'Snow',tc:'#0ff',fn:()=>{invAdd('snow',1);msg(b===ICE?'You chip off some clear ice.':'You pack a handful of clean snow.','#333');dirty()}})}
function nearFire(r=3.5){const px=Math.floor(P.x),pz=Math.floor(P.z),py=Math.floor(P.y);for(let y=py-1;y<=py+1;y++)for(let z=pz-4;z<=pz+4;z++)for(let x=px-4;x<=px+4;x++)if(getB(x,y,z)===FIRE&&Math.hypot(x+.5-P.x,z+.5-P.z)<r)return true;return false}
function rhInvOps(s,i,op){const id=s.id;if(id==='tinderbox'){op('Build Fire Anywhere',()=>{const l=pitLogs();if(!l)return msg('You need logs to build a fire.');lightFire(l)});return}
 if(id.endsWith('logs')){if(invCount('knife')){op('Whittle 15 arrows',()=>{invRemove(id,1);invAdd('arrow',15);addXP('crafting',8);msg('You whittle a bundle of 15 arrows.','#333');dirty()});op('Carve a snare',()=>{invRemove(id,1);invAdd('snare',1);addXP('crafting',10);msg('You carve and knot a snare.','#333');dirty()})}else op('Whittle arrows',()=>msg('You need a knife to whittle arrows.'))}
 if(id==='snare')op('Set snare',()=>setTrap(i));
 if(id==='snow')op('Boil over fire',()=>{if(!nearFire())return msg('You need to be next to a fire.');const n=invCount('snow');let filled=0;for(let j=0;j<40&&filled<n;j++){const q=INV[j];if(q&&skinN(q.id)>=0&&skinN(q.id)<SKINMAX){const k=skinN(q.id),add=Math.min(SKINMAX-k,n-filled);INV[j]={id:'waterskin'+(k+add),q:1};filled+=add}}if(!filled){P.water=Math.min(20,(P.water??20)+n*2);invRemove('snow',n);msg('You melt the snow and drink it warm.','#333')}else{invRemove('snow',filled);msg('You melt snow over the fire and fill your waterskin.','#333')}addXP('survival',4*Math.max(1,filled));updBars();dirty()});
 if(MEATV[id])op('Cook on fire',()=>{if(!nearFire())return msg('Light a fire first and stand next to it.');const n=invCount(id);invRemove(id,n);invAdd(MEATV[id],n);addXP('survival',6*n);msg(n>1?`You cook ${n} pieces of meat.`:'You cook the meat.','#333');dirty()});
 if(id==='tomas_journal')op('Read',()=>rhSay('Tomas Hale (journal)','"Third day past the Perch. Tracks the size of shields, heading for the glacier. Alden says we turn back at the first storm. I think he\'s right. I miss home. Tell them I tried."'));
 if(id==='alden_journal')op('Read',()=>rhSay('Alden Rook (journal)','Page after page of routes, river crossings, storm signs, and animal sign. On the first page: "For whoever carries this next — come back."'))}
/* drinking: only flowing water (rivers, streams, waterfalls); lakes and sea are not safe */
const _drinkWater=drinkWater;
drinkWater=function(hit){const c=col(Math.floor(hit.x),Math.floor(hit.z));if(!c.flow&&!hit.well){msg(c.b===BIO.OC||c.b===BIO.BE?'Seawater would only make you thirstier.':'This water is still and murky. Drink from flowing water — a river, stream or waterfall.','#a40');return}return _drinkWater(Object.assign({},hit,{x:hit.x,z:hit.z}))};
const _fillSkins=fillSkins;fillSkins=function(hit){if(!hit.well){const c=col(Math.floor(hit.x),Math.floor(hit.z));if(!c.flow){msg('That water isn\'t fit to drink. Fill up at a river, stream or waterfall.','#a40');return}}return _fillSkins({x:hit.x,z:hit.z})};
/* priest buries Tomas */
const _npcAct2=npcAct;npcAct=function(n,op){if(n.k==='priest'&&op==='Talk-to'&&invCount('tomas_remains')){if(dist2(n,P)>4.5)return msg('You need to get closer.');return churchBurial()}return _npcAct2(n,op)};
/* =================== aquatic animals =================== */
function aqFrame(m,dt){const d=Math.hypot(P.x-m.x,P.z-m.z);if(d>140)return;m.ph=(m.ph||0)+dt*3;m.spd=1;if(!m.wp||Math.hypot(m.wp.x-m.x,m.wp.z-m.z)<3||m.fleeT>performance.now()&&!m.fl){m.fl=m.fleeT>performance.now();for(let i=0;i<8;i++){const a=m.fl?Math.atan2(m.z-P.z,m.x-P.x)+(rnd()-.5):rnd()*TAU,r=(m.k==='whale'?40:10)+rnd()*20,x=m.x+Math.cos(a)*r,z=m.z+Math.sin(a)*r;const c=col(Math.round(x),Math.round(z));if(c.b===BIO.OC&&c.h<(m.k==='whale'?SEA-9:SEA-2)){m.wp={x,z};break}}}
 if(m.wp){const dx=m.wp.x-m.x,dz=m.wp.z-m.z,L=Math.hypot(dx,dz)||1,sp=(m.fl?3:1.3)*dt;m.x+=dx/L*sp;m.z+=dz/L*sp;const ty=Math.atan2(-dx,-dz);let dy=((ty-m.yaw+Math.PI*3)%TAU)-Math.PI;m.yaw+=dy*Math.min(1,dt*1.5)}m.y=SEA-.6+Math.sin(performance.now()/1400+m.x)*.15}
/* =================== per-tick (0.6 s) =================== */
let RHT=0;function rhTick(){RHT++;const now=performance.now();
 if(RHT%3===0)clueTick();arrowPickup();
 for(const m of MOBS){if(!m.alive)continue;const A=ANIM[m.k];if(A&&A.tm==='flee'&&m.tgt){m.tgt=0;m.fleeT=now+9000}if(m.poison>0){m.poison--;m.hp-=1;splat(m,1);if(m.hp<=0){killM(m)}}}
 /* weight */if(!RH_CFG.weightOn){P.wt=0;P.wtSlow=1}else{const w=carried();P.wt=w;P.wtSlow=w>RH_CFG.weightLimit?Math.max(.35,RH_CFG.overweightSlow-(w-RH_CFG.weightLimit)*.01):1;if(w>RH_CFG.weightLimit&&RHT%40===0)msg(`You're carrying too much (${Math.round(w)} kg). You'll move slowly.`,'#a40');}
 if(RHT%5===0)arrangeHotbar();if(RHT%50===0)rhSave()}
/* =================== per-frame: arrows, signs, traps =================== */
let RHF=0;function rhFrame(now){const dt=Math.min(.05,RHF?(now-RHF)/1000:.016);RHF=now;arrowStep(dt);updCompass();
 for(const a of ARROWS){X.reset();X.t(a.x,a.y,a.z);X.r(1,Math.atan2(a.vx,a.vz));X.r(0,-Math.atan2(a.vy,Math.hypot(a.vx,a.vz)));box(-.015,-.015,-.4,.015,.015,.4,cc('#8a6a40'));box(-.04,-.005,-.42,.04,.005,-.3,cc('#e8e0d0'))}
 for(const g of RH.arrowsG){if(Math.abs(g.x-P.x)>40||Math.abs(g.z-P.z)>40)continue;X.reset();X.t(g.x,g.y,g.z);X.r(1,g.yaw);X.r(0,-g.pitch);box(-.015,-.015,-.5,.015,.015,.1,cc('#8a6a40'));box(-.04,-.005,-.5,.04,.005,-.38,cc('#e8e0d0'))}
 for(const c of RH.clues){if(Math.abs(c.x-P.x)>36||Math.abs(c.z-P.z)>36)continue;drawClue(c)}
 for(const t of RH.traps){if(Math.abs(t.x-P.x)>40||Math.abs(t.z-P.z)>40)continue;drawTrap(t,now)}for(const l of LURES){if(Math.abs(l.x-P.x)>40||Math.abs(l.z-P.z)>40)continue;drawLure(l)}
 const r=remainsObj();if(r&&!RH.story.remains&&Math.hypot(r.x-P.x,r.z-P.z)<50){X.reset();X.t(r.x,r.y,r.z);box(-.6,0,-.3,.4,.35,.4,cc('#4a3a2a'));box(-.2,.02,.3,.6,.12,.5,cc('#e0d8c8'));box(.3,0,-.6,.38,.05,.5,cc('#6a4a2a'))}}
function drawClue(c){X.reset();X.t(c.x,c.y+.02,c.z);X.r(1,c.yaw);const A=ANIM[c.sp]||{},big=c.type==='bigprint'||c.legend?1.8:A.base==='bear'||A.base==='polar'||A.base==='moose'?1.25:A.mdl==='cat'?1:A.base==='wolf'?.8:.6;const D=cc('#2e261e'),S=c.y>SEA+40||col(Math.floor(c.x),Math.floor(c.z)).cold?cc('#8a96a4'):D;
 if(c.type==='print'||c.type==='bigprint'){for(const[sx,sz]of[[-.18,-.25],[.18,.25],[-.18,.75],[.18,1.25]]){const w=.09*big,l=.13*big;box(sx*big-w,0,sz*big-l,sx*big+w,.015,sz*big+l,S)}}
 else if(c.type==='scat'){for(let i=0;i<3;i++)box(-.07+i*.06,0,-.05+i*.03,-.01+i*.06,.06,.03+i*.03,cc('#4a3420'))}
 else if(c.type==='claw'){box(-.15,0,-.15,.15,1.1,.15,cc('#5a4030'));for(let i=0;i<3;i++)box(-.16,.55+i*.08,-.06+i*.05,.16,.57+i*.08,-.04+i*.05,cc('#d8c8a8'))}
 else if(c.type==='bones'){box(-.3,0,-.02,.3,.04,.02,cc('#e8e0d0'));box(-.02,0,-.25,.02,.04,.25,cc('#e8e0d0'));box(.1,0,.1,.28,.05,.16,cc('#d88a6a'))}
 else if(c.type==='plants'){for(let i=0;i<5;i++){X.push();X.r(1,i*.6);box(-.02,0,0,.02,.02,.5,cc('#8a8a3a'));X.pop()}}
 else if(c.type==='camp'){box(-1,0,-.6,1,.12,.6,cc('#6a5a3e'));X.push();X.r(2,.9);box(-.05,0,-.6,1.2,.06,.6,cc('#8a7a5a'));X.pop();box(.6,0,.4,.9,.25,.7,cc('#3a2a1e'));box(-.8,0,.5,-.2,.06,.56,cc('#d8d0c0'))}}
/* =================== HUD: tasks, compass, command box, keys =================== */
function rhTasks(tl){if(RH.con){const c=RH.con;tl.push(`<div class="t"><img src="${iconURL('skull','#d8d0c0')}" alt=""><span><b>${esc(EMP[c.emp].n)}:</b> ${esc(IT[c.item].n)} ${Math.min(invCount(c.item),c.n)}/${c.n} <small>${esc(zoneDir(c.zid))}</small></span></div>`)}
 if(RH.side){const s=RH.side;tl.push(`<div class="t"><img src="${iconURL('scroll','#e8d8a8')}" alt=""><span><b>${esc(RHNPC[s.giver].n)}:</b> ${esc(IT[s.item].n)} ${Math.min(invCount(s.item),s.n)}/${s.n}</span></div>`)}}
function openCmd(prefill){let el=$('#cmd');if(!el){el=document.createElement('input');el.id='cmd';el.placeholder='Type a command, e.g. /heal';el.autocomplete='off';document.body.appendChild(el);
  el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const v=el.value;el.style.display='none';el.blur();if(v.trim())runCommand(v.startsWith('/')?v:'/'+v)}else if(e.key==='Escape'){el.style.display='none';el.blur()}})}
 el.value=prefill||'/';el.style.display='block';if(document.pointerLockElement)document.exitPointerLock();setTimeout(()=>{el.focus();el.setSelectionRange(el.value.length,el.value.length)},10)}
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;
 if(e.key==='/'){e.preventDefault();e.stopImmediatePropagation();openCmd('/')}

 },true);
/* =================== boot =================== */
(function rhBoot(){const L=$('#load');if(!L||L.style.display!=='none'||!NPCS.length){setTimeout(rhBoot,300);return}spawnRhNpcs();starterKit();arrangeHotbar();RH.kit=1;rhSave();
 if(!RH.welcomed){RH.welcomed=1;setTimeout(()=>{note('You grew up in Brackenford. Your father, Tomas Hale, was a trusted hunter who went missing in the Far North with Alden Rook. The village says he was lost in a blizzard.','story');msg('Hettie Marlow at Marlow\'s Smokehouse has work for a Rangehand. J opens your journal, / opens commands.','#6a4a2a')},1500)}})();
/* =================== SHELTERS (hammer: preview, R to rotate, click to build) =================== */
/* three designs; better wood lasts longer. Values are provisional (see RH_CFG). */
SHELT.length=0;SHELT.push({n:'Lean-to',lvl:1,cost:10,heat:4,wb:.6,rain:.75,safe:.25,kind:0,log:'logs'},{n:'Bivouac',lvl:25,cost:20,heat:8,wb:.82,rain:.92,safe:.7,kind:1,log:'logs'},{n:'Log cabin',lvl:50,cost:30,heat:14,wb:.96,rain:1,safe:1,kind:2,log:'logs'});
const WOOD={logs:150,mature_logs:240,hardwood_logs:380};const WOODOLD={oak_logs:'mature_logs',willow_logs:'mature_logs',maple_logs:'mature_logs',yew_logs:'hardwood_logs',magic_logs:'hardwood_logs'};
for(const s of SHELTERS){if(WOODOLD[s.wood]){s.wood=WOODOLD[s.wood];s.max=WOOD[s.wood];s.dur=Math.min(s.dur,s.max)}if(s.wood==null){s.wood=['logs','oak_logs','willow_logs','maple_logs','yew_logs','magic_logs'][s.tier]||'logs';s.tier=Math.min(2,s.tier>=3?2:s.tier>=2?1:0);s.max=WOOD[s.wood];s.dur=s.max}}
const bestTier=()=>{let t=0;SHELT.forEach((s,i)=>{if(lv('building')>=s.lvl)t=i});return t};
const upCost=(from,to)=>RH_CFG.shelterUpgradeCost==='full'?SHELT[to].cost:SHELT[to].cost-SHELT[from].cost;
function woodFor(cost){let best=null;for(const w in WOOD)if(invCount(w)>=cost&&(!best||WOOD[w]>WOOD[best]))best=w;return best}
const BUILD={rot:0,ghost:null,on:0};const GHOST={buf:new Float32Array(9*90000),n:0,bad:0};
const holdingHammer=()=>{const s=INV[SEL];return s&&s.id==='hammer'};
shelterAt=function(x,z){for(const p of PLACES)if(p.x!=null&&Math.abs(p.x-x)<18&&Math.abs(p.z-z)<18)return{tier:p.small?2:1,prog:1,label:'In '+p.n,virt:1};
 for(const m of MINOR)if((m.kind==='homestead'||(m.kind==='waymark'&&!m.ruined))&&Math.abs(m.x+.5-x)<2.6&&Math.abs(m.z+.5-z)<2.6)return{tier:2,prog:1,label:m.kind==='waymark'?'In a Waymark hut':'Indoors at '+m.n,virt:1};
 let best=null;for(const s of SHELTERS){if(s.prog<1)continue;const d=Math.hypot(s.x-x,s.z-z);if(d<(s.tier===2?1.9:1.6)&&(!best||d<best.d))best={s,d}}return best&&best.s};
function ghostCalc(){const t=0,T=SHELT[t];/* every shelter starts as a lean-to; upgrade it afterwards */const fx=P.x-Math.sin(P.yaw)*4.2,fz=P.z-Math.cos(P.yaw)*4.2;let why='',ok=true;
 const c=col(Math.floor(fx),Math.floor(fz));if(c.zone==='town'||Math.max(Math.abs(fx),Math.abs(fz))<66){ok=false;why='not inside town'}
 let lo=1e9,hi=-1e9;for(let dz=-1.6;dz<=1.61;dz+=.8)for(let dx=-1.6;dx<=1.61;dx+=.8){const h=terrH(fx+dx,fz+dz);if(isNaN(h)){ok=false;why='too far';break}lo=Math.min(lo,h);hi=Math.max(hi,h)}
 if(ok&&lo<SEA+.2){ok=false;why='too wet'}if(ok&&hi-lo>1.5){ok=false;why='too steep here'}if(ok)for(const s of SHELTERS)if(Math.hypot(s.x-fx,s.z-fz)<4.5){ok=false;why='too close to another shelter';break}
 const wood=woodFor(T.cost);if(ok&&!wood){ok=false;why=`needs ${T.cost} logs of one kind`}
 return{x:fx,z:fz,y:isFinite(lo)?(lo+hi)/2:P.y,dir:BUILD.rot*Math.PI/2+Math.round(P.yaw/(Math.PI/2))*Math.PI/2+Math.PI,tier:t,ok,why,wood}}
function startBuild(g){const T=SHELT[g.tier];const s={x:g.x,y:g.y,z:g.z,dir:g.dir,tier:g.tier,wood:g.wood,max:WOOD[g.wood],dur:WOOD[g.wood],prog:0,mine:1};SHELTERS.push(s);
 P.act={k:'camp',sh:s,log:g.wood,step:0,steps:T.cost,timer:2,ox:P.x,oz:P.z,spot:{x:s.x,z:s.z}};msg(`You start building a ${T.n.toLowerCase()} from ${IT[g.wood].n.toLowerCase()}.`,'#333')}
campStep=function(a){const s=a.sh;if(!invCount(a.log)){msg('You\'ve run out of logs. The frame stands half-built — come back with more.');return stopAct()}
 a.timer=2;invRemove(a.log,1);a.step++;const from=a.from||0;s.prog=a.up?1:a.step/a.steps;if(a.up)s.upProg=a.step/a.steps;P.swing=performance.now();snd('chop');addXP('building',6+s.tier*4);
 for(let i=0;i<4;i++)part(s.x+(rnd()-.5)*2,s.y+.5,s.z+(rnd()-.5)*2,(rnd()-.5)*.03,.04,(rnd()-.5)*.03,'#8a6a40',30,.06,1,.002);
 if(a.step>=a.steps){if(a.up){s.tier=a.to;delete s.upProg}s.prog=1;s.dur=s.max;saveShelters();msg(`Your ${SHELT[s.tier].n.toLowerCase()} is finished.`,'#060');addXP('building',30+s.tier*40);stopAct()}dirty()};
function upgradeShelter(s){const to=s.tier+1;if(to>=SHELT.length)return msg('This is already a full log cabin.');if(lv('building')<SHELT[to].lvl)return msg(`You need Building level ${SHELT[to].lvl} to upgrade this to a ${SHELT[to].n.toLowerCase()}.`);const n=upCost(s.tier,to);if(invCount(s.wood)<n)return msg(`Upgrading needs ${n} ${IT[s.wood].n.toLowerCase()} (the same wood as the shelter).`);
 P.act={k:'camp',sh:s,log:s.wood,step:0,steps:n,timer:2,ox:P.x,oz:P.z,spot:{x:s.x,z:s.z},up:1,to};msg(`You start upgrading to a ${SHELT[to].n.toLowerCase()}.`,'#333')}
function repairShelter(s){if(!invCount(s.wood))return msg(`Repairs need ${IT[s.wood].n.toLowerCase()} — the same wood it was built from.`);if(s.dur>=s.max)return msg('It\'s in good repair.');invRemove(s.wood,1);s.dur=Math.min(s.max,s.dur+50);P.swing=performance.now();snd('chop');addXP('building',8);saveShelters();msg(`You patch up the shelter (${Math.round(s.dur)}/${s.max}).`,'#333');dirty()}
function sleepIn(s){const T=SHELT[s.tier],z=zoneNow().id,danger=[1,2,6,7].includes(z)?1:z===3||z===5?.4:.1;P.x=s.x;P.z=s.z;
 if(rnd()<(1-T.safe)*.22*danger){skipToMorning('Something tears at the shelter in the night — you wake with a start!');setTimeout(()=>{const pool=Object.keys(ANIM).filter(k=>ANIM[k].tm==='aggr'&&ANIM[k].z.includes(z)&&!ANIM[k].legend&&!ANIM[k].aq);if(pool.length){const g=ecoHerd(pool[ri(0,pool.length-1)],1,Math.round(P.x+4),Math.round(P.z+4));if(g)g.mem.forEach(m=>m.tgt=1)}s.dur=Math.max(1,s.dur-40);hurtP(ri(2,6),'an animal broke into your shelter')},1100);return}
 skipToMorning(`You sleep in your ${T.n.toLowerCase()} and wake at first light.`);addXP('survival',30)}
/* hover & options for shelters */
const _extraCand=extraCand;extraCand=function(cand){_extraCand(cand);for(const s of SHELTERS)if(Math.abs(s.x-P.x)<9&&Math.abs(s.z-P.z)<9){if(s.prog<1||Math.hypot(P.x-s.x,P.z-s.z)>1.75)cand.push({e:s,type:'shelter',b:{x0:s.x-1.5,x1:s.x+1.5,y0:s.y+(s.prog>=1?1.05:0),y1:s.y+2.2,z0:s.z-1.5,z1:s.z+1.5}});if(s.prog>=1){const m=matPos(s);/* the bedding stays clickable even where the ground has crept up over it on a slope */const gy_=terrH(m.x,m.z);cand.push({e:s,type:'mat',b:{x0:m.x-m.r,x1:m.x+m.r,y0:s.y-.05,y1:Math.max(s.y+.18,(isNaN(gy_)?s.y:gy_)+.35),z0:m.z-m.r,z1:m.z+m.r}})}};for(const r of RAFTS)if(Math.abs(r.x-P.x)<9&&Math.abs(r.z-P.z)<9&&r!==P.raft)cand.push({e:r,type:'raft',b:{x0:r.x-1.2,x1:r.x+1.2,y0:SEA-.2,y1:SEA+.6,z0:r.z-1.2,z1:r.z+1.2}})};
EXTRA_OPTS.shelter=tg=>{const s=tg.e,T=SHELT[s.tier],o=[];const nm=`${T.n} (${Math.round(s.dur)}/${s.max})`;if(s.prog<1){o.push({a:'Continue building',t:nm,tc:'#0ff',fn:()=>{P.act={k:'camp',sh:s,log:s.wood,step:Math.round(s.prog*T.cost),steps:T.cost,timer:2,ox:P.x,oz:P.z,spot:{x:s.x,z:s.z}}}});return o}
 if(invCount(s.wood)&&s.dur<s.max-5)o.push({a:'Repair',t:nm,tc:'#0ff',fn:()=>repairShelter(s)});if(s.tier<SHELT.length-1)o.push({a:`Upgrade to ${SHELT[s.tier+1].n.toLowerCase()} (${upCost(s.tier,s.tier+1)} ${IT[s.wood].n.toLowerCase()})`,t:nm,tc:'#0ff',fn:()=>upgradeShelter(s)});
 o.push({a:'Rest here',t:nm,tc:'#0ff',fn:()=>{P.x=s.x;P.z=s.z;P.sit=true;msg('You settle in out of the wind.','#333')}});return o};
/* storms and location wear shelters down; plains are gentle, the far north and far south are brutal */
function shelterWear(){const z=zoneNow().id;const per=WX.cond==='storm'||WX.cond==='blizzard'?((WX.lv||1)+1)*.75:WX.cond==='rain'||WX.cond==='snow'?1.4:1;
 for(let i=SHELTERS.length-1;i>=0;i--){const s=SHELTERS[i];if(s.prog<1)continue;const sz=zoneOf(Math.floor(s.x),Math.floor(s.z)).id;const base={1:6,2:4,3:2,4:.8,5:2,6:4,7:5}[sz]||2;const near=Math.hypot(s.x-P.x,s.z-P.z)<400;
  const eK=Math.min(25,Math.exp(Math.max(0,s.y-SEA-12)/38));s.eK=eK;/* a fire kept lit beside a shelter keeps it dry and holds it together */const fk=RESP.some(r=>r.fire&&Math.hypot(r.x+.5-s.x,r.z+.5-s.z)<5)?.6:1;s.dur-=base/125*(near?per:1)*eK*fk;if(s.dur<=0){SHELTERS.splice(i,1);saveShelters();if(near)msg(`Your ${SHELT[s.tier].n.toLowerCase()} has collapsed. It can't be repaired — you'll have to build a new one.`,'#a00')}}
 /* rain and snow burn fires down faster */if(WX.cond!=='clear'&&WX.cond!=='cloudy'&&WX.cond!=='fog')for(const r of RESP)if(r.fire)r.t-=(WX.cond==='storm'||WX.cond==='blizzard'?(WX.lv||1):.6)}
const FIRET={logs:300,mature_logs:480,hardwood_logs:720};function fireTicks(log){return FIRET[log]||300}
/* =================== RAFTS (hammer at the shore) =================== */
const RAFT=[{n:'Log raft',lvl:1,cost:12,storm:2},{n:'Lashed raft',lvl:30,cost:20,storm:3},{n:'Sea-going boat',lvl:60,cost:30,storm:5}];/* only the sea-going boat can reach deep open water (whale grounds) *//* costs provisional */
let RAFTS=[];try{RAFTS=JSON.parse(localStorage.getItem('rh_rafts')||'[]')}catch(e){RAFTS=[]}
const saveRafts=()=>{try{localStorage.setItem('rh_rafts',JSON.stringify(RAFTS.map(r=>({x:r.x,z:r.z,yaw:r.yaw,tier:r.tier,wood:r.wood,dur:r.dur,max:r.max}))))}catch(e){}};
const isWaterCol=(x,z)=>{const c=col(Math.floor(x),Math.floor(z));return c.h<SEA-.5};
function raftGhost(){const fx=P.x-Math.sin(P.yaw)*3,fz=P.z-Math.cos(P.yaw)*3;if(!isWaterCol(fx,fz))return null;let t=0;RAFT.forEach((r,i)=>{if(lv('building')>=r.lvl)t=i});const wood=woodFor(RAFT[t].cost);return{x:fx,z:fz,tier:t,wood,ok:!!wood&&Math.hypot(fx-P.x,fz-P.z)<4,why:wood?'':`needs ${RAFT[t].cost} logs of one kind`}}
function buildRaft(g){const R=RAFT[g.tier];invRemove(g.wood,R.cost);const r={x:g.x,z:g.z,yaw:P.yaw,tier:g.tier,wood:g.wood,max:WOOD[g.wood],dur:WOOD[g.wood]};RAFTS.push(r);saveRafts();addXP('building',40+g.tier*40);addXP('crafting',20);snd('chop');msg(`You lash together a ${R.n.toLowerCase()}. Click it to board.`,'#060');dirty()}
EXTRA_OPTS.raft=tg=>{const r=tg.e,R=RAFT[r.tier];const nm=`${R.n} (${Math.round(r.dur)}/${r.max})`;const o=[{a:'Board',t:nm,tc:'#0ff',fn:()=>{P.raft=r;P.sit=false;msg('You push off. W/S to paddle, A/D to turn, F to step off near land.','#333')}}];if(invCount(r.wood)&&r.dur<r.max)o.push({a:'Repair',t:nm,tc:'#0ff',fn:()=>{invRemove(r.wood,1);r.dur=Math.min(r.max,r.dur+50);saveRafts();msg('You re-lash the raft.','#333');dirty()}});return o};
function raftFrame(dt){const r=P.raft;if(!r)return;if(P.dead){P.raft=null;return}const f=(KEYS.w||KEYS.arrowup?1:0)-(KEYS.s||KEYS.arrowdown?1:0),tn=(KEYS.a||KEYS.arrowleft?1:0)-(KEYS.d||KEYS.arrowright?1:0);r.yaw+=tn*dt*1.3;const sp=f*(2.6+r.tier*.7)*dt;
 const nx=r.x-Math.sin(r.yaw)*sp,nz=r.z-Math.cos(r.yaw)*sp;if(isWaterCol(nx,nz)){/* open deep sea needs the top-tier boat */const c=col(Math.round(nx),Math.round(nz));const deep=c.b===BIO.OC&&c.h<SEA-8;if(deep&&r.tier<2){if(performance.now()-(r.dm||0)>4000){r.dm=performance.now();msg(`The swell is too heavy for a ${RAFT[r.tier].n.toLowerCase()}. You need a ${RAFT[2].n.toLowerCase()} for the open sea.`,'#a40')}}else{r.x=nx;r.z=nz}}
 P.x=r.x;P.z=r.z;P.y=SEA+.35;P.vx=P.vy=P.vz=0;
 const lvS=WX.cond==='storm'||WX.cond==='blizzard'?(WX.lv||1):0;r.dur-=dt*(.05+(lvS>RAFT[r.tier].storm?lvS*1.2:lvS*.25));
 if(r.dur<=0){RAFTS.splice(RAFTS.indexOf(r),1);P.raft=null;saveRafts();msg('Your raft breaks apart and sinks!','#a00');if(zoneNow().id<=2){hurtP(ri(4,9),'freezing water');WX.warm=Math.max(0,WX.warm-45);msg('The freezing water knocks the breath out of you.','#a00')}}}
function leaveRaft(){const r=P.raft;if(!r)return;for(let i=0;i<24;i++){const a=i/24*TAU;for(const d of[1.6,2.4,3.2]){const x=r.x+Math.cos(a)*d,z=r.z+Math.sin(a)*d;if(!isWaterCol(x,z)){P.raft=null;P.x=x;P.z=z;P.y=floorAt(x,z,SEA+20)+.05;saveRafts();msg('You step ashore.','#333');return}}}msg('You need to be next to land to get off.')}
addEventListener('keydown',e=>{const tg=e.target;if(tg&&tg.tagName==='INPUT')return;if((e.key==='r'||e.key==='R')&&holdingHammer()&&BUILD.on&&!e.repeat){BUILD.rot=(BUILD.rot+1)%4;e.stopImmediatePropagation()}if((e.key==='f'||e.key==='F')&&P.raft){leaveRaft();e.stopImmediatePropagation()}},true);
/* hammer: click to place the previewed shelter or raft (unless you're pointing at something else) */
addEventListener('mousedown',e=>{if(!holdingHammer()||!document.pointerLockElement||P.act||PAUSED||INVOPEN||MOD||CTX)return;if(e.button===2&&BUILD.on){BUILD.on=0;e.stopImmediatePropagation();e.preventDefault();return}if(e.button!==0)return;const tg=target();if(tg&&tg.type!=='block'&&tg.type!=='water')return;
 /* first click with the hammer shows the preview; the next click builds; right-click cancels */if(!BUILD.on){BUILD.on=1;e.stopImmediatePropagation();e.preventDefault();return}const g=BUILD.ghost;if(!g)return;e.stopImmediatePropagation();e.preventDefault();
 if(!g.ok){msg(g.why?`Can't build here: ${g.why}.`:'Can\'t build here.','#a40');return}BUILD.on=0;if(g.raft)buildRaft(g);else startBuild(g)},true);
function ghostFrame(){BUILD.ghost=null;GHOST.n=0;const tip=$('#ghostTip');if(!holdingHammer()||P.act)BUILD.on=0;const ht=typeof TGT!=='undefined'&&TGT&&['shelter','mat','firepit','carcass','raft','waymark'].includes(TGT.type);if(!BUILD.on||ht||P.raft||col(Math.floor(P.x),Math.floor(P.z)).zone==='town'){if(tip)tip.style.display='none';return}
 const rg=raftGhost();let g;if(rg){g=Object.assign(rg,{raft:1});}else g=ghostCalc();BUILD.ghost=g;
 /* transparent copy of the real shelter (or raft), tinted red when it can't be built */const saveB=BAKE;GHOST.n=0;GHOST.bad=!g.ok;BAKE=GHOST;try{
  if(g.raft){X.reset();X.t(g.x,SEA-.05,g.z);X.r(1,P.yaw);const C=cc(g.wood&&IT[g.wood]?IT[g.wood].c:'#7a5a3a');for(let i=0;i<5;i++){X.push();X.t(-1+i*.5,.12,0);X.r(0,Math.PI/2);cyl(0,-1.5,0,.15,.15,3,6,lit(C,.9+(i%2)*.12));X.pop()}}
  else{drawShelter({x:g.x,y:g.y,z:g.z,dir:g.dir,tier:0,wood:g.wood||'logs',prog:.999});X.reset();X.t(g.x,g.y+.02,g.z);X.r(1,g.dir);box(-.5,0,1.6,.5,.02,2.5,cc('#5a3a1e'))}}finally{BAKE=saveB}
 if(!tip)return;const T=g.raft?RAFT[g.tier]:SHELT[g.tier],need=T.cost;tip.style.display='block';const ww='';tip.innerHTML=g.ok?`<b>${T.n}</b> · ${need} ${IT[g.wood].n.toLowerCase()}${ww} · <span>R</span> rotate · click to build · right-click to cancel`:`<b style="color:#f66">${T.n}</b> · ${g.why}`}
/* draw shelters with durability bars */
const _drawShelter=drawShelter;drawShelter=function(s){const T=SHELT[s.tier];const keep=T.log;T.log=s.wood||'logs';try{_drawShelter(s)}finally{T.log=keep}
 if(s.prog>=1&&typeof matPos==='function'){const M=MATS[SHELT[s.tier].kind]||MATS[0];X.reset();X.t(s.x,s.y+.03,s.z);X.r(1,s.dir);box(-M[1],0,M[0]-M[2],M[1],.025,M[0]+M[2],cc('#5e4226'));for(let i=-2;i<=2;i++)box(-M[1]+.05,.025,M[0]+i*M[2]*.38-.03,M[1]-.05,.035,M[0]+i*M[2]*.38+.03,cc('#4a321c'))}
 if(typeof pitPos==='function'){const p=pitPos(s),gy=terrH(p.x,p.z),y=(isNaN(gy)?s.y:gy)+.02;X.reset();X.t(p.x,y,p.z);X.r(1,s.dir);box(-.55,0,-.55,.55,.02,.55,cc('#5a3a1e'));box(-.4,.02,-.4,.4,.03,.4,cc('#3e2814'))}};
/* fire patch in front of every shelter: left-click to light it, again to add logs */
const PITOFF=[2.05,2.3,2.7];
function pitPos(s){const o=PITOFF[s.tier]||2.05;const dx=Math.sin(s.dir)*o,dz=Math.cos(s.dir)*o;return{x:Math.floor(s.x+dx)+.5,z:Math.floor(s.z+dz)+.5,y:s.y}}
function pitFire(s){const p=pitPos(s);return RESP.find(r=>r.fire&&Math.abs(r.x+.5-p.x)<1.1&&Math.abs(r.z+.5-p.z)<1.1)}
function pitLogs(){const order=['logs','mature_logs','hardwood_logs'];return order.find(l=>invCount(l))}
function pitLight(s){const log=pitLogs();if(!log)return msg('You need logs to burn.');const p=pitPos(s),fx=Math.floor(p.x),fz=Math.floor(p.z);const gy=terrH(p.x,p.z);let y=Math.floor((isNaN(gy)?s.y:gy)+.01);const clear=b=>b===A||(BD[b]&&BD[b].cross&&b!==FIRE);if(!clear(getB(fx,y,fz)))y++;if(!clear(getB(fx,y,fz)))return msg('Something is in the way of the fire patch.');
 invRemove(log,1);setB(fx,y,fz,FIRE);RESP.push({k:'fire',x:fx,y,z:fz,t:fireTicks(log),t0:fireTicks(log),fire:1,pit:1});addXP('survival',8);snd('fire');P.swing=performance.now();msg('The fire catches.','#333');dirty()}
function pitFeed(s){const r=pitFire(s),log=pitLogs();if(!r)return pitLight(s);if(!log)return msg('You need logs to add to the fire.');const cap=fireTicks(log)*3;if(r.t>=cap-20)return msg('The fire is burning as high as it can.');invRemove(log,1);r.t=Math.min(cap,r.t+fireTicks(log));r.t0=Math.max(r.t0||0,r.t);snd('fire');P.swing=performance.now();msg('You add a log to the fire.','#333');dirty()}
EXTRA_OPTS.firepit=tg=>{const s=tg.e,r=pitFire(s);const ck=()=>{const it=INV.find(q=>q&&COOK[q.id]);if(!it)return msg('You have nothing raw to cook.');startAct('cook',{b:{b:0,x:Math.floor(r.x),y:Math.floor(r.y),z:Math.floor(r.z)},raw:it.id})};const left=r?Math.max(0,Math.ceil(r.t)):0,lt=left>=60?Math.round(left/60)+' min':left+'s';return r?[{a:'Add Logs',t:`Fire (${lt} left)`,tc:'#ff9040',fn:()=>pitFeed(s)},{a:'Cook',t:`Fire (${lt} left)`,tc:'#ff9040',fn:ck}]:[{a:'Light fire',t:'Fire patch',tc:'#ff9040',fn:()=>pitLight(s)}]};
/* timer bars: translucent black with a translucent white fill that runs down */
function tbar(o2,x,y,f,lab){if(lab){o2.font='15px "RSQuill8","RSSmall",monospace';o2.textAlign='center';o2.lineWidth=3;o2.strokeStyle='rgba(0,0,0,.8)';o2.strokeText(lab,x,y-5);o2.fillStyle='#f4e8c8';o2.fillText(lab,x,y-5)}const w=44,h=5;o2.fillStyle='rgba(0,0,0,.42)';o2.fillRect(x-w/2-1,y-1,w+2,h+2);o2.fillStyle='rgba(255,255,255,.72)';o2.fillRect(x-w/2,y,w*clamp(f,0,1),h)}
function rhBars(o2){const lim=14,vis=(x,y,z)=>{const tx=x-CAM.x,ty=y-CAM.y,tz=z-CAM.z,L=Math.hypot(tx,ty,tz);if(L>lim)return null;const f=fwd();if(tx*f.x+tz*f.z<0)return null;return proj(x,y,z)};
 o2.globalAlpha=1;
 for(const s of SHELTERS){const p=vis(s.x,s.y+(s.tier===2?3.6:s.tier===1?2.6:2.4),s.z);if(!p)continue;tbar(o2,p[0],p[1],s.prog<1?s.prog:s.dur/s.max,s.prog<1?`${SHELT[s.tier].n} (building ${Math.floor(s.prog*100)}%)`:`${SHELT[s.tier].n} (${Math.ceil(s.dur)}/${Math.round(s.max)})`)}
 /* fires: no bar over them; how long they'll burn shows in the hover prompt */for(const r of RESP){if(r.fire)r.t0=Math.max(r.t0||0,r.t)}
 for(const r of RAFTS){if(r===P.raft)continue;const p=vis(r.x,SEA+1.2,r.z);if(p)tbar(o2,p[0],p[1],r.dur/r.max,`${(RAFT[r.tier]||RAFT[0]).n} (${Math.ceil(r.dur)}/${Math.round(r.max)})`)}}
buildShelter=function(){msg('Hold your hammer (hotbar 1) to preview a shelter, R to rotate, click to build.','#333')};
campPanel=function(){const L=lv('building'),rows=SHELT.map(s=>`<div class="row" style="${L<s.lvl?'opacity:.5':''}"><span>${s.n} <small style="color:#c8b48a">(${s.cost} logs)</small></span><b>Building ${s.lvl}</b></div>`).join('');
 return`<h3>Survival</h3><div class="row"><span>Warmth</span><b>${Math.round(WX.warm)}%</b></div><div class="row"><span>Air temperature</span><b>${fmtT(WX.temp)}</b></div><div class="row"><span>Clothing warmth</span><b>+${WX.ins||0}°</b></div><div class="row"><span>Carrying</span><b>${Math.round(P.wt||0)} / ${RH_CFG.weightLimit} kg</b></div>
 <div style="margin:8px 0 4px;color:#ff981f">Shelters</div>${rows}<div style="font-size:13px;color:#c8b48a;margin-top:8px;line-height:1.35">Hold the hammer to preview a shelter (red = can't build), R rotates, click builds. Better wood lasts longer. Repair with 1 log of the same wood (+50). Upgrades cost ${RH_CFG.shelterUpgradeCost==='full'?'the new tier\'s full price':'the difference in logs'} (provisional).</div>`};
/* extra per-tick and per-frame work */
const _rhTick=rhTick;rhTick=function(){_rhTick();shelterWear();const sh=shelterAt(P.x,P.z);if(sh&&sh.tier===2){for(const m of MOBS)if(m.alive&&m.tgt&&Math.hypot(m.x-P.x,m.z-P.z)<8){m.tgt=0;m.fleeT=performance.now()+6000}}if(RHT%30===0)saveRafts()};
const _rhFrame=rhFrame;rhFrame=function(now){const dt=Math.min(.05,RHF?(now-RHF)/1000:.016);_rhFrame(now);raftFrame(dt);ghostFrame();
 for(const r of RAFTS){if(Math.abs(r.x-P.x)>60||Math.abs(r.z-P.z)>60)continue;X.reset();X.t(r.x,SEA-.05+Math.sin(now/700+r.x)*.04,r.z);X.r(1,r.yaw);const C=cc(IT[r.wood]?IT[r.wood].c:'#7a5a3a');const n=r.tier===0?5:r.tier===1?6:7;for(let i=0;i<n;i++){const x=-1+i*2/(n-1);X.push();X.t(x,.12,0);X.r(0,Math.PI/2);cyl(0,-1.5,0,.15,.15,3,6,lit(C,.9+(i%2)*.12));X.pop()}box(-1.1,.26,-1.2,1.1,.32,-1,lit(C,.8));box(-1.1,.26,1,1.1,.32,1.2,lit(C,.8));if(r.tier>=1){box(-.05,.3,-.05,.05,1.6,.05,lit(C,.7))}}};
/* one inventory limited by weight: most materials and supplies stack */
for(const id in IT){if(/(_pelt|_meat|_cmeat|_antler|logs)$/.test(id)||['arrow','arrow_fine','arrow_poison','snow','snare','bread','cake','feather','thread'].includes(id))IT[id].st=1}
/* =================== pre-generated map of the charted Reach (x ±5000, z ±5000) =================== */
const RMAP={S:25,cv:null,y:0,done:false};
function reachGen(){const W=Math.round(BOX.x*2/RMAP.S),H=Math.round(BOX.z*2/RMAP.S);if(!RMAP.cv){RMAP.cv=document.createElement('canvas');RMAP.cv.width=W;RMAP.cv.height=H;RMAP.ctx=RMAP.cv.getContext('2d');RMAP.img=RMAP.ctx.createImageData(W,1)}
 const t0=performance.now();while(RMAP.y<H&&performance.now()-t0<10){const z=-BOX.z+RMAP.y*RMAP.S,d=RMAP.img.data;for(let i=0;i<W;i++){const x=-BOX.x+i*RMAP.S;const c=colMix(x,z);let rgb=BIOCOL[c.b]||[100,100,100];if(c.h<SEA&&c.b!==BIO.OC)rgb=BIOCOL[12];const sh=clamp(.72+(c.h-SEA)*.006,.55,1.35);d[i*4]=rgb[0]*sh;d[i*4+1]=rgb[1]*sh;d[i*4+2]=rgb[2]*sh;d[i*4+3]=255}RMAP.ctx.putImageData(RMAP.img,0,RMAP.y);RMAP.y++}
 if(RMAP.y<H)setTimeout(reachGen,40);else RMAP.done=true}
function drawReach(cv){const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.fillStyle='#1a2a3a';x.fillRect(0,0,W,H);if(RMAP.cv)x.drawImage(RMAP.cv,0,0,W,H);const sx=W/(BOX.x*2),sz=H/(BOX.z*2),X_=v=>(v+BOX.x)*sx,Z_=v=>(v+BOX.z)*sz;
 /* paths */for(const T of TRAILS){x.strokeStyle=T.kind==='main'?'rgba(120,84,46,.95)':T.kind==='route'?'rgba(230,220,200,.95)':'rgba(120,84,46,.6)';x.lineWidth=T.kind==='main'?1.6:1;x.beginPath();T.pts.forEach((q,i)=>i?x.lineTo(X_(q[0]),Z_(q[1])):x.moveTo(X_(q[0]),Z_(q[1])));x.stroke()}
 x.font='12px "RSSmall",monospace';for(const p of PLACES){if(p.x==null||(p.id==='perch'&&!RH.story.heardAlden))continue;x.fillStyle='#000';x.fillRect(X_(p.x)-2,Z_(p.z)-2,5,5);x.fillStyle='#ffe890';x.fillRect(X_(p.x)-1,Z_(p.z)-1,3,3);x.fillText(p.n,Math.min(W-60,X_(p.x)+4),Z_(p.z)+4)}
 x.fillStyle='#fff';x.fillRect(X_(0)-2,Z_(0)-2,5,5);x.fillText('Brackenford',X_(0)+4,Z_(0)+4);
 for(const s of MINOR)if(Math.hypot(s.x-P.x,s.z-P.z)<500||s.seen){s.seen=1;x.fillStyle='#c8b48a';x.fillRect(X_(s.x)-1,Z_(s.z)-1,2,2)}
 const px=X_(P.x),pz=Z_(P.z);x.strokeStyle='#ff4040';x.lineWidth=2;x.beginPath();x.arc(px,pz,5,0,TAU);x.stroke();
 if(!RMAP.done){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,H-16,W,16);x.fillStyle='#e8dcc0';x.fillText(`Charting… ${Math.round(RMAP.y/(BOX.z*2/RMAP.S)*100)}%`,4,H-4)}}
setTimeout(function startReach(){const L=$('#load');if(!L||L.style.display!=='none'){setTimeout(startReach,1000);return}setTimeout(reachGen,3000)},1000);
/* =================== Waymark huts: a bunk, a logbook — or ruins =================== */
const WAYLORE=['"Route marked to the high pass. Cairns every hundred paces. Do not leave the line in fog." — W.S. surveyor','"Three days of snow. Ate the last of the oats. The wolves came to the door twice."','"Ice on the river thick enough to cross by the second week of the cold months. Not before."','"Saw prints the size of a shield beside the glacier. Did not follow. Will report."','"The Service will not maintain this hut after the season. Whoever finds it: keep it dry, keep it standing."','"Salmon run starts when the alders bud. The bears know it before we do."'];
const _extraCand2=extraCand;extraCand=function(cand){_extraCand2(cand);for(const s of SHELTERS)if(s.prog>=1&&Math.abs(s.x-P.x)<9&&Math.abs(s.z-P.z)<9){const p=pitPos(s);cand.push({e:s,type:'firepit',b:{x0:p.x-.55,x1:p.x+.55,y0:s.y-.1,y1:s.y+.7,z0:p.z-.55,z1:p.z+.55}})}for(const s of MINOR)if(s.kind==='waymark'&&Math.abs(s.x+.5-P.x)<7&&Math.abs(s.z+.5-P.z)<7)cand.push({e:s,type:'waymark',b:{x0:s.x-1.5,x1:s.x+2.5,y0:s.y,y1:s.y+2,z0:s.z-1.5,z1:s.z+2.5}})};
EXTRA_OPTS.waymark=tg=>{const s=tg.e;if(s.ruined)return[{a:'Search',t:'Collapsed Waymark hut',tc:'#c8a060',fn:()=>{if(s.searched)return msg('Nothing left but rotten timber.');s.searched=1;const r=rnd();if(r<.4){invAdd('logs',3);msg('You salvage a few sound logs from the ruin.','#333')}else if(r<.7){invAdd('arrow',8);msg('Under the collapsed roof: a bundle of old arrows.','#333')}else msg('Only rot and mouse nests.','#555');dirty()}}];
 return[{a:'Sleep in the bunk',t:'Waymark hut',tc:'#0ff',fn:()=>{P.x=s.x+.5;P.z=s.z+.5;skipToMorning('You sleep in the old Waymark hut, out of the wind, and wake at dawn.');addXP('survival',20)}},{a:'Read the logbook',t:'Waymark hut',tc:'#0ff',fn:()=>{const t=WAYLORE[Math.abs(s.x*7+s.z*13)%WAYLORE.length];rhSay('Waymark logbook',t);note('Waymark logbook (X '+s.x+', Z '+s.z+'): '+t,'note')}}]};
/* Z: hold for a 10x spyglass zoom (look for distant animals) */
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;if((e.key==='r'||e.key==='R')&&!(holdingHammer()&&BUILD.on)&&typeof rKeyAction==='function')rKeyAction(e);if((e.key==='f'||e.key==='F')&&!P.raft&&!PAUSED&&!MOD&&!INVOPEN){P.zoom=1;e.stopImmediatePropagation()}},true);
addEventListener('keyup',e=>{if(e.key==='f'||e.key==='F')P.zoom=0},true);
addEventListener('blur',()=>{P.zoom=0});
/* test helper: top up arrows once */
setTimeout(function arrowGift(){const L=$('#load');if(!L||L.style.display!=='none'||!RH.kit){setTimeout(arrowGift,1000);return}if(!RH.arrowGift){RH.arrowGift=1;invAdd('arrow',200);invAdd('arrow_fine',50);msg('Added 200 arrows and 50 fine arrows to your pack.','#060');rhSave();dirty()}},2500);

/* ===== carcasses: hunted animals fall and lie where they die; right-click to harvest ===== */
function carcassFor(m,items){const A=ANIM[m.k];if(!A||A.aq||m.aq)return false;
 const gy=terrH(m.x,m.z);CARC.push({k:m.k,x:m.x,y:isNaN(gy)?m.y:gy,z:m.z,yaw:m.yaw,t:performance.now(),d:m.d,grow:m.grow||1,cub:m.cub,home:m.home||{x:m.x,y:m.y,z:m.z},ph:0,spd:0,lie:1,loot:items});return true}
function harvestCarcass(c){const nm=(ANIM[c.k]||{n:c.d.n}).n.toLowerCase();P.act=null;P.swing=performance.now();
 const left=[];const n0=ITEMS.length;dropLoot(c.x,c.y+.2,c.z,c.loot,1800,.6);for(let k=n0;k<ITEMS.length;k++)ITEMS[k].walk=1;/* lies on the ground until you walk over it */
 const i=CARC.indexOf(c);if(i>=0)CARC.splice(i,1);addXP('hunting',6+((ANIM[c.k]||{}).lv||10)*.6);
 for(let j=0;j<14;j++)part(c.x+(rnd()-.5),c.y+.3,c.z+(rnd()-.5),(rnd()-.5)*.03,.02+rnd()*.02,(rnd()-.5)*.03,'#8a2a1a',30,.12,0,-.002);
 msg(`You skin and butcher the ${nm}.`+(left.length?' Some of it won\'t fit in your pack.':''),'#333');dirty()}
EXTRA_OPTS.carcass=tg=>{const c=tg.e,nm=`Dead ${(ANIM[c.k]||{n:c.d.n}).n.toLowerCase()}`;return[{a:'Harvest',t:nm,tc:'#ff9040',fn:()=>harvestCarcass(c)},{a:'Examine',t:nm,tc:'#ff9040',fn:()=>msg(`It yields: ${c.loot.map(l=>(l.q>1?l.q+' × ':'')+IT[l.id].n.toLowerCase()).join(', ')}.`,'#333')}]};
{const _ec=extraCand;extraCand=function(cand){_ec(cand);for(const c of CARC){if(!c.loot||Math.abs(c.x-P.x)>8||Math.abs(c.z-P.z)>8)continue;const r=Math.max(.6,mobSize({k:c.k,d:c.d,grow:c.grow})*.6);cand.push({e:c,type:'carcass',b:{x0:c.x-r,x1:c.x+r,y0:c.y,y1:c.y+.8,z0:c.z-r,z1:c.z+r}})}}}

/* ===== sleeping mat inside each shelter (click it to sleep) ===== */
const MATS=[[-.25,.7,.5],[-.15,.5,.75],[-.4,.6,.8]];/* [local z centre, half width, half length] per shelter kind */
function matPos(s){const M=MATS[SHELT[s.tier].kind]||MATS[0];return{x:s.x+Math.sin(s.dir)*M[0],z:s.z+Math.cos(s.dir)*M[0],r:Math.max(M[1],M[2])*.85}}
EXTRA_OPTS.mat=tg=>{const s=tg.e,T=SHELT[s.tier];return[{a:'Sleep until morning',t:`${T.n} bedding`,tc:'#0ff',fn:()=>sleepIn(s)},{a:'Lie down',t:`${T.n} bedding`,tc:'#0ff',fn:()=>{const m=matPos(s);P.x=m.x;P.z=m.z;P.sit=true;msg('You settle onto the bedding.','#333')}}]};


/* ===== /teleport (test): pick a settlement, camp or zone ===== */
function tpTo(x,z,name){if(typeof setPause==='function')setPause(0);P.raft=null;P.sit=false;P.act=null;P.x=x+.5;P.z=z+.5;const h=col(Math.floor(x),Math.floor(z)).h;P.y=Math.max(h,SEA)+3;P.vx=P.vy=P.vz=0;P.fly=1;const t0=performance.now(),hold=()=>{P.vy=0;const g=terrH(P.x,P.z);if(!isNaN(g)&&performance.now()-t0>300){P.y=Math.max(floorAt(P.x,P.z,Math.ceil(g)+40),g)+.05;P.fly=0;return}if(performance.now()-t0>30000){P.fly=0;return}setTimeout(hold,150)};hold();if(typeof closeModal==='function')closeModal();msg(`Teleported to ${name}.`,'#060')}
function tpList(){const L=[];for(const p of PLACES)if(isFinite(p.x))L.push({n:p.n,x:p.x,z:p.z,g:'Settlements'});for(const m of MINOR)if(isFinite(m.x))L.push({n:m.n||m.kind,x:m.x,z:m.z,g:m.kind==='waymark'?'Waymark huts':m.kind==='camp'?'Camps':m.kind==='lookout'?'Whale lookouts':'Homesteads'});for(const Z of ZONES)L.push({n:Z.n,x:0,z:Z.c,g:'Zones'});const seen={};for(const l of L){if(l.g==='Settlements'||l.g==='Zones')continue;const z=ZONES.reduce((b,Z)=>Math.abs(Z.c-l.z)<Math.abs(b.c-l.z)?Z:b);seen[l.n]=(seen[l.n]||0)+1;if(l.g!=='Homesteads'&&l.g!=='Whale lookouts')l.n=`${l.n} ${seen[l.n]} (${z.n})`}return L}
function teleportCmd(arg){const L=tpList();L.unshift({n:'Brackenford',x:0,z:12,g:'Settlements'});
 if(arg){const q=arg.toLowerCase(),hit=L.find(l=>l.n.toLowerCase()===q)||L.find(l=>l.n.toLowerCase().includes(q));if(hit)return tpTo(hit.x,hit.z,hit.n);const m=arg.match(/^(-?\d+)[ ,]+(-?\d+)$/);if(m)return tpTo(+m[1],+m[2],`${m[1]}, ${m[2]}`);msg(`No place called "${arg}".`,'#a40')}
 const groups={};for(const l of L)(groups[l.g]=groups[l.g]||[]).push(l);let i=0;const flat=[];
 const html=Object.keys(groups).map(g=>`<div style="color:#ff981f;margin:10px 0 4px">${g}</div><div style="display:flex;flex-wrap:wrap;gap:4px">${groups[g].map(l=>{flat.push(l);return`<button class="btn tpb" data-i="${i++}" style="padding:4px 8px">${esc(l.n)}</button>`}).join('')}</div>`).join('')+'<div style="margin-top:10px;font-size:13px;color:#c8b48a">Or type /teleport &lt;name&gt; or /teleport &lt;x&gt; &lt;z&gt;</div>';
 openModal('Teleport',`<div style="max-height:60vh;overflow:auto">${html}</div>`,'tp');document.querySelectorAll('.tpb').forEach(b=>b.onclick=()=>{const l=flat[+b.dataset.i];tpTo(l.x,l.z,l.n)})}

/* ===== shelters are solid: walls and low roof edges block you, the open front lets you in =====
   segments in each shelter's local frame (open side faces +z) */
const SHCOL=[
 [[-1.45,-1.15,1.45,-1.15],[-1.45,-1.25,-1.4,.1],[1.45,-1.25,1.4,.1]],                 /* lean-to: back + low sides */
 [[-1.15,-1.3,-1.15,1.3],[1.15,-1.3,1.15,1.3],[-1.3,-1.3,1.3,-1.3]],                   /* bivouac: sloped sides + closed back */
 [[-1.7,-1.6,1.7,-1.6],[-1.7,-1.6,-1.7,1.6],[1.7,-1.6,1.7,1.6],[-1.7,1.6,-.5,1.6],[.5,1.6,1.7,1.6]]]; /* cabin: walls with a door */
function shelterCollide(){P.roofEye=9;if(P.fly||P.dead)return;const R=.32;
 for(const s of SHELTERS){if(s.prog<1)continue;const wx=P.x-s.x,wz=P.z-s.z;if(Math.abs(wx)>3.2||Math.abs(wz)>3.2||P.y>s.y+2.4||P.y<s.y-1.5)continue;
  const c=Math.cos(s.dir),sn=Math.sin(s.dir);let lx=wx*c-wz*sn,lz=wx*sn+wz*c;
  for(const[ax,az,bx,bz]of SHCOL[SHELT[s.tier].kind]||SHCOL[0]){const ex=bx-ax,ez=bz-az,L2=ex*ex+ez*ez;let t=((lx-ax)*ex+(lz-az)*ez)/L2;t=Math.max(0,Math.min(1,t));const px=ax+ex*t,pz=az+ez*t;let dx=lx-px,dz=lz-pz,d=Math.hypot(dx,dz);
   if(d<R){if(d<1e-4){dx=-ez;dz=ex;d=Math.hypot(dx,dz)}lx=px+dx/d*R;lz=pz+dz/d*R}}
  P.x=s.x+lx*c+lz*sn;P.z=s.z-lx*sn+lz*c;
  /* duck automatically under a low roof so your head stays inside */const k=SHELT[s.tier].kind;let roof=9;
  if(k===0&&Math.abs(lx)<1.5&&lz>-1.35&&lz<1.0)roof=1.85*(lz+1.3)/2.2;else if(k===1&&Math.abs(lx)<1.35&&Math.abs(lz)<1.4)roof=2.02*(1-Math.abs(lx)/1.3);
  if(roof<9){const fy=P.y-s.y;P.roofEye=Math.min(P.roofEye,Math.max(.55,roof-fy-.28))}}}

/* ===== whalers' lookouts: each watches a stretch of open sea; the whales move between these grounds day by day ===== */
const WHALERS=['Sigrid Hval','Old Brann Ivers','Halla Teig','Mads Orrin','Kett Sorley','Ulla Strand'];
const lookouts=()=>MINOR.filter(m=>m.kind==='lookout');
function whaleGround(){const L=lookouts();if(!L.length)return null;const day=Math.floor(Date.now()/(DAYSEC*1000));return L[(day*7+3)%L.length]}
function bearing(dx,dz){const a=(Math.atan2(dx,-dz)/TAU*8+8.5|0)%8;return['north','north-east','east','south-east','south','south-west','west','north-west'][a]}
function strides(d){return d<250?'a couple of hundred strides':d<600?'a few hundred strides':d<1200?'the best part of a thousand strides':`${Math.round(d/500)*500} strides or more`}
function whalerTalk(L){const G=whaleGround(),nm=WHALERS[L.li%WHALERS.length];if(!G)return;
 if(G===L){const g=L.ground;rhSay(nm,[`She's out there. Saw a blow at first light, ${bearing(g.x-L.x,g.z-L.z)} of here, ${strides(Math.hypot(g.x-L.x,g.z-L.z))} out past the ice. Deep water — she won't come near the shore.`,`Blue's feeding off this point today. Look ${bearing(g.x-L.x,g.z-L.z)}, out where the ice ends. You'll see the back before you see anything else.`][Math.floor(Date.now()/9e5)%2]);return}
 const d=Math.hypot(G.ground.x-L.x,G.ground.z-L.z),b=bearing(G.ground.x-L.x,G.ground.z-L.z);
 rhSay(nm,`Nothing off this point for days. Word from ${G.n} is they've had blows — that's ${b} of here, ${strides(d)} along the coast. Whales move with the feed. Ask again tomorrow and it'll be somewhere else.`)}
/* whalers stand by their fires */
(function whalerBoot(){if(!NPCS.length||!MINOR.length){setTimeout(whalerBoot,600);return}
 for(const L of lookouts()){const k='whaler'+L.li;if(NPCS.some(n=>n.k===k))continue;NPCD[k]={n:WHALERS[L.li%WHALERS.length],opts:['Talk-to'],look:folkLook({seed:31+L.li*17,body:'#3a4652',hair:['#d8d0c0','#5a3a22','#2a2018'][L.li%3],beard:L.li%2})};
  const fx=Math.round(Math.sin(L.face)*4),fz=Math.round(Math.cos(L.face)*4);const n=addNpc(k,L.x-fz+1,L.z+fx,1.2);n.y=L.y+1;n.whaler=L}})();
{const _na=npcAct;npcAct=function(n,op){if(n.whaler){if(dist2(n,P)>4.5){msg('You need to get closer.');return}n.talk=performance.now()+8000;return whalerTalk(n.whaler)}return _na(n,op)}}
/* the whale appears when you come within sight of today's grounds */
setInterval(()=>{if(typeof PAUSED!=='undefined'&&PAUSED)return;const G=whaleGround();if(!G)return;const g=G.ground;if(Math.hypot(P.x-g.x,P.z-g.z)>260)return;if(MOBS.some(m=>m.alive&&m.k==='whale'))return;const grp=ecoHerd('whale',1,g.x,g.z);if(grp){grp.state='graze';grp.t=1e6}},4000);
/* task givers: the hover prompt shows what the task needs — "About the Task", or "Give 3 × wolf pelt" once you have them */
{const _o0=opts0;window.opts0=opts0=function(tg){if(tg&&tg.type==='npc'&&RHNPC[tg.e.k]&&RHNPC[tg.e.k].fn==='quest'){const n=tg.e,k=n.k,D=RHNPC[k],near=f=>()=>{if(dist2(n,P)>4.5)return msg('You need to get closer.');n.talk=performance.now()+8000;f()};
  const s=RH.side&&RH.side.giver===k?RH.side:null;const o=[];
  if(s){const have=invCount(s.item);if(have>=s.n)o.push({a:`Give ${s.n} × ${IT[s.item].n.toLowerCase()}`,t:D.n,tc:'#ff0',fn:near(()=>sideTalk(k))});o.push({a:`About the Task (${Math.min(have,s.n)}/${s.n})`,t:D.n,tc:'#ff0',fn:near(()=>rhSay(D.n,s.text))})}
  else o.push({a:'About the Task',t:D.n,tc:'#ff0',fn:near(()=>sideTalk(k))});
  o.push({a:'Talk',t:D.n,tc:'#ff0',fn:near(()=>rhSay(D.n,areaLore(k)))});return o}return _o0(tg)}}
/* ===== sleeping: about six hours, and whatever happens in them. If dawn falls inside, you wake to the sunrise ===== */
let SLEEPS=null;
function sleepHours(how,o={}){const s=o.shelter||SLEEPS;SLEEPS=null;if(UI.fade)UI.fade(1);const h0=hourNow();
 setTimeout(()=>{const toDawn=((6-h0)%24+24)%24,dawn=toDawn>0&&toDawn<=6.5;let hrs=dawn?toDawn+.2:6,woke=null;
  const nPer=Math.max(1,Math.round(hrs/3)),per=WX.per.slice(0,nPer);
  /* storms through the night wear a temporary shelter down; a weak one can come apart around you */
  if(s&&!s.perm&&SHELTERS.includes(s)){const fire=RESP.some(r=>r.fire&&Math.hypot(r.x+.5-s.x,r.z+.5-s.z)<5);let t=0;
   for(const q of per){const sl=(q.c==='storm'||q.c==='blizzard')?(q.lv||1):q.c==='rain'||q.c==='snow'?.6:0;const dmg=sl*sl*5.25*(fire?.6:1)*Math.min(4,s.eK||1);s.dur-=dmg;t+=3;
    if(s.dur<=0){SHELTERS.splice(SHELTERS.indexOf(s),1);saveShelters();woke=Math.min(hrs,t-1.5);hurtP(Math.round(lv('hitpoints')*.12),'your shelter collapsed in the storm');break}}}
  if(woke!=null)hrs=woke;
  const wake=(h0+hrs)%24,cN=((wake-6)/24+1)%1;TIME0=Date.now()-((cN-.15+1)%1)*DAYSEC*1000;
  WX.per.splice(0,Math.max(1,Math.round(hrs/3)));wEnsure();WX.t0=Date.now();WX.tA=NaN;
  for(const r of RESP)if(r.fire)r.t=Math.max(0,r.t-hrs*60);
  const mx=lv('hitpoints');P.hp=Math.min(mx,P.hp+Math.round(mx*(woke!=null?.2:.6)));P.food=Math.max(0,(P.food??20)-Math.round(hrs/2.5));P.water=Math.max(0,(P.water??20)-Math.round(hrs/2));WX.warm=Math.max(WX.warm,woke!=null?35:70);
  if(UI.fade)UI.fade(0);
  if(woke!=null)msg(`The storm tears your ${SHELT[s.tier].n.toLowerCase()} apart around you in the dark. You're awake, soaked, and out in it.`,'#a00');
  else{msg(how||`You sleep ${Math.round(hrs)} hours.`,'#333');if(dawn)sunrise()}
  dirty()},900)}
window.skipToMorning=skipToMorning=function(how){sleepHours(how)};
/* the first light: you wake facing the sun as it comes up over the Reach */
function sunrise(){const c=((Date.now()-TIME0)/1000/DAYSEC+.15)%1,a=c*TAU;const sx=Math.cos(a)*.35,sz=Math.cos(a)*.9;P.yaw=Math.atan2(-sx,-sz);P.pitch=.06;
 let el=document.getElementById('sunrise');if(!el){el=document.createElement('div');el.id='sunrise';el.style.cssText='position:fixed;inset:0;z-index:15;pointer-events:none;opacity:0;mix-blend-mode:screen;transition:opacity 2.5s ease;background:radial-gradient(ellipse 70% 45% at 50% 58%,rgba(255,196,120,.75),rgba(255,140,70,.45) 40%,rgba(255,110,80,.12) 70%,rgba(0,0,0,0) 100%),linear-gradient(to top,rgba(255,120,60,.25),rgba(255,170,110,.18) 40%,rgba(120,90,160,.12) 75%,rgba(0,0,0,0))';document.body.appendChild(el)}
 requestAnimationFrame(()=>{el.style.transition='opacity 2.5s ease';el.style.opacity='1'});setTimeout(()=>{el.style.transition='opacity 9s ease';el.style.opacity='0'},5000);
 setTimeout(()=>msg('The sun comes up over the Far Reach, gold on the snow and the far ridges.','#a40'),1200)}
/* sleeping in a shelter you built passes it in, so the storm can find it */
{const _si=sleepIn;window.sleepIn=sleepIn=function(s){SLEEPS=s;return _si(s)}}
/* beds: the spare bunk at Three Fingers Lookout is yours to use — Alden doesn't mind */
{const _ec=extraCand;extraCand=function(cand){_ec(cand);for(const b of BEDS)if(Math.abs(b.x-P.x)<6&&Math.abs(b.z-P.z)<6&&Math.abs(b.y-P.y)<3)cand.push({e:b,type:'bed',b:{x0:b.x-.5,x1:b.x+.5,y0:b.y,y1:b.y+.65,z0:b.z-.5,z1:b.z+.5}})}}
EXTRA_OPTS.bed=tg=>{const b=tg.e;if(!b.spare)return[{a:'Examine',t:`${b.owner}'s bunk`,tc:'#0ff',fn:()=>msg(`${b.owner}'s bunk, the blankets folded square. Not yours to sleep in.`)}];
 return[{a:'Sleep',t:'Spare bunk',tc:'#0ff',fn:()=>{rhSay(b.owner,'Take the spare bunk. I\'ll keep the stove going.',()=>{P.x=b.x;P.z=b.z;SLEEPS={perm:1};sleepHours('You sleep in the spare bunk at Three Fingers Lookout, warm and out of the wind.');addXP('survival',20)})}}]};
/* any proper house or hut you're standing inside counts as strong shelter: roof overhead and walls round you */
{let HC={t:0,v:null};const house=()=>{const now=performance.now();if(now-HC.t<500)return HC.v;HC.t=now;let inH=null;
  for(const c of CHUNKS.values()){if(!c.objs||Math.abs(c.cx*CH+CH/2-P.x)>CH*1.5||Math.abs(c.cz*CH+CH/2-P.z)>CH*1.5)continue;for(const o of c.objs)if(o.t==='house'&&P.x>o.x0+.7&&P.x<o.x1+.3&&P.z>o.z0+.7&&P.z<o.z1+.3&&P.y>o.y-1.5&&P.y<o.y+o.h){inH=o;break}if(inH)break}
  HC.v=inH?{tier:2,perm:1,label:'Indoors',x:P.x,z:P.z,dur:1,max:1,prog:1}:null;return HC.v};
 const _sa=shelterAt;window.shelterAt=shelterAt=function(x,z){return _sa(x,z)||(Math.abs(x-P.x)<.01&&Math.abs(z-P.z)<.01?house():null)}}
/* ===================== animals: senses, groups, movement, obstacles =====================
   Animals notice you from much farther off (5–10× before), each species in its own way: prey bolts, the curious
   and the territorial stop and watch, predators stalk and then come in. Crouching halves the distance. */
const SENSE=k=>{const A=ANIM[k];if(!A)return 10;const L=A.legend||k.startsWith('lg_');if(L)return 90;const big=A.sz==='l',sm=A.sz==='s';
 if(A.tm==='flee')return k==='goat'||k==='vicuna'||k==='guanaco'||k==='horse'?95:sm?45:big?85:75;if(A.tm==='aggr')return A.mdl==='cat'?70:A.bear||A.base==='bear'||A.base==='polar'?65:60;return big?60:45};
const ATTACKR=k=>{const A=ANIM[k];if(!A)return 9;if(A.mdl==='cat')return 40;if(A.bear||A.base==='bear'||A.base==='polar')return 34;if(A.base==='wolf')return 32;return 24};
function stealthK(){return(P.crouch?.5:1)*(EQ.head==='shadowstalker_hood'?.55:1)*(P.sit?.8:1)}
/* land animals won't bolt into water or over cliff edges: pick the best dry line away from the danger */
function fleeTarget(m,fx,fz,r){const A=ANIM[m.k];const base=Math.atan2(m.z-fz,m.x-fx);let best=null,bs=-1e9;for(const da of[0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7]){const a=base+da,x=m.x+Math.cos(a)*r,z=m.z+Math.sin(a)*r;let ok=1;for(const t of[.35,.7,1]){const c=col(Math.round(m.x+Math.cos(a)*r*t),Math.round(m.z+Math.sin(a)*r*t));if(c.h<SEA+1&&!(A&&(A.shore||A.aq||m.k==='capybara'))){ok=0;break}}if(!ok)continue;const s=-Math.abs(da);if(s>bs){bs=s;best=[x,z]}}return best||[m.x+(m.x-fx)/(Math.hypot(m.x-fx,m.z-fz)||1)*r*.3,m.z+(m.z-fz)/(Math.hypot(m.x-fx,m.z-fz)||1)*r*.3]}
{const _em=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const A=ANIM[m.k];/* up a lookout you're out of their world: they don't notice you */if(P.look&&A){if(m.tgt)m.tgt=0;return _em(m,dt,1e9)}if(!A||m.calm||P.dead)return _em(m,dt,dp);const now=performance.now(),g=m.eco.g;const R=SENSE(m.k)*stealthK();
  const busy=(g.state==='hunt'&&g.prey&&g.prey.alive)||g.state==='feed';
  if(m.fleeT>now&&!m.tgt){const fx=m.panX??P.x,fz=m.panZ??P.z;const t=fleeTarget(m,fx,fz,9);return[t[0],t[1],1.6]}
  if(dp<R&&!m.tgt){const TM=A.tm;
   if(TM==='flee'){/* bolt, and the whole herd goes with it */for(const q of g.mem)if(q.alive&&!q.tgt){q.fleeT=now+9000+rnd()*4000;q.panX=P.x;q.panZ=P.z}if(!m.spooked){m.spooked=1;m.alarm=now}const t=fleeTarget(m,P.x,P.z,9);return[t[0],t[1],1.6]}
   if(TM==='aggr'&&!m.cub&&!busy){if(dp<ATTACKR(m.k)*stealthK()){m.tgt=1;return null}/* stalk: close in slowly, low and quiet */if(dp>ATTACKR(m.k)*.8){const L=dp||1;m.watch=now;return[m.x+(P.x-m.x)/L*2,m.z+(P.z-m.z)/L*2,.55]}}
   if(TM==='defend'||(TM==='aggr'&&busy)){/* stop and watch; come at you only if you push in close */m.yaw+=((Math.atan2(-(P.x-m.x),-(P.z-m.z))-m.yaw+Math.PI*3)%TAU-Math.PI)*Math.min(1,dt*3);m.watch=now;if(dp<(A.sz==='l'?7:4.5)*stealthK()&&rnd()<dt*1.5){m.tgt=1}return null}}
  return _em(m,dt,dp)}}
/* one attacks, its group and others of its kind close by join in */
function rallyAround(m){if(m.rallied)return;m.rallied=1;const A=ANIM[m.k];if(!A||A.tm==='flee')return;for(const q of MOBS){if(!q.alive||q.tgt||q===m||q.cub||q.foe||(q.eco&&q.eco.g&&(q.eco.g.state==='hunt'||q.eco.g.state==='fight')))continue;const same=q.k===m.k||(m.eco&&q.eco&&q.eco.g===m.eco.g);if(!same)continue;if(Math.hypot(q.x-m.x,q.z-m.z)<45){q.tgt=1;q.rallied=1;q.calm=0}}}
/* hits land harder, and much harder when several animals are on you at once */
{const _st=strike;window.strike=strike=function(m,o){const A=ANIM[m.k];const n=MOBS.filter(q=>q.alive&&q.tgt&&q!==m&&Math.hypot(q.x-P.x,q.z-P.z)<6).length;window.__dmgK=A?(A.tm==='aggr'?1.35:1.15)*(1+.3*Math.min(3,n)):1;try{return _st(m,o)}finally{window.__dmgK=1}}
 const _hp=hurtP;window.hurtP=hurtP=function(d,why){if(window.__dmgK&&window.__dmgK!==1&&d>0)d=Math.max(1,Math.round(d*window.__dmgK));return _hp(d,why)}}
/* how each species moves: jaguars and pumas are fast; moose and bears are slow to turn and get going, then fast in a charge */
Object.assign(MSPD,{jaguar:5.4,puma:4.8,lynx:4.2,wolf:4.2,manedwolf:3.8,fox:3.8,arcticfox:3.6,andeanfox:3.6,deer:4.4,marshdeer:4.2,reindeer:4.2,guanaco:4.4,vicuna:4.6,goat:3.6,horse:5.2,hcattle:2.6,moose:3.6,grizzly:2.8,polar:3,specbear:2.6,muskox:2.8,tapir:3,capybara:2.6,peccary:3.4,boar:3.4,coati:3.2,ocelot:4.6,howler:2.4,hare:4.6,wolverine:3.4,caiman:2.4});
const HEAVY=k=>['moose','grizzly','polar','specbear','muskox','tapir','hcattle','oldgrizzly','whitemaw'].includes(k)||(ANIM[k]&&ANIM[k].sz==='l');
{const _pf=prof;window.prof=prof=function(m){const had=!!m.cs;const c=_pf(m);if(!had&&ANIM[m.k]){if(HEAVY(m.k)){c.turn=(c.turn||6)*.45}if(ANIM[m.k].mdl==='cat')c.turn=(c.turn||6)*1.4}return c}}
/* trees: animals steer round trunks instead of walking through them, and never stand inside one */
function trunksNear(x,z){const cx=Math.floor(x/CH),cz=Math.floor(z/CH),out=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=CHUNKS.get(ck(cx+dx,cz+dz));if(!c||!c.objs)continue;if(!c.trunks){c.trunks=[];for(const o of c.objs)if(o.t==='tree'&&!o.cut)c.trunks.push({x:o.x,z:o.z,r:(o.k==='jungle'?.75:o.k==='oak'||o.k==='maple'?.5:.38)*(o.sc||1)})}for(const t of c.trunks)if(Math.abs(t.x-x)<4&&Math.abs(t.z-z)<4)out.push(t)}return out}
{const _mf=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(!m.alive)return _mf(m,dt);const ox=m.x,oz=m.z,A=ANIM[m.k];_mf(m,dt);if(!m.alive||m.aq||!A)return;
  if(m.tgt)rallyAround(m);else m.rallied=0;
  /* keep dry: a land animal that just stepped into water steps back out */if(!(A.shore||A.aq||m.k==='capybara')&&(m.x!==ox||m.z!==oz)&&!(typeof canWade==='function'&&canWade(m))){const c=col(Math.floor(m.x),Math.floor(m.z));if(c.h<SEA&&!c.ford&&!(typeof iceAt==='function'&&iceAt(m.x,m.z))&&(col(Math.floor(ox),Math.floor(oz)).h>=SEA||typeof iceAt==='function'&&iceAt(ox,oz))){m.x=ox;m.z=oz;if(m.fleeT>performance.now()){m.panX=m.x+(m.x-(m.panX??P.x));m.panZ=m.z+(m.z-(m.panZ??P.z))}}}
  /* trunks: push out of any trunk, and turn along it so the next step goes round (a slimmer trunk and a slimmer body than they look, so they slip past). Animals walking the trails in a herd aren't pushed: their way is kept clear, and a push is what wedges them. */const r=mobSize(m)*.2;if(!(performance.now()-(m._tw||0)<600))for(const t of trunksNear(m.x,m.z)){const dx=m.x-t.x,dz=m.z-t.z,d=Math.hypot(dx,dz),min=t.r*.75+r;if(d<min){const nx=d>1e-3?dx/d:1,nz=d>1e-3?dz/d:0;m.x=t.x+nx*min;m.z=t.z+nz*min;const mvx=m.x-ox,mvz=m.z-oz,side=(mvx*-nz+mvz*nx)>=0?1:-1;m.x+=-nz*side*.12;m.z+=nx*side*.12}}}}
/* studying an animal tells you what it is */
function studyText(m){const A=ANIM[m.k]||{},T=lv('tracking');const tm={flee:'Shy: it bolts as soon as it notices you.',defend:'Stands its ground and watches; pushed too close, it will fight.',aggr:'A predator. It may stalk you and attack.'}[A.tm]||'';
 const zones=Object.keys(A.zr||{}).map(z=>ZONES.find(q=>q.id==z)?.n).filter(Boolean).join(', ');const size={s:'small',m:'medium-sized',l:'large'}[A.sz]||'';
 return`<b>${esc(A.n||m.d.n)}</b> — level ${m.d.lvl}, ${size} animal.<br>${tm}<br>${zones?`Found in: ${esc(zones)}.<br>`:''}${A.sig&&IT[A.sig]?`Prized for its ${esc(IT[A.sig].n.toLowerCase())}.`:''}${T>=30?`<br><small>Notices you at about ${Math.round(SENSE(m.k)*10)} m${A.tm==='aggr'?`; comes for you inside ${Math.round(ATTACKR(m.k)*10)} m`:''}. Crouching halves that.</small>`:''}`}
{const _o1=opts0;window.opts0=opts0=function(tg){const o=_o1(tg);if(tg&&tg.type==='mob'&&ANIM[tg.e.k]){const m=tg.e;o.splice(1,0,{a:'Study',t:m.d.n,tc:'#ff0',fn:()=>{const d=document.createElement('div');d.innerHTML=studyText(m).replace(/<br\s*\/?>|<\/p>|<\/div>/gi,'\n');showStudy(ANIM[m.k].n,d.textContent.replace(/\n{2,}/g,'\n').trim())}})}return o}}
/* mountain goats go straight up rock faces that stop everything else */
{const _me=moveEnt;window.moveEnt=moveEnt=function(m,dx,dz,r,h,noStep){const A=ANIM[m.k];if(!(A&&A.climb))return _me(m,dx,dz,r,h,noStep);
  const fx=Math.floor,free=(x,z,y)=>{for(let k=0;k<Math.ceil(h);k++)if(solidB(getB(fx(x),fx(y+.05)+k,fx(z))))return false;return true};
  const tx=m.x+dx,tz=m.z+dz,t=terrH(tx,tz),ny=isNaN(t)?m.y:Math.max(m.y-3,Math.min(m.y+Math.hypot(dx,dz)*3+.05,t));
  if(free(tx,tz,Math.max(m.y,ny))&&col(fx(tx),fx(tz)).h>=SEA){m.x=tx;m.z=tz;if(!isNaN(t)&&t>m.y){m.y=ny;m.ground=1;m.vy=0}}}}
/* ecosystem moments: two grizzlies fighting over ground; wolves that don't always get their moose */
ECO_BIO.bearfight=[BIO.FO,BIO.AU,BIO.HI,BIO.TG,BIO.SN];ECO_KINDS.bearfight=['grizzly'];
{const _es=ecoSpawn;window.ecoSpawn=ecoSpawn=function(kind,x,z,extra){if(kind!=='bearfight')return _es(kind,x,z,extra);
  const g={id:++ECO.id,kind,mem:[],state:'fight',t:22+rnd()*14,wp:null};const a=spawnMob('grizzly',x,z,{x,z,r:8},0,null,null),b=spawnMob('grizzly',x+3,z+1,{x,z,r:8},0,null,null);if(!a||!b)return null;
  for(const m of[a,b]){m.eco={g,role:'lead'};m.home={x:m.x,y:m.y,z:m.z};g.mem.push(m)}a.foe=b;b.foe=a;ECO.groups.push(g);return g}}
{const _em2=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const g=m.eco&&m.eco.g;const now=performance.now();
  if(g&&g.state==='fight'&&m.foe&&!m.tgt){const f=m.foe;if(!f.alive||f.tgt||g.t<=0){g.state='travel';g.wp=null;if(f.alive&&!f.tgt){const loser=m.hp<f.hp?m:f;loser.fleeT=now+12000;loser.panX=(loser===m?f:m).x;loser.panZ=(loser===m?f:m).z}m.foe=f.foe=null;return _em2(m,dt,dp)}
   if(m===g.mem[0])g.t-=dt;const d=Math.hypot(f.x-m.x,f.z-m.z);if(d>2.4)return[f.x,f.z,1.1];m.yaw=Math.atan2(-(f.x-m.x),-(f.z-m.z));m.biteT=(m.biteT||rnd())-dt;
   if(m.biteT<=0){m.biteT=.8+rnd()*.9;m.anim=now;const sk_=(m.cub?(m.grow||.5):(m.szK||1))/Math.max(.3,f.cub?(f.grow||.5):(f.szK||1));f.hp=Math.max(1,f.hp-Math.max(1,Math.round(ri(1,3)*(m.szK||1))));f.flash=now;f.kvx=(f.x-m.x)/(d||1)*3*sk_;f.kvz=(f.z-m.z)/(d||1)*3*sk_;if(rnd()<.3)snd&&snd('hit')}return null}
  if(g&&g.state==='hunt'){g.huntT=(g.huntT||0)+dt/Math.max(1,g.mem.length);if(g.huntT>30&&rnd()<dt*.15){/* the moose gets away: the pack gives up */g.state='travel';g.wp=null;g.huntT=0;if(g.prey&&g.prey.eco){const pg=g.prey.eco.g;pg.state='graze';pg.t=20}g.prey=null}}
  return _em2(m,dt,dp)}}
{const _ed=ecoDirector;window.ecoDirector=ecoDirector=function(){_ed();if(rnd()<.005&&ECO.groups.length<3){const a=P.yaw+(rnd()-.5)*2,r=60+rnd()*30,x=Math.round(P.x-Math.sin(a)*r),z=Math.round(P.z-Math.cos(a)*r);const c=ecoOK(x,z);if(c&&ECO_BIO.bearfight.includes(c.b)&&[2,3].includes(zoneOf(x,z).id))ecoSpawn('bearfight',x,z)}}}
/* ===================== traps, lures, contract clues, scavengers, trail signs ===================== */
function gameDays(){return(Date.now()-TIME0)/1000/DAYSEC}
it('peccary_trap',{n:'Peccary trap',ic:'pbag',img:'icons/tools/logs.png',c:'#7a5a3a',v:40,wt:2,ex:'A simple drop-door box trap for peccaries and other rainforest animals. Set it on a game trail and come back later.'});
it('bait_salmon',{n:'Salmon bait',ic:'meat',c:'#e08a7a',v:18,wt:.8,ex:'A whole salmon to put out as a lure. Bears can smell it from a long way off. Set it down, back well away, and wait.'});
RH.catchDay=RH.catchDay||{};
const TRAPS={snare:{n:'Snare',small:1},peccary_trap:{n:'Peccary trap',sp:['peccary','capybara','coati','boar','andeanfox','viscacha']}};
function trapSpot(x,z){const n=trailNear(x,z,14);return n&&n.d<2.5?{q:.25,txt:'right on a well-used game trail'}:n?{q:.10,txt:'near a game trail'}:{q:.02,txt:'somewhere animals rarely pass'}}
window.setTrap=setTrap=function(i){const id=INV[i]&&TRAPS[INV[i].id]?INV[i].id:'snare';const fx=P.x-Math.sin(P.yaw)*1.4,fz=P.z-Math.cos(P.yaw)*1.4;const y=floorAt(fx,fz,P.y+2);const c=col(Math.floor(fx),Math.floor(fz));
 if(c.zone==='town'){msg('Not inside the town.');return}if(c.b===BIO.OC||c.b===BIO.RV||y<SEA){msg('Not in water.');return}const sp=trapSpot(fx,fz);
 invRemove(id,1);RH.traps.push({x:fx,y,z:fz,kind:id,g0:gameDays(),q:sp.q,zid:zoneOf(fx,fz).id,b:c.b,caught:null});rhSave();msg(`You set the ${TRAPS[id].n.toLowerCase()} ${sp.txt}. Come back later — camping nearby is a good idea.`,'#333');dirty()};
function trapSpecies(t){const zs=Object.keys(ANIM).filter(k=>{const A=ANIM[k];return!A.legend&&!A.aq&&A.zr&&A.zr[t.zid]});if(t.kind==='peccary_trap')return TRAPS.peccary_trap.sp.filter(k=>zs.includes(k)||(k==='peccary'&&[6,7].includes(t.zid)));return zs.filter(k=>{const A=ANIM[k];return A.sz==='s'&&A.base!=='chicken'||['capybara','beaver','fox','arcticfox','andeanfox','hare','viscacha'].includes(k)})}
/* a trap's luck is rolled for the time you've been away (in game days), when you come back near it; one catch per area per day */
function trapResolve(t){if(t.caught||t.kind==null&&(t.kind='snare'))return;if(t.g0==null){t.g0=gameDays();t.q=t.q||trapSpot(t.x,t.z).q}const days=gameDays()-t.g0;if(days<.1)return;t.g0=gameDays();
 const q=Math.min(.6,(t.q||.02)*(1+lv('tracking')/100)),p=1-Math.pow(1-q,days);const area=Math.floor(t.x/200)+','+Math.floor(t.z/200),day=Math.floor(gameDays());if(RH.catchDay[area]===day)return;
 if(rnd()<p){const L=trapSpecies(t);if(!L.length)return;t.caught=L[ri(0,L.length-1)];RH.catchDay[area]=day;rhSave()}}
window.checkTrap=checkTrap=function(t){trapResolve(t);const nm=TRAPS[t.kind||'snare'].n;
 if(!t.caught){msg(`The ${nm.toLowerCase()} is still empty. ${t.q>=.2?'Good spot — give it a day or so.':t.q>=.1?'Animals pass near here. Be patient.':'Not much passes this way. Try it on a game trail.'}`,'#555');return}
 const A=ANIM[t.caught];for(const[id,q]of A.drops)invAdd(id,q);addXP('hunting',25+A.lv*3);msg(`Your ${nm.toLowerCase()} holds a ${A.n.toLowerCase()}. You take ${A.drops.map(d=>IT[d[0]].n.toLowerCase()).join(', ')}, and reset the trap.`,'#060');t.caught=null;t.g0=gameDays();rhSave();dirty()};
EXTRA_OPTS.trap=tg=>{const t=tg.e,nm=TRAPS[t.kind||'snare'].n;trapResolve(t);return[{a:t.caught?`Take the ${ANIM[t.caught].n.toLowerCase()}`:'Check',t:nm,tc:'#0ff',fn:()=>checkTrap(t)},{a:'Pick up',t:nm,tc:'#0ff',fn:()=>{const i=RH.traps.indexOf(t);if(i>=0){RH.traps.splice(i,1);invAdd(t.kind||'snare',1);rhSave();dirty()}}}]};
function drawTrap(t,now){if(Math.hypot(t.x-P.x,t.z-P.z)<60)trapResolve(t);X.reset();X.t(t.x,t.y,t.z);const W=cc('#6a4a2a'),D=cc('#4a3220');
 if(t.kind==='peccary_trap'){for(const sx of[-.6,.6])for(const sz of[-.4,.4])box(sx-.04,0,sz-.04,sx+.04,.7,sz+.04,D);for(let i=-.5;i<=.5;i+=.25)box(i-.02,.66,-.45,i+.02,.72,.45,W);for(const sz of[-.42,.42])for(let y=.1;y<.66;y+=.18)box(-.62,y,sz-.02,.62,y+.04,sz+.02,W);if(t.caught)box(-.62,0,-.45,-.56,.68,.45,W);else box(-.75,.55,-.42,-.62,.6,.42,W)}
 else{box(-.35,0,-.02,.35,.05,.02,W);box(-.02,0,-.35,.02,.05,.35,W);box(-.03,0,-.03,.03,.5,.03,W);box(-.25,.45,-.01,.25,.47,.01,cc('#c8b48a'))}
 if(t.caught&&MON[t.caught])animal({k:t.caught,x:t.x,y:t.y,z:t.z,yaw:t.yaw||(t.yaw=rnd()*TAU),d:MON[t.caught],grow:1,home:{x:t.x,y:t.y,z:t.z},ph:0,spd:0,lie:1},now,0)}
/* lures: put food out, back off, and wait. Animals come to feed; nothing is caught */
const LURES=[];
function placeLure(id){const fx=P.x-Math.sin(P.yaw)*1.5,fz=P.z-Math.cos(P.yaw)*1.5,y=floorAt(fx,fz,P.y+2);if(!isFinite(y)||y<SEA){msg('Not in the water.');return}invRemove(id,1);LURES.push({x:fx,y,z:fz,id,t:performance.now(),next:performance.now()+20000,zid:zoneOf(fx,fz).id,left:id==='bait_salmon'?90:60});msg(id==='bait_salmon'?'You lay the salmon out. Get well back and keep low — a bear will smell it.':id==='salt_lick'?'You set the salt lick down. Back well off and wait.':'You put the meat out as a lure. Back off and wait.','#333');dirty()}
function lureSpecies(l){const z=l.zid;const has=k=>ANIM[k]&&ANIM[k].zr&&ANIM[k].zr[z];if(l.id==='bait_salmon'){const b=['grizzly','specbear','polar'].filter(has);return b.length?b:['grizzly']}const pr=Object.keys(ANIM).filter(k=>has(k)&&!ANIM[k].legend&&!ANIM[k].aq&&(ANIM[k].tm==='aggr'||['fox','arcticfox','andeanfox','wolverine','coati'].includes(k)));return pr}
function lureTick(){const now=performance.now();for(let i=LURES.length-1;i>=0;i--){const l=LURES[i],d=Math.hypot(l.x-P.x,l.z-P.z);
  if(l.g){if(!l.g.mem.some(m=>m.alive)||l.g.state!=='feed'){LURES.splice(i,1);continue}l.left-=1;if(l.left<=0){LURES.splice(i,1);l.g.state='travel';l.g.wp=null}continue}
  if(now<l.next||d>260)continue;l.next=now+12000;if(d<20*stealthK())continue;/* you're too close: nothing comes */if(rnd()>.6)continue;
  const L=lureSpecies(l);if(!L.length)continue;const k=L[ri(0,L.length-1)];const a=Math.atan2(l.z-P.z,l.x-P.x)+(rnd()-.5)*1.4,r=45+rnd()*20;const x=Math.round(l.x+Math.cos(a)*r),z=Math.round(l.z+Math.sin(a)*r);if(!ecoOK(x,z))continue;
  const g=ecoHerd(k,1,x,z);if(!g)continue;g.state='feed';g.t=26+rnd()*8;g.lure=1;g.carc={k,x:l.x,y:l.y,z:l.z};l.g=g;for(const m of g.mem)m.calm=0;msg('Something is moving in, towards the bait.','#a40')}}
function drawLure(l){X.reset();X.t(l.x,l.y+.02,l.z);X.r(1,1.1);if(l.id==='bait_salmon'){const S=cc('#c8ccd0'),Pk=cc('#d87a6a');box(-.09,0,-.42,.09,.16,.3,S);box(-.07,.15,-.38,.07,.19,.26,cc('#5a6a7a'));box(-.06,.02,-.4,.06,.14,-.3,Pk);tri([0,.02,.3],[0,.18,.52],[0,.02,.52],S);box(-.04,.04,-.52,.04,.12,-.42,S)}
 else{box(-.22,0,-.16,.22,.14,.16,cc('#9a3a2a'));box(-.18,.14,-.12,.16,.2,.1,cc('#b84a3a'))}}
const _rhIO=rhInvOps;window.rhInvOps=rhInvOps=function(s,i,op){_rhIO(s,i,op);if(s.id==='peccary_trap')op('Set trap',()=>setTrap(i));if(['bait_salmon','game_meat','large_meat','lure_meat','salt_lick'].includes(s.id))op('Put out as a lure',()=>placeLure(s.id))};
/* contract clues: signs pointing to the animal you've been hired to find (they guide you; they don't promise it's close) */
CLUEK.salmon='A half-eaten salmon';CLUEK.rub='A scraped sapling';
function contractClueTick(){const c=RH.con;if(!c||!ANIM[c.sp])return;const A=ANIM[c.sp],zid=zoneOf(Math.floor(P.x),Math.floor(P.z)).id;if(!A.zr[zid])return;if(RH.clues.filter(q=>q.con).length>=8)return;if(rnd()>.35)return;
 const bear=A.bear||A.base==='bear'||A.base==='polar',cat=A.mdl==='cat',wolf=A.base==='wolf';let type=bear?(rnd()<.5?'salmon':'claw'):cat?(rnd()<.5?'claw':'bones'):wolf?(rnd()<.5?'bones':'print'):A.antler?'rub':rnd()<.5?'scat':'plants';
 const a=P.yaw+(rnd()-.5)*2.2,r=40+rnd()*70;let x=P.x-Math.sin(a)*r,z=P.z-Math.cos(a)*r;if(type==='salmon'){const sh=findShore(Math.round(x),Math.round(z),45);if(!sh){type='claw'}else{x=sh.x;z=sh.z}}
 const ac=ecoOK(Math.round(x),Math.round(z));if(!ac&&type!=='salmon')return;dropClue(type,c.sp,x,z);const q=RH.clues[RH.clues.length-1];if(q){q.con=1;q.t=Date.now()+600000}}
{const _ct=clueText;window.clueText=clueText=function(c){if(c.type==='salmon')return lv('tracking')<30?'A half-eaten salmon on the bank. Something big has been fishing here.':`A salmon, the belly torn out and left — a bear has been fishing this shore${c.con?', and recently':''}.`;if(c.type==='rub')return lv('tracking')<30?'A young tree with its bark scraped raw.':`Bark rubbed off a sapling by antlers: ${(ANIM[c.sp]||{n:'deer'}).n.toLowerCase()}.`;return _ct(c)}}
{const _dc=drawClue;window.drawClue=drawClue=function(c){if(c.type==='salmon'){drawLure({x:c.x,y:c.y,z:c.z,id:'bait_salmon'});X.reset();X.t(c.x,c.y+.02,c.z);box(-.1,0,-.05,.1,.03,.2,cc('#7a1a12'));return}if(c.type==='rub'){X.reset();X.t(c.x,c.y,c.z);cyl(0,0,0,.07,.05,1.6,6,cc('#6a5a3a'));box(-.075,.4,-.075,.075,1.1,.075,cc('#d8c8a0'));return}return _dc(c)}}
/* scavengers: leave a kill unharvested and something will come for it; what's left may be little more than bones */
function scavTick(){const now=performance.now();for(const c of CARC){if(!c.loot||c.scav||now-c.t<90000)continue;const d=Math.hypot(c.x-P.x,c.z-P.z);if(d>200||d<25)continue;if(rnd()>.25)continue;c.scav=1;
  const zid=zoneOf(Math.floor(c.x),Math.floor(c.z)).id;const pool=Object.keys(ANIM).filter(k=>{const A=ANIM[k];return A.zr&&A.zr[zid]&&!A.legend&&!A.aq&&(A.tm==='aggr'||['fox','arcticfox','andeanfox','wolverine','coati','condor','eagle'].includes(k))});if(!pool.length)continue;
  const k=pool[ri(0,pool.length-1)];const a=Math.atan2(c.z-P.z,c.x-P.x)+(rnd()-.5),r=38;const x=Math.round(c.x+Math.cos(a)*r),z=Math.round(c.z+Math.sin(a)*r);if(!ecoOK(x,z))continue;const g=ecoHerd(k,ANIM[k].base==='wolf'?ri(2,3):1,x,z);if(!g)continue;g.state='feed';g.t=90;g.carc=c;c.scavG=g}
 for(const c of CARC){const g=c.scavG;if(!g||!c.loot)continue;if(!g.mem.some(m=>m.alive&&Math.hypot(m.x-c.x,m.z-c.z)<3))continue;if(rnd()<.2){const i=c.loot.findIndex(l=>/meat/.test(l.id));if(i>=0){c.loot[i].q--;if(c.loot[i].q<=0)c.loot.splice(i,1)}else if(!c.picked){c.picked=1;c.loot=c.loot.filter(l=>!/hide|pelt|fur|fleece|skin/.test(l.id)||rnd()<.5)}}}}
/* the game trails show themselves: faint prints and the odd sign along them, matched to what lives here */
function trailSignTick(){const n=trailNear(P.x,P.z,40);if(!n)return;const zid=n.T.zid;const pool=Object.keys(ANIM).filter(k=>{const A=ANIM[k];return A.zr&&A.zr[zid]&&!A.legend&&!A.aq&&A.base!=='chicken'&&(n.T.kind==='pred'?A.tm!=='flee':A.tm!=='aggr')});if(!pool.length)return;
 const sp=pool[ri(0,pool.length-1)],T=n.T.pts;let j=0,bd=1e9;for(let i=0;i<T.length;i++){const d=Math.hypot(T[i][0]-P.x,T[i][1]-P.z);if(d<bd){bd=d;j=i}}const dir=rnd()<.5?1:-1;const k0=j+dir*ri(2,6);if(!T[k0]||!T[k0+dir])return;
 const[ax,az]=T[k0];
 if(rnd()<.25)dropClue(rnd()<.6?'print':'scat',sp,ax,az)}
window.__FPA=.42;/* fresh tracks from animals actually moving about stand out; trail prints are far fainter */
setInterval(()=>{try{if(PAUSED||P.dead)return;lureTick();scavTick();trailSignTick()}catch(e){}},3000);setInterval(()=>{try{if(!PAUSED&&!P.dead)contractClueTick()}catch(e){}},15000);

/* footprints on the ground can be studied too: look at one and press R */
{const _ec=extraCand;extraCand=function(cand){_ec(cand);if(typeof PRINTS==='undefined')return;let n=0;for(let i=PRINTS.length-1;i>=0&&n<40;i--){const q=PRINTS[i];if(!q[5]||Math.abs(q[0]-P.x)>5||Math.abs(q[2]-P.z)>5)continue;n++;cand.push({e:q,type:'print',b:{x0:q[0]-.35,x1:q[0]+.35,y0:q[1]-.6,y1:q[1]+.55,z0:q[2]-.35,z1:q[2]+.35}})}}}
EXTRA_OPTS.print=tg=>{const q=tg.e,c={type:'print',sp:q[5],t:q[6]||Date.now(),yaw:q[3],x:q[0],y:q[1],z:q[2],seen:q.seen};return[{a:'Study',t:'Footprints',tc:'#c8a060',fn:()=>{examineClue(c);if(!q.seen){q.seen=1}}}]};

/* ===== game trails drawn as worn-in footprints: very faint, and sized so you can tell small, medium and large animals apart ===== */
function trailInfo(T){if(T.sz)return T;const zid=T.zid,rng=mkRng(9137+T.id*31);const pool=Object.keys(ANIM).filter(k=>{const A=ANIM[k];return A.zr&&A.zr[zid]&&!A.legend&&!A.aq&&A.base!=='chicken'&&!A.farm&&(T.kind==='pred'?A.tm!=='flee':A.tm!=='aggr')});
 const pick=pool.length?pool[Math.floor(rng()*pool.length)]:'deer';T.sz=(ANIM[pick]||{}).sz||'m';T.sp=pool.filter(k=>(ANIM[k].sz||'m')===T.sz);return T}
/* trail prints are vague trampled smudges: you can read the size of what uses it, not the species */
const TPK={s:{st:.5,w:.28,r:.05,a:.05,n:1},m:{st:.6,w:.55,r:.09,a:.055,n:1},l:{st:.7,w:.95,r:.15,a:.06,n:2}};
/* game trails read as trampled ground: a soft, ragged worn band (narrow for small animals, broad for big ones) with a few scuffs */
function drawTrailPrints(){const f=fwd(),cx=Math.floor(CAM.x/ATC),cz=Math.floor(CAM.z/ATC),seen=new Set();
 for(let dz=-8;dz<=8;dz++)for(let dx=-8;dx<=8;dx++){const L=ATGRID.get((cx+dx)*100003+cz+dz);if(!L)continue;for(const sg of L){if(seen.has(sg))continue;seen.add(sg);const[ax,az,bx,bz,T]=sg;trailInfo(T);const K0=TPK[T.sz],K=window.__trailX?Object.assign({},K0,{a:Math.min(.6,K0.a*10)}):K0,len=Math.hypot(bx-ax,bz-az);if(!len)continue;const ux=(bx-ax)/len,uz=(bz-az)/len,nx=-uz,nz=ux;
  if(Math.min(Math.hypot(ax-CAM.x,az-CAM.z),Math.hypot(bx-CAM.x,bz-CAM.z))>len+260)continue;let prev=null,dd=0;for(let t=0;t<=len+1e-3;t+=K.st*Math.max(1,dd/30)){const tt=Math.min(t,len),x0=ax+ux*tt,z0=az+uz*tt;const ddx=x0-CAM.x,ddz=z0-CAM.z;dd=Math.sqrt(ddx*ddx+ddz*ddz);if(dd>250||ddx*f.x+ddz*f.z<-2){prev=null;continue}
   const hx=Math.floor(x0*3),hz=Math.floor(z0*3),w=K.w*(.7+.6*h3(hx,74,hz)),c=(h3(hx,75,hz)-.5)*K.w*.5;const pts=[];for(const[o_,a_]of[[-w+c,K.a*.6],[-w*.45+c,K.a],[w*.45+c,K.a],[w+c,K.a*.6]]){const x=x0+nx*o_,z=z0+nz*o_,y=terrH(x,z);pts.push(isNaN(y)?null:[x,y+.035,z,a_])}
   if(prev&&pts.every(Boolean)&&prev.every(Boolean)){for(let i=0;i<3;i++){const A=prev[i],B=prev[i+1],C=pts[i+1],D=pts[i];const ea=i===1?1:.55;DEC.push(A[0],A[1],A[2],A[3]*ea,B[0],B[1],B[2],B[3]*ea,C[0],C[1],C[2],C[3]*ea,A[0],A[1],A[2],A[3]*ea,C[0],C[1],C[2],C[3]*ea,D[0],D[1],D[2],D[3]*ea)}}prev=pts;
   DECA=K.a*.9;if(dd<55)for(let k=0;k<K.n;k++){const r1=h3(hx+k*7,71,hz),r2=h3(hx+k*7,72,hz),r3=h3(hx+k*7,73,hz);if(r3>.45)continue;const off=(r1-.5)*1.6*w,x=x0+nx*off,z=z0+nz*off,y=terrH(x,z);if(!isNaN(y))smudge(x,y+.04,z,r3*TAU,K.r*(.8+r2*.5),K.r*(1.2+r1*.6))}}}}}
function smudge(x,y,z,yaw,r,rl){const s=Math.sin(yaw),c=Math.cos(yaw);let px=null,pz=null;for(let k=0;k<=7;k++){const an=k/7*TAU,u=Math.cos(an)*r,v=Math.sin(an)*rl,qx=x+u*c+v*s,qz=z-u*s+v*c;if(px!=null)DEC.push(x,y,z,DECA,px,y,pz,DECA,qx,y,qz,DECA);px=qx;pz=qz}}
/* live prints: each species' own foot */
const PSHAPE={deer:'cloven',marshdeer:'cloven',reindeer:'cloven',vicuna:'cloven',guanaco:'cloven',moose:'moose',boar:'pig',peccary:'pig',cow:'cattle',hcattle:'cattle',muskox:'cattle',sheep:'cloven',goat:'goat',horse:'horse',
 wolf:'dog',fox:'fox',arcticfox:'fox',andeanfox:'fox',manedwolf:'fox',jaguar:'cat',puma:'cat',lynx:'cat',ocelot:'cat',grizzly:'bear',specbear:'bear',polar:'polar',wolverine:'mustelid',coati:'mustelid',
 hare:'hare',viscacha:'hare',beaver:'beaver',capybara:'capy',tapir:'tapir',caiman:'hand',howler:'hand',capuchin:'hand',anteater:'anteater',snake:'snake',anaconda:'snake',seal:'drag'};
function livePrint(x,y,z,yaw,sp,scale){const A=ANIM[sp]||{};let t=PSHAPE[sp]||(A.base==='chicken'?'bird':A.mdl==='cat'?'cat':A.bear||A.base==='bear'?'bear':A.base==='wolf'?'dog':A.base==='deer'?'cloven':'dog');
 const k=Math.max(.5,Math.min(2.2,scale||1));const B=(a,bb,r,rl)=>printShape(null,x,y,z,yaw,null,a*k,bb*k,r*k,(rl||r)*k);
 switch(t){case'cloven':B(-.03,0,.026,.075);B(.03,0,.026,.075);B(-.022,.07,.014,.018);B(.022,.07,.014,.018);break;
  case'moose':B(-.04,0,.035,.095);B(.04,0,.035,.095);B(-.05,-.13,.016);B(.05,-.13,.016);break;
  case'pig':B(-.032,.01,.03,.055);B(.032,.01,.03,.055);B(-.07,-.07,.015);B(.07,-.07,.015);break;
  case'cattle':B(-.045,0,.045,.07);B(.045,0,.045,.07);break;
  case'goat':B(-.04,.01,.032,.05);B(.04,.01,.032,.05);B(-.05,.06,.022,.02);B(.05,.06,.022,.02);break;
  case'horse':for(let i=0;i<7;i++){const an=-1.2+i*.4;B(Math.sin(an)*.08,Math.cos(an)*.08-.02,.025)}B(0,-.03,.03,.04);break;
  case'dog':B(0,-.03,.045,.04);for(const[a,bb]of[[-.045,.045],[-.016,.072],[.016,.072],[.045,.045]])B(a,bb,.016,.02);for(const[a,bb]of[[-.052,.075],[-.018,.105],[.018,.105],[.052,.075]])B(a,bb,.006,.009);break;
  case'fox':B(0,-.02,.03,.03);for(const[a,bb]of[[-.03,.035],[-.01,.058],[.01,.058],[.03,.035]])B(a,bb,.011,.014);for(const[a,bb]of[[-.01,.08],[.01,.08]])B(a,bb,.004,.006);break;
  case'cat':B(0,-.03,.055,.045);for(const[a,bb]of[[-.06,.035],[-.022,.07],[.022,.07],[.06,.035]])B(a,bb,.02,.024);break;
  case'bear':B(0,-.06,.1,.07);for(const a of[-.1,-.05,0,.05,.1]){const yy=.05+(Math.abs(a)<.06?.02:0);B(a,yy,.025,.03);B(a*1.1,yy+.085,.008,.02)}break;
  case'polar':B(0,-.05,.13,.1);for(const a of[-.12,-.06,0,.06,.12])B(a,.08+(Math.abs(a)<.07?.02:0),.034,.036);break;
  case'mustelid':B(0,-.02,.04,.03);for(let i=0;i<5;i++){const an=-1+i*.5;B(Math.sin(an)*.05,.02+Math.cos(an)*.04,.012,.015);B(Math.sin(an)*.07,.02+Math.cos(an)*.06,.004,.008)}break;
  case'hare':B(-.03,.06,.022,.07);B(.03,.06,.022,.07);B(0,-.07,.018,.025);B(0,-.12,.018,.025);break;
  case'beaver':B(0,-.03,.04,.05);for(let i=0;i<5;i++){const an=-.9+i*.45;B(Math.sin(an)*.08,.02+Math.cos(an)*.07,.012,.02)}break;
  case'capy':B(0,-.02,.04,.035);for(const a of[-.045,-.015,.015,.045])B(a,.05,.014,.024);break;
  case'tapir':B(0,-.03,.05,.045);for(const a of[-.05,0,.05])B(a,.05+(a?0:.012),.022,.028);break;
  case'hand':B(0,-.02,.035,.04);for(let i=0;i<5;i++){const an=-1.1+i*.55;B(Math.sin(an)*.06,.02+Math.cos(an)*.05,.009,.024)}break;
  case'anteater':B(0,0,.03,.07);B(.03,.06,.01,.02);break;
  case'snake':for(let i=0;i<6;i++)B(Math.sin(i*1.1)*.06,i*.06-.15,.03,.035);break;
  case'drag':B(-.06,0,.02,.12);B(.06,0,.02,.12);break;
  default:for(const an of[-.6,0,.6])B(Math.sin(an)*.05,Math.cos(an)*.05,.008,.05);B(0,-.03,.006,.025)}}
let DEC=[],DECA=.15;function printShape(_,x,y,z,yaw,sz,a0,b0,r0,rl0){const s=Math.sin(yaw),c=Math.cos(yaw);const blob=(a,b,r,rl)=>{const cx_=x+a*c+b*s,cz_=z-a*s+b*c;let px=null,pz=null;for(let k=0;k<=6;k++){const an=k/6*TAU,u=Math.cos(an)*r,v=Math.sin(an)*(rl||r),qx=x+(a+u)*c+(b+v)*s,qz=z-(a+u)*s+(b+v)*c;if(px!=null)DEC.push(cx_,y,cz_,DECA,px,y,pz,DECA,qx,y,qz,DECA);px=qx;pz=qz}};if(a0!=null){blob(a0,b0,r0,rl0);return}
 if(sz==='s'){blob(0,0,.055);blob(.07,.09,.035);blob(-.07,.09,.035)}
 else if(sz==='m'){/* cloven hoof */blob(-.05,0,.045,.1);blob(.05,0,.045,.1)}
 else{/* big pad with toes */blob(0,-.05,.15,.12);for(const a of[-.14,-.05,.05,.14])blob(a,.14,.045)}}

/* study a game trail: its print size says small, medium or large; the biome narrows it down; tracking skill sharpens the guess */
{const _ec=extraCand;extraCand=function(cand){_ec(cand);const n=trailNear(P.x,P.z,5);if(!n)return;const y=terrH(n.x,n.z);if(isNaN(y))return;cand.push({e:n,type:'tprint',b:{x0:n.x-.7,x1:n.x+.7,y0:y-.6,y1:y+.5,z0:n.z-.7,z1:n.z+.7}})}}
EXTRA_OPTS.tprint=tg=>{const T=trailInfo(tg.e.T);const nm={s:'Small tracks',m:'Medium tracks',l:'Large tracks'}[T.sz];return[{a:'Study',t:`Game trail · ${nm.toLowerCase()}`,tc:'#c8a060',fn:()=>{const L=lv('tracking'),names=T.sp.map(k=>ANIM[k].n.toLowerCase());
 const what={s:'small animals — hares, foxes and the like',m:'medium-sized animals',l:'large animals'}[T.sz];let t=`A game trail, worn in by ${what}.`;
 if(L>=20&&names.length)t+=` Around here that likely means ${names.length>1?names.slice(0,-1).join(', ')+' or '+names[names.length-1]:names[0]}.`;if(L>=45)t+=T.kind==='pred'?' It runs between cover and open ground — a hunting route.':' It runs between feeding ground and water.';
 showStudy('Game trail',t);msg(t,'#5a3a1a');if(!T.studied){T.studied=1;addXP('tracking',10)}}}]};
/* ===================== giant lookout trees: build a platform in the crown, climb the ladder, scan for animals ===================== */
function giantTop(o){return Math.round(o.y+(GTOP[o.k]||4.4)*(o.sc||2.6)-.5)}
function buildLookout(o){if(!invCount('hammer')){msg('You need your hammer.');return}const log=pitLogs();if(!log||invCount(log)<6){msg('You need 6 logs to build a lookout platform.');return}
 const x=Math.floor(o.x),z=Math.floor(o.z),py=giantTop(o);invRemove(log,6);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)setB(x+dx,py,z+dz,BARRIER,1);/* an invisible solid floor; the deck you see is the model on top */
 GIANTP.set(x+','+z,{py});try{localStorage.setItem('rh_giantp',JSON.stringify([...GIANTP]))}catch(e){}
 const c=CHUNKS.get(ck(Math.floor(x/CH),Math.floor(z/CH)));if(c){o.plat=1;c.objs.push({t:'lookplat',x:o.x,y:o.y,z:o.z,py,k:o.k});c.odirty=1;c.dirty=1}addXP('construction',60);msg('You haul the planks up and lash a lookout platform into the crown. Click the tree to go up.','#060');dirty()}
function climbUp(o){const gp=GIANTP.get(Math.floor(o.x)+','+Math.floor(o.z));if(!gp)return;P.x=o.x;P.z=o.z+.6;P.y=gp.py+1.02;P.vx=P.vy=P.vz=0;P.look={x:o.x,z:o.z,py:gp.py,gy:o.y};msg('You climb to the platform. From up here you can see animals a long way off.','#333')}
function climbDown(){const L=P.look;if(!L)return;P.x=L.x+.9;P.z=L.z;P.y=L.gy+.05;P.vx=P.vy=P.vz=0;P.look=null;msg('You climb back down.','#333')}
{const _o2=opts0;window.opts0=opts0=function(tg){if(tg&&tg.type==='obj'&&tg.e&&tg.e.t==='tree'&&tg.e.giant){const o=tg.e,built=GIANTP.has(Math.floor(o.x)+','+Math.floor(o.z)),nm=`Giant ${TREES[o.k]?TREES[o.k].n.toLowerCase():'tree'}`;
  return built?(P.look?(P.pitch<-.5?[{a:'Go down',t:nm,tc:'#0ff',fn:climbDown}]:[]):[{a:'Go up to the lookout',t:nm,tc:'#0ff',fn:()=>climbUp(o)}]):[{a:'Build lookout platform (6 logs)',t:nm,tc:'#0ff',fn:()=>buildLookout(o)},{a:'Examine',t:nm,tc:'#0ff',fn:()=>msg('A huge old tree, standing well above the canopy. A platform in its crown would make a fine lookout — no shelter, though.')}]}
 if(tg&&tg.type==='ladtop')return P.pitch<-.5?[{a:'Go down',t:'Lookout',tc:'#0ff',fn:climbDown}]:[];return _o2(tg)}}
{const _ec=extraCand;extraCand=function(cand){_ec(cand);const L=P.look;if(!L)return;cand.push({e:L,type:'ladtop',b:{x0:L.x-1.6,x1:L.x+1.6,y0:L.py+.95,y1:L.py+1.12,z0:L.z-1.6,z1:L.z+1.6}})}}
/* unsticking: an animal that's trying to move but has stalled beside a trunk or rock steps sideways round it */
{const _mf3=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf3(m,dt);if(!m.alive||m.aq||!ANIM[m.k])return;
  const moved=Math.hypot(m.x-ox,m.z-oz),want=(m.spd||0)*dt;if(want>.01&&moved<want*.25){m.stall=(m.stall||0)+dt}else m.stall=Math.max(0,(m.stall||0)-dt*2);
  if(m.stall>.35){m.stall=0;let nx=0,nz=0,bd=9;for(const t of trunksNear(m.x,m.z)){const d=Math.hypot(m.x-t.x,m.z-t.z);if(d<bd){bd=d;nx=(m.x-t.x)/(d||1);nz=(m.z-t.z)/(d||1)}}
   if(bd>=9){const a=m.yaw+(rnd()<.5?1.4:-1.4);nx=-Math.sin(a);nz=-Math.cos(a)}const f=-Math.sin(m.yaw),g=-Math.cos(m.yaw),side=(f*-nz+g*nx)>=0?1:-1;const tx=-nz*side,tz=nx*side;
   m.kvx=(tx+nx*.4)*3.2;m.kvz=(tz+nz*.4)*3.2}}}
/* a giant tree is easy to aim at: its whole trunk counts, not just the foot */
{const _ec=extraCand;extraCand=function(cand){_ec(cand);const cx=Math.floor(P.x/CH),cz=Math.floor(P.z/CH);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=CHUNKS.get(ck(cx+dx,cz+dz));if(!c||!c.objs)continue;for(const o of c.objs){if(!o.giant||Math.abs(o.x-P.x)>14||Math.abs(o.z-P.z)>14)continue;const r=.45*(o.sc||2.6),top=giantTop(o)-o.y;cand.push({e:o,type:'obj',c,b:{x0:o.x-r,x1:o.x+r,y0:o.y,y1:o.y+top,z0:o.z-r,z1:o.z+r}})}}}}

{const _mf4=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(P.look&&m.tgt&&ANIM[m.k])m.tgt=0;return _mf4(m,dt)}}

/* standing on any lookout deck counts as being up the lookout (so the rail holds you, whichever way you got there) */
setInterval(()=>{if(P.look||P.dead||P.fly)return;for(const[k,gp]of GIANTP){const[x,z]=k.split(',').map(Number);if(Math.abs(P.x-x-.5)<1.8&&Math.abs(P.z-z-.5)<1.8&&P.y>gp.py+.5&&P.y<gp.py+3){const c=col(x,z);P.look={x:x+.5,z:z+.5,py:gp.py,gy:c.h+1};break}}},250);
setTimeout(()=>{for(const[k,gp]of GIANTP){const[x,z]=k.split(',').map(Number);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)setB(x+dx,gp.py,z+dz,BARRIER,1);const c=CHUNKS.get(ck(Math.floor(x/CH),Math.floor(z/CH)));if(c){c.dirty=1}}},4000);

/* body motion on top of the leg cycle: a bob when walking, a bounding gallop when running, a lunge (or, for bears, rearing up) when attacking, slow breathing at rest */
function animPose(m,now,A){const sz=(typeof mobSize==='function'?mobSize(m):1)||1,sp=m.spd||0,ph=m.ph||0,run=sp>(MSPD[m.k]||3)*1.15;let y=0,z=0,p=0;m.__lsK=1;
 if(sp>.1){if(run){y=Math.abs(Math.sin(ph))*.14*sz;p=Math.sin(ph*2)*.08;m.__lsK=1.45}else{y=Math.abs(Math.sin(ph))*.06*sz;p=Math.sin(ph*2)*.035}}
 else y=Math.sin(now/700+(m.home?m.home.x:0))*.008*sz;
 const at=now-(m.anim||-1e9);if(at<480){const t=Math.sin(at/480*Math.PI);if(A&&(A.bear||A.base==='bear'||A.base==='polar')){p+=t*.55;y+=t*.25*sz}else{z-=t*.35*sz;p-=t*.22;y+=t*.04*sz}}
 if(m.wind>0){p+=.08}return{y,z,p}}
/* fighting animals stay locked on each other; hunting packs stay on their prey */
{const _mf5=mobFrame;window.mobFrame=mobFrame=function(m,dt){const g=m.eco&&m.eco.g;if(ANIM[m.k]&&g&&((g.state==='fight'&&m.foe&&m.foe.alive)||(g.state==='hunt'&&g.prey&&g.prey.alive)||(g.state==='feed'&&g.carc&&g.carc.k&&g.mem.length&&m.k!==undefined&&false))){m.tgt=0;m.rallied=1}return _mf5(m,dt)}}
/* blood: sprays when animals bite each other, and splashes on the ground that fade */
const BLOOD=[];function bleed(m,n){if(typeof burst==='function')burst(m.x,m.y+(typeof mobH==='function'?mobH(m):1)*.6,m.z,'#8a0a0a',n||7,.1);for(let i=0;i<2;i++){const a=rnd()*TAU,r=rnd()*.8*(mobSize(m)||1),x=m.x+Math.cos(a)*r,z=m.z+Math.sin(a)*r,y=terrH(x,z);if(!isNaN(y))BLOOD.push({x,y,z,r:.08+rnd()*.14,yaw:rnd()*TAU,t:performance.now()})}if(BLOOD.length>300)BLOOD.splice(0,60)}
{let lastHp=new WeakMap();setInterval(()=>{for(const m of MOBS){if(!m.alive||!ANIM[m.k])continue;const h=lastHp.get(m);if(h!=null&&m.hp<h&&m.flash&&performance.now()-m.flash<400&&!(m.tgtHitByP))bleed(m,6);lastHp.set(m,m.hp)}},120)}
/* animals use the game trails: when they wander or travel and a trail is near, they mostly pick their next stop along it */
{const _nw=newWp;window.newWp=newWp=function(g,lead,dist){const n=typeof trailNear==='function'&&(trailNear(lead.x,lead.z,70,lead.k)||trailNear(lead.x,lead.z,40));if(n&&rnd()<.7){const P_=n.T.pts;let j=0,bd=1e9;for(let i=0;i<P_.length;i++){const d=Math.hypot(P_[i][0]-lead.x,P_[i][1]-lead.z);if(d<bd){bd=d;j=i}}g.dirT=g.dirT||(rnd()<.5?1:-1);let k=j+g.dirT*Math.max(2,Math.round(dist/8));if(k<0||k>=P_.length){g.dirT=-g.dirT;k=j+g.dirT*Math.max(2,Math.round(dist/8))}k=Math.max(0,Math.min(P_.length-1,k));return{x:P_[k][0]+(rnd()-.5)*1.5,z:P_[k][1]+(rnd()-.5)*1.5}}return _nw(g,lead,dist)}}
/* ===== trees vs animals, properly: a trunk is a round obstacle animals slide round, not a square block they snag on ===== */
function treeCell(x,z){const c=CHUNKS.get(ck(Math.floor(x/CH),Math.floor(z/CH)));if(!c||!c.objs)return false;if(!c.tcells){c.tcells=new Set();for(const o of c.objs)if(o.t==='tree')c.tcells.add(Math.floor(o.x)*100003+Math.floor(o.z))}return c.tcells.has(Math.floor(x)*100003+Math.floor(z))}
{const _gb=getB;window.getB=getB=function(x,y,z){const b=_gb(x,y,z);if(window.__mm&&b===BARRIER&&treeCell(x,z))return A;return b}}
{const _me2=moveEnt;window.moveEnt=moveEnt=function(m,dx,dz,r,h,noStep){if(!ANIM[m.k])return _me2(m,dx,dz,r,h,noStep);window.__mm=1;try{return _me2(m,dx,dz,r,h,noStep)}finally{window.__mm=0}}}
/* steer before bumping: if the next step would go into a trunk, turn along it */
{const _mf6=mobFrame;window.mobFrame=mobFrame=function(m,dt){const ox=m.x,oz=m.z;_mf6(m,dt);if(!m.alive||m.aq||!ANIM[m.k])return;const vx=m.x-ox,vz=m.z-oz,v=Math.hypot(vx,vz);const r=(mobSize(m)||1)*.35;
  for(const t of trunksNear(m.x,m.z)){const dx=m.x-t.x,dz=m.z-t.z,d=Math.hypot(dx,dz),min=t.r+r+.05;if(d<min){const nx=d>1e-4?dx/d:1,nz=d>1e-4?dz/d:0;m.x=t.x+nx*min;m.z=t.z+nz*min;
   /* slide: keep the part of the step that runs along the trunk, and add a little extra so it rounds it */if(v>1e-4){const tx=-nz,tz=nx,along=(vx*tx+vz*tz)>=0?1:-1;m.x+=tx*along*v*.6;m.z+=tz*along*v*.6}}}}}
/* nothing appears inside a trunk: shift new animals to the nearest clear spot */
{const _sm=spawnMob;window.spawnMob=spawnMob=function(k,x,z,area,boss,ck_,id,respawn){const m=_sm(k,x,z,area,boss,ck_,id,respawn);if(!m||!ANIM[k])return m;const r=(mobSize(m)||1)*.4;
  const clear=(px,pz)=>trunksNear(px,pz).every(t=>Math.hypot(px-t.x,pz-t.z)>t.r+r+.2);if(clear(m.x,m.z))return m;
  for(let R=1;R<8;R+=.75)for(let a=0;a<12;a++){const px=m.x+Math.cos(a/12*TAU)*R,pz=m.z+Math.sin(a/12*TAU)*R;if(clear(px,pz)&&col(Math.floor(px),Math.floor(pz)).h>=SEA){m.x=px;m.z=pz;m.y=floorAt(px,pz,m.y+3);m.home={x:px,y:m.y,z:pz};return m}}
  m.alive=0;const i=MOBS.indexOf(m);if(i>=0)MOBS.splice(i,1);return null}}

/* animals turn up near their own species' veins */
{const _sf=speciesFor;window.speciesFor=speciesFor=function(c,zid,x,z){const L=_sf(c,zid,x,z);if(x==null)return L;for(const e of L){const A=ANIM[e[0]];if(A&&!A.aq)e[1]*=trailNear(x,z,90,e[0])?3:.5}return L}}
{const _ed3=ecoDirector;window.ecoDirector=ecoDirector=function(){window.__dirSpawn=1;try{_ed3()}finally{window.__dirSpawn=0}}}
{const _eh=ecoHerd;window.ecoHerd=ecoHerd=function(k,n,x,z){if(window.__dirSpawn&&ANIM[k]&&!ANIM[k].aq){const t=trailNear(x,z,90,k);if(t&&Math.hypot(t.x-P.x,t.z-P.z)>35){x=Math.round(t.x);z=Math.round(t.z)}}return _eh(k,n,x,z)}}

/* lures: salt licks draw grazers; whatever you asked /trap for turns up most often */
{const _ls=lureSpecies;window.lureSpecies=lureSpecies=function(l){const z=l.zid,has=k=>ANIM[k]&&ANIM[k].zr&&ANIM[k].zr[z]&&!ANIM[k].legend&&!ANIM[k].aq;let L;
 if(l.id==='salt_lick')L=Object.keys(ANIM).filter(k=>has(k)&&!ANIM[k].farm&&ANIM[k].sz!=='s'&&(ANIM[k].tm==='flee'||ANIM[k].tm==='defend')&&!['grizzly','specbear','polar'].includes(k));else L=_ls(l);
 const w=RH.lureFor;if(w&&has(w)&&rnd()<.7&&(L.includes(w)||l.id==='salt_lick'||l.id==='lure_meat'||l.id==='bait_salmon'))return[w];return L}}
{const _dl=drawLure;window.drawLure=drawLure=function(l){if(l.id!=='salt_lick')return _dl(l);X.reset();X.t(l.x,l.y+.02,l.z);box(-.22,0,-.22,.22,.26,.22,cc('#ddd6c8'));box(-.16,.26,-.16,.16,.3,.16,cc('#c8bfae'))}}
/* fewer animals about: nothing breeds out in the wild */
{const _bt=breedTick;window.breedTick=breedTick=function(){}}
/* ===== daily rhythm: walk a stretch of trail, wander and browse a while, maybe stand and rest, then back onto the trail ===== */
{const SPECIAL=new Set(['wolfhunt','bearfish','bearfam','bearfight','wolves']);
 const simple=(g,m)=>{const A=ANIM[m.k];return A&&!A.aq&&!A.bird&&!A.fly&&!A.legend&&!SPECIAL.has(g.kind)&&!g.hunter&&(g.state==='travel'||g.state==='graze')};
 const setBeh=(g,b,lead)=>{g.beh=b;g.wp=null;g.rw=null;g.paus=0;if(b==='trail'){g.bt=35+rnd()*55;g.tr=null;g.state='travel'}else if(b==='roam'){g.bt=18+rnd()*30;g.state='travel';/* wander only a little way off the trail */const n=lead&&trailNear(lead.x,lead.z,60);g.anc=n?{x:n.x,z:n.z}:lead?{x:lead.x,z:lead.z}:null}else{g.bt=12+rnd()*22;g.state='graze';g.t=g.bt}};
 function trailStep(g,lead){const k=lead.k;if(!g.tr){const n=(typeof joinTrail==='function'&&joinTrail(lead,120))||trailNear(lead.x,lead.z,90,k)||trailNear(lead.x,lead.z,50);if(!n)return null;const Pt=n.T.pts;let j=0,bd=1e9;for(let i=0;i<Pt.length;i++){const d=Math.hypot(Pt[i][0]-n.x,Pt[i][1]-n.z);if(d<bd){bd=d;j=i}}g.tr={T:n.T,j,dir:rnd()<.5?1:-1};if(n.d>3)return{x:n.x,z:n.z}}
  const t=g.tr,Pt=t.T.pts;let j=t.j+t.dir*2;if(j<0||j>=Pt.length){/* end of this vein: pick up whichever crosses here next */g.tr=null;const n=trailNear(Pt[t.j][0]+(rnd()-.5)*30,Pt[t.j][1]+(rnd()-.5)*30,40,k);if(n&&n.T!==t.T){g.tr=null;return{x:n.x,z:n.z}}t.dir=-t.dir;j=t.j+t.dir*2;g.tr=t}j=Math.max(0,Math.min(Pt.length-1,j));const pj=Pt[Math.max(0,Math.min(Pt.length-1,j-t.dir))];t.j=j;/* keep to the right-hand side of the trail, so animals going opposite ways pass each other */const dx=Pt[j][0]-pj[0],dz=Pt[j][1]-pj[1],L=Math.hypot(dx,dz)||1,side=g.side||(g.side=.7+rnd()*.4);return{x:Pt[j][0]-dz/L*side+(rnd()-.5)*.4,z:Pt[j][1]+dx/L*side+(rnd()-.5)*.4}}
 const _em3=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const r=_em3(m,dt,dp);const g=m.eco&&m.eco.g;if(!g||m.calm||m.tgt||P.dead)return r;const now=performance.now();if(m.fleeT>now)return r;
  if(!P.look&&dp<SENSE(m.k)*stealthK()*1.05)return r;if(!simple(g,m))return r;
  const lead=g.mem.find(q=>q.alive)||m,isLead=m===lead;if(!g.beh)setBeh(g,rnd()<.6?'trail':'roam',lead);
  if(isLead){g.bt-=dt;if(g.bt<=0)setBeh(g,g.beh==='trail'?'roam':g.beh==='roam'?(rnd()<.4?'rest':'trail'):'trail',lead)}
  if(g.beh==='rest'){g.state='graze';if(g.t<1)g.t=1;return r}
  g.state='travel';
  if(g.beh==='trail'){if(isLead){if(!g.wp||Math.hypot(g.wp.x-m.x,g.wp.z-m.z)<2.2){g.wp=trailStep(g,m);if(!g.wp){setBeh(g,'roam',m);return null}}return[g.wp.x,g.wp.z,.62]}
   const i=g.mem.indexOf(m),lo=(i%2?-1:1)*.55,bx=lead.x+Math.sin(lead.yaw)*(1.8+i*1.4)+Math.cos(lead.yaw)*lo,bz=lead.z+Math.cos(lead.yaw)*(1.8+i*1.4)-Math.sin(lead.yaw)*lo;const d=Math.hypot(bx-m.x,bz-m.z);if(d<.6)return null;return[bx,bz,d>4?.9:.62]}
  /* roam: amble about off the trail, stopping now and then to browse; the group spreads out loosely */
  if(isLead){if(g.paus>0){g.paus-=dt;if(rnd()<dt*.4)m.anim=now;return null}if(!g.rw||Math.hypot(g.rw.x-m.x,g.rw.z-m.z)<1.5){if(g.rw&&rnd()<.5){g.paus=2+rnd()*6;g.rw=null;return null}let w=null;const an=g.anc||{x:m.x,z:m.z};let h0=SEA;try{h0=Math.max(SEA,col(Math.floor(m.x),Math.floor(m.z)).h)}catch(e){}const af=Math.atan2(-Math.cos(m.yaw),-Math.sin(m.yaw)),ab=Math.atan2(an.z-m.z,an.x-m.x),far=Math.hypot(an.x-m.x,an.z-m.z)>14;for(let q=0;q<12&&!w;q++){/* keep wandering roughly the way it's facing (turning back towards home when it's strayed); only fall back to any direction if that's blocked */const a=q<8?(far?ab:af)+(rnd()-.5)*(far?1.4:2.2):rnd()*TAU,rr=4+rnd()*10,x=m.x+Math.cos(a)*rr,z=m.z+Math.sin(a)*rr;if(Math.hypot(x-an.x,z-an.z)>20)continue;if(!ecoOK(Math.round(x),Math.round(z)))continue;if(typeof freeAt==='function'){let ok=true;for(const f of[.33,.66,1])if(!freeAt(m,m.x+(x-m.x)*f,m.z+(z-m.z)*f,h0)){ok=false;break}if(!ok)continue}w={x,z}}g.rw=w||{x:m.x,z:m.z}}return[g.rw.x,g.rw.z,.34]}
  if(m.wt===undefined||(m.wt-=dt)<=0){m.wt=3+rnd()*6;const a=rnd()*TAU,rr=2+rnd()*5;m.wx=lead.x+Math.cos(a)*rr;m.wz=lead.z+Math.sin(a)*rr;if(rnd()<.4)m.anim=now}
  if(Math.hypot(m.wx-m.x,m.wz-m.z)>.5)return[m.wx,m.wz,Math.hypot(lead.x-m.x,lead.z-m.z)>9?.8:.34];return null}}

/* animals passing near a lure smell it, walk over, stand and eat it */
function lureDraws(l,k){const A=ANIM[k];if(!A||A.aq||A.legend)return false;const bear=['grizzly','specbear','polar'].includes(k)||A.base==='bear';
 if(l.id==='bait_salmon')return bear;if(l.id==='salt_lick')return !bear&&!A.farm&&A.sz!=='s'&&(A.tm==='flee'||A.tm==='defend');
 return A.tm==='aggr'||bear||['fox','arcticfox','andeanfox','wolverine','coati','lynx','ocelot'].includes(k)}
{const _em4=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const g=m.eco&&m.eco.g;
  if(g&&LURES.length&&!m.tgt&&!(m.fleeT>performance.now())&&(g.state==='travel'||g.state==='graze')&&!g.hunter&&m===(g.mem.find(q=>q.alive)||m)){g.lchk=(g.lchk||0)-dt;if(g.lchk<=0){g.lchk=1;
   for(const l of LURES){if(l.g&&l.g!==g)continue;const R=l.id==='bait_salmon'?45:30,d=Math.hypot(l.x-m.x,l.z-m.z);if(d>R||!lureDraws(l,m.k))continue;
    l.g=g;g.state='feed';g.t=26+rnd()*8;g.lure=1;g.carc={k:m.k,x:l.x,y:l.y,z:l.z};g.wp=null;g.beh=null;for(const q of g.mem)q.calm=0;l.left=Math.max(l.left,40);
    if(Math.hypot(l.x-P.x,l.z-P.z)<150)msg(`A ${ANIM[m.k].n.toLowerCase()} has caught the scent of your ${IT[l.id]?IT[l.id].n.toLowerCase():'lure'} and is heading to it.`,'#a40');break}}}
  /* busy eating, they're less watchful */const r=_em4(m,dt,g&&g.state==='feed'&&g.carc?dp*1.8:dp);
  /* at a lure: head down to eat, and every so often up to look around */if(!r&&g&&g.lure&&g.state==='feed'&&g.carc&&Math.hypot(g.carc.x-m.x,g.carc.z-m.z)<2.2){if(rnd()<dt*.3){m.look=(rnd()-.5)*1.4;m.lookT=performance.now()+1500+rnd()*2000}if(m.lookT>performance.now()){m.yaw=Math.atan2(-(g.carc.x-m.x),-(g.carc.z-m.z))+m.look;m.watch=performance.now()}}
  return r}}
/* sleeping beside a predator's trail is asking for a visit in the night */
function dangerTrails(x,z,R=45){const out=new Map(),rr=Math.ceil(R/ATC),cx=Math.floor(x/ATC),cz=Math.floor(z/ATC);for(let dz=-rr;dz<=rr;dz++)for(let dx=-rr;dx<=rr;dx++){const L=ATGRID.get((cx+dx)*100003+cz+dz);if(!L)continue;for(const[ax,az,bx,bz,T]of L){const k=(T.sp||[]).find(q=>ANIM[q]&&(ANIM[q].tm==='aggr'||['grizzly','specbear','polar'].includes(q))&&MOBS.some(m=>m.alive&&m.k===q&&Math.hypot(m.x-x,m.z-z)<400));if(!k)continue;const ex=bx-ax,ez=bz-az,L2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/L2;t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-ex*t,z-az-ez*t);if(d<R&&(!out.has(T)||out.get(T).d>d))out.set(T,{k,d})}}return[...out.values()]}
{const _sh=sleepHours;window.sleepHours=sleepHours=function(how,o={}){const s=o.shelter||SLEEPS;const L=dangerTrails(P.x,P.z);
  let risk=0;for(const t of L)risk+=.28*(1-t.d/45)+(t.d<10?.12:0);const indoor=s&&s.perm,fire=RESP.some(r=>r.fire&&Math.hypot(r.x+.5-P.x,r.z+.5-P.z)<6);if(indoor)risk*=.1;if(fire)risk*=.5;risk=Math.min(.75,risk);
  const hit=L.length&&rnd()<risk?L.sort((a,b)=>a.d-b.d)[0]:null;_sh(how,o);
  setTimeout(()=>{if(!hit){if(L.length&&!indoor){const n=[...new Set(L.map(t=>ANIM[t.k].n.toLowerCase()))].join(' and ');msg(`You slept close to a ${n} trail. Nothing came this time.`,'#a40')}return}
   const k=hit.k,A=ANIM[k];const a=rnd()*TAU,x=Math.round(P.x+Math.cos(a)*7),z=Math.round(P.z+Math.sin(a)*7);
   if(s&&!s.perm&&SHELTERS.includes(s)){s.dur-=Math.max(20,s.dur*.5);if(s.dur<=0){SHELTERS.splice(SHELTERS.indexOf(s),1)}saveShelters()}
   hurtP(Math.round(lv('hitpoints')*(indoor?.05:.18)),`a ${A.n.toLowerCase()} in the night`);
   const g=ecoHerd(k,1,x,z);if(g)for(const m of g.mem){m.calm=0;m.tgt=1}
   msg(`You wake in the dark to a ${A.n.toLowerCase()} at your camp — you bedded down right by its trail!`,'#a00');dirty()},1100)}}

/* some animals keep to the valleys: grizzlies live in the wooded lowlands and river bottoms, not up on the peaks */
{const _sf2=speciesFor;window.speciesFor=speciesFor=function(c,zid,x,z){const L=_sf2(c,zid,x,z);return L.filter(e=>{const A=ANIM[e[0]];return!(A&&A.maxAlt&&c&&c.h-SEA>A.maxAlt)})}}
/* ===================== population: a living 500 × 500 around you =====================
   Animals are spawned out of sight (100–250 away), at numbers that fit each species, and are let go once they're well outside that box.
   Out past 125 they're moved along cheaply (no physics), so the whole area keeps moving even where the ground isn't loaded. */
const POP_CAP={grizzly:2,polar:2,jaguar:2,puma:2,specbear:2,wolverine:1,lynx:2,anaconda:1,caiman:4,ocelot:2,wolf:5,moose:7,deer:15,reindeer:15,guanaco:15,vicuna:12,marshdeer:10,goat:10,muskox:12,horse:10,hcattle:10,capybara:10,peccary:10,coati:10,howler:10,capuchin:10,tapir:3,anteater:2,manedwolf:2,boar:8,fox:4,arcticfox:4,andeanfox:4,hare:8,viscacha:10,beaver:6,seal:8,whale:2,orca:4,eagle:2,owl:2,condor:2,snake:3,sheep:8,cow:8};
const POP_GRP={deer:[3,5],reindeer:[4,7],guanaco:[3,5],vicuna:[3,5],marshdeer:[1,3],moose:[1,3],wolf:[3,5],goat:[2,4],muskox:[4,6],horse:[3,6],hcattle:[3,5],peccary:[3,5],coati:[3,5],howler:[3,5],capuchin:[3,5],capybara:[2,4],boar:[1,3],hare:[1,2],seal:[1,3],viscacha:[2,4]};
const POP_R=210,POP_MIN=95,POP_FAR=270,POP_MAX=40;
function popCap(k,zid){if(POP_CAP[k]!=null)return POP_CAP[k];const A=ANIM[k],r=(A.zr&&A.zr[zid])||3;return A.tm==='aggr'?2:[0,15,12,8,5,3,2,1][Math.min(7,r)]}
function popCount(){const n={};let all=0;for(const m of MOBS){if(!m.alive||!ANIM[m.k]||m.flyer)continue;if(Math.abs(m.x-P.x)>POP_R+20||Math.abs(m.z-P.z)>POP_R+20)continue;n[m.k]=(n[m.k]||0)+1;all++}return{n,all}}
const isBear=k=>['grizzly','specbear','polar'].includes(k);
const rareK=k=>{const A=ANIM[k];return A&&(A.tm==='aggr'||isBear(k)||(POP_CAP[k]||9)<=2)&&!A.aq};
/* sign left near a rare animal so you know it's about: on its trail, within 100 of it */
function signFor(k,x,z){const A=ANIM[k];let type,px=x,pz=z;const t=trailNear(x,z,90,k);if(t&&Math.hypot(t.x-x,t.z-z)<90){const a=rnd()*TAU;px=t.x+Math.cos(a)*1.5;pz=t.z+Math.sin(a)*1.5}
 if(isBear(k)){const sh=k!=='polar'&&findShore(Math.round(x),Math.round(z),80);if(sh&&rnd()<.45){type='salmon';px=sh.x;pz=sh.z}else type=k==='polar'?'bones':'scratch'}
 else if(A.mdl==='cat'||k==='lynx'||k==='wolverine')type=rnd()<.5?'scratch':'bones';else if(A.base==='wolf')type=rnd()<.5?'bones':'scat';else type='scat';
 RH.clues.push({type,sp:k,x:px,y:NaN,z:pz,yaw:rnd()*TAU,t:Date.now(),pend:1,legend:false});if(RH.clues.length>220)RH.clues.shift()}
/* pending signs are settled once their ground is loaded: scratches move onto the nearest trunk */
setInterval(()=>{for(const c of RH.clues){if(!c.pend)continue;if(!CHUNKS.get(ck(Math.floor(c.x/CH),Math.floor(c.z/CH))))continue;
  if(c.type==='scratch'){let best=null,bd=14;for(const t of trunksNear(c.x,c.z)){const d=Math.hypot(t.x-c.x,t.z-c.z);if(d<bd){bd=d;best=t}}
   if(best){const a=Math.atan2(c.z-best.z,c.x-best.x)||rnd()*TAU;c.tx=best.x;c.tz=best.z;c.tr=best.r;c.x=best.x+Math.cos(a)*(best.r+.04);c.z=best.z+Math.sin(a)*(best.r+.04);c.yaw=Math.atan2(Math.cos(a),Math.sin(a))}else c.type='claw'}
  const y=floorAt(c.x,c.z,250);if(!isFinite(y)||y<-1e8)continue;c.y=y;c.pend=0}},700);
{const _dc2=drawClue;window.drawClue=drawClue=function(c){if(c.pend)return;if(c.type!=='scratch')return _dc2(c);X.reset();X.t(c.x,c.y,c.z);X.r(1,c.yaw);
  /* four raw gouges down the bark, pale wood showing through */for(let i=0;i<4;i++){const ox=-.15+i*.1;box(ox-.02,.55+i*.04,-.03,ox+.02,1.4+i*.03,.04,cc('#efe2c0'));box(ox-.03,.52+i*.04,-.025,ox+.03,.57+i*.04,.035,cc('#c9b48a'))}}}
{const _ct2=clueText;window.clueText=clueText=function(c){if(c.type==='scratch'){const A=ANIM[c.sp]||{n:'animal'},T=lv('tracking');if(T<20)return'Deep scratches torn into the bark, high up. Something big has been marking this tree.';return isBear(c.sp)?`Claw marks raked deep down the bark — a ${A.n.toLowerCase()} has been marking this tree. It's about.`:`Claw marks scored into the bark — a ${A.n.toLowerCase()} has been sharpening its claws here.`}return _ct2(c)}}
{const _xc=extraCand;extraCand=function(cand){_xc(cand);for(const c of RH.clues)if(c.type==='scratch'&&!c.pend&&Math.abs(c.x-P.x)<8&&Math.abs(c.z-P.z)<8){const s=.35;cand.push({e:c,type:'clue',b:{x0:c.x-s,x1:c.x+s,y0:c.y+.3,y1:c.y+1.7,z0:c.z-s,z1:c.z+s}})}}}

window.ecoDirector=ecoDirector=function(){ECO.t++;
 for(let i=ECO.groups.length-1;i>=0;i--){const g=ECO.groups[i];g.mem=g.mem.filter(m=>m.alive||m.tgt);const far=g.mem.every(m=>{const R=m.k==='whale'||m.k==='orca'?420:POP_FAR;return(Math.abs(m.x-P.x)>R||Math.abs(m.z-P.z)>R)&&!m.tgt});if(!g.mem.length||far){for(const m of g.mem){const k=MOBS.indexOf(m);if(k>=0)MOBS.splice(k,1)}ECO.groups.splice(i,1)}}
 for(let i=CARC.length-1;i>=0;i--)if(performance.now()-CARC[i].t>(CARC[i].loot?900000:120000))CARC.splice(i,1);
 legendTick();if(Math.max(Math.abs(P.x),Math.abs(P.z))<70)return;
 const pc=popCount();if(pc.all>=POP_MAX)return;
 /* a quiet area fills up a little faster at first; after that, a slow trickle */
 const tries=pc.all<8?3:pc.all<20?1:(rnd()<.5?1:0);
 for(let q=0;q<tries;q++){let x,z,d;for(let j=0;j<6;j++){x=Math.round(P.x+(rnd()*2-1)*POP_R);z=Math.round(P.z+(rnd()*2-1)*POP_R);d=Math.hypot(x-P.x,z-P.z);if(d>=POP_MIN)break}if(d<POP_MIN)continue;
  const c=col(x,z),zid=zoneOf(x,z).id;const list=speciesFor(c,zid,x,z).filter(e=>(pc.n[e[0]]||0)<popCap(e[0],zid));if(!list.length)continue;
  const want=[RH.con&&RH.con.sp,RH.side&&RH.side.sp].filter(Boolean);for(const e of list)if(want.includes(e[0]))e[1]*=1.8;
  const k=pickW(list);if(!k)continue;const A=ANIM[k];
  if(A.aq){if(c.b===BIO.OC){ecoHerd(k,1,x,z);pc.n[k]=(pc.n[k]||0)+1}continue}
  /* onto its own trail if there's one close by, as long as that's still well out of sight */
  const t=trailNear(x,z,60,k);if(t&&Math.hypot(t.x-P.x,t.z-P.z)>=POP_MIN){x=Math.round(t.x);z=Math.round(t.z)}if(!ecoOK(x,z))continue;
  const G=POP_GRP[k]||A.g,room=popCap(k,zid)-(pc.n[k]||0);let n=Math.max(1,Math.min(room,ri(G[0],G[1])));let g=null;
  if(k==='grizzly'&&rnd()<.3){const sh=findShore(x,z,40);if(sh&&Math.hypot(sh.x-P.x,sh.z-P.z)>=POP_MIN){g=ecoSpawn('bearfish',sh.x,sh.z,sh);g&&g.mem.forEach(m=>{m.k='grizzly';m.d=MON.grizzly})}}
  if(!g&&k==='wolf'&&rnd()<.3&&zid<=2)g=ecoSpawn('wolfhunt',x,z);
  if(!g)g=ecoHerd(k,n,x,z);if(!g||!g.mem.length)continue;
  for(const m of g.mem){m.y=Math.max(SEA,col(Math.floor(m.x),Math.floor(m.z)).h)+1;m.home={x:m.x,y:m.y,z:m.z}}
  if(g.kind===k){g.state='travel';g.beh='trail';g.bt=40+rnd()*60}
  pc.n[k]=(pc.n[k]||0)+g.mem.length;pc.all+=g.mem.length;if(rareK(k))signFor(k,g.mem[0].x,g.mem[0].z)}
 /* now and then, two bears squaring up somewhere nearby */
 if(rnd()<.004&&!ECO.groups.some(g=>g.kind==='bearfight')){const a=rnd()*TAU,r=110+rnd()*80,x=Math.round(P.x+Math.cos(a)*r),z=Math.round(P.z+Math.sin(a)*r);const c=ecoOK(x,z);if(c&&ECO_BIO.bearfight.includes(c.b)&&[2,3].includes(zoneOf(x,z).id)&&c.h-SEA<48)ecoSpawn('bearfight',x,z)}};
/* far-off animals: moved along cheaply, no physics, until you come within range */
{const _mf9=mobFrame;window.mobFrame=mobFrame=function(m,dt){if(!m.alive||m.aq||!m.eco||!ANIM[m.k])return _mf9(m,dt);const d=Math.hypot(P.x-m.x,P.z-m.z);if(d<=125)return _mf9(m,dt);if(d>POP_FAR+60)return;
  const r=ecoMove(m,dt,d);if(r){const dx=r[0]-m.x,dz=r[1]-m.z,L=Math.hypot(dx,dz);if(L>.3){const sp=Math.min(L,(MSPD[m.k]||2)*.55*r[2]*dt*(m.fleeT>performance.now()?2:1));const nx=m.x+dx/L*sp,nz=m.z+dz/L*sp;const c=col(Math.floor(nx),Math.floor(nz));if(c.h>=SEA||c.ford||ANIM[m.k].shore){m.x=nx;m.z=nz;m.y=c.ford?SEA+.05:Math.max(SEA,c.h)+1}m.yaw=Math.atan2(-dx,-dz);m.spd=sp/dt}else m.spd=0}else m.spd=0}}

/* any point of a trail can be studied: look down at it and press R */
{const _xc2=extraCand;extraCand=function(cand){_xc2(cand);for(let i=cand.length-1;i>=0;i--)if(cand[i].type==='tprint')cand.splice(i,1);
  const cp=Math.cos(P.pitch),dx=-Math.sin(P.yaw)*cp,dy=Math.sin(P.pitch),dz=-Math.cos(P.yaw)*cp;if(dy>-.05)return;const ey=P.y+1.62;
  for(let t=.5;t<9;t+=.25){const x=P.x+dx*t,y=ey+dy*t,z=P.z+dz*t,h=terrH(x,z);if(isNaN(h))return;if(y<=h+.05){const n=trailNear(x,z,2.4);if(!n)return;cand.push({e:n,type:'tprint',b:{x0:x-.9,x1:x+.9,y0:h-.6,y1:h+.4,z0:z-.9,z1:z+.9}});return}}}}
EXTRA_OPTS.tprint=tg=>{const T=tg.e.T;return[{a:'Study',t:'Game trail',tc:'#c8a060',fn:()=>{const x=tg.e.x,z=tg.e.z,b=col(Math.round(x),Math.round(z)).b;
  const users=(T.sp||[]).filter(k=>ANIM[k]&&ANIM[k].hab&&ANIM[k].hab.includes(b));const L=users.length?users:(T.sp||[]);
  /* what's actually been along here: the nearest animals that use this trail */let near=null,bd=1e9;for(const m of MOBS)if(m.alive&&L.includes(m.k)){const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<bd){bd=d;near=m}}
  const nm=k=>ANIM[k].n.toLowerCase(),list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'animals';
  let t=`A game trail shared by the animals of this country — ${list(L.slice(0,5).map(nm))} all use it.`;
  if(near&&bd<120)t+=` Fresh ${nm(near.k)} prints on top: one passed only minutes ago.`;else if(near&&bd<260)t+=` The newest prints are ${nm(near.k)} — one has been along here today.`;else t+=' Nothing fresh on it — the prints are old and weathered.';
  if(near&&bd<260){const a=Math.atan2(near.x-P.x,-(near.z-P.z)),dirs=['north','north-east','east','south-east','south','south-west','west','north-west'];t+=` They lead ${dirs[((Math.round(a/(Math.PI/4))%8)+8)%8]}.`}
  showStudy('Game trail',t);msg(t,'#5a3a1a');if(!T.studied){T.studied=1;addXP('tracking',10)}}}]};

CLUEK.scratch='Claw marks on a tree';CLUEK.salmon='A half-eaten salmon';
/* animal clues are switched off for now: no sign drops, no scratches, nothing to study but trails and live footprints */
dropClue=function(){};window.dropClue=dropClue;signFor=function(){};window.signFor=signFor;clueTick=function(){};window.clueTick=clueTick;contractClueTick=function(){};window.contractClueTick=contractClueTick;
setInterval(()=>{if(RH.clues&&RH.clues.length)RH.clues.length=0},4000);

/* every animal is its own size: most within about ±15% of normal, some small ones, and now and then (about 1 in 40) a real giant at 1.3–1.5× */
function sizeRoll(){const r=rnd();if(r<.005)return 1.5+rnd()*.5;/* a true monster: about 1 in 200 */if(r<.03)return 1.3+rnd()*.2;let v=1+(rnd()+rnd()+rnd()-1.5)*.24;if(rnd()<.12)v-=.15+rnd()*.25;return Math.max(.5,Math.min(1.28,v))}
{const _sm=spawnMob;window.spawnMob=spawnMob=function(k,x,z,area,boss,ck_,id,respawn){const m=_sm(k,x,z,area,boss,ck_,id,respawn);if(m&&ANIM[k]&&!boss&&!ANIM[k].legend){const s=sizeRoll();m.szK=s;m.grow=s;m.hp=Math.max(1,Math.round(m.hp*Math.min(1,.6+.4*s)))}return m}}
/* ===== predators hunt what's near them, and rivals fight ===== */
const PREY={wolf:['deer','moose','reindeer','goat','hare','muskox','boar','beaver','sheep','horse'],grizzly:['deer','moose','boar','goat','beaver','hcattle'],specbear:['viscacha','guanaco'],polar:['seal','reindeer'],
 jaguar:['capybara','peccary','tapir','marshdeer','coati','caiman'],puma:['guanaco','vicuna','deer','viscacha','marshdeer'],lynx:['hare','grouse','ptarmigan','beaver'],fox:['hare','grouse','pheasant'],arcticfox:['hare','ptarmigan'],
 andeanfox:['viscacha'],wolverine:['hare','beaver','reindeer'],ocelot:['coati','toucan'],manedwolf:['viscacha'],anaconda:['capybara','peccary','marshdeer'],caiman:['capybara','marshdeer','jabiru']};
const HUNTK={wolf:.55,jaguar:.45,puma:.45,lynx:.4,fox:.4,arcticfox:.4,andeanfox:.35,wolverine:.35,ocelot:.35,manedwolf:.3,anaconda:.3,caiman:.3,grizzly:.15,specbear:.1,polar:.3};
const RIVAL={grizzly:.35,polar:.3,specbear:.2,wolf:.2,jaguar:.2,puma:.2,moose:.12,hcattle:.08};
const RIVALS=k=>['grizzly','polar','specbear'].includes(k)?['grizzly','polar','specbear']:[k];
setInterval(()=>{if(typeof P==='undefined'||PAUSED)return;const now=performance.now();const free=g=>g&&(g.state==='travel'||g.state==='graze')&&!g.hunter&&g.mem.some(q=>q.alive&&!q.tgt);
 for(const g of ECO.groups){if(!free(g)||(g.nextAct||0)>now)continue;const L=g.mem.find(q=>q.alive&&!q.cub);if(!L||!ANIM[L.k])continue;if(Math.abs(L.x-P.x)>320||Math.abs(L.z-P.z)>320)continue;
  /* hunt: the nearest prey animal within range */const pl=PREY[L.k];if(pl){const R=L.k==='grizzly'||L.k==='polar'?28:38;let best=null,bd=R;
   for(const m of MOBS){if(!m.alive||!pl.includes(m.k)||m.tgt||!m.eco||m.eco.g===g)continue;const pg=m.eco.g;if(pg.hunter||pg.state==='fight')continue;const d=Math.hypot(m.x-L.x,m.z-L.z);if(d<bd){bd=d;best=m}}
   if(best){g.nextAct=now+20000;if(rnd()<(HUNTK[L.k]||.3)){const pg=best.eco.g;g.state='hunt';g.prey=typeof pickWeak==='function'?pickWeak(best):best;best=g.prey;g.huntT=0;g.beh=null;pg.state='flee';pg.hunter=g;pg.t=0;pg.beh=null;for(const q of g.mem)q.calm=0;for(const q of pg.mem)q.calm=0;
     if(Math.hypot(L.x-P.x,L.z-P.z)<150)msg(`${g.mem.filter(q=>q.alive).length>1?'A pack of '+ANIM[L.k].n.toLowerCase()+'s is':'A '+ANIM[L.k].n.toLowerCase()+' is'} going after a ${ANIM[best.k].n.toLowerCase()}!`,'#a40');continue}}}
  /* rivals: two of a kind meet, and sometimes it comes to a fight */const rk=RIVAL[L.k];if(rk){for(const og of ECO.groups){if(og===g||!free(og)||(og.nextAct||0)>now)continue;const O=og.mem.find(q=>q.alive&&!q.cub);if(!O||!RIVALS(L.k).includes(O.k))continue;if(Math.hypot(O.x-L.x,O.z-L.z)>26)continue;
    g.nextAct=og.nextAct=now+60000;if(rnd()>rk)break;const t=14+rnd()*16;for(const[a,b]of[[g,og],[og,g]]){a.state='fight';a.t=t;a.beh=null;const bm=b.mem.filter(q=>q.alive&&!q.cub);a.mem.forEach((q,i)=>{if(q.alive&&!q.cub){q.foe=bm[i%bm.length];q.calm=0}})}
    if(Math.hypot(L.x-P.x,L.z-P.z)<150)msg(`Two ${ANIM[L.k].n.toLowerCase()}${L.k==='wolf'?' packs':'s'} have squared up to each other!`,'#a40');break}}}},1500);
/* animals in a fight that has no opponent of their own just stand and watch; the fight ends for them when it ends for the leaders */
{const _em5=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const g=m.eco&&m.eco.g;if(g&&g.state==='fight'&&(!m.foe||!m.foe.alive)){if(m===g.mem[0])g.t-=dt;if(g.t<=0||!g.mem.some(q=>q.foe&&q.foe.alive)){g.state='travel';g.wp=null;for(const q of g.mem)q.foe=null}return null}return _em5(m,dt,dp)}}
/* building a lookout takes a while: you haul and hammer for ~10 seconds (stay by the tree), with a progress bar */
{const _bl=buildLookout;let B=null;
 const st=document.createElement('style');st.textContent=`#bprog{position:fixed;left:50%;top:calc(50% - 95px);transform:translateX(-50%);z-index:24;pointer-events:none;display:none;text-align:center;font:16px 'RSQuill',serif;color:#efe2c4;text-shadow:0 1px 2px #000}
#bprog .bar{width:220px;height:10px;margin:6px auto 0;background:rgba(20,15,10,.85);border:1px solid #b8964e;border-radius:3px;box-shadow:0 0 0 1px #000;overflow:hidden}#bprog .bar i{display:block;height:100%;width:0;background:linear-gradient(#e8c070,#a8803a)}`;document.head.appendChild(st);
 const el=document.createElement('div');el.id='bprog';el.innerHTML='<span>Building lookout…</span><div class="bar"><i></i></div>';document.body.appendChild(el);
 const LINES=['Hauling the planks up…','Lashing the joists to the trunk…','Hammering down the deck…','Fixing the rails…'];
 window.buildLookout=buildLookout=function(o){if(B)return;if(!invCount('hammer')){msg('You need your hammer.');return}const log=pitLogs();if(!log||invCount(log)<6){msg('You need 6 logs to build a lookout platform.');return}
  B={o,t0:performance.now(),dur:10000,x:P.x,z:P.z,next:0};el.style.display='block'};
 const tick=()=>{requestAnimationFrame(tick);if(!B)return;const now=performance.now();if(Math.hypot(P.x-B.x,P.z-B.z)>2.5||P.dead||MOD){B=null;el.style.display='none';msg('You stop building.','#a40');return}
  const f=Math.min(1,(now-B.t0)/B.dur);el.querySelector('i').style.width=(f*100)+'%';el.querySelector('span').textContent=LINES[Math.min(3,Math.floor(f*4))];
  if(now>B.next){B.next=now+520+Math.random()*260;P.swing=now;if(typeof snd==='function'){snd(f<.25?'chop':'mine')}}
  if(f>=1){const o=B.o;B=null;el.style.display='none';_bl(o)}};requestAnimationFrame(tick)}

/* ===================== trapping & lures, fully rolled out ===================== */
/* a third trap: the foothold trap, for foxes, lynx, wolverines and the like (bought; it's steel) */
it('foothold_trap',{n:'Foothold trap',ic:'pbag',c:'#6a6a70',v:60,wt:1.5,ex:'A steel-jawed trap for foxes, lynx, wolverines and other prowling hunters. Set it on a game trail — bait it with meat for a better chance.'});
TRAPS.foothold_trap={n:'Foothold trap',sp:['fox','arcticfox','andeanfox','lynx','wolverine','ocelot','coati','manedwolf','beaver']};
TRAPS.snare.sp=null;
{const _ts=trapSpecies;window.trapSpecies=trapSpecies=function(t){if(t.kind==='foothold_trap'){const zs=Object.keys(ANIM).filter(k=>ANIM[k].zr&&ANIM[k].zr[t.zid]);return TRAPS.foothold_trap.sp.filter(k=>zs.includes(k))}
  const L=_ts(t);/* animals whose habitat this spot is in are far likelier */const hab=L.filter(k=>ANIM[k].hab&&ANIM[k].hab.includes(t.b));return hab.length?hab.concat(hab):L}}
/* baited traps catch better: meat for the foothold trap, grain/salt for box traps */
const BAITS={foothold_trap:['game_meat','large_meat','small_meat','lure_meat','bait_salmon'],peccary_trap:['salt_lick','bread'],snare:['bread','salt_lick']};
{const _tr=trapResolve;window.trapResolve=trapResolve=function(t){if(t.bait&&!t.caught){const q0=t.q;t.q=Math.min(.6,(t.q||.02)*1.8+.05);_tr(t);t.q=q0;if(t.caught)t.bait=0}else _tr(t)}}
{const _eo=EXTRA_OPTS.trap;EXTRA_OPTS.trap=tg=>{const t=tg.e,o=_eo(tg),nm=TRAPS[t.kind||'snare'].n;if(!t.caught&&!t.bait){const b=(BAITS[t.kind||'snare']||[]).find(id=>invCount(id));if(b)o.splice(1,0,{a:`Bait with ${IT[b].n.toLowerCase()}`,t:nm,tc:'#0ff',fn:()=>{invRemove(b,1);t.bait=1;rhSave();msg(`You bait the ${nm.toLowerCase()}. It'll draw animals in better now.`,'#060');dirty()}})}
  if(!t.caught){const sp=trapSpot(t.x,t.z);o.push({a:'Study the spot',t:nm,tc:'#0ff',fn:()=>showStudy(nm,`Set ${sp.txt}.${t.bait?' Baited.':' Not baited.'}\nMost likely catch here: ${[...new Set(trapSpecies(t))].slice(0,4).map(k=>ANIM[k].n.toLowerCase()).join(', ')||'nothing lives here'}.`)})}return o}}
{const _io=rhInvOps;window.rhInvOps=rhInvOps=function(s,i,op){_io(s,i,op);if(s.id==='foothold_trap')op('Set trap',()=>setTrap(i))}}
/* a lure in place can be looked at and taken back (if nothing has started on it) */
{const _xc3=extraCand;extraCand=function(cand){_xc3(cand);for(const l of LURES)if(!l.g&&Math.abs(l.x-P.x)<6&&Math.abs(l.z-P.z)<6)cand.push({e:l,type:'lure',b:{x0:l.x-.5,x1:l.x+.5,y0:l.y-.1,y1:l.y+.45,z0:l.z-.5,z1:l.z+.5}})}}
EXTRA_OPTS.lure=tg=>{const l=tg.e,nm=IT[l.id]?IT[l.id].n:'Lure';return[{a:'Take back',t:nm,tc:'#0ff',fn:()=>{const i=LURES.indexOf(l);if(i>=0){LURES.splice(i,1);invAdd(l.id,1);rhSave();dirty()}}},{a:'Study',t:nm,tc:'#0ff',fn:()=>{const w_=RH.lureFor;RH.lureFor=null;let L0=[];for(let q=0;q<4;q++)L0=L0.concat(lureSpecies(l));RH.lureFor=w_;const L=[...new Set(L0)].slice(0,5).map(k=>ANIM[k].n.toLowerCase());showStudy(nm,`It will draw ${L.length?L.join(', '):'nothing that lives here'}. Back off at least 20 blocks and keep low; anything passing within ${l.id==='bait_salmon'?45:30} blocks may come to it. About ${Math.max(1,Math.round(l.left*3/60))} min left before it spoils.`)}}]};
/* lures last across saves */
{const _rs=rhSave;window.rhSave=rhSave=function(){try{RH.lures=LURES.filter(l=>!l.g).map(l=>({x:l.x,y:l.y,z:l.z,id:l.id,zid:l.zid,left:l.left}))}catch(e){}return _rs()}
 setTimeout(()=>{if(RH.lures&&!LURES.length)for(const l of RH.lures)LURES.push(Object.assign({t:performance.now(),next:performance.now()+15000},l))},1500)}
/* coming back to a trap: you're told if something's in it */
setInterval(()=>{if(!RH.traps)return;for(const t of RH.traps){const d=Math.hypot(t.x-P.x,t.z-P.z);if(d<45){trapResolve(t);if(t.caught&&!t.told){t.told=1;msg(`Something is moving in your ${TRAPS[t.kind||'snare'].n.toLowerCase()} — a ${ANIM[t.caught].n.toLowerCase()}!`,'#060')}}if(!t.caught)t.told=0}},2000);
/* first time you get any trap or lure, a short how-to */
{const _ia=invAdd;window.invAdd=invAdd=function(id,q){const r=_ia(id,q);const T={snare:1,peccary_trap:1,foothold_trap:1,bait_salmon:2,salt_lick:2,lure_meat:2}[id];if(T&&!(RH.tips||{})[T]){RH.tips=RH.tips||{};RH.tips[T]=1;setTimeout(()=>showStudy(T===1?'Trapping':'Lures',T===1?'Hold the trap and press R to set it — right on a game trail is best (study a trail to see what uses it). Bait it for a better chance, then come back after a day or so; sleeping nearby passes the time. Your traps show on the map.':'Hold the lure and press R to put it out in the open. Back off 20+ blocks, crouch and wait — animals passing nearby will come and eat for about half a minute. Salmon draws bears, meat draws predators, a salt lick draws deer and other grazers.'),300)}return r}}
{const _dt=drawTrap;window.drawTrap=drawTrap=function(t,now){if(t.kind!=='foothold_trap')return _dt(t,now);if(Math.hypot(t.x-P.x,t.z-P.z)<60)trapResolve(t);X.reset();X.t(t.x,t.y,t.z);const S=cc('#7a7a80'),D=cc('#4a4a50');
  box(-.28,0,-.05,.28,.04,.05,D);/* base bar */for(const sd of[-1,1]){box(-.22,.02,sd*.16-.02,.22,.12,sd*.16+.02,S);box(sd*.22-.02,.02,-.16,sd*.22+.02,.12,.16,S)}/* jaws */box(-.04,.03,-.04,.04,.06,.04,cc('#a08a50'));/* pan */box(.28,0,-.015,.55,.02,.015,D);/* chain */
  if(t.bait)box(-.06,.05,-.05,.06,.1,.05,cc('#a84a3a'));if(t.caught){X.t(0,.02,.25);X.r(1,1.2);box(-.12,0,-.25,.12,.18,.25,cc(ANIM[t.caught].c1||'#8a6a48'))}}}
/* ===== drinking places: low, easy banks where the game trails meet water; herds on a trail stop off to drink ===== */
const DRINK={list:null,grid:new Map()};
function drinkSpots(){return DRINK.list||[]}/* (superseded by js/paths.js — kept for reference) */function drinkSpotsOld(){if(DRINK.list)return DRINK.list;if(!ATRAILS.length)return[];DRINK.list=[];
 /* a good drinking place: the trail comes near the water, and from the trail to the water's edge is an easy, gentle walk —
    no cliff, no steep bank, no step up or down, open level ground to stand on. Checked every few points along every trail. */
 const H=(x,z)=>{const c=col(Math.round(x),Math.round(z));return c.h<SEA?SEA-.5:c.h};
 const add=(x,z,T,j)=>{const c0=col(Math.round(x),Math.round(z));if(c0.h<SEA||c0.h>SEA+5)return;let best=null,bs=1e9;
  for(let a=0;a<16;a++){const ux=Math.cos(a*Math.PI/8),uz=Math.sin(a*Math.PI/8);for(let r=2;r<=14;r+=1){const wx=x+ux*r,wz=z+uz*r,cw=col(Math.round(wx),Math.round(wz));if(cw.h>=SEA)continue;if(cw.cold&&cw.h>SEA-1&&false)continue;
    /* walk it: every step from the trail to a point 1.6 short of the water must be dry, gentle and free of big drops */let ok=true,prev=c0.h;const sx=wx-ux*1.6,sz=wz-uz*1.6;const n=Math.max(2,Math.ceil((r-1.6)/.8));
    for(let k=1;k<=n;k++){const px=x+(sx-x)*k/n,pz=z+(sz-z)*k/n,h=H(px,pz);if(h<SEA||Math.abs(h-prev)>1.05){ok=false;break}prev=h}
    if(ok){/* somewhere level to stand, with no cliff looming over it */const hs=H(sx,sz);let mx=0;for(let b=0;b<8;b++){const qx=sx+Math.cos(b*.785)*3,qz=sz+Math.sin(b*.785)*3,hq=H(qx,qz);mx=Math.max(mx,hq-hs)}if(mx>2.2||hs>SEA+2.5)ok=false}
    if(ok){const sc=r+(Math.abs(H(sx,sz)-SEA))*3;if(sc<bs){bs=sc;best={x:sx,z:sz,wx,wz}}}break}}
  if(!best)return;best.T=T;best.j=j;const k=Math.floor(best.x/26)*100003+Math.floor(best.z/26);if(DRINK.grid.has(k))return;DRINK.grid.set(k,best);DRINK.list.push(best)};
 for(const T of ATRAILS){const P_=T.pts,L=P_.length-1;add(P_[0][0],P_[0][1],T,0);add(P_[L][0],P_[L][1],T,L);for(let i=2;i<L;i+=2)add(P_[i][0],P_[i][1],T,i)}return DRINK.list}
function drinkNear(x,z,R){drinkSpots();let b=null,bd=R;const n=Math.ceil(R/40),cx=Math.floor(x/40),cz=Math.floor(z/40);for(let a=-n;a<=n;a++)for(let c=-n;c<=n;c++){const s=DRINK.grid.get((cx+a)*100003+cz+c);if(s){const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;b=s}}}return b}
{const SPECIAL=new Set(['wolfhunt','bearfish','bearfam','bearfight','wolves']);
 const _em6=ecoMove;window.ecoMove=ecoMove=function(m,dt,dp){const g=m.eco&&m.eco.g;const r=_em6(m,dt,dp);if(!g||m.calm||m.tgt||P.dead)return r;const now=performance.now();if(m.fleeT>now)return r;const A=ANIM[m.k];
  if(!A||A.aq||A.bird||A.legend||SPECIAL.has(g.kind)||g.hunter||!(g.state==='travel'||g.state==='graze'))return r;if(!P.look&&!P.invis&&dp<SENSE(m.k)*stealthK()*1.05&&g.beh!=='drink')return r;
  const lead=g.mem.find(q=>q.alive)||m,isLead=m===lead;
  /* on the trail and thirsty, with a drinking place close by: go and drink */
  /* thirst: when the herd's water runs low (see alive.js) the lead takes them to the nearest drinking place, even a long way off */
  const thirsty=g.mem.some(q=>q.alive&&(q.thirst??100)<35);
  if(isLead&&g.beh!=='drink'&&(g.nextDrink||0)<now&&thirsty){const R_=typeof drinkRoute==='function'?drinkRoute(m.x,m.z,thirsty?320:70):(drinkNear(m.x,m.z,thirsty?320:70)&&{s:drinkNear(m.x,m.z,thirsty?320:70),path:null});if(R_){const s=R_.s;g.beh0=g.beh;g.beh='drink';g.dk=s;g.bt=999;g.sip=0;g.dT=now;g.dpath=R_.path;g.dpi=0}else{g.nextDrink=now+20000;/* nowhere to drink for miles: dew and snowmelt see it through */for(const q of g.mem)if((q.thirst??100)<20)q.thirst=45}}
  if(g.beh!=='drink')return r;const s=g.dk;if(!s){g.beh='trail';return r}
  const i=g.mem.indexOf(m),ex=s.wx-s.x,ez=s.wz-s.z,L=Math.hypot(ex,ez)||1,px=-ez/L,pz=ex/L,off=(i-(g.mem.length-1)/2)*1.3;let tx=s.x+px*off,tz=s.z+pz*off;/* side by side along the bank, each at the water's edge; any more wait a step behind */if(s.slots&&s.slots.length){const sl=s.slots[i%s.slots.length],back=Math.floor(i/s.slots.length)*2.4;tx=sl[0]+(s.nx||0)*back;tz=sl[1]+(s.nz||0)*back}
  if(isLead&&(g.sip>0||now-(g.dT||now)>300000)){g.sip-=dt;if(g.sip<=0||now-(g.dT||now)>300000){g.beh=g.beh0==='drink'||g.beh0==null?'trail':g.beh0;g.bt=40+rnd()*50;g.tr=null;g.wp=null;g.dk=null;g.dpath=null;g.nextDrink=now+60000+rnd()*60000;for(const q of g.mem)if(g.sip<=0)q.thirst=100;return r}}
  /* walk there along the animal trail, single file behind the lead, and only leave it for the last stretch to the bank */
  if(g.dpath&&g.dpi<g.dpath.length){g.state='travel';if(isLead){let w=g.dpath[g.dpi];while(w&&Math.hypot(w[0]-m.x,w[1]-m.z)<2.2){g.dpi++;w=g.dpath[g.dpi]}if(w)return[w[0],w[1],.62]}
   else{const lo=(i%2?-1:1)*.55,bx=lead.x+Math.sin(lead.yaw)*(1.8+i*1.4)+Math.cos(lead.yaw)*lo,bz=lead.z+Math.cos(lead.yaw)*(1.8+i*1.4)-Math.sin(lead.yaw)*lo;const d=Math.hypot(bx-m.x,bz-m.z);if(d<.6)return null;return[bx,bz,d>4?.9:.62]}}
  const d=Math.hypot(tx-m.x,tz-m.z);if(d>.7){g.state='travel';return[tx,tz,d>8?.62:.4]}
  /* at the edge: face the water, head down */m.yaw=s.nx!=null?Math.atan2(s.nx,s.nz):Math.atan2(-(s.wx-m.x),-(s.wz-m.z));m.spd=0;m.drink=now;m.thirst=Math.min(100,(m.thirst??100)+dt*7);if(isLead&&!g.sip)g.sip=12+rnd()*10;return null}}
/* building a lookout works like building a shelter: you stand by the tree and work, a log at a time, with the axe/hammer swinging and chips flying */
{window.buildLookout=buildLookout=function(o){if(P.act&&P.act.k==='lookout')return;if(!invCount('hammer')){msg('You need your hammer.');return}const log=pitLogs();if(!log||invCount(log)<6){msg('You need 6 logs to build a lookout platform.');return}
  const el=document.getElementById('bprog');if(el)el.remove();P.act={k:'lookout',o,log,step:0,steps:6,timer:2,ox:P.x,oz:P.z,spot:{x:o.x,z:o.z}};if(typeof holdTool==='function')holdTool('hammer','building');msg('You start hauling planks up into the crown.','#333');dirty()};
 const LINES=['You lash the first joists to the trunk.','You haul up more planks.','You hammer down the deck boards.','You fix the cross-braces.','You put up the rails.'];
 const _at=actTick;window.actTick=actTick=function(){const a=P.act;if(!a||a.k!=='lookout')return _at();if(Math.hypot(P.x-a.ox,P.z-a.oz)>.9){stopAct();msg('You stop building.','#a40');return}if(--a.timer>0)return;
  if(!invCount(a.log)){msg('You\'ve run out of logs.');return stopAct()}a.timer=2;a.step++;P.swing=performance.now();snd('chop');const o=a.o,top=giantTop(o);for(let i=0;i<6;i++)part(o.x+(rnd()-.5)*2.5,top-rnd()*2,o.z+(rnd()-.5)*2.5,(rnd()-.5)*.03,.02,(rnd()-.5)*.03,'#8a6a40',30,.06,1,.003);
  if(a.step<a.steps){if(a.step%1===0&&LINES[a.step-1])msg(LINES[a.step-1],'#333');return}
  stopAct();finishLookout(o)}}
function finishLookout(o){const x=Math.floor(o.x),z=Math.floor(o.z),py=giantTop(o);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)setB(x+dx,py,z+dz,BARRIER,1);
 GIANTP.set(x+','+z,{py});try{localStorage.setItem('rh_giantp',JSON.stringify([...GIANTP]))}catch(e){}
 const c=CHUNKS.get(ck(Math.floor(x/CH),Math.floor(z/CH)));if(c){o.plat=1;c.objs.push({t:'lookplat',x:o.x,y:o.y,z:o.z,py,k:o.k});c.odirty=1;c.dirty=1}addXP('construction',60);msg('The lookout platform is finished. Click the tree to go up.','#060');dirty()}
