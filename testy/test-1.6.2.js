/* node testy/test-1.6.2.js index.html */
const assert=require('node:assert/strict');
const load=require('./load');
const {yearPlan}=require('./bot');
const file=process.argv[2]||require('node:path').join(__dirname,'..','index.html');
function game(){
 const g=load(file,5);g.newGame();
 Object.assign(g.S,{phase:'play',pending:[],evQ:[],turn:3,ap:9,cap:60});
 return g
}
for(const [id,delta] of [['gaz',-12000],['fmo',25000],['rwl',15000],['por',-6000]]){
 const g=game(),s=g.S,pid=s.people[0].id;
 s.proj=[{id,pid,yrs:0}];s.yr={sel:{[id]:pid}};
 const b=s.budget;
 assert.equal(g.planTotals().up,-delta);
 assert.equal(g.forecast(s.proj,0,2,s.turn).rows[1].b,b+2*delta);
 g.runProjects();assert.equal(s.budget,b+delta);
 s.proj[0].susp=true;g.runProjects();assert.equal(s.budget,b+delta)
}
{
 const g=game(),s=g.S;
 s.proj=[{id:'gaz',pid:s.people[0].id,yrs:0}];s.budget=11999;
 g.runProjects();assert.equal(s.proj[0].stall,1);assert.equal(s.budget,11999);
 s.budget=12000;g.runProjects();assert.equal(s.budget,0);assert.equal(s.proj[0].stall,0)
}
{
 const g=game(),s=g.S;s.phase='year';s.yr={step:'plan',sel:{}};
 const sel=s.yr.sel;sel.gaz=s.people[0].id;
 const before=JSON.stringify(s);
 assert(g.confirmPlanDry());assert.equal(g.S,s);assert.equal(g.S.yr.sel,sel);
 assert.equal(JSON.stringify(s),before);
 s.proj=[{id:'gaz',pid:sel.gaz,yrs:2,susp:true,stall:1}];
 sel.por=sel.gaz;
 const invalid=JSON.stringify(s);
 assert(!g.confirmPlanDry());assert(!g.confirmPlan());assert.equal(JSON.stringify(s),invalid)
}
{
 const g=game(),s=g.S;s.phase='year';s.yr={step:'sum',sum:g.yearSummary(),sel:{}};
 yearPlan(g,'mieszana');assert.equal(g.S.proj.map(p=>p.id).join(','),'dyz,fun,fmo');
 assert.equal(new Set(g.S.proj.map(p=>p.pid)).size,3)
}
for(const balance of [0,7,48]){
 const g=game(),s=g.S;g.A.flip();assert(s.gov);assert.equal(s.cityFund,15);
 s.cityFund=balance;s.flipRes=null;s.rel.BO=-100;
 const ev=g.EV.rpback;assert(ev.w()>0);ev.opts[1].r();
 assert.equal(s.gov,false);assert(s.lossRes);assert.equal(s.coal.st,'lost');
 assert(s.prm.length&&s.prm.every(x=>x.st==='void'));
 // 1.11: kluby wracają do rozmów dopiero po dwóch półroczach.
 s.turn+=g.BAL.coal.cool;s.lossRes=null;s.rel.BO=60;s.rel.PL=60;s.cap=60;g.save();g.newGame();g.act('cont',{});
 g.A.flip();assert(g.S.gov);assert.equal(g.S.cityFund,balance)
}
for(const includeBO of [false,true]){
 const g=game(),s=g.S;s.council={RP:12,BO:3,PL:10};
 g.cStart();if(!includeBO)g.cToggle('BO');g.A.flip();assert(s.gov);
 const ev=g.EV.rpback;s.rel.BO=-100;assert.equal(ev.w()>0,includeBO);
 const cap=s.cap;if(!includeBO){ev.opts[0].r();assert.equal(s.cap,cap)}
 ev.opts[1].r();assert(s.gov);assert.equal(s.coal.parts.join(','),'PL');assert.equal(ev.w(),0);
 assert(s.prm.some(x=>x.to==='PL'&&x.st==='open'))
}
{
 const g=game(),s=g.S;s.gov=true;s.coal={st:'deal',parts:['BO'],t:2};
 g.save();g.newGame();g.act('cont',{});
 assert(g.S.gov);assert.equal(g.S.coal.terms.BO.pos,0);assert(g.S.f.wasGov);
 g.coalTurn();assert(Number.isFinite(g.S.coal.stab.BO));g.vRada0();g.vWladza()
}
for(const broken of ['{}','{','null','{"v":13,"proj":[],"polls":[]}']){
 const g=game(),s=g.S;s.turn=7;g.save();s.turn=8;g.save();
 const store=g.__store;store['samorzad-l1']=broken;
 g.newGame();assert.equal(g.load().turn,7);g.act('cont',{});assert.equal(g.S.turn,7);
 assert.equal(JSON.parse(store['samorzad-l1-bak']).turn,7);
 const old=JSON.stringify(store),current=g.S;
 assert.throws(()=>g.loadState({S:{...current,people:[]}}));
 assert.equal(g.S,current);assert.equal(JSON.stringify(store),old);
 g.loadState({S:{...current,turn:9}});assert.equal(g.load().turn,9)
}
{
 const g=game();g.save();const put=g.__ls.setItem;
 g.__ls.setItem=(k,v)=>{if(k.endsWith('-bak'))throw Error('quota');put(k,v)};
 g.S.turn=4;assert(g.save());assert.equal(g.load().turn,4)
}
console.log('OK · projekty, budżet, bot, BO, saldo, migracja i odzyskiwanie zapisów');
