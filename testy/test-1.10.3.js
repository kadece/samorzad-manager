const assert=require('node:assert/strict'),load=require('./load');
const file=process.argv[2]||'index.html';
const copy=x=>JSON.parse(JSON.stringify(x));
const session=(g,op,k)=>g.act('session',{op,k});
function fixture(seed=42){
 const g=load(file,seed);
 g.newGame();
 const s=g.S;
 Object.assign(s,{phase:'election',turn:10,cap:30});
 s.elec={r:{seats:{WM:11,PL:5,BO:6,RP:8,RM:1},city:{WM:.38}},shown:7,tries:0,
 sel:{BO:false,RP:false,PL:false},offer:{BO:0,RP:0,PL:0},msg:''};
 return g;
}
{
 const g=fixture(),s=g.S,e=s.elec;
 s.camp={list:{}};
 e.r.seats={WM:31,BO:0,PL:0,RP:0,RM:0};
 e.r.ds=g.DIST.map((d,i)=>{
  s.d[i].sym=i%2?0:10;
  return {sh:{WM:1},seats:{WM:d.seats}};
 });
 e.cv=g.DIST.map((d,i)=>g.candVotes(i));
 g.loadState(copy(s));
 const team=g.S.elec.members;
 assert.equal(team.length,31);
 assert.equal(new Set(team.map(x=>x.name)).size,31);
 assert.equal(new Set(team.map(x=>x.id)).size,31);
 assert.deepEqual(copy(team.map(x=>x.v)),copy(e.cv.flatMap(c=>c.extra.map(x=>x.v))));
 assert.ok(team.some(x=>x.origin==='sym')&&team.some(x=>x.origin==='slup'));
 assert.match(g.electedGallery(),/rezerwa[12].webp/);
 g.negotiate();session(g,'opening');
 assert.equal(g.radni().length,31);
 for(const x of team){
  const p=g.radni().find(p=>p.id===x.id);
  assert.equal(p.ch[0].pos,x.pos);
  assert.equal(p.ch[0].v,x.v);
  assert.ok(g.TRAITS[p.traits[0]]);
  assert.equal(g.ballotList().find(y=>y.id===p.id).loyal,p.loy);
 }
 const before=g.ballotList();
 g.loadState(copy(g.S));
 assert.deepEqual(copy(g.ballotList()),copy(before));
 assert.equal(g.radni().length,31);
}
{
 const g=fixture();
 g.S.elec.cv=[{named:[{id:0,name:g.S.people[0].name,el:1,v:502}],sym:{n:2,el:2,v:99}}];
 g.loadState(copy(g.S));
 const e=g.S.elec;
 assert.equal(e.members[1].v,null);
 assert.equal(e.members[1].origin,'sym');
 const pick=(k,value)=>g.change('office',{k},{value});
 const toggle=(k,checked)=>g.change('selP',{k},{checked});
 toggle('BO',true);toggle('PL',true);
 assert.equal((g.vElection().match(/data-a="office"/g)||[]).length,12);
 assert.doesNotMatch(g.vElection(),/nadzorcz/i);
 pick('wice1','BO');pick('wice2','PL');pick('rada','BO');pick('rada','PL');
 pick('chair_rew','BO');pick('chair_bud','RP');
 assert.equal(g.coalitionPlan().cost,3);
 assert.equal(e.offer.BO,1.5);
 assert.equal(e.offer.PL,2);
 toggle('PL',false);
 assert.equal(g.coalitionPlan().cost,1);
 pick('deputy_rew','BO');
 assert.equal(e.offer.BO,2);
 g.loadState(copy(g.S));
 assert.equal(g.coalitionPlan().cost,2);
 g.finish(true,'koalicja',['BO']);session(g,'opening');
 assert.equal(g.radni().length,11);
 assert.ok(g.radni().some(p=>p.id===0));
 assert.match(g.vOpening(),/Wiceprzewodniczący Komisji Rewizyjnej/);
 assert.doesNotMatch(g.vOpening(),/zespole kontrolnym|nadzorcz/i);
 session(g,'amend');session(g,'whip');session(g,'vote','za');
 assert.ok(g.S.term2.history[0].passed);
 assert.equal(g.S.term2.portfolios.chair_rew,'RP');
 assert.equal(g.S.term2.portfolios.deputy_rew,'BO');
 g.loadState(copy(g.S));
 assert.equal(g.S.term2.portfolios.chair_rew,'RP');
}
console.log('OK · mandaty, przeniesienie składu, negocjacje i Komisja Rewizyjna');
