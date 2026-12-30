const assert=require('node:assert/strict'),load=require('./load'),file=process.argv[2]||'index.html';
const copy=o=>JSON.parse(JSON.stringify(o));
function session(turn=11){
 const g=load(file,39);g.newGame();
 Object.assign(g.S,{termNo:2,turn,phase:'play',gov:true,mf:g.newCity(),pending:[],evQ:[],cap:50,ap:8,cityFund:60,council:{BO:15,RP:5,PL:4},coal:{st:'deal',parts:['BO'],stab:{BO:90},terms:{BO:{}},give:{BO:[]},ult:null}});
 g.loadState(copy(g.S));g.genEvents();g.S.pending=[];g.S.evQ=[];g.S.view='wladza';
 assert(g.cityOpen());return g
}
const add=(g,k,d,f='add')=>g.act('planEdit',{k,d,f});
{
 const g=session(),s=g.S;
 assert.equal(g.INV.map(x=>x.t).join(), '2,2,4,4,6,6');
 g.A.invest('chod',0);assert.equal(s.ap,8);assert.equal(s.inv.length,0);
 const score=g.cityBallot().rows[0].like;
 add(g,'chod',0);add(g,'chod',0);add(g,'park',0);add(g,'plac',0);
 assert.equal(s.mf.dr.projects.length,2);assert.equal(g.cityBallot().rows[0].like,score+3);
 add(g,'plac',0,'del');assert.equal(s.mf.dr.projects.length,1);
 s.cityFund=2;g.act('cvote',{});assert(g.cityOpen());assert.equal(s.ap,8);
 g.act('cbud',{f:'loan',k:'15'});g.act('cvote',{});assert(!g.cityOpen());assert.equal(s.cityFund,17);
 const h=load(file,8);h.loadState(copy(s));const m=h.S,ap=m.ap;
 add(h,'plac',1);h.A.invest('plac',1);h.A.invest('chod',1);assert.equal(m.ap,ap);
 m.turn++;h.A.invest('chod',0);h.A.invest('chod',0);
 assert.equal(m.inv.length,1);assert.equal(m.ap,ap-1);assert.equal(m.cityFund,14);
 assert(m.inv[0].left>=2);assert.match(h.vWladza(),/Otwarcie bez opóźnień/);
}
{
 const g=session(19);add(g,'szk',2);assert.match(g.vCity(),/po wyborach/);
 g.cityNewYear();assert(g.S.mf.prov);g.A.invest('szk',2);assert(!g.S.cp.tn);
}
{
 const g=session(),s=g.S,id=s.cp.calls[0];add(g,id,1,'eu');add(g,'szk',2,'eu');
 assert.equal(s.mf.dr.projects.length,1);g.act('cvote',{});assert(!g.cityOpen());
 const p=s.people.find(p=>!p.gone&&g.en(p)>0);g.A.invest(id,1);assert(!s.inv.length&&!s.cp.tn);
 g.act('grant',{k:id,d:2,p:p.id});assert(!s.cp.app);
 g.act('grant',{k:id,d:1,p:p.id});assert(s.cp.app);assert(!s.mf.projects.length);
}
console.log('OK · plan, zgoda, kredyt, dotacja, prowizorium, wybory i zapis');
