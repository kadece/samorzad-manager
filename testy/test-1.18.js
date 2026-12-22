// 1.18: kampania i wybory 2034 – wolny fotel prezydenta, II tura z poparciem klubów, zakończenia i powrót do kampanii.
const assert=require('node:assert/strict'),path=require('node:path'),load=require('./load'),B=require('./bot');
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
// Koniec II kadencji: gra stoi na początku kampanii 2034.
function to2034(seed){
 const g=load(FILE,seed);g.newGame();g.S.tut=0;g.S.phase='kom';g.S.kom={};committees(g);
 playTo(g,S=>S.phase==='camp');if(g.S.phase!=='camp')return null;
 g.startElection();const s=g.S.elec.r.seats,parts=[];
 for(const k of ['PL','BO','RP'])if(s.WM+parts.reduce((n,x)=>n+s[x],0)<16&&s[k])parts.push(k);
 g.finish(true,s.WM>=16?'wiekszosc':'koalicja',parts);
 g.act('session',{op:'opening'});for(let i=0;i<3;i++){g.act('session',{op:'vote',k:'za'});g.act('session',{op:'next'})}
 g.act('session',{op:'startTerm'});committees(g);
 assert(g.late2());assert(!g.campOn());
 let on=0;playTo(g,S=>{if(S.phase==='play'&&g.campOn()){on++;assert(S.turn>=19);S.view='kampania';g.render()}return S.phase==='camp'});
 if(g.S.phase!=='camp')return null;
 assert(on>=2,'prekampania trwa ostatni rok');return g}
const games=[];for(let s=1;games.length<3&&s<12;s++){const g=to2034(s*7919);if(g)games.push(g)}
assert.equal(games.length,3);
const at=()=>{const g=load(FILE,5);g.loadState(copy(games[0].S));return g};

// 1. Kampania rusza po turze 20, a zapis sprzed kampanii pozwala do niej wrócić. Kopia nie zawiera samej siebie.
for(const g of games){const S=g.S;assert.equal(S.turn,20);assert.equal(typeof S.redo,'string');const old=JSON.parse(S.redo);assert.equal(old.phase,'play');assert.equal(old.redo,undefined)}

// 2. Stary zapis zatrzymany na końcu II kadencji rusza do kampanii.
{const old=JSON.parse(games[0].S.redo);old.v=15;old.phase='end';old.end={win:true,why:'kadencja',extra:null,seats:null,term:2};delete old.start.tr;delete old.start.rp;
 const g=load(FILE,6);g.loadState(old);assert(g.vEnd().includes('data-a="camp2034"'));g.act('camp2034',{});assert.equal(g.S.phase,'camp');assert.equal(g.S.end,null);
 B.campaign(g,'x');assert(g.S.phase==='election'||g.S.camp.step==='sum');}

// 3. Pełna kampania i wybory: 31 mandatów, komplet radnych bez powtórzeń, wszystkie ekrany.
for(const base of games){const g=load(FILE,9);g.loadState(copy(base.S));B.campaign(g,'x');const S=g.S;if(S.phase==='camp')g.startElection();
 assert.equal(S.phase,'election');const r=S.elec.r;assert.equal(Object.values(r.seats).reduce((a,b)=>a+b,0),31);
 const ids=S.elec.members.map(x=>x.id);assert.equal(ids.length,r.seats.WM);assert.equal(new Set(ids).size,ids.length);
 assert(S.elec.reserve.every(p=>!S.people.some(q=>q.id===p.id)),'rezerwa nie powtarza osób z klubu');
 for(let n=0;n<=7;n++){S.elec.shown=n;g.render()}
 const m=S.elec.mr;assert(Math.abs(m.L.reduce((a,x)=>a+x[2],0)-1)<1e-9);assert(m.L.some(x=>x[0]==='RP'))}

