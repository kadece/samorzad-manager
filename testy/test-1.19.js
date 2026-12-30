// 1.19: następca prezydenta (2032), kandydat WM (2033), pominięty działacz, kontrole przy grubej Teczce i referendum.
const assert=require('node:assert/strict'),path=require('node:path'),load=require('./load');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const copy=x=>JSON.parse(JSON.stringify(x));
function committees(g){const S=g.S,K=['rew','bud','inf','zdr','kul'];S.people.filter(p=>p.radny&&!p.gone).slice(0,8).forEach((p,i)=>g.change('komT',{k:K[i%5],p:String(p.id)},{checked:true}));g.act('komOk',{});assert.equal(S.phase,'play')}
function step(g){const S=g.S;
 if(S.phase==='year'){g.act('ysum',{});S.yr.sel=Object.fromEntries(S.proj.map(p=>[p.id,p.pid]));assert(g.confirmPlan());return}
 for(let n=0;S.pending.length&&S.phase==='play'&&n<30;n++){const p=S.pending[0],i=g.EV[p.id].opts.findIndex(o=>!g.optNeed(o,p.ctx));if(i<0)g.act('evskip',{});else g.act('evopt',{i});g.act('evok',{})}
 if(S.phase!=='play')return;
 for(const p of S.people.filter(p=>!p.gone)){if(S.ap<1)break;g.A.meet(S.f.dem?S.f.dem.d:0,p.id)}
 g.act('end',{})}
function playTo(g,stop){for(let n=0;n<300&&g.S.phase!=='end'&&!stop(g.S);n++)step(g)}

// Początek II kadencji.
function term2(seed){
 const g=load(FILE,seed);g.newGame();g.S.tut=0;g.S.phase='kom';g.S.kom={};committees(g);
 playTo(g,S=>S.phase==='camp');if(g.S.phase!=='camp')return null;
 g.startElection();const s=g.S.elec.r.seats,parts=[];
 for(const k of ['PL','BO','RP'])if(s.WM+parts.reduce((n,x)=>n+s[x],0)<16&&s[k])parts.push(k);
 g.finish(true,s.WM>=16?'wiekszosc':'koalicja',parts);
 g.act('session',{op:'opening'});for(let i=0;i<3;i++){g.act('session',{op:'vote',k:'za'});g.act('session',{op:'next'})}
 g.act('session',{op:'startTerm'});committees(g);return g}
let base;for(let s=1;s<12&&!base;s++)base=term2(s*7919);assert(base);
const at=(turn,q,o={})=>{const g=load(FILE,7);g.loadState(copy(base.S));Object.assign(g.S,{turn,q,pending:[],evQ:[],evRes:null,ap:4,cap:40,cityFund:40,showEv:true,diff:'normal'},o);g.S.budget=300000;return g};
const ask=g=>{g.S.pending=[];g.roadAsk();return Array.from(g.S.pending,p=>p.id)};
const pickO=(g,i)=>{g.act('evopt',{i});assert.equal(typeof g.S.evRes,'string');g.act('evok',{})};
const seats=S=>S.council.RP+S.council.BO+S.council.PL+(S.council.RM||0)+S.people.filter(p=>p.radny&&!p.gone).length;

// 1. Kalendarz: wydarzenia przychodzą raz, w swoim czasie i nigdy w I kadencji.
{const g=at(11,1);assert.deepEqual(ask(g),[]);
 g.S.turn=15;assert.deepEqual(ask(g),['h_dwoje']);pickO(g,2);assert.deepEqual(ask(g),[]);
 g.S.turn=16;g.S.q=1;assert.deepEqual(ask(g),['h_wynik']);pickO(g,1);assert.equal(g.S.rt.heir,'rawska','bez pomocy wygrywa mocniejsza');assert.deepEqual(ask(g),[]);
 g.S.turn=17;g.S.q=2;assert.deepEqual(ask(g),['h_kand']);pickO(g,3);assert.equal(g.S.rt.cand,'none');assert.deepEqual(ask(g),[]);
 const one=load(FILE,2);one.newGame();one.S.turn=5;one.S.teczka=95;one.roadAsk();assert.equal(one.S.pending.filter(p=>/^[hk]_/.test(p.id)).length,0)}

// 2. Pomoc słabszemu daje Cichego w około 60% gier, a obietnica miejsca ułatwia przeciągnięcie przegranej osoby.
{let c=0,j=0,j2=0;const N=60;for(let i=0;i<N;i++){
  let g=at(16,1);g.__rand;for(let k=0;k<i;k++)g.__rand();g.S.rt.start='pomoc';ask(g);c+=g.S.rt.heir==='cichy';
  for(const [st,f] of [['miejsce',()=>j++],['nic',()=>j2++]]){g=at(16,1);for(let k=0;k<i;k++)g.__rand();g.S.rt.start=st;ask(g);const n=g.S.people.length,rp=g.S.rel.RP;pickO(g,0);assert(g.S.rel.RP<rp);
   if(g.S.people.length>n){f();const p=g.S.people.at(-1);assert.equal(p.id,901);assert(!p.radny);g.loadState(copy(g.S));g.S.view='kadra';g.render()}}}
 assert(c>N*.4&&c<N*.8,'Cichy '+c);assert(j>j2,'obietnica pomaga: '+j+' i '+j2)}

