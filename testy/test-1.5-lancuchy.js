/* Z katalogu testy: node test-1.5-lancuchy.js ../index.html
   1.5: łańcuchy wydarzeń. Każda ścieżka każdego łańcucha przy władzy i w opozycji (także ze zmianą władzy w trakcie)
   kończy się zakończeniem, teksty nie mają dziur, etapów jest 3–6, zakończeń co najmniej 2. Pełny przebieg przez genEvents/endTurn i migracja v11→v12. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';
const game=()=>{const g=load(file,7);g.newGame();Object.assign(g.S,{phase:'play',pending:[],evQ:[],turn:2,cityFund:30,budget:400000,cap:30,ap:9});return g};
const bad=t=>typeof t!=='string'||!t.trim()||/undefined|NaN|null|\[object/.test(t);
const g0=game(),CH=g0.CH,ids=Object.keys(CH);
let paths=0;const ends={};
for(const id of ids){
 const C=CH[id],L=C.st.length,dep=g0.chDepth(C)+1;
 assert(dep>=3&&dep<=6,id+': najdłuższa ścieżka ma '+dep+' etapów');assert(L<=8,id);
 for(const gov of ['zawsze','nigdy','zmiana']){
  /* przejście w głąb po wszystkich wyborach */
  const walk=(pre)=>{const g=game(),S=g.S;S.gov=gov==='zawsze';let i=0,step=0;
   for(;;){const eid='ch_'+id+'_'+i,E=g.EV[eid];assert(E,eid);
    if(gov==='zmiana'&&step===1)S.gov=!S.gov;
    const tx=E.text({}),ti=E.title;assert(!bad(tx),eid+' tekst: '+tx);assert(!bad(ti),eid+' tytuł');
    if(step&&gov==='zmiana'&&step===1)assert(/zmieniła się władza|straciliście większość/.test(tx),eid+': brak zdania o zmianie władzy');
    const av=E.opts.map((o,j)=>j).filter(j=>!E.opts[j].ok||E.opts[j].ok());assert(av.length>=1,eid+': brak dostępnej opcji ('+gov+')');
    const j=pre.length>step?pre[step]:av[0];if(pre.length<=step)pre.push(j);
    if(!av.includes(j))return {skip:true};
    const o=E.opts[j];assert(!bad(typeof o.t==='function'?o.t(S,{}):o.t),eid+' opcja');assert(!bad(typeof o.h==='function'?o.h(S,{}):o.h),eid+' skutki');
    const r=o.r({});assert(!bad(r),eid+' wynik: '+r);
    const c=S.ch[id];if(c.end){ends[id]=ends[id]||new Set();ends[id].add(c.end);assert(!bad(c.end));return {pre,len:step+1}}
    const q=S.queue.find(x=>x.id.startsWith('ch_'+id+'_'));assert(q,eid+': brak kolejnego etapu');S.queue=S.queue.filter(x=>x!==q);
    assert.equal(q.t,S.turn+1);i=+q.id.split('_').pop();assert(i>0&&i<L);step++;S.turn++;assert(step<7)}};
  /* wylicz ścieżki: na każdym etapie każda opcja */
  const all=[[]];const seen=new Set();
  while(all.length){const pre=all.pop();const res=walk(pre.slice());const key=pre.join(',');if(seen.has(key))continue;seen.add(key);if(res.skip)continue;paths++;
   const P=res.pre;for(let s=pre.length;s<P.length;s++){const base=P.slice(0,s);for(let j=0;j<4;j++)if(j!==P[s])all.push(base.concat([j]))}}
 }
 assert(ends[id]&&ends[id].size>=2,id+': zakończeń '+(ends[id]?ends[id].size:0));
}
/* każda opcja ma opis dla poziomu normalnego i trudnego */
for(const gov of [false,true]){g0.S.gov=gov;for(const id of ids)CH[id].st.forEach((st,i)=>st.opts.forEach(o=>{const t=typeof o.t==='function'?o.t(g0.S,{}):o.t,d=g0.ED['ch_'+id+'_'+i+'|'+t];assert(d&&d.length===2&&d.every(x=>!bad(x)),'opis: '+id+'.'+i+'.'+o.k)}))}
/* pełny przebieg: etap 0 przez losowanie, kolejny przez endTurn */
{const g=game(),S=g.S;S.turn=2;const id=ids[0];for(const k of Object.keys(g.EV))if(k!=='ch_'+id+'_0')S.cool[k]=99;
 const got=()=>S.pending.concat(S.evQ.map(q=>q.e)).filter(p=>p.id==='ch_'+id+'_0');
 for(let n=0;n<30&&!got().length;n++){S.pending=[];S.evQ=[];g.genEvents()}
 S.pending=got();S.evQ=[];assert(S.pending.length,'etap 0 nie wylosował się');
 S.view='pulpit';g.act('evopt',{i:'1'});g.act('evok',{});assert.equal(S.ch[id].s,1);
 S.pending=[];S.evQ=[];const t0=S.turn;S.ap=0;g.endTurn();assert.equal(S.turn,t0+1);
 const all=S.pending.concat((S.evQ||[]).map(q=>q.e));assert(all.some(p=>p.id==='ch_'+id+'_1'),'etap 1 nie przyszedł');
 assert(g.vGabinet().includes(CH[id].n));}
/* łańcuch nie zaczyna się, gdy nie zdąży się skończyć */
{const g=game(),S=g.S;S.turn=9;for(const id of ids)assert.equal(g.EV['ch_'+id+'_0'].w(),0,id)}
/* migracja v11 → v12 */
{const g=game(),s=JSON.parse(JSON.stringify(g.S));delete s.ch;s.v=11;assert(g.saveOk(s));const t=g.migrate(s);assert.equal(t.v,g.SAVE_V);assert.equal(JSON.stringify(t.ch),'{}')}
console.log('OK · łańcuchy: '+ids.length+', ścieżek sprawdzonych '+paths+', zakończeń '+Object.values(ends).reduce((a,s)=>a+s.size,0));
