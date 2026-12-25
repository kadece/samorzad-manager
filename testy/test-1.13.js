/* 1.13 „Umowa rzecz święta”: umowa po wyborach, stabilność partnerów i ultimata w II kadencji.
   Użycie: node testy/test-1.13.js [ścieżka do index.html] */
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

// 1. Każdy typ partnera dostaje umowę ze stabilnością, a Rada ją pokazuje.
for(const order of [['PL','BO','RP'],['RP','PL','BO'],['BO','PL','RP']]){
 const g=term2(1,order),S=g.S,C=S.coal;
 assert.equal(C.st,'deal');assert.deepEqual(copy(C.parts),copy(S.power.parts));assert(C.parts.includes(order[0]));
 for(const k of C.parts)assert(C.stab[k]>=20&&C.stab[k]<=90);
 S.view='rada';assert(g.vCoal().includes('Umowa koalicyjna'));g.render();
 // zapis z 1.12 nie miał umowy ze stabilnością
 const old=copy(S);old.coal=null;const h=load(FILE,6);h.loadState(old);
 assert.deepEqual(copy(h.S.coal.parts),copy(C.parts));
 // zapis w trakcie zachowuje umowę co do pola
 const again=load(FILE,7);again.loadState(copy(S));assert.deepEqual(copy(again.S.coal),copy(C));
}

// 2. Zaniedbany partner: zużycie, ultimatum, odejście i utrata większości.
{
 const g=term2(2,['RP','PL','BO']),S=g.S,C=S.coal,k=C.parts[0],was=C.stab[k]; // ziarno, przy którym odejście partnera odbiera większość
 g.coalTurn();assert.equal(C.stab[k],was+g.BAL.coal.post.drift);
 C.stab[k]=30;g.coalTurn();assert.equal(C.ult.k,k);assert.equal(C.ult.due,S.turn+1);
 S.turn++;g.coalTurn();
 assert(!S.gov);assert.equal(S.coal.st,'lost');assert.equal(S.power,null);assert(g.cWait()>0);
 g.loadState(copy(S));assert(!g.S.gov);
}

// 3. Renegocjacje i oddane stanowisko odsuwają kryzys.
{
 const g=term2(1,['PL','BO','RP']),S=g.S,C=S.coal,k=C.parts[0];
 C.stab[k]=30;g.coalTurn();S.cap=20;S.ap=3;
 g.cReneg(k);assert.equal(C.ult,null);assert(C.stab[k]>=g.BAL.coal.ultAt);
 const n=C.give[k].length;g.cGive(k);assert.equal(C.give[k].length,n+1);assert.notEqual(g.cLock(C.give[k].at(-1)),'');
}

// 4. Podział stanowisk po wyborach przekłada się na blokady.
{
 const g=term2(1),s=copy(g.S),k=s.power.parts[0];
 s.power.portfolios={rada:k,wice1:k,wice2:k};const C=g.postDeal(s);assert.deepEqual(copy(C.give[k]),['prad','wice']);
 g.S.coal=C;assert.notEqual(g.cLock('wice'),'');assert.notEqual(g.cLock('prad'),'');assert.equal(g.cLock('mpk'),'');
 s.coal=C;g.loadState(s);assert.deepEqual(copy(g.S.coal.give[k]),['prad','wice']);
}

// 5. Po odejściu zbędnego partnera zostaje samodzielna większość.
{
 const g=term2(1),S=g.S;let n=0;
 while(g.seatsWM()<16)S.people.push(Object.assign(copy(S.people.find(p=>!p.gone)),{id:5000+n++,radny:true}));
 for(const k of S.coal.parts.slice())g.cLeave(k,'test');
 assert(S.gov);assert.equal(S.coal,null);assert.deepEqual(copy(S.power.parts),[]);g.loadState(copy(S));
}
console.log('OK test-1.13: umowa po wyborach, ultimata, zapisy');
