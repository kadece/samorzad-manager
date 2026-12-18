const assert=require('node:assert/strict');
const load=require('./load');
function fixture(seed=1){
 const g=load(process.argv[2]||'index.html',seed);
 g.newGame();
 const s=g.S;
 Object.assign(s,{phase:'election',turn:10,diff:'easy',teczka:5});
 s.rel.RP=-100;
 s.d.forEach(x=>x.trust=45);
 s.elec={r:{seats:{WM:11,PL:6,BO:5,RP:9,RM:0},city:{WM:.35}},shown:7,tries:0,
  sel:{RP:true,BO:false,PL:false},offer:{RP:0,BO:0,PL:0},msg:''};
 return g;
}
function refusal(){
 for(let i=1;i<=30;i++){
  const g=fixture(i);
  assert.equal(g.finalBid(),null);
  g.negotiate();
  if(g.S.phase==='election')return g;
 }
 throw Error('Brak odmowy');
}
{
 const g=refusal(),e=g.S.elec;
 assert.ok(e.bid.social);
 assert.match(g.vElection(),/Przyjmij warunki/);
 const n=g.S.promises;
 g.loadState(JSON.parse(JSON.stringify(g.S)));
 g.act('acceptBid',{});
 assert.equal(g.S.end.why,'cena');
 assert.match(g.vEnd(),/Cena władzy/);
 assert.equal(g.S.promises,n+3);
 assert.equal(g.S.prm.at(-2).cnt,3);
 assert.equal(g.S.prm.at(-1).kind,'program');
 assert.equal(g.S.prm.at(-1).to,e.bid.k);
 g.acceptBid();
 assert.equal(g.S.promises,n+3);
}
for(const decline of [true,false]){
 const g=refusal();
 if(decline){
  g.act('declineBid',{});
  g.acceptBid();
  assert.equal(g.S.phase,'election');
  assert.equal(g.S.elec.tries,1);
 }
 g.negotiate();
 assert.equal(g.S.elec.tries,2);
 assert.equal(g.S.phase,'end');
 assert.ok(!g.S.elec.bid);
}
{
 const g=refusal(),s=g.S,r=s.elec.r.seats;
 s.teczka=30;
 assert.equal(g.finalBid(),null);
 s.teczka=29;
 Object.assign(r,{WM:10,BO:6});
 s.rel.BO=50;
 assert.equal(g.finalBid().social,false);
 assert.equal(g.finalBid().k,'BO');
 assert.ok(g.chance('BO',0,['BO','PL'])<g.chance('BO',0,['BO']));
 Object.assign(r,{WM:9,BO:7});
 assert.equal(g.finalBid(),null);
 Object.assign(r,{WM:10,BO:5,RP:5,PL:5,RM:6});
 assert.equal(g.finalBid(),null);
 Object.assign(r,{WM:11,BO:5,RP:10,PL:5,RM:0});
 s.rel.BO=s.rel.PL=-100;
 assert.ok(g.finalBid().social);
 s.d.forEach(x=>x.trust=44);
 assert.equal(g.finalBid(),null);
}
for(const [wm,gov,title] of [[11,false,'Pyrrusowe zwycięstwo'],[8,true,'Powrót do opozycji'],[8,false,'Wieczna opozycja']]){
 const g=fixture();
 g.S.elec.r.seats.WM=wm;
 g.S.f.wasGov=gov;
 g.finishLose();
 assert.ok(g.vEnd().includes(title));
}
console.log('OK 1.6.3');
