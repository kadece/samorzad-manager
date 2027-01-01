const assert=require('node:assert/strict'),load=require('./load');
const file=process.argv[2]||'index.html',copy=o=>JSON.parse(JSON.stringify(o));
function game(turn=11,gov=true,seed=39){
 const g=load(file,seed);g.newGame();
 Object.assign(g.S,{termNo:2,turn,phase:'play',gov,mf:g.newCity(),pending:[],evQ:[],cap:50,ap:8,cityFund:60,
  council:{BO:15,RP:5,PL:4},coal:gov?{st:'deal',parts:['BO'],stab:{BO:90},terms:{BO:{}},give:{BO:[]},r0:{BO:0},ult:null}:null});
 g.loadState(copy(g.S));g.genEvents();g.S.pending=[];g.S.evQ=[];g.S.view='wladza';
 g.BAL.build.none=0;g.BAL.build.pq=0;
 return g
}
function next(g){
 const s=g.S,t=s.turn;s.pending=[];s.evQ=[];s.phase='play';g.endTurn();assert.equal(s.turn,t+1);
 s.pending=[];s.evQ=[];s.phase='play'
}
function vote(g,k,d,eu=false){
 if(k)g.act('planEdit',{k,d,f:eu?'eu':'add'});
 g.act('cvote',{});assert(!g.cityOpen())
}
// Wyciągi z zapisów po głosowaniu w 1.26.1 (e5d85575) i 1.27.0 (1859b956).
for(const id of ['1.26.1-12','1.26.1-13','1.27.0-11']){
 const g=game(),state=copy(g.S);
 Object.assign(state,require('./fixtures/budzet-'+id+'.json'));g.loadState(copy(state));
 if(g.S.turn===12)next(g);
 g.loadState(copy(g.S));assert(!g.cityOpen());assert.match(g.vGrants(),/data-a="grant"/);
 assert.match(g.vInvest(),/data-a="invest"/);g.A.invest('chod',0);assert.equal(g.S.inv.length,1);
 next(g);next(g);assert(g.cityOpen());vote(g);g.loadState(copy(g.S));
 assert.deepEqual(copy(g.S.mf.projects),[]);g.A.invest('plac',1);assert(!g.S.inv.some(x=>x.d===1));
}
function sign(g){
 const s=g.S;s.rel.BO=s.rel.PL=96;s.cap=60;assert(g.cStart());g.cOffer();
 for(const k of ['BO','PL'])if(!s.gov)g.cTake(k);
 assert(s.gov);assert.equal(s.coal.st,'deal')
}
{
 const g=game(17,true,1);g.cLose('Test');next(g);next(g);sign(g);
 assert(g.cityOpen());assert(g.cpOpen());vote(g,'chod',0);g.A.invest('chod',0);assert.equal(g.S.inv.length,1)
}
{
 const g=game(14,false,1);sign(g);assert(!g.cityOpen()&&!g.cpOpen());
 assert.match(g.vInvest(),/data-a="amendPlan"/);
 const add=(d,k='plac')=>g.act('amendPlan',{k,d});
 add(1);add(0,'hala');assert.equal(g.S.mf.projects,undefined);
 add(0);assert.equal(g.S.mf.projects.length,1);g.loadState(copy(g.S));
 add(0,'chod');assert.equal(g.S.mf.projects.length,1);
 g.A.invest('plac',0);assert.equal(g.S.inv.length,1);
 assert(g.S.prm.some(x=>x.to==='BO'&&x.st==='kept'));
 next(g);assert(g.cityOpen());assert(g.cpOpen())
}
// Dwa parki w tej samej dzielnicy. Tylko wykonawca drugiego może zbankrutować.
{
 const g=game(),s=g.S;vote(g,'park',2,true);
 g.cpApply('park',2,s.people.find(p=>g.en(p)>0).id);s.cp.app.p=1;next(g);next(g);
 vote(g,'park',2);g.A.invest('park',2);g.tnPick('solid');assert.equal(s.inv.length,2);
 assert.notEqual(s.inv[0].buildId,s.inv[1].buildId);
 g.BAL.build.pq=1;for(const k of ['b_doplata','b_papiery','b_eu','b_odwolanie','b_protest','b_odbior'])s.cool[k]=99;
 g.buildAsk();assert.equal(s.pending[0].id,'b_upadl');assert.equal(s.pending[0].ctx.buildId,s.inv[1].buildId);
 const old=copy(s);old.inv.forEach(v=>delete v.buildId);delete old.pending[0].ctx.buildId;
 g.loadState(copy(s));g.act('evopt',{i:2});assert.equal(g.S.inv.length,1);assert(g.S.inv[0].eu);
 g.loadState(old);assert.equal(new Set(g.S.inv.map(v=>v.buildId)).size,2);
 g.act('evopt',{i:2});assert.equal(g.S.inv.length,2,'Niejednoznaczna stara sprawa nie może usunąć budowy')
}
for(const d of [0,2]){
 const g=game(),s=g.S;
 s.power={parts:['BO'],portfolios:{wice1:'BO',rada:'BO',chair_bud:'BO'},unity:60,since:11,ban:false};
 Object.assign(s.coal,{post:1,give:{BO:['prad']},mayor:1});assert.equal(g.coalPos().lvl,'junior');
 vote(g,'szk',d,true);s.cap=0;
 const p=s.people.find(p=>!p.gone&&g.en(p)>0),apply=()=>g.cpApply('szk',d,p.id);
 const ap=s.ap,money=s.cityFund;apply();
 if(d===2){
  assert.match(g.vGrants(),/3 pkt kapitału/);assert(!s.cp.app);assert.equal(s.mf.projects.length,1);
  assert.equal(s.ap,ap);assert.equal(s.cityFund,money);s.cap=3;apply()
 }
 assert(s.cp.app);assert.equal(s.cap,0);assert.equal(s.ap,ap-1);assert.equal(s.mf.projects.length,0)
}
{
 const g=game(),s=g.S;vote(g,'szk',2);next(g);g.A.invest('szk',2);next(g);
 assert(g.cityOpen());g.tnPick('solid');assert(s.cp.tn);
 next(g);assert(s.mf.prov);const fund=s.cityFund;g.tnPick('solid');
 assert.match(g.vTender(),/prowizorium/);assert(s.cp.tn);assert.equal(s.cityFund,fund);assert(!s.inv.length);
 g.tnPick('nie');assert(!s.cp.tn)
}
{
 const g=game();g.S.life.year=10;
 for(const id of [900,901,902])assert.doesNotMatch(g.portrait({id,age:30,name:'Test',d:0,job:'test'},'s'),/wiek\/rynek/);
 assert.match(g.portrait({id:302,age:28,name:'Ida Kania',startYear:10},'s'),/wiek\/rynek1/);
 assert.equal(g.VER,require('../package.json').version)
}
console.log('OK · migracje budżetu, koalicja, budowy, zgody, prowizorium i portrety');
