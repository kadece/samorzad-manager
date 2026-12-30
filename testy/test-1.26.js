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
{const g=ready(),S=g.S;Object.assign(S.mf,{open:null,year:2030,projects:[{id:'szk',d:2}]});g.BAL.build.none=1;g.A.invest('szk','2');assert.equal(S.cp.tn,null);assert.equal(S.pending[0].id,'b_brak');const snap=copy(S);
 const v=g.INV.find(x=>x.id==='szk'),price=i=>{g.loadState(copy(snap));g.S.showEv=true;g.act('evopt',{i});assert(g.S.cp.tn);return g.tnPrice(v,'solid')};
 const up=price(0),plain=price(1);assert(up>plain);const again=load(FILE,4);again.loadState(copy(g.S));assert(again.S.cp.tn)}

// 5. Losowanie: tylko u władzy i tylko, gdy coś się buduje; dotacja dotyczy budów z dotacją.
{const g=ready(),S=g.S;g.BAL.build.pq=g.BAL.build.ph=1;g.buildAsk();assert.equal(S.pending.length,0);
 S.inv=[{n:'Chodniki i oświetlenie',d:1,left:1,tot:1,e:6,cost:3}];S.gov=false;g.buildAsk();assert.equal(S.pending.length,0);S.gov=true;
 const seen={};for(let i=0;i<300;i++){S.pending=[];S.cool={};delete S.f.bT;S.inv=i%2?[{n:'Chodniki i oświetlenie',d:1,left:1,tot:1,e:6,cost:3}]:[{n:'Nowy park',d:1,left:2,tot:2,e:10,cost:13,by:'tani',eu:i%4?1:undefined}];g.buildAsk();const p=S.pending[0];assert(p);seen[p.id]=1;if(p.id==='b_eu')assert(S.inv[0].eu);if(i%2)assert(!['b_upadl','b_doplata','b_eu','b_odwolanie'].includes(p.id))}
 assert.deepEqual(Object.keys(seen).sort(),IDS.slice(0,7).sort());S.pending=[];g.buildAsk();assert.equal(S.pending.length,0,'przerwa między kłopotami')}

// 6. Roczne rozliczenie korzysta z salda po wszystkich wpływach i wydatkach półrocza.
function endYearState(g){
 const S=g.S;Object.assign(S,{pending:[],evQ:[],inv:[],phase:'play',q:2,turn:12,cityFund:20,ap:4,cap:30,evRes:null,showEv:true});
 S.f.govT=3;S.f.dem=null;S.proj=[];S.debt=[];S.cp.app=null;S.cp.tn=null;S.pres=null;
 Object.assign(S.mf,{tax:'bez',prio:null,debt:60,prov:0,short:0,plan:0,next:null,open:null,dr:{tax:'bez',loan:0,prio:'inw'}});delete S.carry;
}
{const g=ready(),S=g.S;endYearState(g);assert.equal(g.cityFree(),20);assert.equal(g.cityNet(S.mf),-2);
 assert(g.carryNote().includes('leży obecnie'));assert(g.attn0().some(x=>x.kick==='Kasa miasta'&&x.title.includes('przed rozliczeniem półrocza')));g.endTurn();
 assert.equal(S.cityFund,18);assert.equal(g.carryOf().n,0);assert.equal(g.carryOf().v,18);
 assert(S.log.some(x=>x.txt.includes('niewydaną kwotą 18')));assert(!S.log.some(x=>x.txt.includes('Miasto nie wydało 20')))}
{const g=ready(),S=g.S;endYearState(g);S.cityFund=8;S.mf.debt=40;S.cp.app={id:'hala',d:null,own:12,p:0,t:S.turn,who:'Test'};
 assert.equal(g.cityNet(S.mf),0);g.endTurn();assert.equal(S.cityFund,20);assert.equal(g.carryOf().n,1);assert.equal(g.carryOf().v,20);
 assert(S.log.some(x=>x.txt.includes('Miasto nie wydało 20')))}
{const g=fresh(3),S=g.S;Object.assign(S,{pending:[],evQ:[],inv:[],phase:'play',turn:2,cityFund:14,gov:true,ap:4,cap:30,evRes:null,showEv:true});
 delete S.q;delete S.carry;S.f.govT=3;S.f.dem=null;S.proj=[];S.debt=[];S.pres=null;g.endTurn();
 assert.equal(S.cityFund,20);assert.equal(g.carryOf().n,1);assert.equal(g.carryOf().v,20)}

// 7. Zniknięta budowa nie pobiera PA, energii ani pieniędzy i nie blokuje opcji brakiem zasobów.
for(const [ap,fund,i,tired] of [[5,60,0,false],[0,0,1,true]]){const g=ready(),S=g.S;
 S.inv=[];S.pending=[{id:'b_papiery',ctx:{n:'Remont szkoły',d:2}}];S.ap=ap;S.cityFund=fund;S.evRes=null;S.showEv=true;
 if(tired)S.people.forEach(p=>{p.enT=S.turn;p.en=0});
 const energy=()=>S.people.reduce((n,p)=>n+g.en(p),0),en0=energy(),o=g.EV.b_papiery.opts[i];
 assert.equal(g.optNeed(o,S.pending[0].ctx),null);g.act('evopt',{i});
 assert.equal(S.ap,ap);assert.equal(S.cityFund,fund);assert.equal(energy(),en0);assert(S.evRes.includes('Sprawa rozwiązała się sama'))}

// 8. Automatyczna dopłata pobiera dostępne pieniądze, a brakującą część dopisuje do długu.
for(const [fund,left,debt] of [[0,0,42],[1,0,41],[5,3,40]]){const g=ready(),S=g.S;
 S.inv=[{n:'Remont szkoły',d:2,left:2,tot:2,e:10,cost:10,risk:1,by:'tani'}];S.cityFund=fund;S.mf.debt=40;S.gov=true;g.buildTrouble();
 assert.equal(S.cityFund,left);assert.equal(S.mf.debt,debt);assert.equal(S.inv[0].left,3);assert.equal(S.inv[0].tot,3);
 assert.equal(S.log[0].txt.includes('Brakująca kwota'),fund<2)}

// 9. Opis zamknięcia budowy zgadza się ze skutkiem dla inwestycji miejskiej i dzielnicowej.
for(const T of [{d:null,n:'Hala sportowa (całe miasto)',cost:40,txt:'−1,5'},{d:2,n:'Remont szkoły',cost:10,txt:'−4'}]){const g=ready(),S=g.S;
 const {d,n,cost}=T;S.inv=[{n,d,left:3,tot:4,e:7,cost}];S.pending=[{id:'b_upadl',ctx:{n,d}}];S.cityFund=60;S.ap=4;S.evRes=null;S.d.forEach(x=>x.trust=50);
 const o=g.EV.b_upadl.opts[2],h=typeof o.h==='function'?o.h(S,S.pending[0].ctx):o.h,before=S.d.map(x=>x.trust);g.act('evopt',{i:2});
 assert(h.includes('zaufanie '+T.txt));if(d==null)S.d.forEach((x,i)=>assert.equal(x.trust-before[i],-1.5));
 else S.d.forEach((x,i)=>assert.equal(x.trust-before[i],i===2?-4:0))}

// 10. Stopka pokazuje podtytuł bieżącej wersji.
{const g=ready();assert(g.vDiff().includes('Wersja: '+g.VER+' „Załącznik inwestycyjny”'))}
console.log('OK test-1.26: rozliczenie roku, kłopoty na budowach i regresje zakończenia półrocza');
