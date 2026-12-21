/* 1.15 „Wstęga jest, nożyczek brak”: wydarzenia rządzących w II kadencji.
   Użycie: node testy/test-1.15.js [ścieżka do index.html] */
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

const load0=load(FILE,1),IDS=Object.keys(load0.EV).filter(id=>id.startsWith('r_'));
assert.equal(IDS.length,13);
const THEME={1:['r_nabor','r_przedszkole','r_strategia'],2:['r_raport','r_absolutorium','r_rio'],3:['r_wiadukt','r_dozynki','r_upal'],4:['r_poprawka','r_smieci','r_zima']};

// 1. Kwartał decyduje o temacie, a w I kadencji i w opozycji wydarzenia się nie losują.
{
 const one=fresh(11);one.S.gov=true;for(const id of IDS)assert.equal(one.EV[id].w(),0,id);
 const g=term2(1),S=g.S;
 for(const [turn,q,n] of [[11,1,1],[11,2,2],[12,1,3],[12,2,4]]){
  S.turn=turn;S.q=q;assert.equal(g.quarter(),n);
  for(const [k,ids] of Object.entries(THEME))for(const id of ids)assert.equal(g.EV[id].w()>0,+k===n,id+' '+n);
 }
 S.gov=false;for(const id of IDS)assert.equal(g.EV[id].w(),0,id);
}

// 2. Każda opcja działa z każdym partnerem, ma opis na trzech poziomach i nie psuje liczb.
for(const order of [['PL','BO','RP'],['RP','PL','BO'],['BO','PL','RP']])for(const id of IDS){
 const g=term2(1,order),S=g.S,e=g.EV[id];
 const base=copy(S);
 e.opts.forEach((o,i)=>{
  if(o.kom)return;
  assert.equal(g.ED[id+'|'+o.t]?.length,2,id+'|'+o.t);
  g.loadState(copy(base));const T=g.S;
  Object.assign(T,{ap:4,cap:30,cityFund:40,pending:[],evQ:[],evRes:null,showEv:true});
  g.addEv(id);assert.equal(T.pending[0].id,id);
  for(const diff of ['easy','normal','hard']){T.diff=diff;assert(g.vEvent().length>200)}
  g.act('evopt',{i});assert.equal(typeof T.evRes,'string');g.act('evok',{});
  for(const v of [T.cap,T.cityFund,T.teczka,T.image,...Object.values(T.rel),...T.d.map(x=>x.trust),...Object.values(T.coal?.stab||{})])assert(Number.isFinite(v),id);
  assert(T.cityFund>=0);
 });
}

// 3. Absolutorium wpływa na umowę, gdy partnerem jest Ruch Prezydencki.
{
 const g=term2(1,['RP','PL','BO']),S=g.S;S.coal.stab.RP=50;
 g.addEv('r_absolutorium');S.pending=S.pending.filter(p=>p.id==='r_absolutorium');
 assert(g.EV.r_absolutorium.text().includes('partnerskiego'));
 g.act('evopt',{i:1});assert(S.coal.stab.RP<50);
}
// 4. Spór o wstęgę pojawia się dopiero po otwarciu miejskiej inwestycji.
{
 const g=term2(1),S=g.S;S.chronicle=(S.chronicle||[]).filter(f=>f.kind!=='open');
 assert.equal(g.EV.r_wstega.w(),0);
 S.inv.push({n:'Plac zabaw',d:1,left:1,e:2});
 for(let i=0;i<8&&!S.chronicle.some(f=>f.kind==='open');i++){
  Object.assign(S,{phase:'play',pending:[],evQ:[],evRes:null});S.f.endWarn=S.turn;g.endTurn();
 }
 assert(S.chronicle.some(f=>f.kind==='open'),'inwestycja otwarta');
 S.gov=true;assert(g.EV.r_wstega.w()>0,'spór o wstęgę może się wylosować');
}
console.log('OK test-1.15: tematy kwartałów, opcje, opisy i wpływ na umowę');