// 4. II tura: każdy klub proszony raz, najwyżej dwa fotele, poparcie pomaga, obietnica trafia do rejestru.
function runoff(rel){const g=at();B.campaign(g,'x');if(g.S.phase==='camp')g.startElection();const S=g.S;S.elec.shown=7;
 const who=S.elec.mr.who??S.people.find(p=>!p.gone).id;
 S.elec.mr={L:[['RP','a',.34],['WM','b',.32],['BO','c',.2],['PL','d',.14]],t2:1,asks:{},who,win:null,open:1,round2:['RP','WM']};
 for(const k of ['BO','PL'])S.rel[k]=rel;return g}
{const g=runoff(30),S=g.S,m=S.elec.mr;assert(g.askChance('BO',1)>g.askChance('BO',0));assert(g.vRunoff().includes('data-a="mask"'));
 g.act('mask',{k:'RP',o:'1'});g.act('mask',{k:'XX'});g.act('mask',{k:'__proto__'});assert.deepEqual(Object.keys(m.asks),[]);
 const before=S.promises;let n=0;for(const k of ['BO','PL']){g.act('mask',{k,o:'1'});const a=copy(m.asks[k]);g.act('mask',{k,o:'1'});assert.deepEqual(copy(m.asks[k]),a);if(a.offer)n++}
 assert.equal(S.promises,before+n);
 g.loadState(copy(S));assert.equal(g.S.elec.mr.open,1);
 g.act('mrun',{});const w=g.S.elec.mr.win;assert(['WM','RP'].includes(w));g.act('mrun',{});assert.equal(g.S.elec.mr.win,w);
 assert(g.vRunoff().includes('data-a="mdone"'));g.act('mdone',{});assert.equal(g.S.elec.mr.done,2)}
{const wins=to=>{let w=0;for(let i=0;i<40;i++){const g=runoff(0);for(const k of ['BO','PL'])g.S.elec.mr.asks[k]={to};g.mayorRunoff();w+=g.S.elec.mr.win==='WM'}return w};
 assert(wins('WM')>wins('RP'),'poparcie klubów decyduje o II turze')}

// 5. Zakończenia i powrót do kampanii.
{const end=(win,why,mayor)=>{const g=runoff(0);const m=g.S.elec.mr;m.open=0;m.done=2;m.win=mayor;m.r2=.52;g.finish(win,why,win?['BO']:null);return g};
 let g=end(true,'koalicja','WM');assert(g.vEnd().includes('Klucze do ratusza'));assert(!g.vEnd().includes('data-a="redo"'));
 g=end(false,'bez','WM');assert.equal(g.S.end.win,true);assert.equal(g.S.end.why,'ratusz');assert(g.vEnd().includes('Prezydent bez większości'));
 g=end(false,'bez','RP');assert.equal(g.S.end.win,false);assert(g.vEnd().includes('Powrót do opozycji'));
 g=end(true,'koalicja','RP');const h=g.vEnd();assert(/Silna rada, cudzy ratusz|Młodszy wspólnik/.test(h));assert(h.includes('data-a="redo"'));
 g.loadState(copy(g.S));assert(!g.openingOK(g.S),'prolog II kadencji nie wraca po wyborach 2034');
 g.act('redo',{});assert.equal(g.S.phase,'camp');assert.equal(g.S.turn,20);assert.equal(g.S.elec,null);
 B.campaign(g,'x')}

// Wieczór wyborczy 2034 wspomina tylko decyzje z II kadencji.
{const g=at(),e={title:'STARE',choice:'x',fx:{},t:3};g.startElection();const row=copy(g.S.mem.at(-1)||e);g.S.mem=[{...row,title:'STARE',t:3},{...row,title:'NOWE',t:18}];const h=(g.S.elec.shown=6,g.vElection());assert(!h.includes('STARE'))}

// 6. Bez kandydata nie ma ratusza, a w I kadencji nic się nie zmienia.
{const g=at();g.S.camp.mayor='none';g.startElection();assert.notEqual(g.S.elec.mr.win,'WM');assert.equal(g.S.elec.mr.open,0)}
{const g=load(FILE,2);g.newGame();assert(!g.late2()&&!g.campOn());g.S.turn=9;assert(g.campOn());g.S.phase='end';g.S.end={why:'x'};g.act('camp2034',{});g.act('redo',{});assert.equal(g.S.phase,'end')}
console.log('OK test-1.18: kampania 2034, II tura, zakończenia, powrót do kampanii i stare zapisy');
