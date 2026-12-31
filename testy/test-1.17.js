/* 1.17 „Najtańsza oferta wygrywa”: przetargi i nabory o dotacje w II kadencji.
   Użycie: node testy/test-1.17.js [ścieżka do index.html] */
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
function fresh(seed){const g=load(FILE,seed);g.BAL.build.none=0;g.newGame();g.S.tut=0;g.S.phase='kom';g.S.kom={};committees(g);return g}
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

const ready=g=>{Object.assign(g.S,{gov:true,phase:'play',pending:[],evQ:[],evRes:null,ap:4,cityFund:60,inv:[]});if(g.S.mf)Object.assign(g.S.mf,{open:null,year:2030,projects:[{id:'chod',d:1},{id:'szk',d:2},{id:'park',d:1},{id:g.S.cp.calls[0],d:1,eu:true}]});return g.S};

// 1. I kadencja: bez przetargów i naborów, inwestycja rusza od razu.
{
 const g=fresh(11),S=ready(g);g.A.invest('rower','2');assert.equal(S.inv.length,1);assert.equal(S.cityFund,52);assert(!S.cp);
 assert(!g.cpOpen());assert.equal(g.vGrants(),'');assert.equal(g.vTender(),'');g.vWladza();
}

// 2. Przetarg: trzy oferty i unieważnienie, każda z własną ceną i skutkiem.
for(const k of ['tani','grad','solid','nie']){
 const g=term2(1),S=ready(g),v=g.INV.find(x=>x.id==='szk'),dev=S.elite.dev,tz=S.teczka;
 g.A.invest('szk','2');assert.equal(S.inv.length,0);assert.equal(S.ap,3);assert.equal(S.cp.tn.id,'szk');assert.equal(S.cityFund,60);
 g.A.invest('park','1');assert.equal(S.ap,3,'jeden przetarg naraz');
 for(const diff of ['easy','normal','hard']){S.diff=diff;assert(g.vWladza().includes('Przetarg: Remont szkoły'))}
 g.act('tender',{k:'constructor'});assert(S.cp.tn);
 g.act('tender',{k});assert.equal(S.cp.tn,null);
 if(k==='nie'){assert.equal(S.inv.length,0);assert.equal(S.cityFund,60);continue}
 assert.equal(S.cityFund,60-g.tnPrice(v,k));assert.equal(S.inv.length,1);assert.equal(S.inv[0].d,2);
 if(k==='grad'){assert(S.teczka>tz);assert(S.elite.dev>dev)}
 if(k==='solid')assert.equal(S.inv[0].e,v.e+1);
 assert.equal(!!S.inv[0].risk,k==='tani');
}
// Mała inwestycja nie wymaga przetargu, a za droga oferta jest zablokowana.
{
 const g=term2(1),S=ready(g);g.A.invest('chod','1');assert.equal(S.inv.length,1);
 g.A.invest('szk','2');S.cityFund=8;g.act('tender',{k:'solid'});assert(S.cp.tn);g.act('tender',{k:'tani'});assert.equal(S.cp.tn,null);assert.equal(S.cityFund,0);
}

// 3. Kłopoty na budowie losują się raz, a skutek to dopłata i pół roku.
{
 const g=term2(1),S=ready(g);S.inv=[{n:'Nowy park',d:1,left:2,tot:2,e:10,risk:1,cost:13}];
 g.buildTrouble();assert.equal(S.inv[0].left,3);assert.equal(S.cityFund,57);assert(!('risk' in S.inv[0]));
 g.buildTrouble();assert.equal(S.inv[0].left,3);
}

// 4. Nabór: otwarty w I kwartale, jeden wniosek, wkład własny wraca przy odmowie.
{
 const g=term2(1),S=ready(g);assert(g.cpOpen());assert(g.vGrants().includes('Nabór o dotacje na 2030'));
 const id=S.cp.calls[0],v=g.INV.find(x=>x.id===id),ps=S.people.filter(p=>!p.gone).sort((a,b)=>b.k-a.k);
 assert(g.cpChance(v,ps[0])>=g.cpChance(v,ps.at(-1)));
 g.act('grant',{k:'plac',d:'1',p:String(ps[0].id)});assert.equal(S.cp.app,null,'program spoza naboru');
 const free=ps.find(p=>g.en(p)>0);
 g.act('grant',{k:id,d:'1',p:String(free.id)});assert(S.cp.app);assert.equal(S.ap,3);const own=S.cp.app.own;assert.equal(S.cityFund,60-own);
 g.act('grant',{k:id,d:'1',p:String(free.id)});assert.equal(S.ap,3);assert(!g.cpOpen());
 const save=copy(S);
 S.cp.app.p=1;g.cpSettle();assert.equal(S.inv.length,1);assert.equal(S.cityFund,60-own);assert.equal(S.cp.app,null);
 g.loadState(copy(save));g.S.cp.app.p=0;g.cpSettle();assert.equal(g.S.inv.length,0);assert.equal(g.S.cityFund,60);
 g.loadState(copy(save));g.S.gov=false;g.cpSettle();assert.equal(g.S.cityFund,60);
 for(let t=11;t<=19;t+=2)assert(g.cpCalls(t).length>=2);
}

// 5. Zapisy: w trakcie przetargu, sprzed 1.17 i uszkodzone.
{
 const g=term2(1),S=ready(g);g.A.invest('szk','2');const again=load(FILE,7);again.loadState(copy(S));assert.deepEqual(copy(again.S.cp),copy(S.cp));
 const old=copy(S);delete old.cp;const h=load(FILE,8);h.loadState(old);assert(h.cpOpen());assert.equal(h.S.cp.tn,null);
 for(const bad of [{tn:{id:'<b>',d:1}},{calls:['x']},{app:{id:'szk',d:99,own:1,p:1,t:11,who:'a'}},{app:{id:'szk',d:1,own:'9',p:1,t:11,who:'a'}}]){
  const x=copy(S);x.cp={...copy(S.cp),...bad};const k=load(FILE,9);k.loadState(x);assert.equal(k.S.cp.tn,null);assert.equal(k.S.cp.app,null);
 }
}
console.log('OK test-1.17: przetargi, kłopoty na budowie, nabory i zapisy');
