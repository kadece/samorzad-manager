const assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const load=require('./load');
const click=(g,op,k)=>g.act('session',{op,k});
function game(){
 const g=load(file,16);
 g.newGame();
 Object.assign(g.S,{phase:'play',view:'rada'});
 return g;
}
{
 const g=game(),s=g.S;
 const count=(a,b,c)=>g.countVotes(['za','przeciw','wstrzymanie'].flatMap((vote,i)=>Array([a,b,c][i]).fill({vote})));
 assert.equal(count(15,0,0).passed,false);
 assert.equal(count(8,8,0).passed,false);
 assert.equal(count(8,7,1).passed,true);
 const ap=s.ap,cap=s.cap;
 assert.equal(g.ballotList().length,31);
 click(g,'whip');click(g,'amend');click(g,'vote','za');
 assert.equal(s.ap,ap-1);
 assert.equal(s.cap,cap-3+(s.session.result.passed?2:-1));
 const raw=JSON.stringify(s.session);
 click(g,'vote','za');
 assert.equal(s.ap,ap-1);
 g.act('cont',{});
 assert.equal(JSON.stringify(g.S.session),raw);
 g.S.turn++;g.S.ap=0;
 click(g,'vote','auto');
 assert.equal(g.S.session.turn,1);
 g.S.ap=1;
 click(g,'vote','auto');
 assert.equal(g.S.session.turn,2);
 assert.equal(g.S.session.result.cost,1);
}
for(const k of ['BO','PL','RP',null]){
 const g=game(),s=g.S;
 s.turn=10;
 s.elec={r:{seats:k?{WM:11,PL:5,BO:5,RP:8,RM:2}:{WM:16,PL:4,BO:5,RP:6,RM:0}},cv:[{named:[{id:0,name:'Anna <Test>',el:1}]}]};
 g.finish(true,k?'cena':'wiekszosc',k?[k]:[]);
 g.act('newgame',{});
 g.act('cont',{});
 assert.match(g.vEnd(),/Rozpocznij II kadencję/);
 click(g,'opening');
 assert.equal(g.ballotList().length,31);
 for(let i=0;i<3;i++){
  click(g,'whip');
  if(i===2)click(g,'amend');
  click(g,'vote','za');
  click(g,'vote','przeciw');
  assert.match(g.vOpening(),/Anna &lt;Test&gt;/);
  const raw=JSON.stringify(g.S.term2);
  g.act('cont',{});
  assert.equal(JSON.stringify(g.S.term2),raw);
  click(g,'back');click(g,'opening');
  assert.equal(g.S.term2.history.length,i+1);
  click(g,'next');
 }
 assert.match(g.vOpening(),/Rozpocznij I półrocze 2030/);
 if(k==='RP')assert.equal(g.S.term2.history[2].commitment,'złamane');
 click(g,'next');click(g,'vote','za');
 assert.equal(g.S.term2.history.length,3);
 assert.equal(g.S.term2.step,3);
 const broken=JSON.parse(JSON.stringify(g.S));broken.term2.history=[];
 assert.throws(()=>g.loadState(broken));
}
{
 const g=game();
 g.S.elec={r:{seats:{WM:6,BO:3,PL:8,RP:14,RM:0}}};
 g.finishLose();
 click(g,'opening');
 assert.ok(!g.S.term2);
}
console.log('OK · prolog, głosowania i wznowienie');
