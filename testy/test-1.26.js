/* 1.26: roczne rozliczenie kasy miasta i kłopoty na budowach.
   Użycie: node testy/test-1.26.js [ścieżka do index.html] */
const assert=require('node:assert/strict'),path=require('node:path');
const load=require('./load');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const copy=x=>JSON.parse(JSON.stringify(x));
const KOM=['rew','bud','inf','zdr','kul'];

function committees(g){
 g.S.people.filter(p=>p.radny&&!p.gone).slice(0,8).forEach((p,i)=>g.change('komT',{k:KOM[i%5],p:String(p.id)},{checked:true}));
 g.act('komOk',{});assert.equal(g.S.phase,'play');
}
function decide(g){
 while(g.S.pending.length&&g.S.phase==='play'){
  const p=g.S.pending[0],i=g.EV[p.id].opts.findIndex(o=>!g.optNeed(o,p.ctx));
  if(i<0)g.act('evskip',{});else g.act('evopt',{i});
  g.act('evok',{});
 }
}
function step(g){
 const S=g.S;
 if(S.phase==='year'){
  g.act('ysum',{});S.yr.sel=Object.fromEntries(S.proj.map(p=>[p.id,p.pid]));assert(g.confirmPlan());return;
 }
 decide(g);
 const t=S.turn,q=S.q;
 if(S.phase==='play'&&S.f.dem&&S.ap)for(const p of S.people.filter(p=>!p.gone))if(S.ap)g.A.meet(S.f.dem.d,p.id);
 for(let k=0;k<5&&S.phase==='play'&&S.turn===t&&S.q===q;k++){decide(g);g.act('end',{})}
}
function playTo(g,stop){for(let n=0;n<200&&g.S.phase!=='end'&&!stop(g.S);n++)step(g)}
function fresh(seed){const g=load(FILE,seed);g.newGame();g.S.tut=0;g.S.phase='kom';g.S.kom={};committees(g);return g}
// Wygrana z wybranym partnerem; prolog bez kliknięć w ostatni przycisk.
function won(seed,order=['PL','BO','RP'],vote='za'){
 let g=fresh(seed);playTo(g,S=>S.phase==='camp');
 if(g.S.phase!=='camp')return null;
 g.startElection();g.S.phase='election';
 const s=g.S.elec.r.seats,parts=[];
 for(const k of order)if(s.WM+parts.reduce((n,x)=>n+s[x],0)<16&&s[k])parts.push(k);
 g.finish(true,s.WM>=16?'wiekszosc':'koalicja',parts);
 return g;
}
function prologue(g,vote='za'){
 g.act('session',{op:'opening'});
 for(let i=0;i<3;i++){g.act('session',{op:'vote',k:vote});g.act('session',{op:'next'})}
 assert.equal(g.S.term2.step,3);
}
function firstWon(from,order){for(let s=from;s<from+20;s++){const g=won(s*7919,order);if(g)return g}throw new Error('Brak wygranej do testu.')}

function term2(seed,order){const g=firstWon(seed,order);prologue(g);g.act('session',{op:'startTerm'});committees(g);return g}
const IDS=['b_upadl','b_doplata','b_papiery','b_eu','b_odwolanie','b_protest','b_odbior','b_brak','b_kasa'];
function ready(){const g=term2(1,['PL','BO','RP']),S=g.S;Object.assign(S,{pending:[],evQ:[],inv:[],cityFund:60,ap:4,cap:30,phase:'play',view:'wladza',evRes:null,showEv:true});return g}

// 1. Rozliczenie roku: wzmianka, krytyka, ostra krytyka, wydany rok zeruje licznik. Pieniądze nie znikają.
{const g=ready(),S=g.S;const year=(fund)=>{S.cityFund=fund;const a=[S.image,g.avgTrust(),S.media.kur];g.cityCarry();assert.equal(S.cityFund,fund);return[S.image-a[0],g.avgTrust()-a[1],S.media.kur-a[2]]};
 S.turn=11;S.f.govT=3;year(50);assert.equal(g.carryOf().n,0,'tylko na koniec roku');
 S.turn=12;S.f.govT=0;year(50);assert.equal(g.carryOf().n,0,'za krótko u władzy');
 S.f.govT=1;S.d.forEach(x=>{x.trust=50});S.media.kur=50;
 assert.deepEqual(year(5),[0,0,0]);assert.deepEqual(year(12),[0,0,0]);assert(S.log[0].txt.includes('niewydaną'));
 const one=year(25);assert.equal(g.carryOf().n,1);S.turn=14;const two=year(25);assert.equal(g.carryOf().n,2);
 for(let i=0;i<3;i++)assert(one[i]<0&&two[i]<one[i]*2,'dwa lata bolą dużo bardziej');
 assert(S.chronicle.some(f=>f.kind==='kasa'&&f.t===14));g.closeIssue();assert.equal(S.issues.at(-1).stories.some(x=>x[0]==='Kasa miasta'),true);
 assert(g.carryNote().includes('Drugi taki rok'));S.turn=16;year(3);assert.equal(g.carryOf().n,0);
 S.cp.tn={id:'park',d:2};S.cityFund=30;assert(g.cityFree()<20,'trwający przetarg to pieniądze z przeznaczeniem');S.cp.tn=null;
 S.gov=false;g.cityCarry();assert.equal(S.carry,undefined);S.carry={n:'<b>'};assert.equal(g.carryOf().n,0)}

