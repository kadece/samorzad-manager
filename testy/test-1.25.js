/* 1.25: pozycja w koalicji i jej wpływ na inwestycje miasta.
   Użycie: node testy/test-1.25.js [ścieżka do index.html] */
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
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' != '+b);
const CENA=k=>({wice1:k,rada:k,chair_bud:k});
// II kadencja z jednym partnerem i wybranym podziałem funkcji.
function deal(F,k='BO',seats={RP:10,BO:5,PL:5}){
 const g=term2(1,['BO','PL','RP']),S=g.S;
 S.power={parts:[k],portfolios:F,unity:60,since:S.turn,ban:false};S.council={...seats};
 S.coal={st:'deal',post:1,t:S.turn,parts:[k],terms:{[k]:{pos:0,inv:0,pol:0}},give:{[k]:F.rada===k?['prad']:[]},stab:{[k]:60},r0:{[k]:0},ult:null,mayor:1,reT:{}};
 S.pending=[];S.evQ=[];S.inv=[];S.cityFund=100;S.ap=5;S.cap=30;S.phase='play';S.view='wladza';return g}

// 1. Poziomy pozycji.
{const g=load(FILE,1),s=(WM,BO,RP=0)=>({WM,BO,RP}),p=(parts,seats,F,o={})=>g.posCalc({parts,seats,F,...o}).lvl;
 assert.equal(p([],s(17,3),null),'solo');
 assert.equal(p(['BO'],s(11,5),{}),'lead');
 assert.equal(p(['BO'],s(11,5),CENA('BO')),'junior','wiążąca oferta');
 assert.equal(p(['BO'],s(10,8),{wice1:'BO',rada:'BO'}),'equal');
 assert.equal(p(['RP'],s(10,0,10),{wice1:'RP',rada:'RP'}),'equal');
 assert.equal(p(['RP'],s(10,0,10),{wice1:'RP',rada:'RP'},{rp:true}),'junior','prezydent po stronie partnera');
 assert.equal(p(['BO'],s(11,5),CENA('BO'),{own:true}),'equal','własny prezydent wzmacnia');
 // I kadencja: bez podziału po wyborach liczą się stanowiska z umowy.
 assert.equal(p(['BO','PL'],{WM:6,BO:3,PL:8},null,{give:{BO:['mos'],PL:['mpk','wod','prad']}}),'junior');
 assert.equal(p(['BO','PL'],{WM:6,BO:3,PL:8},null,{give:{BO:['mos'],PL:['mpk']}}),'equal')}

// 2. Młodszy partner: karta, hala zablokowana, większe budowy za zgodą, w dzielnicy partnera bez opłaty.
{const g=deal(CENA('BO')),S=g.S,P=g.coalPos();assert.equal(P.lvl,'junior');assert.equal(P.strong.join(),'BO');
 const h=g.vWladza();assert(h.includes('Wasza pozycja: młodszy partner'));assert(!/undefined|NaN/.test(h));
 g.A.invest('hala','0');assert.equal(S.cp.tn,null);assert.equal(S.ap,5);
 g.A.invest('chod','2');assert.equal(S.cap,30);assert.equal(S.inv.length,1);
 g.A.invest('szk','2');assert.equal(S.cap,27);assert.equal(S.cp.tn.id,'szk');S.cp.tn=null;
 g.A.invest('szk','0');assert.equal(S.cap,27);assert.equal(S.cp.tn.id,'szk');S.cp.tn=null;
 S.cap=2;const ap=S.ap;g.A.invest('szk','2');assert.equal(S.cp.tn,null);assert.equal(S.ap,ap);
 for(const v of ['pulpit','rada']){S.view=v;g.render()}}

// 3. Partner wiodący: hala dostępna i bez opłat.
{const g=deal({}),S=g.S;assert.equal(g.coalPos().lvl,'lead');g.A.invest('hala','0');assert.equal(S.cp.tn.id,'hala');assert.equal(S.cap,30)}

// 4. Dzielnice: nie każda inwestycja wszędzie, ale wszędzie co najmniej trzy.
{const g=deal({}),S=g.S,ids=['plac','chod','rower','szk','park'];
 g.A.invest('park','0');g.A.invest('rower','0');g.A.invest('szk','4');g.A.invest('park','5');assert.equal(S.cp.tn,null);assert.equal(S.ap,5);
 const no={rower:[0],szk:[4],park:[0,5]};for(let d=0;d<6;d++)assert(ids.filter(x=>!(no[x]||[]).includes(d)).length>=3);
 g.A.invest('nie-ma','1');g.A.invest('__proto__','1');assert.equal(S.ap,5);
 g.change('iD',{},{value:'0'});g.change('iT',{},{value:'park'});assert(g.vInvest().includes('nie ma wolnej działki'))}

// 5. Zasługi: przy otwarciu partner zabiera część zaufania i zyskuje poparcie.
{const run=F=>{const g=deal(F),S=g.S;S.d.forEach(x=>{x.trust=30});const t=S.d[2].trust,b=S.d[2].bo,o=S.d[1].bo,txt=g.invOpen(2,10);assert.equal(S.d[1].bo,o);return[S.d[2].trust-t,S.d[2].bo-b,txt]};
 const L=run({}),J=run(CENA('BO'));assert.equal(L[1],0);assert.equal(L[2],'');near(J[0],L[0]*.6);near(J[1],1.6);assert(J[2].includes('Blok Obywatelski'));
 const g=deal(CENA('BO')),S=g.S;S.gov=false;assert.equal(g.coalPos(),null);const b=S.d[2].bo;g.invOpen(2,10);assert.equal(S.d[2].bo,b)}

// 6. Zapis bez nowych pól działa.
{const g=deal(CENA('BO')),x=load(FILE,5);x.loadState(copy(g.S));assert.equal(x.coalPos().lvl,'junior')}
// 7. Kasa miasta: skromniejszy dopływ, a niewydana nadwyżka topnieje.
{const g=deal({}),S=g.S,C=g.BAL.city;S.mf.debt=0;S.cityFund=10;const net=g.cityNet(S.mf);assert.equal(net,C.base-C.run[1]);g.cityHalf();assert.equal(S.cityFund,10+net);
 S.cityFund=100;assert(g.vWladza().includes('kusząca kwota'));g.cityHalf();const raw=100+net;assert.equal(S.cityFund,raw-Math.ceil((raw-C.idle)*C.idleCut));assert.equal(S.mf.short,0);
 assert.equal(g.cityIdle(C.idle),0);assert(/Wydatki bieżące/.test(g.vWladza()))}
console.log('OK test-1.25: pozycja w koalicji i inwestycje');
