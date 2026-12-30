// 1.20: III kadencja z własnym prezydentem – przejście z wyborów 2034, mniejszość w radzie, trzy obietnice, samodzielność, rozstanie, wybory 2039 i zapisy.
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

// 1. Przejście: prezydent oddaje mandat, rada ma 31 osób, dług miasta zostaje, ekran działa na starym zapisie.
{for(const minority of [false,true]){
  const g=over(minority);assert.equal(g.S.end.win,true);if(minority)assert.equal(g.S.end.why,'ratusz');
  assert(g.vEnd().includes('data-a="term3"'));
  g.S.mf.debt=17;g.loadState(copy(g.S));const cap=g.S.cap;g.act('term3',{});const S=g.S;
  assert.equal(S.termNo,3);assert.equal(S.turn,21);assert.equal(S.q,undefined);assert.equal(S.mf.debt,17);assert.equal(S.cap,Math.round(cap/2));assert.equal(S.redo,undefined);
  const p=g.presP();assert.equal(p.id,E.elec.mr.who??p.id);assert.equal(p.radny,false);assert.equal(p.role,null);assert.equal(mandates(S),31);
  assert.equal(g.minor(),minority);assert.equal(S.gov,true);committees(g);assert.equal(S.past.length,2);
  const id=p.id;g.A.assign('wice1',String(id));assert.equal(p.pos,null);g.A.role(String(id),'prz');assert.equal(p.role,null);
  g.loadState(copy(S));for(const v of ['pulpit','teren','kadra','gabinet','miasto','rada','komisje','media','sondaze','kampania','wladza','finanse']){g.S.view=v;g.render()}}
 // Bez ratusza III kadencji nie ma.
 const n=over(false);n.S.elec.mr.win='RP';n.act('term3',{});assert.equal(n.S.phase,'end');assert(!n.vEnd().includes('data-a="term3"'))}

// 2. Mniejszość: budżet głosują inne kluby, rozmowy o większość są otwarte, a utrata partnera nie zabiera ratusza.
{const g=term3(true),S=g.S;assert(g.minor());assert(g.cityBallot0().rows.length>=2);
 const v=g.cityBallot0().rows.map(r=>r.k);assert(v.every(k=>S.council[k]>0));
 for(const k of ['RP','BO','PL'])S.rel[k]=90;const good=g.cityBallot0().cost;for(const k of ['RP','BO','PL'])S.rel[k]=-60;const bad=g.cityBallot0();assert(!bad.pass||bad.cost>good,'niechętna rada kosztuje więcej');
 assert(g.vCoal0().includes('data-a="cstart"'));
 const h=term3(false);if(h.S.coal){h.S.pos={};const fund=h.S.cityFund;h.cLose('Próba.');assert.equal(h.S.gov,true);assert.equal(h.S.coal.st,'lost');assert(h.minor());assert.equal(h.S.cityFund,fund);assert.equal(mandates(h.S),31);h.loadState(copy(h.S));h.S.view='rada';h.render()}}

// 3. Trzy obietnice: dokładnie trzy, etap raz na półrocze za punkt i pieniądze, rozliczenie przed kampanią.
{const g=term3(),S=g.S;for(const k of ['obw','przych','jawne','zapas','xx'])g.act('pprom',{k});assert.deepEqual(Array.from(S.pres.pick),['obw','przych','jawne']);
 g.act('pprom',{k:'obw'});g.act('ppok',{});assert.equal(S.pres.prom,null);g.act('pprom',{k:'obw'});g.act('ppok',{});assert.equal(S.pres.prom.length,3);
 const ap=S.ap,f=S.cityFund,x=g.promX('przych');g.act('pstep',{k:'przych'});assert.equal(x.n,1);assert.equal(S.ap,ap-1);assert.equal(S.cityFund,f-g.PROMS.przych.cost);
 g.act('pstep',{k:'przych'});assert.equal(x.n,1,'raz na półrocze');S.turn++;S.cityFund=1;g.act('pstep',{k:'przych'});assert.equal(x.n,1,'bez pieniędzy nic');
 S.cityFund=50;g.act('pstep',{k:'przych'});assert.equal(x.st,'kept');g.act('pstep',{k:'jawne'});assert.equal(g.promX('jawne').n,0);
 S.teczka=5;g.hallJudge();assert.equal(g.promX('jawne').st,'kept');assert.equal(g.promX('obw').st,'broken');
 const good=g.hallScore();g.promX('jawne').st='broken';assert(g.hallScore()<good);
 const a=term3();a.hallHalf();assert.equal(a.S.pres.prom.length,3,'bez wyboru wybiera prezydent')}

