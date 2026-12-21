/* 1.14 „Kto ma czas w czwartek”: projekty grupowe i akcje darmowe w planie rocznym.
   Użycie: node testy/test-1.14.js [ścieżka do index.html] */
const assert=require('node:assert/strict'),path=require('node:path');
const load=require('./load');
const FILE=process.argv[2]||path.join(__dirname,'..','index.html');
const copy=x=>JSON.parse(JSON.stringify(x));
function game(){
 const g=load(FILE,21);g.newGame();const S=g.S;
 Object.assign(S,{phase:'play',tut:0,pending:[],evQ:[],kom:{},budget:200000,turn:3});
 S.people.forEach(p=>{p.traits=[];p.out=0;delete p.lessEnergy});
 return g;
}
const FREE=['dyz','tik','pod','wpi','psr'];
{
 const g=game(),S=g.S,ps=S.people.filter(p=>!p.gone),ap=g.maxAP();
 assert.deepEqual(Object.keys(g.PROJ).filter(id=>g.PROJ[id].free).sort(),FREE.slice().sort());
 S.phase='year';S.yr={step:'plan',sum:{yr:2025},sel:{}};
 ['fun','gaz','szk'].forEach((id,i)=>S.yr.sel[id]=ps[i].id);
 FREE.forEach((id,i)=>S.yr.sel[id]=ps[3+i].id);
 // limit trzech dotyczy tylko projektów grupowych
 assert.equal(g.planTotals().n,3);
 const html=g.vYear();assert(html.includes('Projekty grupowe')&&html.includes('Akcje darmowe'));
 S.yr.sel.por=ps[8].id;assert(!g.confirmPlan(true));delete S.yr.sel.por;
 // jedna osoba nie prowadzi dwóch rzeczy
 const keep=S.yr.sel.tik;S.yr.sel.tik=ps[0].id;assert(!g.confirmPlan(true));S.yr.sel.tik=keep;
 assert(g.confirmPlan());assert.equal(S.ap,ap);
 const host=ps[4];
 assert(g.freeTask(host.id));assert(!g.busy(host.id));assert(g.busy(ps[0].id));
 assert.equal(g.emax(host),1);assert.equal(g.en(ps[0]),0);
 // prowadzący nadal jedzie na spotkanie, ale tylko raz
 g.A.meet(0,host.id);assert.equal(g.en(host),0);
 const was=S.budget,trust=S.d.map(x=>x.trust);S.proj=S.proj.filter(p=>FREE.includes(p.id));
 g.runProjects();assert.equal(S.budget,was);S.d.forEach((x,i)=>assert(x.trust>trust[i]));
 g.S.view='kadra';g.render();g.S.view='finanse';g.render();
}
{
 // brak sił przez komisje zatrzymuje akcję
 const g=game(),S=g.S,p=S.people.find(p=>p.radny);
 S.kom={rew:[p.id],bud:[p.id],inf:[p.id]};S.proj=[{id:'dyz',pid:p.id,yrs:0,stall:0}];
 const trust=S.d.map(x=>x.trust);g.runProjects();assert.deepEqual(S.d.map(x=>x.trust),trust);
}
{
 // dyżury ze starego zapisu przestają zabierać punkt akcji i koordynatora
 const g=game(),S=g.S,ap=g.maxAP(),p=S.people[2];
 S.proj=[{id:'dyz',pid:p.id,yrs:0,stall:0}];const old=copy(S);old.v=14;
 const h=load(FILE,2);h.loadState(old);
 assert.equal(h.maxAP(),ap);assert(!h.busy(p.id));assert.equal(h.S.proj[0].pid,p.id);
}
console.log('OK test-1.14: plan grupowy, akcje darmowe, siły i stare zapisy');
