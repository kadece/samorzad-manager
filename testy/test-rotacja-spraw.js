const assert=require('node:assert/strict');
const g=require('./load')(process.argv[2]||'index.html',1234);
g.newGame();
const counts={inf:0,bud:0,kul:0,zdr:0},topics=new Set();
for(let i=0;i<1000;i++){
 const h=g.S.f.demHistory=[];
 for(let turn=1;turn<=10;turn++){
  g.S.turn=turn;g.S.banner=[];g.newDem();
  const m=g.S.f.dem;
  assert.notEqual(m.kom,h.at(-1)?.kom);
  assert.notEqual(m.d,h.at(-1)?.d);
  assert(!h.some(x=>x.txt===m.txt));
  assert(Object.hasOwn(counts,m.kom));
  counts[m.kom]++;topics.add(m.txt);h.push(m);
 }
}
assert.equal(topics.size,24);
assert(counts.inf>2600&&counts.inf<3200);
assert(Object.values(counts).every(n=>n>1800));
// Zapis sprzed wprowadzenia historii ma zachować bieżące wezwanie.
g.newGame();
const s=g.S;
Object.assign(s,{phase:'play',kom:{},pending:[],evQ:[]});
delete s.f.demHistory;
const first={...s.f.dem};
g.save();g.act('cont',{});
assert.equal(g.S.f.dem.txt,first.txt);
g.endTurn();
assert.equal(g.S.f.demHistory[0].txt,first.txt);
assert.notEqual(g.S.f.dem.kom,first.kom);
g.save();g.act('cont',{});
assert.equal(g.S.f.demHistory[0].txt,first.txt);
console.log('OK · rotacja 24 spraw, 1000 kadencji i ciągłość zapisu',counts);
// Przy tych samych warunkach wezwanie infrastruktury ogranicza kumulację w skrzynce.
function infrastructureEvents(kom){
 const game=require('./load')(process.argv[2]||'index.html',2324);
 game.newGame();
 const init=JSON.stringify(game.S);
 let count=0;
 for(let i=0;i<500;i++){
  game.S=JSON.parse(init);
  const s=game.S;
  s.f.dem.kom=kom;
  s.pending=[];s.evQ=[];s.cool={};s.used={};
  game.genEvents();
  count+=s.evQ.filter(q=>game.EV[q.e.id]._kom==='inf').length;
 }
 return count;
}
const regular=infrastructureEvents('kul'),reduced=infrastructureEvents('inf');
console.log('Wydarzenia infrastruktury bez wezwania tej komisji i z nim',regular,reduced);
assert(regular>0&&reduced<regular*.75);
