/* Izolowany test kadry WM. Bez wyborów, rekrutacji i decyzji politycznych.
   Z katalogu głównego: node testy/pokolenia.js index.html 1000 */
const assert=require('node:assert/strict');
const load=require('./load');
const g=load(process.argv[2]||'index.html',77);
const n=Number(process.argv[3]||1000),deaths=[0,0,0],events={};
assert.ok(Number.isInteger(n)&&n>0);
for(let i=0;i<n;i++){
 g.newGame();
 const s=g.S;
 Object.assign(s,{phase:'play',kom:{},pending:[],evQ:[]});
 for(let year=1;year<=20;year++){
  s.termNo=Math.ceil(year/5);
  s.turn=2*((year-1)%5+1);
  g.advanceYear();
  assert.equal(g.seatsWM(),6);
  assert.equal(new Set(s.life.deaths).size,s.life.deaths.length);
  assert.ok(s.life.deaths.length<=2);
 }
 const actual=s.life.events.filter(e=>e.kind==='death').map(e=>Math.ceil(e.year/5));
 assert.equal(actual.length,new Set(actual).size);
 assert.equal(actual.length,s.life.deaths.length);
 deaths[actual.length]++;
 for(const event of s.life.events)events[event.kind]=(events[event.kind]||0)+1;
}
console.log('Próby:',n,'Zgony [0, 1, 2]:',deaths,'Zdarzenia:',events);
