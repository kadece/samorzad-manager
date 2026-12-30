/* 1.16 „Skarbniczka prosi o ciszę”: roczny budżet miasta, dług i skutki zaniedbania.
   Użycie: node testy/test-1.16.js [ścieżka do index.html] */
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

// Ustawia IV kwartał podanego półrocza z otwartym projektem budżetu.
function quarter4(g,turn=12){const S=g.S;Object.assign(S,{turn,q:2,gov:true,phase:'play',pending:[],evQ:[],evRes:null,ap:4,cap:30});S.f.endWarn=turn;S.mf.next=null;S.mf.open=turn;S.mf.dr={tax:'bez',loan:0,prio:'inw'};return S}
function roll(g){const S=g.S,t=S.turn;for(let i=0;i<4&&S.turn===t;i++){S.pending=[];S.evQ=[];g.act('end',{})}assert.equal(S.turn,t+1)}

// 1. Projekt otwiera się na początku roku. W I kadencji i w opozycji go nie ma.
{
 const one=fresh(11);one.S.gov=true;assert(!one.S.mf);assert.equal(one.vCity(),'');assert(!one.cityOpen());
 const g=term2(2),S=g.S;assert.deepEqual(copy(S.mf),{...copy(g.newCity()),open:11}); // ziarno, przy którym klub utrzymuje większość do IV kwartału 2030
 assert(g.cityOpen());assert.equal(g.cityYear(),2030);
 for(const k of S.coal?.parts||[])S.coal.stab[k]=80;
 S.cap=50;S.ap=4;g.act('cbud',{f:'loan',k:'15'});g.act('cvote',{});
 assert.equal(S.mf.debt,15);assert(!g.cityOpen());
 playTo(g,s=>s.turn===13);
 assert(g.cityOpen());assert.equal(g.cityYear(),2031);
 assert(g.vCity().includes('Projekt budżetu na 2031 rok'));
 S.gov=false;assert(!g.cityOpen());
}

// 2. Rozpoczęta przed aktualizacją sesja w IV kwartale: jeden punkt akcji, kredyt od stycznia, raty i odsetki w kolejnym półroczu.
{
 const g=term2(1),S=quarter4(g),C=g.BAL.city;for(const k of S.coal?.parts||[])S.coal.stab[k]=80;
 for(const [f,k] of [['tax','wyz'],['loan','30'],['prio','usl']])g.act('cbud',{f,k});
 assert.deepEqual(copy(S.mf.dr),{tax:'wyz',loan:30,prio:'usl'});
 g.act('cbud',{f:'tax',k:'__proto__'});g.act('cbud',{f:'loan',k:'999'});assert.equal(S.mf.dr.loan,30);assert.equal(S.mf.dr.tax,'wyz');
 g.act('cvote',{});assert.equal(S.ap,3);assert(S.mf.next);assert(!g.cityOpen());
 const twice=copy(S.mf);g.act('cvote',{});assert.deepEqual(copy(S.mf),twice);
 const fund=S.cityFund,net=g.cityNet(S.mf);roll(g);
 assert.equal(S.cityFund,fund+net+30);assert.equal(S.mf.debt,30);assert.equal(S.mf.tax,'wyz');assert.equal(S.mf.prio,'usl');
 const f1=S.cityFund,n1=g.cityNet(S.mf);assert(n1<C.base+C.tax.wyz.fund+C.prio.usl.fund);
 g.cityHalf();assert.equal(S.cityFund,f1+n1);assert.equal(S.mf.debt,27);
}

// 3. Partnerzy: zadowolony popiera, wahający się kosztuje kapitał, wrogi blokuje budżet.
{
 const g=term2(1,['PL','BO','RP']),S=quarter4(g);
 assert(S.coal.parts.includes('PL'));const vote=v=>{for(const k of S.coal.parts)S.coal.stab[k]=v;return g.cityBallot()};
 S.mf.dr={tax:'bez',loan:0,prio:'inw'};
 assert(vote(80).pass);assert.equal(vote(80).cost,0);
 assert(vote(35).cost>0&&vote(35).pass);
 assert(!vote(5).pass);const before=copy(S.mf);g.act('cvote',{});assert.deepEqual(copy(S.mf),before);
 for(const k of S.coal.parts)S.coal.stab[k]=40;
 for(const tax of ['niz','bez','wyz'])for(const loan of g.BAL.city.loans)for(const prio of ['inw','usl','dzi','dlu'])for(const x of g.cityBallot({tax,loan,prio}).rows)assert(Number.isFinite(x.v));
 S.mf.dr.tax='niz';const low=g.cityBallot().rows.find(x=>x.k==='PL').v;S.mf.dr.tax='wyz';assert(g.cityBallot().rows.find(x=>x.k==='PL').v<low);
 S.mf.dr={tax:'bez',loan:0,prio:'inw'};g.act('cvote',{});assert(S.mf.next);for(const k of S.coal.parts)assert(Number.isFinite(S.coal.stab[k])&&Number.isFinite(S.rel[k]));
}

// 4. Zaniedbanie: ostrzeżenie, potem prowizorium. Gra trwa.
{
 const g=term2(1),S=quarter4(g);const stab=copy(S.coal?.stab||{});
 g.act('end',{});assert.equal(S.turn,12);assert.equal(S.view,'wladza');
 g.act('end',{});assert.equal(S.turn,13);assert.equal(S.mf.prov,1);assert.equal(S.phase==='end',false);
 for(const k in stab)assert(S.coal.stab[k]<stab[k]);
}

// 5. Brak pieniędzy powiększa dług, a dwa takie półrocza z rzędu dają program naprawczy, który się kończy.
{
 const g=term2(1),S=g.S,C=g.BAL.city;Object.assign(S.mf,{tax:'niz',prio:'usl',debt:55});
 S.cityFund=0;assert(g.cityNet(S.mf)<0);
 g.cityHalf();assert.equal(S.cityFund,0);assert.equal(S.mf.short,1);assert(!S.mf.plan);
 g.cityHalf();assert.equal(S.mf.plan,C.short.plan);assert.equal(S.mf.tax,'wyz');assert.notEqual(S.phase,'end');
 quarter4(g);g.act('cbud',{f:'tax',k:'niz'});assert.equal(S.mf.dr.tax,'bez');g.act('cbud',{f:'loan',k:'15'});assert.equal(S.mf.dr.loan,0);
 for(let i=0;i<C.short.plan;i++)g.cityHalf();assert.equal(S.mf.plan,0);
}

// 6. Zapisy: z 1.15 bez budżetu, z połowy budżetu i uszkodzone.
{
 const g=term2(1),S=quarter4(g);S.mf.debt=20;
 const again=load(FILE,7);again.loadState(copy(S));assert.deepEqual(copy(again.S.mf),copy(S.mf));
 const old=copy(S);delete old.mf;const h=load(FILE,8);h.loadState(old);assert.equal(h.S.mf.open,12);assert.equal(h.S.mf.debt,0);assert(h.cityOpen());
 for(const bad of [{debt:'<img>'},{tax:'x'},{dr:null},{next:{tax:'bez',loan:7,prio:'inw'}}]){
  const x=copy(S);Object.assign(x.mf,bad);const k=load(FILE,9);k.loadState(x);assert.equal(k.S.mf.debt,0);assert.equal(k.S.mf.tax,'bez');
 }
}
console.log('OK test-1.16: budżet, głosowanie, dług, zaniedbanie i zapisy');
