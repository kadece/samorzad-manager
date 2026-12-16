// Z katalogu testy: node test-koalicja.js ../index.html
const assert=require('node:assert/strict');
const load=require('./load');
const g=load(process.argv[2]||'../index.html',42);
for(const diff of ['easy','normal','hard']){
 let won=0,lost=0,recovered=0,partial=0;
 for(let i=0;i<80;i++){
  g.newGame();
  const s=g.S;
  s.diff=diff;
  s.promises=1;
  s.phase='election';
  s.elec={r:{seats:{WM:10,RP:11,PL:6,BO:4,RM:0},city:{WM:.32}},shown:6,
   tries:0,sel:{RP:false,BO:true,PL:false},offer:{RP:0,BO:2,PL:1},msg:''};
  g.negotiate();
  assert.equal(s.elec.tries,0); // 14 mandatów
  s.elec.sel.PL=true;
  const before=s.rel.BO;
  g.negotiate();
  if(s.phase==='election'){
   assert.equal(s.promises,1);
   assert.equal(s.elec.tries,1);
   if(!s.elec.msg.includes('Blok Obywatelski')){
    assert.equal(s.rel.BO,before);
    partial++;
   }
   const saved=JSON.parse(JSON.stringify(s));
   g.S=saved;
   g.negotiate();
   assert.equal(saved.elec.tries,2);
   if(saved.end.win)recovered++;
  }
  assert.equal(g.S.phase,'end');
  assert.equal(g.S.promises,g.S.end.win?4:1);
  if(g.S.end.win)won++;else lost++;
 }
 assert(won&&lost&&partial&&recovered,diff);
}
console.log('OK · próg większości, odmowa, druga runda po wczytaniu i rozliczenie umowy');
for(const diff of ['easy','normal','hard']){
 g.newGame();
 const s=g.S;
 Object.assign(s,{diff,phase:'election',promises:2});
 const e=s.elec={r:{seats:{WM:10,RP:11,PL:6,BO:4,RM:0},city:{WM:.32}},shown:7,
  tries:0,sel:{RP:false,BO:true,PL:false},offer:{RP:2,BO:1,PL:2},msg:''};
 assert.equal(g.coalitionPlan().odds,0);
 assert(g.vElection().includes('Mandaty potrzebne do większości · 2'));
 e.sel.PL=true;
 const state=JSON.stringify(s);
 const plan=g.coalitionPlan();
 assert.equal(plan.cost,3);
 assert.equal(plan.odds,g.chance('BO')*g.chance('PL'));
 const html=g.vElection();
 assert(html.includes('Szansa na całą umowę · '+g.formatProbability(plan.odds)));
 assert(html.includes('Bez Bloku Obywatelskiego też macie większość.'));
 assert.equal(JSON.stringify(s),state);
 e.sel.BO=false;
 assert.equal(g.coalitionPlan().tot,16);
 assert.equal(g.coalitionPlan().odds,g.chance('PL'));
 assert(!g.vElection().includes('Każdy dodatkowy partner'));
 e.r.seats={WM:15,RP:10,PL:5,BO:1,RM:0};
 assert(g.vElection().includes('Negocjacje koalicyjne'));
 e.r.seats={WM:16,RP:9,PL:5,BO:1,RM:0};
 e.shown=6;
 assert(g.vElection().includes('Zobacz większość'));
 g.act('reveal1',{});
 assert(!g.vElection().includes('data-a="selP"'));
 g.act('nego',{});
 assert(s.end.win);
 assert.equal(e.tries,0);
 assert.equal(s.promises,2);
 assert(g.vEnd().includes('Samodzielnie zdobyliście większość'));
 s.end={win:false,why:'bez',seats:{WM:8,RP:16,PL:4,BO:3},extra:['RP']};
 assert(g.vEnd().includes('Ruch Prezydencki ma samodzielną większość'));
}
console.log('OK · podgląd całej umowy i samodzielna większość');
