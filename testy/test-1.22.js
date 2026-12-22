// 1.22: IV kadencja, następca, wydarzenia, wybory 2044, finał i zapisy.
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

// Zakończenie III kadencji z wygranym ratuszem: ta sama osoba albo ktoś nowy.
function over3(same=true){
 const g=term3();Object.assign(g.S,{turn:30,q:2,teczka:5});g.S.pres.prom=['obw','przych','bilet'].map(k=>({k,n:1,t:0,st:'kept'}));g.S.pres.cab={skar:'fach'};g.S.pres.big={k:'basen',n:4,cost:10,st:'open',stall:0,t:21,ask:2};
 g.startCampaign();g.startElection();const S=g.S,m=S.elec.mr;Object.assign(S.elec.r.seats,{WM:12,RP:9,BO:5,PL:5,RM:0});delete S.elec.members;delete S.elec.reserve;
 m.who=same?S.pres.id:active(S).find(p=>p.id!==S.pres.id).id;Object.assign(m,{win:'WM',open:0,done:2});g.finish(true,'koalicja',['PL']);return g}
function term4(same=true,o={}){const g=over3(same);g.act('term4',{});committees(g);Object.assign(g.S,{pending:[],evQ:[],evRes:null,ap:6,cap:60,cityFund:90},o);return g}

// 1. Przejście: ostatnia kadencja tej samej osoby albo pierwsza nowej, gabinet i dług zostają.
for(const same of [true,false]){const g=over3(same);assert(g.vEnd().includes('data-a="term4"'));g.loadState(copy(g.S));g.S.mf.debt=9;const who=g.S.elec.mr.who;g.act('term4',{});const S=g.S;
 assert.equal(S.termNo,4);assert.equal(S.turn,31);assert.equal(S.pres.id,who);assert.equal(S.pres.no,same?2:1);assert.equal(g.lastTerm(),same);assert.equal(S.pres.cab.skar,'fach');assert.equal(S.pres.big,null);assert.equal(S.mf.debt,9);assert.equal(mandates(S),31);
 assert.equal(S.past.length,3);assert.equal(S.past[2].big.k,'basen');committees(g);g.loadState(copy(S));for(const v of ['pulpit','kadra','rada','wladza','kampania']){g.S.view=v;g.render()}
 S.ap=5;S.cityFund=100;g.act('big',{k:'basen'});assert.equal(g.S.pres.big,null,'basen już stoi');
 assert(!g.promOK('obw'));assert(g.promOK('bulw'));assert(g.promOK('jawne'));g.act('pprom',{k:'obw'});assert.equal(g.S.pres.pick.length,0)}

// 2. Następca: wskazanie dopiero w ostatniej kadencji, bez prezydenta na liście, przygotowanie raz na półrocze.
{const g=term4(),S=g.S;const ask=()=>{S.pending=[];g.roadAsk();return Array.from(S.pending,p=>p.id)};assert.deepEqual(ask(),[]);
 g.act('train',{});assert.equal(S.pres.train,0);S.turn=36;S.q=1;assert.deepEqual(ask(),['h_kand']);assert(!S.pending[0].ctx.c.includes(S.pres.id));S.showEv=true;g.render();
 g.act('evopt',{i:0});g.act('evok',{});assert(g.heirP());const h=g.heirP(),a=g.heirScore(h);S.ap=9;g.act('train',{});g.act('train',{});assert.equal(S.pres.train,1);assert(g.heirScore(h)>a);
 for(let t=37;t<45;t++){S.turn=t;S.ap=9;g.act('train',{})}assert.equal(S.pres.train,4);S.turn=36;S.pres.ind=80;const cold=g.heirScore(h);S.pres.ind=59;assert(g.heirScore(h)>cold);
 const n=term4(false);Object.assign(n.S,{turn:36,q:1,pending:[]});n.roadAsk();assert.equal(n.S.pending.length,0,'nowy prezydent sam kandyduje')}

