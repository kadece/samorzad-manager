/* Z katalogu testy: node raport-1.3.5.js ../index.html [N] [strategie]
   1.3.5: liczniki balansu z całej kadencji (nie z dziennika): spory, ultimatum, rozłamy, zmiany przewodniczącego,
   przejęcie władzy w mieście (gry z udanym przewrotem w radzie), wynik wyborów i negocjacji. Te same ziarna co bot.js. */
const path=require('path');
const FILE=process.argv[2]||'../index.html',N=+process.argv[3]||20,ONLY=(process.argv[4]||'dobry,spotkania,nic').split(',');
const loadP=path.join(__dirname,'load.js');const load=require(loadP);
let cur=null;
require.cache[require.resolve(loadP)].exports=function(f,seed){
 const G=load(f,seed);const c=cur={disp:0,ult:0,split:0,chair:0,flip:0,turns:0,G};
 const fx=G.factions,tz=G.ties;
 const r0=fx.refresh;fx.refresh=function(){r0.apply(this,arguments);const S=G.S;for(const x of Object.values(S.facs||{}))if(x.stage==='demand'&&x.due===S.turn&&x.__c!==S.turn){x.__c=S.turn;c.ult++}};
 const s0=fx.settle;fx.settle=function(){const S=G.S,z=S.people.find(p=>p.role==='prz'&&!p.gone),g0=S.people.filter(p=>p.gone).length;s0.apply(this,arguments);
  const g1=S.people.filter(p=>p.gone&&/rozłamie/.test(p.gone)).length;if(S.people.filter(p=>p.gone).length>g0&&g1)c.split++;const z2=S.people.find(p=>p.role==='prz'&&!p.gone);if(z&&z2&&z!==z2)c.chair++};
 const e0=G.endTurn;
 return new Proxy(G,{get(t,k){if(k==='act')return function(a,ds,el){const S=t.S,gov=S.gov,ch=S.people.find(p=>p.role==='prz'&&!p.gone),turn=S.turn;const r=t.act(a,ds,el);
   if(t.S.turn!==turn)c.turns++;if(!gov&&t.S.gov)c.flip++;return r};return t[k]}});
};
process.argv[2]=FILE;const bot=require('./bot.js');
const rows=[];
for(const d of ['easy','normal','hard'])for(const st of ONLY){
 const a={n:0,err:0,win:0,seats:0,disp:0,ult:0,split:0,chair:0,flip:0,negLost:0,negTried:0,why:{}};
 for(let i=0;i<N;i++){process.env.DIFF=d;let r;try{r=bot.run(st,1000+i*7919)}catch(e){a.err++;continue}
  a.n++;const c=cur;if(r.win)a.win++;a.seats+=r.seats||0;a.why[r.why]=(a.why[r.why]||0)+1;
  for(const k of ['ult','split','chair'])a[k]+=c[k];a.flip+=r.gov?1:0;a.disp+=((c.G.S.bonds||{}).history||[]).length;
  if(r.why==='bez'||r.why==='koalicja')a.negTried++;if(r.why==='bez')a.negLost++;}
 rows.push([d,st,a]);
}
console.log('poziom  strategia  gier błędy zwyc. mandaty ultimatum spory rozłamy zm.przewodn. przejęcie_miasta negocjacje_przegrane/podjęte wyniki');
for(const [d,st,a] of rows)console.log(d.padEnd(7),st.padEnd(10),String(a.n).padStart(4),String(a.err).padStart(5),(a.win/a.n*100).toFixed(0).padStart(4)+'%',(a.seats/a.n).toFixed(1).padStart(7),String(a.ult).padStart(9),String(a.disp).padStart(6),String(a.split).padStart(7),String(a.chair).padStart(11),String(a.flip).padStart(16),(a.negLost+'/'+a.negTried).padStart(10),JSON.stringify(a.why));