// 4. Samodzielność: rośnie, kawa ją obniża, wysoka kosztuje fundusz i kończy się rozstaniem.
{const g=term3(),S=g.S;S.turn++;const i=S.pres.ind;g.hallAsk();assert(S.pres.ind>i);const j=S.pres.ind;g.act('pcoffee',{});assert(S.pres.ind<j);const k=S.pres.ind;g.act('pcoffee',{});assert.equal(S.pres.ind,k);
 S.pres.ind=70;const f=S.cityFund;g.hallHalf();assert.equal(S.cityFund,f-2);
 S.pres.ind=90;S.pending=[];g.hallAsk();assert.equal(S.pending[0].id,'p_rozwod');g.act('evopt',{i:2});g.act('evok',{});
 assert.equal(S.pres.gone,1);assert(!g.hallWM());assert(g.presP().gone);assert.equal(mandates(S),31);g.loadState(copy(S));g.S.view='wladza';g.render()}

// 5. Wydarzenia prezydenta: każda odpowiedź działa i nie zostawia NaN.
{const ids=Object.keys(term3().EV).filter(k=>k.startsWith('p_'));assert(ids.length>=9);
 for(const id of ids)for(let i=0;i<3;i++){const g=term3(id==='p_wroga'),S=g.S;S.pending=[{id,ctx:{}}];S.showEv=true;for(const diff of ['easy','normal','hard']){S.diff=diff;g.render()}
  assert.equal(g.optNeed(g.EV[id].opts[i],{}),null,id+i);g.act('evopt',{i});assert.equal(typeof S.evRes,'string');g.act('evok',{});assert(Number.isFinite(S.cityFund+S.image+S.cap+S.pres.ind));assert.equal(mandates(S),31)}}

// 6. Wybory 2039: urzędujący prezydent kandyduje, dotrzymane obietnice pomagają, porażka pozwala wrócić do kampanii.
{const share=st=>{const g=term3();g.S.pres.prom=['obw','przych','bilet'].map(k=>({k,n:0,t:0,st}));Object.assign(g.S,{turn:30,q:2});g.startCampaign();assert.equal(g.S.phase,'camp');assert.equal(g.S.camp.mayor,g.S.pres.id);g.render();
  g.startElection();const m=g.S.elec.mr;assert.equal(m.who,g.S.pres.id);assert(m.L.some(x=>/Tyszka/.test(x[1])));return[g,m.L.find(x=>x[0]==='WM')[2]]};
 const [g,good]=share('kept'),[h,bad]=share('broken');assert(good>bad*1.3,good+' '+bad);
 Object.assign(g.S.elec.mr,{win:'WM',open:0,done:2});g.finish(false,'bez',null);assert.equal(g.S.end.why,'ratusz');assert(g.vEnd().includes('Druga kadencja w ratuszu'));assert(!g.vEnd().includes('data-a="term3"'));
 Object.assign(h.S.elec.mr,{win:'RP',open:0,done:2});h.finish(false,'bez',null);assert.equal(h.S.end.win,false);assert(h.vEnd().includes('Wróć do kampanii 2039'));h.loadState(copy(h.S));h.act('redo',{});assert.equal(h.S.phase,'camp');assert.equal(h.S.turn,30)}

// 7. Cała III kadencja aż do kampanii i odrzucenie uszkodzonego zapisu.
{const g=term3();playTo(g,S=>S.phase==='camp');assert(g.S.phase==='camp'||['referendum','skandal'].includes(g.S.end?.why),g.S.phase+' '+g.S.end?.why);if(g.S.phase==='camp')assert.equal(g.S.turn,30);
 const t=term3();for(const bad of [{id:99999},{ind:NaN},{prom:[{k:'obw',n:0,st:'open'}]},{pick:['constructor']}]){const s=copy(t.S);Object.assign(s.pres,bad);assert.throws(()=>load(FILE,3).loadState(s))}}
console.log('OK test-1.20: III kadencja, mniejszość, obietnice, samodzielność, wybory 2039 i zapisy');