// 3. Kampania 2044: prezydent po dwóch kadencjach nie może startować, rywalką jest Kinga Tyszka.
{const g=term4(),S=g.S;S.rt.cand=active(S).find(p=>p.id!==S.pres.id).id;Object.assign(S,{turn:40,q:2});g.startCampaign();assert.equal(S.camp.mayor,S.rt.cand);S.camp.step='roles';g.render();
 g.change('cMayor',{},{value:String(S.pres.id)});assert.notEqual(S.camp.mayor,S.pres.id);S.camp.mayor=S.rt.cand;g.startElection();assert(S.elec.mr.L.some(x=>/Kinga Tyszka/.test(x[1])));assert.equal(S.elec.mr.who,S.rt.cand);
 Object.assign(S.elec.mr,{win:'RP',open:0,done:2});g.finish(false,'bez',null);assert(g.vEnd().includes('Wróć do kampanii 2044'));g.loadState(copy(g.S));g.act('redo',{});assert.equal(g.S.phase,'camp');assert.equal(g.S.turn,40);
 const n=term4(false);Object.assign(n.S,{turn:40,q:2});n.startCampaign();assert.equal(n.S.camp.mayor,n.S.pres.id)}

// 4. Wydarzenia: każda odpowiedź działa na każdym poziomie i tylko w IV kadencji.
{const g0=term4(),ids=Object.keys(g0.EV).filter(k=>k.startsWith('l_'));assert.equal(ids.length,7);const t3=term3();for(const id of ids)if(!t3.EV[id].forced)assert.equal(t3.EV[id].w(),0);
 for(const id of ids)for(let i=0;i<3;i++){const g=term4(),S=g.S;S.pending=[{id,ctx:{}}];S.showEv=true;for(const diff of ['easy','normal','hard']){S.diff=diff;g.render()}g.act('evopt',{i});assert.equal(typeof S.evRes,'string');g.act('evok',{});assert(Number.isFinite(S.cityFund+S.image+S.cap+S.teczka));assert.equal(mandates(S),31);g.loadState(copy(S))}
 const k=term4(true,{turn:39,q:1});k.hallAsk();k.hallAsk();assert.equal(k.S.pending.filter(p=>p.id==='l_kartony').length,1)}

// 5. Finał: pięć ocen, lepsze miasto daje wyższą sumę, tekst bez dziur w każdym wariancie.
{const end=(good,win)=>{const g=term4(),S=g.S;Object.assign(S,{turn:40,q:2});S.d.forEach(x=>x.trust=good?80:20);S.teczka=good?2:80;S.mf.debt=good?0:55;S.chronicle=Array.from({length:good?40:2},()=>({t:35,kind:'open',d:1,txt:'Otwarcie · Park'}));
  S.pres.prom=['bulw','zlob','ciep'].map(k=>({k,n:0,t:0,st:good?'kept':'broken'}));if(!good)S.past.forEach(p=>(p.prom||[]).forEach(x=>x.st='broken'));g.startCampaign();g.startElection();Object.assign(S.elec.mr,{win:win?'WM':'RP',who:win?active(S)[0].id:null,open:0,done:2});if(win&&!S.elec.mr.L.some(x=>x[0]==='WM'))S.elec.mr.L.push(['WM','X (Wspólne Miasto)',.3]);
  g.finish(false,'bez',null);const L=g.legacy();assert.equal(L.length,5);assert(L.every(x=>[0,1,2].includes(x[1])));const h=g.vEnd();assert(!/undefined|NaN|>null/.test(h));assert(h.includes('Co po was zostało'));assert(!h.includes('data-a="term'));g.render();return L.reduce((n,x)=>n+x[1],0)};
 const best=end(true,true),worst=end(false,false);assert(best>=8,'dobrze '+best);assert(worst<=3,'źle '+worst)}

// 6. Zapisy z 1.21 bez nowych pól działają, uszkodzone są odrzucane. Cała IV kadencja przechodzi do kampanii.
{const g=term3(),s=copy(g.S);for(const k of ['no','train','trT'])delete s.pres[k];const h=load(FILE,3);h.loadState(s);assert.equal(h.S.pres.no,1);
 for(const bad of [{no:3},{train:99},{train:'1'},{trT:null,train:-1}]){const s=copy(g.S);Object.assign(s.pres,bad);assert.throws(()=>load(FILE,3).loadState(s))}
 const f=term4();playTo(f,S=>S.phase==='camp');assert(f.S.phase==='camp'||['referendum','rozpad'].includes(f.S.end?.why),f.S.phase+' '+f.S.end?.why)}
console.log('OK test-1.22: IV kadencja, następca, wydarzenia, wybory 2044 i finał');
