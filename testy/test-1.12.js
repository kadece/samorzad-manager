/* 1.12 „Ciąg dalszy nastąpił”: przejście z I do II kadencji, półrocza i zgodność zapisów.
   Użycie: node testy/test-1.12.js [ścieżka do index.html] */
const assert=require('node:assert/strict'),path=require('node:path');
const load=require('./load');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const copy=x=>JSON.parse(JSON.stringify(x));
const KOM=['rew','bud','inf','zdr','kul'];
const VIEWS=['pulpit','teren','kadra','gabinet','miasto','rada','komisje','media','sondaze','kampania','wladza','finanse'];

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

// 1. Kalendarz: numer półrocza jest ciągły, etykiety zgadzają się z rokiem.
{
 const g=fresh(11);
 assert.equal(g.qlabel(10),'II półr. 2029');assert.equal(g.qlabel(11),'I półr. 2030');assert.equal(g.qlabel(40),'II półr. 2044');
 assert.equal(g.nowLabel(),'I półr. 2025');assert.equal(g.termEnd(),10);assert.equal(g.S.q,undefined);
}

// 2. Ciągłość: ludzie, zaufanie, Teczka, relacje i inwestycje przechodzą, a kapitał spada o połowę.
{
 const g=firstWon(1),S=g.S;
 S.inv.push({id:'rower',n:'Ścieżki rowerowe',d:1,e:7,left:2,tot:2});
 prologue(g);
 const who=S.people.find(p=>!p.gone&&!p.radny)||S.people.find(p=>!p.gone);
 g.prmAdd(who,'rozmowa',null);
 const was=copy(S);
 g.act('session',{op:'startTerm'});
 assert.equal(S.termNo,2);assert.equal(S.turn,11);assert.equal(S.q,undefined);assert.equal(S.phase,'kom');
 g.render();committees(g);
 assert.equal(g.nowLabel(),'I półr. 2030');
 for(const a of was.people){
  const b=S.people.find(p=>p.id===a.id);
  assert(b,a.name);assert.equal(b.age,a.age);assert.equal(b.gone,a.gone);assert.equal(!!b.radny,!!a.radny);assert.deepEqual(copy(b.traits),a.traits);
 }
 S.d.forEach((x,i)=>{assert.equal(x.trust,was.d[i].trust);assert.equal(x.camp,0);assert.equal(x.lead,null)});
 assert.equal(S.teczka,was.teczka);assert.deepEqual(copy(S.media),was.media);assert.deepEqual(copy(S.elite),was.elite);
 assert.equal(S.budget,was.budget);assert.equal(S.cap,Math.round(was.term2.capital/2));
 assert(S.inv.some(v=>v.id==='rower'&&v.left===2));
 assert.deepEqual(copy(S.proj),[]);assert.deepEqual(copy(S.pos),{});
 assert.equal(S.past.length,1);assert.equal(S.past[0].history.length,3);
 assert.deepEqual(copy(S.past[0].seats),was.end.seats);
 // skład rady odpowiada wynikowi wyborów
 for(const k of ['RP','BO','PL','RM'])assert.equal(S.council[k]||0,was.end.seats[k]||0);
 assert.equal(g.seatsWM(),was.end.seats.WM);assert(S.gov);
 assert.equal(g.ballotList().filter(x=>x.k==='vacant').length,0);
 // obietnica dla własnego człowieka dostaje termin, umowa z partnerem jest rozliczona
 assert.equal(S.prm.find(x=>x.to===who.id&&x.src==='rozmowa').due,11+g.BAL.prm.due);
 assert(!S.prm.some(x=>x.st==='open'&&x.src==='umowa'&&x.tk==='party'));
 // poparcie klubów nie skacze przez samą zmianę kadencji
 assert(S.polls.some(p=>p.id==='wyb'&&p.t===10));
}

// 3. Półrocze rozlicza się raz, również po migracji starych zapisów.
{
 const g=firstWon(1),S=g.S;prologue(g);g.act('session',{op:'startTerm'});committees(g);
 const half=g.maxAP();
 assert.equal(S.ap,half);
 for(const q of [1,2]){
  const old=copy(S);old.q=q;old.ap=1;old.ap0=3;
  const h=load(FILE,42);h.loadState(old);
  assert.equal(h.S.ap,1+(q===1?Math.max(0,half-Math.max(3,Math.ceil(half/2))):0));
  assert.equal(h.S.ap0-h.S.ap,2);const once=h.S.ap;h.loadState(copy(h.S));assert.equal(h.S.ap,once);
  assert.equal(h.S.q,undefined);assert.deepEqual(copy(h.S.pending),copy(S.pending));
 }
 decide(g);S.evQ=[];const fin=S.fin.length;
 g.endTurn();
 assert.equal(S.turn,12);assert.equal(S.fin.length,fin+1);assert.equal(g.nowLabel(),'II półr. 2030');assert.equal(S.ap,g.maxAP());
}

