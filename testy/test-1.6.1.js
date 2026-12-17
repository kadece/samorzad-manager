/* node testy/test-1.6.1.js index.html */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'index.html';
function game(){
 const g=load(file,5);
 g.newGame();
 Object.assign(g.S,{phase:'play',pending:[],evQ:[],turn:3,ap:9,cap:40});
 return g
}
{
 const g=game(),s=g.S;
 s.cap=19;
 assert(!g.cStart());
 assert.equal(s.ap,9);assert.equal(s.cap,19);
 s.cap=20;
 const preview=g.chFlip();
 assert(g.cStart());
 assert.equal(preview,g.cChance('BO')*g.cChance('PL'));
 s.cap=9;g.cOffer();assert.equal(s.coal.r,1);
 s.cap=10;
 for(const k of ['BO','PL'])g.cOff(k,'pos',4);
 const p=s.coal.P;
 assert.equal(p.BO.off.pos+p.PL.off.pos,4);
 g.A.flip();assert(s.gov);assert.equal(s.cap,0);
 const C=s.coal;
 for(const k of C.parts)assert.equal(C.terms[k].pos,C.give[k].length);
 assert.equal(new Set(C.parts.flatMap(k=>C.give[k])).size,4);
 C.stab.PL=25;g.coalTurn();assert(C.ult);
 assert.match(g.vCoal(),/data-c="give"[^>]+aria-disabled="true"/);
 s.elite.dev=60;const ap=s.ap;
 g.A.syn('dev',s.people[0].id);assert.equal(s.ap,ap);assert(s.syn.dev==null);
 assert(!g.EV.defect.opts.find(o=>o.t.includes('synekurę')).ok());
 g.cLeave('BO','test');assert(!s.gov);
 assert(s.prm.every(x=>x.st==='void'));
 g.A.syn('dev',s.people[0].id);assert.equal(s.ap,ap-1);
}
{
 const g=game(),s=g.S;
 s.council={RP:12,BO:3,PL:10};
 g.cStart();g.cToggle('BO');g.A.flip();assert(s.gov);
 assert(g.attn().some(x=>x.kick==='Kryzys koalicyjny'&&x.meta[0][1]==='16 z 31'));
 assert.equal(g.MSGT.koalicja.mk(),null);
 s.prm[0].st='kept';
 assert.equal(g.MSGT.koalicja.mk().k,'PL');
}
{
 const g=game(),s=g.S;
 s.turn=8;g.A.flip();s.flipRes=null;
 assert.equal(s.prm.length,2);
 for(let turn=8;turn<=10;turn++){
  Object.assign(s,{phase:'play',pending:[],evQ:[],turn});g.endTurn()
 }
 assert.equal(s.phase,'camp');assert.equal(g.prmPub().broken.length,2);
 assert.match(g.CEV.pamiec.txt(),/Złamane: 2/);
}
{
 const g=game(),s=g.S;s.turn=9;g.A.flip();
 assert.equal(s.prm.length,2);assert(s.prm.every(x=>x.due===10));
 const C=s.coal;C.terms.PL.pos=4;
 const save=JSON.parse(JSON.stringify(s));
 g.migrate(save);assert.equal(save.coal.terms.PL.pos,C.give.PL.length);
 const once=JSON.stringify(save);g.migrate(save);assert.equal(JSON.stringify(save),once);
}
{
 const g=game(),init=JSON.stringify(g.S);
 for(let i=0;i<500;i++){
  g.S=JSON.parse(init);g.genEvents();
  assert(g.S.evQ.filter(q=>g.EV[q.e.id].stage===0).length<=g.BAL.ch.max)
 }
}
{
 const g=game(),s=g.S;
 s.phase='election';s.elec={r:{seats:{WM:10,RP:10,PL:6,BO:5,RM:0}},offer:{PL:2},tries:1};
 s.d.forEach(x=>x.trust=38);const low=g.chance('PL');
 s.d.forEach(x=>x.trust=50);const strong=g.chance('PL');assert(strong>low);
 g.prmNew({pub:1,st:'kept'});assert(g.chance('PL')>strong);
}
console.log('OK · 1.6.1 · podział stanowisk, koszt, synekury, Gabinet, terminy, zapis, historie i druga runda');