// 2. Drugi taki rok kończy się w styczniu wydarzeniem, a całe półrocze przechodzi przez endTurn.
{const g=ready(),S=g.S;S.turn=14;S.q=2;S.f.govT=3;S.carry={n:1,y:2030,v:30};S.cityFund=90;S.mf.open=null;g.render();g.endTurn();
 assert.equal(S.turn,15);assert(S.pending.some(p=>p.id==='b_kasa'));assert.equal(g.carryOf().n,2)}

// 3. Każda opcja każdego kłopotu działa, ma opis na trzech poziomach i nie psuje liczb. Także gdy budowa zniknęła.
for(const id of IDS){const base=ready();base.S.carry={n:2,y:2030,v:30};
 base.S.inv=[{n:'Remont szkoły',d:2,left:1,tot:2,e:10,cost:10,eu:1,by:'tani'},{n:'Hala sportowa (całe miasto)',d:null,left:3,tot:4,e:7}];const snap=copy(base.S);
 for(const gone of [false,true])for(const [i,o] of base.EV[id].opts.entries()){const g=load(FILE,3+i);g.loadState(copy(snap));const S=g.S;
  assert.equal(g.ED[id+'|'+o.t]?.length,2,id+'|'+o.t);
  S.pending=[{id,ctx:id==='b_brak'?{id:'szk',d:2}:{n:'Remont szkoły',d:2}}];S.showEv=true;if(gone)S.inv=[];
  for(const diff of ['easy','normal','hard']){S.diff=diff;const h=g.vEvent();assert(h.length>200&&!/undefined|NaN/.test(h),id+' '+h)}
  g.act('evopt',{i});assert.equal(typeof S.evRes,'string',id+i);g.act('evok',{});
  for(const v of [S.cap,S.cityFund,S.teczka,S.image,...S.inv.flatMap(v=>[v.left,v.tot,v.e]),...S.d.map(x=>x.trust)])assert(Number.isFinite(v),id);assert(S.cityFund>=0);g.vWladza()}}

// 4. Brak ofert: przetarg nie rusza, ponowne ogłoszenie jest droższe, telefony nie.
{const g=ready(),S=g.S;g.BAL.build.none=1;g.A.invest('szk','2');assert.equal(S.cp.tn,null);assert.equal(S.pending[0].id,'b_brak');const snap=copy(S);
 const v=g.INV.find(x=>x.id==='szk'),price=i=>{g.loadState(copy(snap));g.S.showEv=true;g.act('evopt',{i});assert(g.S.cp.tn);return g.tnPrice(v,'solid')};
 const up=price(0),plain=price(1);assert(up>plain);const again=load(FILE,4);again.loadState(copy(g.S));assert(again.S.cp.tn)}

// 5. Losowanie: tylko u władzy i tylko, gdy coś się buduje; dotacja dotyczy budów z dotacją.
{const g=ready(),S=g.S;g.BAL.build.pq=g.BAL.build.ph=1;g.buildAsk();assert.equal(S.pending.length,0);
 S.inv=[{n:'Chodniki i oświetlenie',d:1,left:1,tot:1,e:6,cost:3}];S.gov=false;g.buildAsk();assert.equal(S.pending.length,0);S.gov=true;
 const seen={};for(let i=0;i<300;i++){S.pending=[];S.cool={};delete S.f.bT;S.inv=i%2?[{n:'Chodniki i oświetlenie',d:1,left:1,tot:1,e:6,cost:3}]:[{n:'Nowy park',d:1,left:2,tot:2,e:10,cost:13,by:'tani',eu:i%4?1:undefined}];g.buildAsk();const p=S.pending[0];assert(p);seen[p.id]=1;if(p.id==='b_eu')assert(S.inv[0].eu);if(i%2)assert(!['b_upadl','b_doplata','b_eu','b_odwolanie'].includes(p.id))}
 assert.deepEqual(Object.keys(seen).sort(),IDS.slice(0,7).sort());S.pending=[];g.buildAsk();assert.equal(S.pending.length,0,'przerwa między kłopotami')}
console.log('OK test-1.26: rozliczenie roku i kłopoty na budowach');
