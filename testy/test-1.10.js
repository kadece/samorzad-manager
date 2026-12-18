const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'index.html';
function game(seed=87){
 const g=load(file,seed);g.newGame();
 Object.assign(g.S,{phase:'play',pending:[],evQ:[],kom:{},view:'kadra'});
 return g;
}
const force=(tag,ids)=> (id,key)=>key===tag&&ids.includes(id)?0:1;
{
 const g=game(),s=g.S,p=s.people[4],r=s.pool[0],age=r.age;
 g.advanceYear();assert.equal(p.age,61);
 s.turn=2;g.advanceYear(()=>1);g.advanceYear(()=>1);
 assert.equal(p.age,62);assert.equal(r.age,age+1);
 g.save();g.act('cont',{});g.advanceYear(()=>1);assert.equal(g.S.people[4].age,62);
 for(let i=2;i<=20;i++){
  g.S.termNo=Math.ceil(i/5);g.S.turn=2*((i-1)%5+1);g.advanceYear(()=>1);
 }
 assert.equal(g.S.people[4].age,81);
 assert.equal(g.S.pool.length,12);
 assert.equal(new Set(g.S.people.concat(g.S.pool).map(p=>p.id)).size,g.S.pool.length+g.S.people.length);
}
{
 const g=game(),s=g.S,p=s.people[4],max=g.emax(p);
 s.turn=2;g.advanceYear(force('energy',[4]));assert.equal(g.emax(p),max-1);
 s.turn=4;g.advanceYear(force('energy',[4]));assert.equal(g.emax(p),max-1);
 assert.equal(s.life.events.filter(e=>e.kind==='energy').length,1);
 s.turn=6;g.advanceYear(force('break',[4]));s.turn++;
 assert.equal(g.en(p),0);s.turn++;assert.equal(g.en(p),max-1);
 g.save();g.act('cont',{});assert.equal(g.emax(g.S.people[4]),max-1);
}
{
 const g=game(),s=g.S;
 s.people.slice(0,6).forEach(p=>p.age=83);
 s.council={PL:7,BO:3,RP:15};s.gov=true;s.kom={rew:[0]};
 const pupil=s.people[10],k=pupil.k,ap=s.ap;
 g.mentoring(0,10);g.mentoring(0,10);
 assert.equal(pupil.k,k+1);assert.equal(s.ap,ap-1);
 s.turn=2;g.advanceYear(force('death',[0,1,2]));
 assert.equal(s.life.deaths.length,1);assert.equal(s.people[0].departure,'death');
 assert.equal(pupil.role,'prz');assert.equal(g.seatsWM(),6);assert.ok(s.gov);
 assert.notEqual(s.kom.rew[0],0);assert.ok(g.radni().some(p=>p.id===s.kom.rew[0]));
 g.closeIssue();assert.match(g.newspaper(),/Wspomnienie/);assert.doesNotMatch(g.newspaper(),/Wierzbinbook/);
 g.save();g.act('cont',{});
 g.S.turn=3;
 g.act('tribute',{p:'0'});g.act('tribute',{p:'0'});
 assert.equal(g.S.life.events.filter(e=>e.kind==='tribute').length,1);
 g.closeIssue();assert.match(g.newspaper(),/Pamiętamy/);
 g.S.turn=4;g.advanceYear(force('death',[1]));assert.ok(!g.S.people[1].gone);
 g.S.turn=6;g.advanceYear(force('retire',[1,2]));
 assert.equal(g.S.people[1].departure,'retire');assert.equal(g.S.people[2].departure,'retire');
 for(let term=2;term<=4;term++){
  g.S.termNo=term;g.S.turn=2;g.advanceYear(force('death',[3,4,5]));
  g.save();g.act('cont',{});assert.equal(g.S.life.deaths.length,2);
 }
 assert.equal(g.S.people.filter(p=>p.departure==='death').length,2);
 assert.equal(g.seatsWM(),6);assert.ok(g.S.gov);
 g.S.turn=4;g.advanceYear(force('retire',[4]));assert.equal(g.S.people[4].departure,'retire');
 assert.match(g.vKadra(),/Zmiana pokoleniowa/);
 const bad=JSON.parse(JSON.stringify(g.S));bad.life.deaths=[1,1];
 assert.throws(()=>g.loadState(bad));
}
{
 const g=game(),s=g.S;s.turn=7;s.v=13;delete s.life;
 g.loadState(s);assert.equal(g.S.people[4].age,64);
 g.act('cont',{});assert.equal(g.S.people[4].age,64);
 assert.equal(g.S.life.events.length,0);
}
{
 const g=game(),s=g.S;s.turn=2;
 s.previousLists=[];s.previousLists[5]=[9,10];
 g.advanceYear(force('retire',[4]));assert.ok(s.people[9].radny);assert.ok(!s.people[10].radny);
}
{
 const g=game(),s=g.S;s.turn=2;
 s.people[0].age=79;s.people[6].d=3;
 const old=s.people[0];s.kom={rew:[0]};s.komNext={rew:[0]};
 g.prmAdd(old,'rozmowa');s.d[0].lead=0;
 s.proj=[{id:Object.keys(g.PROJ)[0],pid:0}];
 g.advanceYear(force('death',[0]));
 assert.equal(s.promises,0);assert.equal(s.prm.at(-1).st,'void');
 assert.notEqual(s.proj[0].pid,0);assert.equal(s.d[0].lead,null);
 assert.notEqual(s.komNext.rew[0],0);
 assert.equal(g.radni().filter(p=>p.d===0).length,1);
 assert.ok(g.radni().some(p=>p.id>=300));
 g.vKadra();g.vRada0();g.save();g.act('cont',{});
 assert.equal(g.seatsWM(),6);
}
console.log('OK · starzenie, sukcesja, limity, migracja, energia i mentoring');
