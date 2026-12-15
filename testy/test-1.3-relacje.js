/* Z katalogu testy: node test-1.3-relacje.js ../index.html */
const assert=require('node:assert/strict');
const load=require('./load');
const game=()=>{
 const g=load(process.argv[2]||'../index.html',42);
 g.newGame();
 Object.assign(g.S,{phase:'play',kom:{},pending:[],evQ:[]});
 return g;
};
for(const diff of ['easy','normal','hard']){
 const g=game(),s=g.S;
 s.diff=diff;
 delete s.bonds;
 s.v=7;
 assert(g.saveOk(s));
 g.migrate(s);
 assert.equal(s.v,g.SAVE_V);
 const [anna,tom,,,jerzy,kamila,lis]=s.people;
 assert.equal(g.ties.get(anna,lis),12);
 assert.equal(g.ties.get(lis,anna),-39);
 s.ui.prof=kamila.id;
 const html=g.vProf().split('VII. Relacje')[1];
 assert(html.includes('Tomasz Kęsik'));
 assert.equal(html.includes('(-52)'),diff==='easy');
 assert.equal(html.includes('Pada wniosek'),diff==='hard');
 delete s.ui.prof;
 s.kom.rew=[tom.id,jerzy.id];
 g.endTurn();
 assert.equal(g.ties.get(tom,jerzy),3);
 assert(s.bonds.open);
 assert(g.vPulpit().includes('Spór w klubie'));
 assert(g.vKadra().includes('Spór w klubie'));
 const snap=JSON.stringify(s);
 for(const choice of ['a','b','med','warn','skip']){
  const t=g.S=g.migrate(JSON.parse(snap)),ap=t.ap;
  const [a,b]=t.bonds.open.ids.map(id=>t.people.find(p=>p.id===id));
  const before=g.ties.get(a,b)+g.ties.get(b,a);
  g.act('settle',{choice});
  assert.equal(t.ap,ap-Number(choice==='med'));
  assert.equal(t.bonds.open,null);
  assert.equal(g.ties.get(a,b)+g.ties.get(b,a)>before,['med','warn'].includes(choice));
  g.act('settle',{choice});
  assert.equal(t.bonds.history.length,1);
  assert.equal(t.ap,ap-Number(choice==='med'));
  t.ui.prof=a.id;
  assert(g.vProf().includes(t.bonds.history[0].text));
  t.turn++;g.ties.next();assert(!t.bonds.open);
  t.turn++;g.ties.next();assert(t.bonds.open);
  assert.notDeepEqual(t.bonds.open.ids,t.bonds.history[0].ids);
 }
 g.S=g.migrate(JSON.parse(snap));g.S.ap=0;
 g.act('settle',{choice:'med'});assert(g.S.bonds.open);
 g.S.pending=[];g.endTurn();assert.equal(g.S.bonds.history.length,1);
}
{
 const g=game(),[anna,tom,,,,kamila,,mirek]=g.S.people;
 const old=mirek.loy;
 g.A.role(anna.id,'rze');assert(mirek.loy>old);
 const n=g.ties.get(kamila,tom);
 g.A.role(tom.id,'ska');assert(g.ties.get(kamila,tom)<n);
 const saved=JSON.stringify(g.S.bonds);
 g.A.role(tom.id,'ska');assert.equal(JSON.stringify(g.S.bonds),saved);
 g.ties.inquiry(anna,false);
 const t=mirek.loy;g.ties.leave(anna);assert(mirek.loy<t);
}
console.log('OK · relacje, spory, migracja i trzy poziomy trudności');
