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
