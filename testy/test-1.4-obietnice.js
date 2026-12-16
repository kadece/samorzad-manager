/* Z katalogu testy: node test-1.4-obietnice.js ../index.html
   1.4 „Obiecanki cacanki”, pierwszy przykład: obietnica stanowiska z rozmowy w Kadrze — adresat, termin, przyznanie, przepadnięcie, odejście, zapis v10. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';
const game=(gov=false)=>{const g=load(file,42);g.newGame();Object.assign(g.S,{phase:'play',kom:{},pending:[],evQ:[],gov,council:{RP:13,BO:3,PL:9}});g.S.people.forEach(p=>{p.loy=50;p.exp=null});return g};
const reload=g=>{g.S=g.migrate(JSON.parse(JSON.stringify(g.S)));return g.S};
const open=s=>s.prm.filter(x=>x.st==='open');
const sync=(s,extra=0)=>{assert.equal(s.promises,open(s).length+extra,'S.promises = otwarte wpisy');for(const p of s.people)assert.equal(!!p.promise,!!open(s).find(x=>x.to===p.id),'p.promise = otwarty wpis: '+p.name)};
const pid=(s,p)=>s.people.find(q=>q.id===p.id);

/* W opozycji: termin „po wyborach” */
{const g=game(),s=g.S,p=s.people[2];const ap=s.ap;
 g.A.promise(p.id);
 assert.equal(s.ap,ap-1);assert.equal(open(s).length,1);assert.equal(open(s)[0].due,null);assert.equal(open(s)[0].src,'rozmowa');sync(s);
 g.A.promise(p.id);assert.equal(s.ap,ap-1,'druga obietnica tej samej osobie niczego nie kosztuje i nie powstaje');sync(s);
 s.ui.prof=p.id;assert(g.vProf().includes('po wyborach'));delete s.ui.prof;
 g.prmTurn();assert.equal(open(s).length,1,'bez terminu nic nie przepada');
}
/* Przy władzy: termin, przyznanie stanowiska, zapis w aktach */
{const g=game(true),s=g.S,p=s.people[2];
 g.A.promise(p.id);const x=open(s)[0];assert.equal(x.due,s.turn+2);
 let t=reload(g);const P=pid(t,p);
 g.A.assign('mpk',String(P.id));
 assert.equal(P.promise,0);assert.equal(t.prm[0].st,'kept');assert.equal(t.prm[0].what,'mpk');sync(t);
 t.ui.prof=P.id;assert(g.vProf().includes('dotrzymana'));delete t.ui.prof;
 g.A.assign('mpk','');assert.equal(t.prm[0].st,'kept','odwołanie później nie cofa dotrzymanej obietnicy');
 g.A.promise(P.id);assert.equal(open(t).length,1,'po odwołaniu można obiecać ponownie');sync(t);
}
{const g=game(true),s=g.S,p=s.people[2];g.A.promise(p.id);
 const q=s.people[3];g.A.assign('wod',String(q.id));
 assert.equal(open(s).length,1,'stanowisko dla innej osoby nie spłaca obietnicy');
 g.A.promise(q.id);assert.equal(open(s).length,1,'nie obiecujemy stanowiska komuś, kto je ma');sync(s);
}
/* Termin mija: −15 raz, wpis „niedotrzymana” */
{const g=game(true),s=g.S,p=s.people[2];g.A.promise(p.id);const l=p.loy,due=open(s)[0].due;
 s.turn=due-1;g.prmTurn();assert.equal(p.loy,l);assert.equal(open(s).length,1);
 s.turn=due;assert(g.vPulpit().includes(p.name+' czeka na stanowisko'),'pilne w ostatnim półroczu');
 g.prmTurn();assert.equal(p.loy,l-15);assert.equal(s.prm[0].st,'broken');sync(s);
 const t=reload(g);g.prmTurn();assert.equal(pid(t,p).loy,l-15,'po wczytaniu bez drugiej kary');
 t.ui.prof=p.id;assert(g.vProf().includes('niedotrzymana'));
}
/* Integracja z końcem półrocza */
{const g=game(true),s=g.S,p=s.people[2];g.A.promise(p.id);s.turn=open(s)[0].due;
 g.endTurn();assert.equal(g.S.prm[0].st,'broken');sync(g.S);
}
/* Utrata władzy: termin przechodzi na „po wyborach” */
{const g=game(true),s=g.S,p=s.people[2];g.A.promise(p.id);s.gov=false;g.prmTurn();
 assert.equal(open(s)[0].due,null);assert.equal(open(s).length,1);
}
/* Odejście adresata */
{const g=game(),s=g.S,p=s.people[2];g.A.promise(p.id);g.A.fire(p.id);
 assert.equal(s.prm[0].st,'void');assert.equal(p.promise,0);sync(s);
}
/* Obietnica z wydarzenia i z list używa tego samego rejestru */
{const g=game(),s=g.S,p=s.people[2];
 const leave=Object.values(g.EV).find(e=>e.opts&&e.opts.some(o=>o.t==='Obiecaj stanowisko po wyborach'));
 leave.opts.find(o=>o.t==='Obiecaj stanowisko po wyborach').r({p:p.id});
 assert.equal(open(s)[0].src,'odejscie');sync(s);
 leave.opts.find(o=>o.t==='Obiecaj stanowisko po wyborach').r({p:p.id});assert.equal(open(s).length,1,'bez podwójnej obietnicy');
}
/* Zapis v9 z obietnicą: migracja tworzy wpis */
{const g=game(),s=g.S,p=s.people[2];p.promise=1;s.promises=3;delete s.prm;s.v=9;
 assert(g.saveOk(s));const t=g.migrate(s);
 assert.equal(t.v,g.SAVE_V);assert.equal(t.prm.length,1);assert.equal(t.prm[0].src,'zapis');assert.equal(t.prm[0].due,null);
 sync(t,2); // dwie pozostałe to zobowiązania koalicyjne sprzed migracji
}
console.log('OK · obietnica stanowiska: termin, przyznanie, przepadnięcie, odejście, wczytanie i migracja v9→v10');
