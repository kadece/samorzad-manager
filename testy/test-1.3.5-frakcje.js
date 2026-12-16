/* Z katalogu testy: node test-1.3.5-frakcje.js ../index.html
   1.3.5: ultimatum frakcji — koszt i skutki raz mimo zapisu, reakcja przy 0 PA, odejścia, mandaty, ostrzeżenie przy końcu półrocza. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';
const make=()=>{const g=load(file,42);g.newGame();const s=g.S;Object.assign(s,{diff:'normal',phase:'play',turn:2,kom:{},pending:[],evQ:[]});s.people.forEach(p=>p.loy=[1,5,6,8].includes(p.id)?19:75);return g};
const demand=g=>{g.factions.refresh();g.S.turn++;g.factions.refresh();const f=g.factions.urgent();assert(f);return f};
const reload=g=>{g.S=g.migrate(JSON.parse(JSON.stringify(g.S)));return g.S};
const state=s=>JSON.stringify({r:s.people.map(p=>[p.role,p.loy,p.gone]),b:s.f.przBan,c:s.council,i:s.image,ap:s.ap,cap:s.cap});
const seats=s=>s.people.filter(p=>p.radny&&!p.gone).length+Object.values(s.council).reduce((a,b)=>a+b,0);
const btn=(h,k)=>(h.match(new RegExp('data-choice="'+k+'"[^>]*>'))||[''])[0];

/* Zapis przed decyzją, po niej i po rozliczeniu: koszt i skutki raz */
for(const choice of ['talk','vote','ignore','grant']){
 const g=make(),f=demand(g);
 const before=JSON.stringify(g.S);
 g.act('fac',{id:f.id,choice});
 const once=state(g.S);
 let s=reload(g);
 for(const k of ['talk','vote','ignore','grant'])g.act('fac',{id:f.id,choice:k});
 assert.equal(state(s),once,choice+': druga odpowiedź po wczytaniu niczego nie zmienia');
 g.factions.settle();const settled=state(s);
 s=reload(g);g.factions.settle();
 assert.equal(state(s),settled,choice+': rozliczenie po wczytaniu nie powtarza skutków');
 g.S=JSON.parse(before);g.migrate(g.S);assert(g.factions.urgent(),'zapis sprzed decyzji nadal ma otwarte ultimatum');
}
/* 0 PA: rozmowa niedostępna, ale jest reakcja; równoległy spór personalny też do rozstrzygnięcia */
{
 const g=make(),s=g.S,f=demand(g);
 s.ap=0;s.bonds.open={ids:[2,4],topic:'test',t:s.turn};
 const h=g.factions.panel(false);
 assert(btn(h,'talk').includes('disabled'));
 assert(btn(h,'ignore')&&!btn(h,'ignore').includes('disabled'));
 g.act('settle',{choice:'skip'});assert.equal(s.bonds.open,null);
 g.act('fac',{id:f.id,choice:'ignore'});assert.equal(s.facs[f.id].reply,'ignore');
}
/* Odejście kandydata (tu lidera) rozwiązuje grupę; ręczna nominacja wycofuje wniosek; rozpad po odejściu członków */
{
 const g=make(),s=g.S,f=demand(g);
 g.A.fire(f.candidate);assert(!s.facs[f.id]);
 const gone=s.people.filter(p=>p.gone).length;g.factions.settle();
 assert.equal(s.people.filter(p=>p.gone).length,gone,'bez rozłamu po rozwiązaniu grupy');
}
{
 const g=make(),s=g.S,f=demand(g);
 g.A.role(f.candidate,'sza');g.factions.settle();
 assert.equal(s.facs[f.id].stage,'quiet');assert(s.facs[f.id].last.includes('wycofała'));
}
{
 const g=make(),s=g.S,f=demand(g);
 f.ids.filter(i=>i!==f.lead).forEach(i=>g.A.fire(i));assert(!s.facs[f.id]);
}
/* Rozłam: suma 31 mandatów, utrata większości 16 → 15 */
{
 const g=make(),s=g.S;demand(g);
 Object.assign(s,{gov:true,council:{RP:15,BO:3,PL:7}});s.pos={mpk:2};s.people[2].pos='mpk';
 assert.equal(seats(s),31);
 g.factions.settle();
 assert.equal(seats(s),31);assert.equal(s.council.RP,16);assert.equal(s.gov,false);assert.equal(Object.keys(s.pos).length,0);assert.equal(s.people[2].pos,null);
}
/* Ostrzeżenie przy końcu półrocza z innej zakładki */
{
 const g=make(),s=g.S,f=demand(g);
 s.view='kadra';const t=s.turn;
 g.act('end',{});
 assert.equal(s.turn,t,'pierwsze kliknięcie nie zamyka półrocza');
 assert.equal(s.view,'pulpit');
 assert(JSON.stringify(s.log[0]).includes('czeka na odpowiedź'));
 const t2=reload(g);t2.view='media';
 g.act('end',{});
 assert.equal(g.S.turn,t+1,'drugie kliknięcie, także po wczytaniu, zamyka półrocze');
}
for(const choice of ['ignore','vote','grant']){
 const g=make(),s=g.S,f=demand(g);const t=s.turn;
 g.act('fac',{id:f.id,choice});g.act('end',{});
 assert.equal(g.S.turn,t+1,choice+': po odpowiedzi brak ostrzeżenia');
}
console.log('OK · ultimatum raz, 0 PA, odejścia, 31 mandatów i ostrzeżenie przy końcu półrocza');
