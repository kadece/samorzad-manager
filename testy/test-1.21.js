// 1.21: gabinet prezydenta, duża inwestycja, nowe wydarzenia i zapisy z 1.20.
const assert=require('node:assert/strict'),path=require('node:path'),load=require('./load');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const copy=x=>JSON.parse(JSON.stringify(x));
const active=S=>S.people.filter(p=>!p.gone);
const mandates=S=>S.council.RP+S.council.BO+S.council.PL+(S.council.RM||0)+active(S).filter(p=>p.radny).length;
function committees(g){const S=g.S,K=['rew','bud','inf','zdr','kul'];active(S).filter(p=>p.radny).slice(0,8).forEach((p,i)=>g.change('komT',{k:K[i%5],p:String(p.id)},{checked:true}));g.act('komOk',{});assert.equal(S.phase,'play')}
function step(g){const S=g.S;
 if(S.phase==='year'){g.act('ysum',{});S.yr.sel=Object.fromEntries(S.proj.map(p=>[p.id,p.pid]));assert(g.confirmPlan());return}
 for(let n=0;S.pending.length&&S.phase==='play'&&n<30;n++){const p=S.pending[0],i=g.EV[p.id].opts.findIndex(o=>!g.optNeed(o,p.ctx));if(i<0)g.act('evskip',{});else g.act('evopt',{i});g.act('evok',{})}
 if(S.phase!=='play')return;
 for(const p of active(S)){if(S.ap<1)break;g.A.meet(S.f.dem?S.f.dem.d:0,p.id)}
 g.act('end',{})}
function playTo(g,stop){for(let n=0;n<300&&g.S.phase!=='end'&&!stop(g.S);n++)step(g)}
const partnersFor=s=>{const out=[];for(const k of ['PL','BO','RP'])if(s.WM+out.reduce((n,x)=>n+s[x],0)<16&&s[k])out.push(k);return out};

// Wieczór wyborczy 2034.
function eve(seed){
 const g=load(FILE,seed);g.newGame();g.S.tut=0;g.S.phase='kom';g.S.kom={};committees(g);
 playTo(g,S=>S.phase==='camp');if(g.S.phase!=='camp')return null;
 g.startElection();let s=g.S.elec.r.seats;g.finish(true,s.WM>=16?'wiekszosc':'koalicja',partnersFor(s));
 g.act('session',{op:'opening'});for(let i=0;i<3;i++){g.act('session',{op:'vote',k:'za'});g.act('session',{op:'next'})}
 g.act('session',{op:'startTerm'});committees(g);
 playTo(g,S=>S.phase==='camp');if(g.S.phase!=='camp')return null;
 g.startElection();return g}
let base;for(let s=1;s<12&&!base;s++)base=eve(s*7919);assert(base);const E=copy(base.S);
// Zakończenie II kadencji z wygranym ratuszem, w większości albo w mniejszości.
function over(minority,seats={WM:11,RP:9,BO:6,PL:5,RM:0}){
 const g=load(FILE,7);g.loadState(copy(E));const S=g.S,m=S.elec.mr;
 Object.assign(S.elec.r.seats,seats);delete S.elec.members;delete S.elec.reserve;
 m.who??=active(S).sort((a,b)=>b.c-a.c)[0].id;Object.assign(m,{win:'WM',open:0,done:2});if(!m.L.some(x=>x[0]==='WM'))m.L.push(['WM','X (Wspólne Miasto)',.3]);
 const s=S.elec.r.seats;if(minority)g.finish(false,'bez',null);else g.finish(true,s.WM>=16?'wiekszosc':'koalicja',partnersFor(s));
 return g}
function term3(minority=false,o={}){const g=over(minority);g.act('term3',{});committees(g);Object.assign(g.S,{pending:[],evQ:[],evRes:null,ap:6,cap:60,cityFund:60},o);return g}

const P=['obw','przych','bilet'].map(k=>({k,n:0,t:0,st:'open'}));
const hall=(o={})=>{const g=term3(false,o);g.S.pres.prom=copy(P);return g};

// 1. Gabinet: nominacja za punkt, raz na półrocze, każdy typ działa inaczej, wakat obsadza prezydent.
{const g=hall(),S=g.S,m=S.pres;let ap=S.ap;g.act('cab',{k:'skar',o:'fach'});assert.equal(m.cab.skar,'fach');assert.equal(S.ap,ap-1);
 g.act('cab',{k:'skar',o:'klub'});assert.equal(m.cab.skar,'fach','raz na półrocze');
 for(const bad of [['xx','fach'],['constructor','fach'],['sek','xx'],['sek','swoj'],['sek','RM']]){g.act('cab',{k:bad[0],o:bad[1]});assert.equal(Object.keys(m.cab).length,1)}
 const tz=S.teczka;g.act('cab',{k:'sek',o:'klub'});assert(S.teczka>tz);const k=['RP','BO','PL'].find(k=>S.council[k]>0),r=S.rel[k];g.act('cab',{k:'mpk',o:k});assert(S.rel[k]>r);
 const f=S.cityFund;m.since=S.turn-1;g.cabHalf();assert.equal(S.cityFund,f+2);assert.equal(m.cab.wod,'swoj');
 S.turn++;S.ap=4;const im=S.image,r2=S.rel[k];g.act('cab',{k:'mpk',o:'fach'});assert(S.image<im);assert(S.rel[k]<r2);
 const ind=m.ind=50;m.cab.sek='fach';g.cabHalf();assert(m.ind<ind);
 S.ap=0;g.act('cab',{k:'wod',o:'fach'});assert.equal(m.cab.wod,'swoj','bez punktów nic')}

