/* Z katalogu testy: node test-1.3.5-nominacje.js ../index.html
   1.3.5: ponowienie tej samej nominacji i rotacja w jednym półroczu nie dają darmowej lojalności. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';
const game=()=>{const g=load(file,42);g.newGame();Object.assign(g.S,{phase:'play',kom:{},pending:[],evQ:[]});g.S.people.forEach(p=>p.loy=40);return g};
const free=s=>s.people.filter(p=>!p.gone&&!p.role&&!p.pos);
const reload=g=>{g.S=g.migrate(JSON.parse(JSON.stringify(g.S)));return g.S};
const pid=(s,p)=>s.people.find(q=>q.id===p.id);

/* Funkcje w klubie */
{
 const g=game(),s=g.S,[a,b]=free(s).filter(p=>!g.has(p,'karier'));
 g.A.role(a.id,'rze');
 assert.equal(a.loy,48,'pierwsza nominacja daje premię');
 const snap=JSON.stringify(s);
 g.A.role(a.id,'rze');
 assert.equal(JSON.stringify(s),snap,'ponowienie tej samej decyzji niczego nie zmienia');
 for(let i=0;i<5;i++){g.A.role(b.id,'rze');g.A.role(a.id,'rze')}
 assert.equal(a.loy,48);assert.equal(b.loy,48,'rotacja: każda osoba dostaje premię najwyżej raz');
 assert.equal(a.role,'rze');assert.equal(b.role,null);
 const fh=(a.fh||[]).length;
 g.A.role(a.id,'');assert.equal(a.role,null);
 g.A.role(a.id,'rze');assert.equal(a.loy,48,'odebranie i oddanie w tym samym półroczu bez premii');
 assert.equal((a.fh||[]).length,fh,'bez zdublowanych wpisów w aktach');
 // zapis i wczytanie w tej samej turze
 const t=reload(g);
 g.A.role(pid(t,b).id,'rze');g.A.role(pid(t,a).id,'rze');
 assert.equal(pid(t,a).loy,48);assert.equal(pid(t,b).loy,48,'blokada przetrwa zapis');
 // prawdziwy awans w kolejnym półroczu
 t.turn++;
 g.A.role(pid(t,a).id,'ska');
 assert.equal(pid(t,a).loy,56,'awans w następnym półroczu zachowuje efekt');
}
/* Cecha karierowicza nadal mnoży premię */
{
 const g=game(),s=g.S,k=s.people.find(p=>!p.gone&&!p.role&&g.has(p,'karier'));
 if(k){g.A.role(k.id,'sza');const v=k.loy;assert.equal(v,40+8*g.TC.karier);g.A.role(k.id,'sza');assert.equal(k.loy,v)}
 else console.log('  (brak karierowicza w składzie startowym, pominięto)');
}
/* Stanowiska we władzach */
{
 const g=game(),s=g.S,[a,b]=free(s).filter(p=>!g.has(p,'karier')&&!g.has(p,'loyal'));
 s.teczka=10;const prom=s.promises;a.promise=1;s.promises++;
 g.A.assign('mpk',String(a.id));
 assert.equal(a.loy,65);assert.equal(s.teczka,14);assert.equal(a.promise,0);assert.equal(s.promises,prom);
 const snap=JSON.stringify(s);
 g.A.assign('mpk',String(a.id));
 assert.equal(JSON.stringify(s),snap,'ponowna nominacja na to samo stanowisko niczego nie nalicza');
 const gifts=s.hx.gift.length;
 for(let i=0;i<3;i++){g.A.assign('mpk',String(b.id));g.A.assign('mpk',String(a.id))}
 assert.equal(s.teczka,18,'Teczka rośnie raz na osobę i stanowisko');
 assert.equal(s.hx.gift.length,gifts+1);
 assert(a.loy<65&&b.loy<65,'rotacja kosztuje lojalność zamiast ją dawać');
 g.A.assign('wod','');g.A.assign('wod','');assert.equal(s.pos.wod,undefined);
 // inne stanowisko w tym samym półroczu: jedna premia za stanowisko na osobę
 {const l=b.loy,tz=s.teczka;g.A.assign('wod',String(b.id));assert.equal(b.loy,l);assert.equal(s.teczka,tz,'drugie stanowisko w półroczu bez premii');g.A.assign('wod','')}
 // wczytanie w tej samej turze i awans w kolejnej
 const t=reload(g),A2=pid(t,a);
 g.A.assign('mpk',String(pid(t,b).id));const l=A2.loy;g.A.assign('mpk',String(A2.id));
 assert.equal(A2.loy,l);
 t.turn++;const l2=A2.loy;g.A.assign('wod',String(A2.id));
 assert.equal(A2.loy,l2+25,'nowe stanowisko w kolejnym półroczu daje premię');
}
console.log('test-1.3.5-nominacje: OK');
