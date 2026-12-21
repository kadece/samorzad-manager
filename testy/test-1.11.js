/* 1.11 „Nic dwa razy”: powtarzane akcje, zużycie władzą, przerwa między rozmowami, wiążąca oferta, stary zapis. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||require('node:path').join(__dirname,'..','index.html');
function game(seed=5){
 const g=load(file,seed);g.newGame();
 Object.assign(g.S,{phase:'play',pending:[],evQ:[],turn:3,ap:9,cap:60});
 return g;
}
{ // Świeża akcja działa w pełni, powtarzany rodzaj słabnie szybciej niż nowy.
 const g=game(),s=g.S,F=g.BAL.field;
 assert.equal(g.fieldM('meet'),1);assert.equal(g.fieldNote(),'');assert.equal(g.kindNote('meet'),'');
 s.f.field=F.free+4;s.f.fieldK={meet:F.kind+3};
 assert.ok(g.fieldM('meet')<g.fieldM('petition'));
 assert.ok(g.fieldM('petition')<1);
 assert.notEqual(g.fieldNote(),'');assert.notEqual(g.kindNote('meet'),'');assert.equal(g.kindNote('petition'),'');
}
{ // Spotkanie zapisuje się w liczniku, a po półroczu zostaje tylko część pamięci.
 const g=game(),s=g.S,p=s.people.find(x=>!x.gone&&g.visitClash(0)!==x);
 g.A.meet(0,p.id);
 assert.equal(s.f.field,1);assert.equal(s.f.fieldK.meet,1);
 g.act('end',{});if(g.S.turn===3)g.act('end',{});
 assert.ok(Math.abs(g.S.f.field-g.BAL.field.keep)<1e-9);
 assert.ok(Math.abs(g.S.f.fieldK.meet-g.BAL.field.keep)<1e-9);
}
{ // Zużycie władzą rośnie do ustalonego progu i znika w opozycji.
 const g=game(),s=g.S,drop=()=>{const a=s.d[0].trust;g.govWear();return a-s.d[0].trust};
 s.d.forEach(x=>x.trust=60);
 assert.equal(drop(),0);
 s.gov=true;
 const d=[1,2,3,4,5,6].map(drop);
 assert.ok(Math.abs(d[0]-g.BAL.gov.wear)<1e-9);
 assert.ok(d[1]>d[0]);assert.ok(Math.abs(d[5]-g.BAL.gov.max)<1e-9);
 s.gov=false;assert.equal(drop(),0);assert.equal(s.f.govT,0);
}
for(const st of ['none','lost']){ // Po fiasku i po utracie większości kluby wracają do stołu dopiero po przerwie.
 const g=game(),s=g.S,cool=g.BAL.coal.cool;
 s.rel.BO=s.rel.PL=60;s.coal={st,t:s.turn,why:'test'};
 assert.equal(g.cWait(),cool);assert.equal(g.chFlip(),0);
 assert.equal(g.cStart(),false);assert.equal(s.cap,60);
 assert.match(g.vRada0(),/kluby wrócą do stołu/);
 s.turn+=cool;
 assert.equal(g.cWait(),0);assert.ok(g.chFlip()>0);assert.equal(g.cStart(),true);
}
{ // Zapis bez nowych pól działa dalej.
 const g=game(),old=JSON.parse(JSON.stringify(g.S));
 delete old.f.field;delete old.f.fieldK;delete old.f.govT;old.coal=null;
 g.loadState(old);
 assert.equal(g.fieldM('meet'),1);assert.equal(g.cWait(),0);
 g.govWear();assert.equal(g.S.f.govT,0);
}
console.log('OK 1.11 · powtórki, zużycie władzą, przerwa w rozmowach, stary zapis');