// 3. Kandydat WM: premia za wczesną nominację, żal pominiętych, ostateczne odejście bez zgubionego mandatu.
{const g=at(17,2);const amb=g.S.people.find(p=>!p.gone&&p.radny);ask(g);const ids=copy(g.S.pending[0].ctx.c);assert.equal(ids.length,3);
 for(const diff of ['easy','normal','hard']){g.S.diff=diff;const h=g.vEvent();for(const id of ids)assert(h.includes(g.S.people.find(p=>p.id===id).name))}
 g.S.people.forEach(p=>{p.amb=30});const x=g.S.people.find(p=>!p.gone&&p.radny&&p.id!==ids[0]);x.amb=90;x.traits=[];const l=x.loy;pickO(g,0);
 assert.equal(g.S.rt.cand,ids[0]);assert.equal(g.S.rt.sore,x.id);assert(x.loy<l);
 g.S.turn=18;g.S.q=1;const keep=copy(g.S);assert.deepEqual(ask(g),['h_zal']);const n=seats(g.S);pickO(g,2);assert(g.S.people.find(p=>p.id===x.id).gone);assert.equal(seats(g.S),n);assert.deepEqual(ask(g),[]);
 g.loadState(copy(keep));ask(g);pickO(g,0);const y=g.S.people.find(p=>p.id===x.id);assert.equal(y.exp.type,'jedynka');assert.equal(y.exp.due,20);
 g.S.view='rada';g.render();assert(g.vRoad().includes(g.S.people.find(p=>p.id===ids[0]).name));
 g.S.phase='play';g.S.turn=20;g.S.q=2;g.startCampaign();assert.equal(g.S.camp.mayor,ids[0],'kandydat z 2033 roku jest wpisany w sztabie')}

// 4. Kontrole idą po kolei, każda opcja działa, a referendum może skończyć grę.
{const g=at(13,1,{teczka:95});g.S.gov=true;g.S.d.forEach(x=>x.trust=20);
 assert.deepEqual(ask(g),['k_rio']);pickO(g,1);assert.deepEqual(ask(g),[],'najwyżej jedna kontrola na półrocze');
 g.S.turn=14;g.S.teczka=95;assert.deepEqual(ask(g),['k_prok']);pickO(g,2);g.S.turn=15;g.S.q=1;g.S.teczka=95;assert.deepEqual(ask(g),['h_dwoje','k_ref']);pickO(g,2);assert.equal(g.S.pending[0].id,'k_ref');
 assert(g.refRisk(-.3)<g.refRisk(0));const save=copy(g.S);let lost=0,won=0;
 for(let i=0;i<30;i++){g.loadState(copy(save));g.S.ap=4;g.act('evopt',{i:2});if(g.S.rt.recalled){g.loadState(copy(g.S));g.act('evok',{});assert.equal(g.S.phase,'end');assert.equal(g.S.end.why,'referendum');assert(g.vEnd().includes('Odwołani'));g.loadState(copy(g.S));lost++}else{g.act('evok',{});assert.equal(g.S.phase,'play');assert.equal(g.S.rt.ctl,3);won++}}
 assert(lost>0&&won>0,lost+' '+won);
 const t=at(13,1,{teczka:10});assert.deepEqual(ask(t),[],'cienka Teczka nie ściąga kontroli')}

// 5. Opisy na trzech poziomach i liczby bez NaN dla każdej opcji.
for(const id of ['h_dwoje','h_wynik','h_kand','h_zal','k_rio','k_prok','k_ref'])base.EV[id].opts.forEach((o,i)=>{
 const g=at(16,1,{teczka:80});g.S.rt.start='nic';if(id==='h_zal')g.S.rt.sore=g.S.people.find(p=>!p.gone&&p.radny).id;
 if(typeof o.t==='string')assert.equal(g.ED[id+'|'+o.t]?.length,2,id+'|'+o.t);
 g.addEv(id);assert.equal(g.S.pending[0].id,id);for(const diff of ['easy','normal','hard']){g.S.diff=diff;const h=g.vEvent();assert(h.length>200);assert(!/undefined|NaN|\[object/.test(h),id)}
 pickO(g,i);if(g.S.phase!=='play')return;
 for(const v of [g.S.cap,g.S.cityFund,g.S.teczka,g.S.image,g.S.budget,...Object.values(g.S.rel),...g.S.people.map(p=>p.loy)])assert(Number.isFinite(v),id)});

// 6. Stary zapis z 1.18 bez S.rt i zapis z uszkodzonym S.rt wczytują się czysto.
for(const rt of [undefined,{heir:'__proto__'},{...base.newRt(),cand:99999},{...base.newRt(),ctl:7}]){const s=copy(base.S);s.rt=rt;const g=load(FILE,8);g.loadState(s);assert.deepEqual(copy(g.S.rt),copy(g.newRt()))}
{const s=copy(base.S);s.rt={...base.newRt(),start:'nic',heir:'rawska',cand:'none'};const g=load(FILE,8);g.loadState(copy(s));assert.equal(g.S.rt.heir,'rawska')}
console.log('OK test-1.19: następca prezydenta, kandydat WM, pominięci, kontrole i referendum');