// 2. Duża inwestycja: raty, przestój drożeje, otwarcie i dziura w ziemi.
for(const k of Object.keys(hall().BIGS)){const g=hall({cityFund:200}),S=g.S,G=g.BIGS[k];g.act('big',{k});const b=S.pres.big;assert.equal(b.n,1);assert.equal(S.cityFund,200-G.cost);
 g.act('big',{k:'most'});assert.equal(S.pres.big,b,'jedna na kadencję');g.bigHalf();assert.equal(b.n,1,'pierwsza rata już zapłacona');
 S.turn++;S.cityFund=0;g.bigHalf();assert.equal(b.stall,1);assert(b.cost>G.cost);assert.equal(b.n,1);S.cityFund=300;b.wait=1;g.bigHalf();assert.equal(b.n,1);
 const none=g.hallScore();for(let i=0;i<G.steps;i++)g.bigHalf();assert.equal(b.st,'open');assert.equal(b.n,G.steps);assert(g.hallScore()>none);g.bigJudge();assert.equal(b.st,'open')}
{const g=hall({cityFund:200}),S=g.S;const none=g.hallScore();g.act('big',{k:'basen'});g.hallJudge();assert.equal(S.pres.big.st,'hole');assert(S.pres.prom.every(x=>x.st==='broken'));S.pres.prom.forEach(x=>x.st='open');assert(g.hallScore()<none);
 const late=hall({cityFund:200,turn:28});late.act('big',{k:'basen'});assert.equal(late.S.pres.big,null,'za późno');late.act('big',{k:'toString'});assert.equal(late.S.pres.big,null);
 const poor=hall({cityFund:3});poor.act('big',{k:'most'});assert.equal(poor.S.pres.big,null)}

// 3. Znalezisko i dopłata przychodzą raz, w swojej kolejności.
{const g=hall({cityFund:200,q:2}),S=g.S;g.act('big',{k:'most'});const ids=()=>S.pending.map(p=>p.id).filter(k=>/archeo|wykon/.test(k)).join();
 g.hallAsk();assert.equal(ids(),'');S.pres.big.n=2;g.hallAsk();g.hallAsk();assert.equal(ids(),'p_archeo');g.S.showEv=true;g.act('evopt',{i:1});g.act('evok',{});assert.equal(S.pres.big.wait,1);
 S.pres.big.n=3;g.hallAsk();assert.equal(ids(),'p_wykon');S.pending=[];g.hallAsk();assert.equal(ids(),'')}

// 4. Konkurs zastępuje znajomego fachowcem. Bez zaniedbań w gabinecie wydarzenia nie ma.
{const g=hall({cap:60}),S=g.S;assert.equal(g.EV.p_cv.w(),0);S.pres.cab={wod:'klub'};assert(g.EV.p_cv.w()>0);S.pending=[{id:'p_cv',ctx:{}}];S.showEv=true;g.act('evopt',{i:0});assert.equal(S.pres.cab.wod,'fach')}

// 5. Zapis z 1.20 bez nowych pól działa, uszkodzony jest odrzucany, widoki rysują się w każdym stanie.
{const g=hall(),s=copy(g.S);delete s.pres.cab;delete s.pres.cabT;delete s.pres.big;const h=load(FILE,3);h.loadState(s);assert.deepEqual(copy(h.S.pres.cab),{});assert.equal(h.S.pres.big,null);h.S.view='wladza';h.render();
 const b={k:'most',n:1,cost:11,st:'build',stall:0,t:21,ask:0};
 for(const bad of [{cab:{x:'fach'}},{cab:{sek:'x'}},{cab:[]},{cabT:{sek:'<b>'}},{big:{...b,k:'valueOf'}},{big:{...b,n:99}},{big:{...b,st:'x'}},{big:{...b,cost:'9'}}]){const s=copy(g.S);Object.assign(s.pres,bad);assert.throws(()=>load(FILE,3).loadState(s),JSON.stringify(bad))}
 for(const st of ['build','open','hole'])for(const diff of ['easy','normal','hard']){const v=hall({diff});v.S.pres.big={...b,st};v.S.pres.cab={skar:'swoj',sek:'RP',mpk:'fach',wod:'klub'};const t=v.vCab()+v.vBig();assert(!/undefined|NaN/.test(t));if(diff!=='easy')assert(!/Relacje \+|lojalność klubu \+/.test(t))}}
console.log('OK test-1.21: gabinet, duża inwestycja, wydarzenia i zapisy');