// 4. Złamana umowa z prologu zostaje w rejestrze.
{
 const g=firstWon(1),S=g.S,k=S.end.extra[0];
 g.prmNew({tk:'party',to:k,kind:'stanowisko',cnt:1,roles:['Przewodniczący Rady'],src:'umowa',due:null});
 S.elec.deal={rada:k};
 g.act('session',{op:'opening'});for(let i=0;i<3;i++){g.act('session',{op:'vote',k:'przeciw'});g.act('session',{op:'next'})}
 const rel=S.rel[k];g.act('session',{op:'startTerm'});
 assert.equal(S.prm.find(x=>x.src==='umowa'&&x.kind==='stanowisko'&&x.to===k).st,'broken');
 assert(S.rel[k]<rel);assert.notEqual(g.cLock('prad'),'');assert.equal(g.cLock('mos'),'');
}

// 5. Zapisy: koniec prologu z 1.11 otwiera II kadencję, zapis z połowy kadencji wczytuje się bez strat, zepsuty kalendarz odpada.
{
 const g=firstWon(2);prologue(g);
 const old=copy(g.S);old.v=14;
 const h=load(FILE,3);h.loadState(old);assert.equal(h.S.v,h.SAVE_V);
 assert(h.vOpening().includes('data-op="startTerm"'));
 h.act('session',{op:'startTerm'});committees(h);
 for(let i=0;i<3;i++)step(h);
 const mid=copy(h.S),k=load(FILE,4);k.loadState(copy(mid));
 const got=copy(k.S);
 for(const key of ['turn','q','termNo','power','past','council','people','d','prm','inv','cityFund','teczka','rel','pos'])assert.deepEqual(got[key],mid[key],key);
 for(const bad of [{turn:21},{turn:41},{q:3},{termNo:5},{power:{parts:['XX'],portfolios:{}}},{past:[{}]}])assert.throws(()=>load(FILE,5).loadState({...copy(mid),...bad}),JSON.stringify(bad));
 const one=fresh(12);assert.throws(()=>load(FILE,5).loadState({...copy(one.S),turn:11}));
 assert.throws(()=>load(FILE,5).loadState({...copy(one.S),q:1}));
}

// 6. Cała II kadencja z każdym typem partnera: 10 półroczy, stały skład rady, ekrany bez błędów, zmarli nie wracają.
for(const order of [['PL','BO','RP'],['RP','PL','BO'],['BO','PL','RP']]){
 let done=0;
 for(let seed=1;seed<=5;seed++){
  const g=won(seed*7919,order);if(!g)continue;
  prologue(g);g.act('session',{op:'startTerm'});
  const gone=new Set(g.S.people.filter(p=>p.gone).map(p=>p.id));
  const seats=()=>{const S=g.S,c=S.council;return c.RP+c.BO+c.PL+(c.RM||0)+g.seatsWM()};
  assert.equal(seats(),31);committees(g);
  let halves=0,last='';
  playTo(g,S=>{
   if(S.phase==='play'&&S.turn!==last){last=S.turn;halves++}
   if(S.phase==='play')for(const v of VIEWS){S.view=v;g.render()}
   // Radny wyrzucony po jeździe po alkoholu zostaje niezrzeszony, poza klubami.
   const alone=S.people.filter(p=>!gone.has(p.id)&&/po jeździe po alkoholu/.test(p.gone||'')).length;
   assert(seats()<=31&&seats()+alone>=31,'mandaty '+seats());
   for(const id of gone)assert(S.people.find(p=>p.id===id).gone);
   // Od 1.18 kadencja kończy się kampanią 2034.
   g.loadState(copy(S));return g.S.phase==='camp';
  });
  const S=g.S;
  if(S.phase!=='camp')continue;
  done++;assert.equal(halves,10);assert.equal(S.turn,20);assert.equal(S.life.year,10);
  g.render();g.loadState(copy(S));assert(!g.openingOK(g.S));
 }
 assert(done>0,'Żadna gra nie doszła do końca kadencji: '+order[0]);
}
console.log('OK test-1.12: ciągłość stanu, półrocza, umowa, zapisy i pełna II kadencja');
