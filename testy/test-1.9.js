const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'index.html';
function game(){
 const g=load(file,87);g.newGame();
 Object.assign(g.S,{phase:'play',pending:[],evQ:[],kom:{},view:'rada'});
 return g;
}
{
 const g=game(),s=g.S;
 const before=JSON.stringify(g.publicBrief());
 g.mkPoll('own');s.polls.at(-1).ds[1].WM=.99;
 s.people[0].loy=1;s.teczka=99;s.budget=3;s.rel.PL=-100;s.d[1].trust=0;
 assert.equal(JSON.stringify(g.publicBrief()),before);
 g.rivalTurn();
 const b=s.opponents,raw=JSON.stringify(b);
 g.rivalTurn();assert.equal(JSON.stringify(s.opponents),raw);
 assert.equal(b.clubs.BO.kind,'motion');
 const d=b.clubs.RP.d;
 s.turn=2;g.change('layer',{},{value:'rivals'});
 assert.match(g.vPulpit(),/Akcje z końca/);
 assert.equal(g.rivalField(d,'RP'),.8);
 s.people[0].loy=90;g.A.meet(d,0);
 assert.equal(g.rivalField(d,'RP'),.2);
 g.act('session',{op:'amend'});g.act('session',{op:'vote',k:'za'});
 assert.equal(s.session.result.sponsor,'BO');
 g.rivalTurn();assert.ok(g.rivalBonus('BO')>=.01);
 assert.equal(s.opponents.legacy.RP[d],.1);
 g.save();const stored=JSON.stringify(s.opponents);
 g.act('cont',{});assert.equal(JSON.stringify(g.S.opponents),stored);
 const invalid=JSON.parse(JSON.stringify(g.S));invalid.opponents.clubs.PL.cash=-1;
 assert.throws(()=>g.loadState(invalid));
}
{
 const g=game(),s=g.S;
 for(let t=1;t<=10;t++){
  s.turn=t;
  const last=s.opponents?.clubs;
  g.rivalTurn();
  const clubs=s.opponents.clubs;
  assert.ok(Object.values(clubs).filter(x=>x.kind==='motion').length<=1);
  for(const [k,m] of Object.entries(clubs)){
   assert.equal(m.cash+m.cost,Math.min(5,(last?.[k].cash??3)+1));
   assert.ok(m.cash>=0);
   if(m.kind==='field'&&last)assert.notEqual(m.d,last[k].lastD);
  }
 }
}
{
 const g=game(),s=g.S;
 const p=g.radni()[1];s.turn=3;
 s.session={turn:3,result:{rows:[{k:'WM',name:p.name,vote:'wstrzymanie'}]}};
 p.loy=90;g.rivalTurn();
 assert.equal(s.opponents.offer,p.id);
 assert.ok(!g.vRada0().includes('RP zauważyło'));
 s.turn++;g.genEvents();
 assert.equal(s.pending.filter(x=>x.id==='defect').length,1);
 assert.equal(s.pending[0].ctx.p,p.id);
 assert.equal(s.pending[0].ctx.publicVote,true);
 assert.ok(!p.gone);
 g.act('evopt',{i:'2'});
 assert.equal(s.council.RP,15);assert.equal(g.seatsWM(),5);
}
console.log('OK · publiczne informacje, teren, zaplecze, pamięć i przejęcia');
