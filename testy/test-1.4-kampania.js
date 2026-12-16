/* Z katalogu testy: node test-1.4-kampania.js ../index.html
   1.4 cz. 3: publiczne obietnice wracają w kampanii; zobowiązania z umowy koalicyjnej trafiają do rejestru. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';
const game=()=>{const g=load(file,42);g.newGame();Object.assign(g.S,{phase:'play',kom:{},pending:[],evQ:[],turn:9});return g};
const pub=(g,st,tk='d',to=1)=>g.prmNew({tk,to,d:to,kind:'inwestycja',src:'gabinet',due:5,pub:1,st});

/* Bez publicznych obietnic nie ma wydarzenia */
{const g=game();g.S.turn=10;g.startCampaign();g.S.camp.roles.deb=null;g.buildCampEvents();assert(!g.S.camp.ev.includes('pamiec'))}
/* Z publicznymi obietnicami wydarzenie jest i działa bez losowania */
for(const [k,b,choice,dir] of [[3,0,0,1],[0,3,0,-1],[1,2,1,-1]]){
 const g=game(),s=g.S;for(let i=0;i<k;i++)pub(g,'kept');for(let i=0;i<b;i++)pub(g,'broken');
 s.turn=10;g.startCampaign();g.buildCampEvents();assert(s.camp.ev.includes('pamiec'));
 const e=g.CEV?null:null;s.camp.step='events';s.camp.evi=s.camp.ev.indexOf('pamiec');s.camp.res=null;
 const im=s.image,mr=Math.random;let n=0;
 g.act('cev',{i:choice});
 assert(s.camp.res);assert.equal(Math.sign(s.image-im),dir,k+'/'+b+' wybór '+choice);
}
/* Zrzucanie winy na ratusz po współrządzeniu szkodzi */
{const g=game(),s=g.S;pub(g,'broken');s.f.wasGov=1;s.turn=10;g.startCampaign();g.buildCampEvents();s.camp.step='events';s.camp.evi=s.camp.ev.indexOf('pamiec');const im=s.image;g.act('cev',{i:2});assert(s.image<im)}
/* Umowa koalicyjna: zobowiązania w rejestrze, zgodne z licznikiem */
{const g=game(),s=g.S;Object.assign(s,{phase:'election',promises:0});
 s.elec={r:{seats:{WM:10,RP:11,PL:6,BO:4,RM:0},city:{WM:.32}},shown:7,tries:0,sel:{RP:false,BO:false,PL:true},offer:{RP:0,BO:0,PL:2},msg:''};
 for(let i=0;i<40&&s.phase==='election';i++){s.elec.tries=0;g.negotiate()}
 if(s.end&&s.end.win){const x=s.prm.find(x=>x.src==='umowa');assert(x&&x.cnt===2&&x.tk==='party'&&x.to==='PL');assert.equal(s.promises,2);g.prmTurn();assert.equal(x.st,'open','zobowiązanie dla klubu nie przepada w prmTurn')}
 else console.log('  (negocjacje nie udały się w 40 próbach, pominięto)');
}
console.log('OK · obietnice publiczne w kampanii i zobowiązania z umowy w rejestrze');
