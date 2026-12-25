// 1.23: rynek działaczy: warunki, okno trzech półroczy, odejście do konkurencji, zapisy.
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'index.html';
const copy=x=>JSON.parse(JSON.stringify(x));
function game(seed=87){const g=load(file,seed);g.newGame();Object.assign(g.S,{phase:'play',pending:[],evQ:[],kom:{},view:'kadra',ap:9,cap:60});return g}
const by=(g,k)=>g.S.pool.find(p=>p.pk===k);

// 1. Start: dostępna trójka, reszta widoczna bez nazwisk i nie do zwerbowania.
{const g=game(),S=g.S;assert.equal(S.pool.filter(g.mkAvail).map(p=>p.pk).sort().join(),'henryk-grab,julia-sikora,stanislaw-rogal');
 assert(S.pool.filter(g.mkAvail).every(p=>p.mk.end===3));
 const r=by(g,'marian-perz'),h=g.vMarket();assert(!h.includes(r.name));assert(h.includes('Rolnik'));assert(!/undefined|NaN/.test(h));
 g.A.recruit(r.id);assert(S.pool.includes(r));assert.equal(S.ap,9);
 const q=by(g,'julia-sikora');g.A.recruit(q.id);assert(S.people.includes(q));assert(!('mk' in q));assert.equal(S.ap,7)}

// 2. Każdy warunek otwiera się dopiero od nowego półrocza i tylko dla właściwej osoby.
{const g=game(),S=g.S,r=by(g,'marian-perz');S.d[r.d].sym=2.9;g.marketOpen();assert.equal(r.mk.st,'wait');
 S.d[r.d].sym=3;assert(!g.mkAvail(r));assert(g.vMarket().includes('Warunek spełniony'));S.turn=2;g.marketOpen();assert(g.mkAvail(r));assert.equal(r.mk.end,4);
 const it=by(g,'lukasz-biel');assert(!g.mkOk(it));S.proj=[{id:'por',pid:0,yrs:0}];assert(g.mkOk(it));
 const d=by(g,'agnieszka-wilk');S.d[d.d].sym=4;assert(g.mkOk(d));S.people[3].syn='spa';assert(!g.mkOk(d));assert(g.vMarket().includes('ktoś ma synekurę'))}

// 3. Teczka zraża oficera od razu, a po schudnięciu wraca.
{const g=game(),S=g.S,o=by(g,'stanislaw-rogal');S.teczka=25;assert(!g.mkAvail(o));g.A.recruit(o.id);assert(S.pool.includes(o));
 g.marketEnd();assert.equal(o.mk.st,'wait');S.turn=2;S.teczka=24;g.marketOpen();assert(g.mkAvail(o));assert.equal(o.mk.end,4)}

// 4. Okno: ostrzeżenie w ostatnim półroczu, potem odejście i poparcie dla przejmującego klubu.
{const g=game(),S=g.S,p=by(g,'henryk-grab'),k=g.mkRival(p).toLowerCase();S.turn=2;g.marketEnd();assert(S.pool.includes(p));
 assert(!g.attn0().some(x=>/Ostatnia szansa/.test(x.kick)));S.turn=3;assert(g.attn0().some(x=>x.title.includes(p.name)));
 const was=S.d[p.d][k];g.marketEnd();assert(!S.pool.includes(p));assert(S.d[p.d][k]>was);assert(S.log.some(l=>l.txt.includes(p.name)))}

// 5. Co rok nowa osoba, także ★★; pełne półrocze przez endTurn.
{const g=game(),S=g.S;S.pool=[];for(let y=1;y<=6;y++){S.termNo=Math.ceil(y/5);S.turn=2*((y-1)%5+1);g.advanceYear(()=>1)}
 assert.equal(S.pool.length,6);assert.equal(S.pool.filter(p=>p.pr===2).length,2);assert(S.pool.every(p=>p.mk));g.render()}

// 6. Zapisy: bez mk ludzie zostają dostępni, bieżący stan przetrwa bez zmian.
{const g=game();g.S.turn=5;const s=copy(g.S);s.pool.forEach(p=>delete p.mk);s.pool[1].mk={c:'zly',n:1,st:'wait'};
 const h=load(file,3);h.loadState(s);assert(h.S.pool.length===8&&h.S.pool.every(p=>h.mkAvail(p)&&p.mk.end===7));
 const i=load(file,4);i.loadState(copy(g.S));assert.deepEqual(copy(i.S.pool.map(p=>p.mk)),copy(g.S.pool.map(p=>p.mk)))}
console.log('OK test-1.23: rynek działaczy');
