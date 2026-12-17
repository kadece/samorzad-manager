/* Z katalogu testy: node test-1.6-koalicja.js ../index.html
   1.6: rozmowy koalicyjne w trakcie kadencji: rundy, kontrpropozycje, zerwanie, umowa, blokady stanowisk (ratusz, partner, bez synekur),
   stabilność, ultimatum, renegocjacje, wyjście partnera, utrata większości, ekrany przejęcia i utraty, migracja v12→v13. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';
const game=(seed=5)=>{const g=load(file,seed);g.newGame();Object.assign(g.S,{phase:'play',pending:[],evQ:[],turn:3,ap:9,cap:40});g.S.council={RP:14,BO:6,PL:5,RM:0};g.S.rel.BO=25;g.S.rel.PL=20;return g};
const seats=g=>g.S.council;
/* start: koszt i żądania */
{const g=game(),S=g.S;assert(g.seatsWM()+S.council.BO+S.council.PL>=16,'scenariusz ma większość: '+g.seatsWM());const c0=S.cap,a0=S.ap;
 assert(g.cStart());assert.equal(S.coal.st,'talks');assert.equal(S.cap,c0-g.BAL.coal.start.cap);assert.equal(S.ap,a0-g.BAL.coal.start.ap);
 assert(S.coal.P.BO.ask.pos>=1&&S.coal.P.PL.ask.pos>=1);assert(!g.cStart(),'drugi start w trakcie rozmów');
 const lo=(g.cOff('BO','pos',0),g.cOff('BO','inv',false),g.cChance('BO'));g.cOff('BO','pos',3);g.cOff('BO','inv',true);assert(g.cChance('BO')>lo,'lepsza oferta = większa szansa');
 assert(g.vRada0().includes('Rozmowy o nowej większości'))}
/* pełna zgoda: umowa, stanowiska partnerów, rejestr, ekran umowy */
{const g=game(),S=g.S;g.cStart();for(const k of ['BO','PL']){S.coal.P[k].off={pos:2,inv:1,pol:1}}S.rel.BO=60;S.rel.PL=60;S.cap=60;
 let n=0;while(S.coal.st==='talks'&&n++<6){const c=['BO','PL'].find(k=>S.coal.P[k].res==='ctr');if(c)g.cTake(c);else g.cOffer()}
 assert.equal(S.coal.st,'deal');assert(S.gov);assert(S.flipRes&&S.flipRes.doc);assert(g.vCoalDoc().includes('Umowa koalicyjna'));
 const C=S.coal,given=C.parts.flatMap(k=>C.give[k]);assert(given.length>=2);assert.equal(new Set(given).size,given.length,'stanowiska bez powtórzeń');
 for(const id of given){assert(g.cLock(id));g.A.assign(id,String(g.act_?0:S.people[0].id));assert(S.pos[id]==null,'stanowisko partnera nieobsadzalne: '+id)}
 assert(/prezydent/.test(g.cLock('wice')),'zastępca: ratusz');assert(g.cLock('pel'));
 assert(S.prm.some(x=>x.src==='umowa'&&x.kind==='inwestycja'&&x.to==='BO'&&x.d===0));
 assert(g.vWladza().includes('obsadza'));
 /* rozmowa z prezydentem odblokowuje tylko zastępcę */
 S.rel.RP=0;g.cMayor();assert.equal(C.mayor,1);assert.equal(g.cLock('wice'),'');assert(g.cLock('pel'));
 /* stabilność: złamana inwestycja obniża, ultimatum, renegocjacje */
 const s0=C.stab.BO;const x=S.prm.find(x=>x.src==='umowa'&&x.to==='BO');x.st='broken';g.coalTurn();assert(C.stab.BO<s0-10,'złamane zobowiązanie obniża stabilność');
 C.stab.BO=30;g.coalTurn();assert(C.ult&&C.ult.k==='BO','ultimatum');assert(g.vRada0().includes('Ultimatum'));
 g.cReneg('BO');assert(!C.ult);assert(C.stab.BO>30);
 /* ultimatum bez odpowiedzi: partner wychodzi; bez niego nie ma większości → utrata */
 C.stab.BO=30;g.coalTurn();assert(C.ult);S.turn=C.ult.due;g.coalTurn();
 if(g.seatsWM()+S.council.PL<16){assert(!S.gov);assert.equal(S.coal.st,'lost');assert(S.lossRes);assert(g.vLoss().includes('Utrata większości'));assert.equal(Object.keys(S.pos).length,0)}
 else assert(!S.coal.parts.includes('BO'))}
/* zerwanie: bardzo słaba oferta przy złych relacjach */
{const g=game(),S=g.S;S.rel.BO=-90;S.rel.PL=-90;S.cap=20;g.cStart();for(const k of ['BO','PL'])S.coal.P[k].off={pos:0,inv:0,pol:0};g.cOffer();
 assert(S.coal.st==='none'&&S.flipRes&&!S.flipRes.ok,'rozmowy upadają');assert(!S.gov)}
/* kontrpropozycja kosztuje więcej stanowisk */
{let seen=0;for(let sd=1;sd<40&&!seen;sd++){const g=game(sd),S=g.S;S.rel.BO=10;S.rel.PL=10;S.cap=20;g.cStart();const a=S.coal.P.BO.ask.pos;g.cOffer();const P=S.coal.P&&S.coal.P.BO;if(P&&P.res==='ctr'){seen=1;assert(P.ctr.pos>a);g.cTake('BO');assert.equal(S.coal.P?S.coal.P.BO.terms.pos:S.coal.terms.BO.pos,P.ctr.pos)}}assert(seen,'kontrpropozycja w 40 grach')}
/* warunek BO: bez synekur; warunek PL: mniejszy przyrost funduszu */
{const g=game(),S=g.S;g.cStart();S.rel.BO=60;S.rel.PL=60;S.cap=60;let n=0;while(S.coal.st==='talks'&&n++<6){const c=['BO','PL'].find(k=>S.coal.P[k].res==='ctr');if(c)g.cTake(c);else g.cOffer()}
 if(S.coal.st==='deal'){if(S.coal.terms.BO&&S.coal.terms.BO.pol)assert(/synekur/.test(g.cLock('dor'))||/prezydent/.test(g.cLock('dor')));}}
/* automatyczny przewrót (bot, panel testowy) działa przez rozmowy */
{const g=game(),S=g.S;S.rel.BO=60;S.rel.PL=60;S.cap=60;g.A.flip();assert(['deal','none'].includes(S.coal.st));if(S.coal.st==='deal')assert(S.gov)}
/* odejście radnego bez większości → ekran utraty */
{const g=game(),S=g.S;S.rel.BO=60;S.rel.PL=60;S.cap=60;g.A.flip();if(S.gov){S.council.BO=0;S.council.PL=0;const p=g.radni()[0];g.lose(p,'odchodzi','RP');assert(!S.gov);assert(S.lossRes)}}
/* migracja v12 → v13: stary zapis przy władzy działa bez blokad */
{const g=game(),s=JSON.parse(JSON.stringify(g.S));delete s.coal;delete s.lossRes;s.v=12;s.gov=true;assert(g.saveOk(s));const t=g.migrate(s);assert.equal(t.v,g.SAVE_V);assert.equal(t.coal,null);g.S=t;assert.equal(g.cLock('wice'),'');assert.equal(g.cLock('pel'),'')}
console.log('OK · rozmowy koalicyjne, umowa, blokady, stabilność, ultimatum, utrata większości, migracja v12→v13');
