/* 1.16: funkcje w komisjach z umowy koalicyjnej i ich osoby w składzie komisji.
   Użycie: node testy/test-1.16-komisje.js [ścieżka do index.html] */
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

const ALL=['rew','bud','inf','zdr','kul'];
function opened(order,posts={},tweak){const g=firstWon(1,order);prologue(g);Object.assign(g.S.term2.portfolios,posts);if(tweak)tweak(g);g.act('session',{op:'startTerm'});assert.equal(g.S.phase,'kom');return g}
const rad=g=>g.S.people.filter(p=>p.radny&&!p.gone);

// 1. Funkcje klubu są obsadzone, a osoby siedzą w swoich komisjach; oddane funkcje pokazują partnera.
for(const order of [['PL','BO','RP'],['RP','PL','BO']]){
 const g=opened(order,{chair_bud:order[0],deputy_inf:order[0]}),S=g.S,n=rad(g).length,used=[];
 for(const k of ALL)for(const f of ['chair','deputy']){
  const w=g.komClub(S,k,f),p=g.komFn(k,f);
  if(w!=='WM'){assert.equal(p,null);continue}
  if(p){assert(S.kom[k].includes(p.id));if(S.komF[k]?.[f]===p.id)used.push(p.id)}
 }
 assert.equal(g.komClub(S,'bud','chair'),order[0]);assert.equal(g.komClub(S,'inf','deputy'),order[0]);
 assert.equal(new Set(used).size,used.length,'jedna osoba, jedna funkcja');assert(used.length>=Math.min(n,7));
 assert(S.kom.rew.length>=1&&S.kom.rew.length<=2);
 const html=g.vKom();assert(html.includes('są już obsadzone')&&html.includes('data-a="komFn"'));
 // Bez żadnego kliknięcia skład da się zatwierdzić.
 g.act('komOk',{});assert.equal(S.phase,'play');assert(g.komCard().includes('Przewodnictwo'));
}

// 2. Zamiana osoby: nowa wchodzi za poprzednią, zamiana przewodniczącego z zastępcą nie gubi nikogo.
{
 const g=opened(['PL','BO','RP']),S=g.S,k='bud',a=g.komFn(k,'chair');
 if(!g.komFn(k,'deputy'))g.change('komFn',{k,f:'deputy'},{value:String(rad(g).find(p=>!S.kom[k].includes(p.id)).id)});
 const b=g.komFn(k,'deputy'),size=S.kom[k].length;assert(b&&b!==a&&g.komFn(k,'chair').id===a.id);
 const c=rad(g).find(p=>!S.kom[k].includes(p.id));
 g.change('komFn',{k,f:'chair'},{value:String(c.id)});
 assert.equal(g.komFn(k,'chair').id,c.id);assert(!S.kom[k].includes(a.id));assert.equal(S.kom[k].length,size);assert.equal(g.komFn(k,'deputy').id,b.id);
 g.change('komFn',{k,f:'chair'},{value:String(b.id)});
 assert.equal(g.komFn(k,'chair').id,b.id);assert.equal(g.komFn(k,'deputy').id,c.id);
 g.change('komFn',{k:'__proto__',f:'chair'},{value:String(b.id)});g.change('komFn',{k,f:'chair'},{value:'9999'});assert.equal(g.komFn(k,'chair').id,b.id);
 const d=rad(g).find(p=>!S.kom.rew.includes(p.id));g.change('komFn',{k:'rew',f:'chair'},{value:String(d.id)});assert.equal(g.komFn('rew','chair').id,d.id);assert(S.kom.rew.length<=2);
 // Odznaczona osoba traci funkcję.
 g.change('komT',{k,p:String(b.id)},{checked:false});assert.notEqual(g.komFn(k,'chair')?.id,b.id);
}

// 3. Przewodnictwo Rewizyjnej oddane na pierwszej sesji zostaje oddane, a klub ma tam swojego radnego.
{
 const g=opened(['PL','BO','RP'],{},g=>{g.S.term2.portfolios.chair_rew='RP'});
 assert.equal(g.komClub(g.S,'rew','chair'),'RP');assert.equal(g.komFn('rew','chair'),null);assert(g.S.kom.rew.length>=1);
 g.act('komOk',{});assert.equal(g.S.phase,'play');
}

// 4. Zapisy: z funkcjami, bez nich i uszkodzone. I kadencja i opozycja bez funkcji.
{
 const g=opened(['PL','BO','RP']),S=g.S,x=load(FILE,5);x.loadState(copy(S));assert.deepEqual(copy(x.S.komF),copy(S.komF));assert.deepEqual(copy(x.S.kom),copy(S.kom));
 const old=copy(S);delete old.komF;const y=load(FILE,6);y.loadState(old);assert(y.komFn('inf','chair'));
 const bad=copy(S);bad.komF={inf:{chair:'<b>'}};const z=load(FILE,7);z.loadState(bad);assert.deepEqual(copy(z.S.komF),{});
 g.act('komOk',{});S.power=null;assert.equal(g.komFn('inf','chair'),null);assert(!g.komCard().includes('Przewodnictwo'));
 const one=fresh(3);assert(!one.komCard().includes('Przewodnictwo'));
}
console.log('OK test-1.16-komisje: funkcje z umowy, zamiany i zapisy');
