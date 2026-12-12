/* Animal sound map. Only sounds that clearly fit the animal are used; an animal with no good recording stays quiet.
   The beast and monster roars belong to the legendary animals only. [clip, pitch]: 1 = as recorded, lower = deeper. */
const SNDMAP=(()=>{
 /* movement, eating, drinking and tired breathing, by build: pitched to size */
 const hoof=(p,v)=>({st:'walk',sp:p,sv:v??1,run:'gallop',rp:p,rv:v??1,dr:p*.95,pt:p*.85});
 const paw=(p,v)=>({st:'walk',sp:1.55*p,sv:.35*(v??1),run:'gallop',rp:1.5*p,rv:.4*(v??1),dr:p*1.1,pt:p});
 const graze=(o,p)=>Object.assign(o,{eat:'graze',ep:p});const meat=(o,p,f)=>Object.assign(o,{eat:f?'flesh':'meat',ep:p});
 const wolfV=p=>({c:[['howl',p],['doggrowl',p],['doggrowl2',p],['biggrowl',p]],a:['wolfattack',p],h:['doggrowl2',p*1.25],d:['biggrowl2',p*.85]});
 const M={
  /* bears: no recording fits a bear, so they only move, eat and drink (the legendary bears roar) */
  grizzly:meat(Object.assign({c:[]},hoof(.72,1)),.85,1),specbear:meat(Object.assign({c:[]},hoof(.85,.9)),.95,1),polar:meat(Object.assign({c:[]},hoof(.75,1)),.85,1),
  oldgrizzly:meat(Object.assign({c:[['roar3',.9],['roar1',.85],['hungry',.9],['roar4',.85],['growl2',.85]],a:['roar4',.9],h:['pain',.9],d:['lionwound',.75]},hoof(.68,1)),.8,1),
  whitemaw:meat(Object.assign({c:[['roar2',.8],['roar3',.75],['growl1',.8],['roar1',.75],['hungry',.8]],a:['roar2',.85],h:['pain',.8],d:['lionwound',.7]},hoof(.65,1)),.75,1),
  /* big cats */
  jaguar:meat(Object.assign({c:[['lionroar',1.05],['liongrowl',1.05],['catroar',1],['catmoan',1.05],['purr',1]],a:['catroar',1.05],h:['liongrowl',1.2],d:['lionwound',1]},paw(1)),1,1),
  puma:meat(Object.assign({c:[['purr',1.2],['catmoan',1.25]],h:['liongrowl',1.35],d:['lionwound',1.2]},paw(1.1)),1.1,1),
  lynx:meat(Object.assign({c:[['purr2',1.15],['purr',1.4]]},paw(1.3,.8)),1.3),ocelot:meat(Object.assign({c:[['purr2',1.3],['purr',1.6]]},paw(1.45,.7)),1.4),
  /* wolves (the wolverine goes with them) */
  wolf:meat(Object.assign(wolfV(1),paw(1)),1.1,1),wolverine:meat(Object.assign(wolfV(1.2),{c:[['doggrowl',1.2],['doggrowl2',1.25],['biggrowl',1.3]]},paw(1.2,.8)),1.25,1),
  longtooth:meat(Object.assign({c:[['howl2',.9],['howl',.85],['biggrowl',.85],['biggrowl2',.85],['growl2',1]],a:['wolfattack',.85],h:['biggrowl2',1],d:['biggrowl2',.75]},paw(.9)),1,1),
  manedwolf:meat(Object.assign({c:[]},paw(1.15)),1.15),fox:meat(Object.assign({c:[]},paw(1.4,.7)),1.4),arcticfox:meat(Object.assign({c:[]},paw(1.5,.6)),1.45),andeanfox:meat(Object.assign({c:[]},paw(1.4,.7)),1.4),
  /* hoofed */
  deer:graze(Object.assign({c:[]},hoof(1.2,.7)),1.1),marshdeer:graze(Object.assign({c:[]},hoof(1.15,.7)),1.1),reindeer:graze(Object.assign({c:[]},hoof(1.1,.8)),1),
  moose:graze(Object.assign({c:[['snort',.85]],a:['snort',.8]},hoof(.8)),.8),
  horse:graze(Object.assign({c:[['neigh',1],['snort',1],['neigh',.95],['stallion',1],['snort',1.05]],a:['neighscared',1],h:['stallion2',1.05],d:['stallion',.85]},hoof(1)),.9),
  cow:graze(Object.assign({c:[['moo',1],['moo2',1],['moo',.95],['moo2',1.05]]},hoof(.95)),.85),hcattle:graze(Object.assign({c:[['moo',.95],['moo2',.95],['moo2',.9]]},hoof(.95)),.85),
  muskox:graze(Object.assign({c:[]},hoof(.85)),.8),
  sheep:graze(Object.assign({c:[['sheep',1],['sheep',.92],['sheep',1.08]]},hoof(1.3,.6)),1.15),goat:graze(Object.assign({c:[['goatbaa',1],['baa',1],['baastutter',1],['kid',1]]},hoof(1.3,.6)),1.15),
  guanaco:graze(Object.assign({c:[]},hoof(1.2,.7)),1.1),vicuna:graze(Object.assign({c:[]},hoof(1.35,.6)),1.2),
  boar:graze(Object.assign({c:[['pig1',1],['pig2',1],['pig3',1],['pig4',1],['pig5',1]],a:['piggrunt',1.15],h:['pig6',1.3],d:['piggrunt',.85]},hoof(1.5,.55)),1.2),
  peccary:graze(Object.assign({c:[['pig1',1.3],['pig2',1.3],['pig3',1.3],['pig4',1.3],['pig5',1.3]],a:['piggrunt',1.4],h:['pig6',1.6]},hoof(1.6,.5)),1.3),
  tapir:graze(Object.assign({c:[]},hoof(1.05,.8)),1),
  /* small mammals and monkeys: nothing in the pack fits, so they just move and eat */
  capybara:graze(Object.assign({c:[]},hoof(1.5,.45)),1.4),anteater:Object.assign({c:[]},paw(1.1,.6)),beaver:Object.assign({c:[]},paw(1.6,.4)),
  hare:graze(Object.assign({c:[]},paw(1.7,.35)),1.7),viscacha:graze(Object.assign({c:[]},paw(1.7,.35)),1.6),coati:meat(Object.assign({c:[]},paw(1.5,.45)),1.6),
  howler:{c:[]},capuchin:{c:[]},rat:{c:[]},crab:{c:[]},scorpion:{c:[]},
  /* reptiles */
  snake:{c:[['rattle',1],['rattle2',1],['rattle3',1]],a:['rattle2',1.05]},anaconda:{c:[]},caiman:{c:[]},
  rivercoil:{c:[['growl1',.85],['growl2',.9],['hungry',.85],['breath',.9]],a:['growl2',.85],h:['pain',.95],d:['growl1',.7]},
  /* sea */
  seal:{c:[]},whale:{c:[]},orca:{c:[]},fish:{c:[],a:['splash',1.1],h:['splash',1.2],d:['splash',.9]},
  /* birds */
  songbird:{c:[['song',1],['song2',1],['song3',1],['chirp',1],['chirp2',1]],fl:'flutters'},
  raven:{c:[['raven',1],['crow',1],['raven',.95],['crow',1.05]],fl:'flutter'},
  owl:{c:[['owl',1],['owl',.92]],fl:'flutter'},
  macaw:{c:[['tropical',.85],['tropical',.75]],fl:'flutter'},toucan:{c:[['tropical',1]],fl:'flutter'},
  chicken:graze(Object.assign({c:[['chickens',1],['rooster',1]],fl:'flutters'},{st:'walk',sp:2.4,sv:.2}),1.8),
  blackcrown:{c:[['raven',.7],['crow',.65],['growl2',1.3]],a:['raven',.75],h:['growl2',1.4],d:['growl2',1.1],fl:'flyaway'},
  eagle:{c:[],fl:'flyaway'},condor:{c:[],fl:'flyaway'},duck:{c:[],fl:'flutter'},gull:{c:[],fl:'flutter'},heron:{c:[],fl:'flyaway'},jabiru:{c:[],fl:'flyaway'},
  pheasant:{c:[],fl:'flutter'},grouse:{c:[],fl:'flutter'},ptarmigan:{c:[],fl:'flutter'}};
 /* no more than ten sounds for any one animal: the best calls are listed first, the rest are dropped */
 for(const k in M){const S=M[k];const n=()=>S.c.length+['a','h','d'].filter(q=>S[q]).length+['st','run','eat','dr','pt','fl'].filter(q=>S[q]).length;while(n()>10&&S.c.length)S.c.pop()}
 /* everything dies with a sound: birds with a last clatter of wings, others with a last breath, pitched to size */
 for(const k in M){const S=M[k];if(S.d)continue;S.d=S.fl?[S.fl==='flutters'?'flutters':'flutter',1.05]:['breath',S.pt?Math.min(1.9,S.pt*1.3):1.6]}
 for(const k in M)if(M[k].v==null)M[k].v=['oldgrizzly','whitemaw','longtooth','rivercoil'].includes(k)?1:.8;
 return M})();
