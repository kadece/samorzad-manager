// Z katalogu testy: node test-1.3-frakcje.js ../index.html
const assert=require('node:assert/strict');
const load=require('./load');
const make=(diff='normal')=>{
 const g=load(process.argv[2]||'../index.html',42);
 g.newGame();
 const s=g.S;
 Object.assign(s,{diff,phase:'play',turn:2,kom:{},pending:[],evQ:[]});
 s.people.forEach(p=>p.loy=[1,5,6,8].includes(p.id)?19:75);
 return g;
};
function demand(g){
 const s=g.S;
 g.factions.refresh();
 assert.equal(s.facs.sztab.stage,'warning');
 g.factions.refresh();
 assert(!g.factions.urgent());
 s.turn++;
 g.factions.refresh();
 assert.equal(g.factions.urgent().id,'sztab');
}
const answer=(g,choice)=>g.act('fac',{id:'sztab',choice});
for(const diff of ['easy','normal','hard']){
 const g=make(diff);
 g.S.v=8;
 delete g.S.facs;
 assert(g.saveOk(g.S));
 g.migrate(g.S);
 assert.equal(g.S.v,g.SAVE_V);
 demand(g);
 const html=g.factions.panel(false);
 assert(html.includes('Negocjuj'));
 assert.equal(html.includes('/100'),diff==='easy');
 g.S=JSON.parse(JSON.stringify(g.S));
 g.migrate(g.S);
 g.factions.refresh();
 assert.equal(g.factions.panel(false),html);
 const s=g.S;
 s.ap=0;
 answer(g,'talk');
 assert(g.factions.urgent());
 s.ap=1;
 const cap=s.cap;
 answer(g,'talk');
 answer(g,'talk');
 assert.equal(s.ap,0);
 assert.equal(s.cap,cap-5);
 for(let i=0;i<2;i++){s.turn++;g.factions.refresh();assert.equal(s.facs.sztab.stage,'quiet')}
}
{
 const g=make(),s=g.S;
 s.bonds.scores['1:6']=-30;
 s.bonds.scores['6:1']=40;
 g.factions.refresh();
 assert(!s.facs.sztab.ids.includes(1));
}
for(const votes of [6,7]){
 const g=make(),s=g.S;
 demand(g);
 for(const id of [2,3,4].slice(0,votes-4)){
  s.people[id].loy=35;
  s.bonds.scores[id+':6']=60;
 }
 answer(g,'vote');
 answer(g,'grant');
 g.factions.settle();
 assert(s.facs.sztab.last.includes(votes+' z 12'));
 assert.equal(s.people[votes===7?6:0].role,'prz');
 if(votes===7)assert.equal(s.f.przBan,0);
 assert.equal(s.people.filter(p=>p.radny).length,6);
}
{
 const g=make(),s=g.S;
 demand(g);
 Object.assign(s,{gov:true,council:{RP:15,BO:3,PL:7},kom:{rew:[1]},komNext:{rew:[1],bud:[2]}});
 s.d[0].lead=1;
 s.people[1].loy=1;
 s.people[1].role='ska';
 s.people[6].loy=10;
 s.bonds.open={ids:[2,4],topic:'test',t:s.turn};
 s.view='kadra';const t0=s.turn;
 g.act('end',{});
 // 1.3.5: pierwsze kliknięcie ostrzega o nierozstrzygniętym ultimatum i przenosi na Pulpit
 assert.equal(s.turn,t0);assert.equal(s.view,'pulpit');assert(!s.people[6].gone);
 g.act('end',{});
 assert.equal(s.turn,t0+1);
 assert(!s.bonds.open);
 assert(s.people[1].gone&&s.people[6].gone);
 assert.equal(s.people[1].role,null);
 assert.equal(s.d[0].lead,null);
 assert.equal(s.kom.rew.length,1);
 assert(!s.people[s.kom.rew[0]].gone);
 assert.equal(s.council.RP,16);
 assert.equal(s.people.filter(p=>p.radny&&!p.gone).length+Object.values(s.council).reduce((a,b)=>a+b),31);
 assert.equal(s.gov,false);
}
{
 const g=make(),s=g.S;
 s.people.forEach(p=>p.loy=5);
 demand(g);
 assert.equal(Object.values(s.facs).filter(f=>f.stage==='demand').length,1);
 s.ap=0;
 answer(g,'grant');
 assert.equal(s.people[6].role,'sza');
 assert(!g.factions.urgent());
}
{
 const g=make();
 g.S.evQ=[{at:2,e:{id:'faction'}}];
 g.factions.refresh();
 assert.equal(g.S.facs.sztab.stage,'quiet');
}
console.log('OK · frakcje, rozłam, przewrót, mandaty i migracja');
