const assert=require('node:assert/strict');
const load=require('./load');
const g=load(process.argv[2]||'index.html',75);
function setup(ids){
 g.newGame();
 const s=g.S;
 assert(!s.f.dem.clash);
 Object.assign(s,{phase:'play',turn:2,kom:{inf:ids},pending:[],evQ:[],selD:3,terOffer:['townhall'],terP:0});
 for(const p of s.people){p.loy=90;p.traits=[]}
 s.f.dem={d:3,t:2,kom:'inf',txt:'sprawa Garbarni',clash:{id:0,reason:4}};
 return s;
}
{
 const s=setup([0,2]);
 assert.match(g.komTable(false),/Możliwe zastępstwo/);
 const html=g.vPulpit();
 assert.match(html,/uroczystość rodzinną/);
 assert.match(html,/Zastępstwo.*Olszyna/);
 for(const [text,sel] of [[html,'id="meetP"'],[html,'data-a="demP"'],[g.distActs(3),'id="dP_3"']]){
  assert(text.includes(sel));
  const options=text.split(sel)[1].split('</select>')[0];
  assert(!options.includes('Wrzosek'));assert(options.includes('Olszyna'));
 }
 assert(g.distActs(3).includes('id="author_3"'));
 const ap=s.ap;
 g.A.meet(3,0);g.act('ter',{k:'townhall'});
 assert.equal(s.ap,ap);assert(!s.terDone.townhall);assert(!s.f.demOk);
 assert.notEqual(s.people[0].enT,s.turn);
 g.save();g.act('cont',{});
 assert.equal(g.visitClash(3).id,0);assert.equal(g.visitClash(2),null);
 assert.match(g.vTeren(),/uroczystość rodzinną/);
 g.act('demGo',{});
 assert.equal(g.S.f.lastP,2);assert.equal(g.S.ap,ap-1);assert.equal(g.S.f.demOk,2);
 assert.equal(g.visitClash(3),null);
 g.endTurn();assert(!g.S.f.dem.clash);
}
{
 const s=setup([0]);
 assert.match(g.komTable(false),/Bez zastępstwa/);
 assert.match(g.vTeren(),/częściowo/);
 g.act('demGo',{});assert.equal(s.f.demOk,1);
 g.A.meet(2,0);assert.equal(s.f.lastP,0);
 g.A.bill(3,0);assert.equal(s.f.demOk,2);
}
{
 const s=setup([0,2]);s.kom.zdr=[2];s.kom.bud=[2];
 assert(!g.komTable(false).includes('Możliwe zastępstwo'));
 assert.notEqual(g.demPick().id,2);
 s.people[2].traits=['urzed'];
 assert.match(g.komTable(false),/Możliwe zastępstwo/);
 assert.equal(g.demPick().id,2);
}
let n=0,eligible=0;
for(let i=0;i<1000;i++){
 const s=setup([0,2]);
 s.kom={inf:[0,2],kul:[1,3],zdr:[4,5],bud:[0,1],rew:[2]};
 const h=s.f.demHistory=[];
 for(let turn=2;turn<=10;turn++){
  s.turn=turn;s.banner=[];
  if(!h.at(-1)?.clash)eligible++;
  g.newDem();
  const D=s.f.dem;
  if(D.clash){
   assert(!h.at(-1)?.clash);
   assert(s.kom[D.kom].includes(D.clash.id));
   assert(s.kom[D.kom].includes(g.demPick().id));
   assert.notEqual(g.demPick().id,D.clash.id);n++;
  }
  h.push(D);
 }
}
assert(n/eligible>.22&&n/eligible<.28);
console.log('OK · kolizje terminów i zastępstwa',n,eligible);