const AMBMAP={dawn:'amb_dawn',garden:'amb_garden',river:'amb_river',forest:'amb_forest',stream:'amb_stream',frogs:'amb_frogs',farm:'amb_farm'};
const SNDNAMES={grizzly:'Grizzly bear',oldgrizzly:'The Old Grizzly',specbear:'Spectacled bear',polar:'Polar bear',whitemaw:'The White Maw',jaguar:'Jaguar',puma:'Puma',ocelot:'Ocelot',lynx:'Lynx',wolverine:'Wolverine',wolf:'Grey wolf',longtooth:'Manhunter wolf',manedwolf:'Maned wolf',fox:'Red fox',arcticfox:'Arctic fox',andeanfox:'Andean fox',deer:'Deer',marshdeer:'Marsh deer',reindeer:'Reindeer',moose:'Moose',horse:'Wild horse',cow:'Cattle',hcattle:'Highland cattle',muskox:'Musk ox',sheep:'Sheep',goat:'White mountain goat',guanaco:'Guanaco',vicuna:'Vicuña',boar:'Wild boar',peccary:'Peccary',tapir:'Tapir',capybara:'Capybara',anteater:'Giant anteater',beaver:'Beaver',hare:'Mountain hare',viscacha:'Viscacha',coati:'Coati',howler:'Howler monkey',capuchin:'Capuchin monkey',snake:'Snake',anaconda:'Anaconda',rivercoil:'The River Coil',caiman:'Caiman',seal:'Seal',whale:'Blue whale',orca:'Killer whale',songbird:'Song thrush',raven:'Raven',eagle:'Golden eagle',condor:'Andean condor',blackcrown:'The Black Crown',owl:'Snowy owl',duck:'Mallard',gull:'Herring gull',heron:'Grey heron',jabiru:'Jabiru stork',macaw:'Macaw',toucan:'Toucan',pheasant:'Pheasant',grouse:'Spruce grouse',ptarmigan:'Ptarmigan',chicken:'Chicken',rat:'Rat',crab:'Shore crab',scorpion:'Scorpion',fish:'Fish (all kinds)'};
if(typeof window!=='undefined')Object.assign(window,{SNDMAP,AMBMAP,SNDNAMES});
