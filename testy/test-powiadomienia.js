const assert=require('node:assert/strict');
function game(){
 const g=require('./load')(process.argv[2]||'index.html',42);
 g.newGame();
 const s=g.S;
 Object.assign(s,{phase:'play',turn:1,view:'pulpit',kom:{inf:[2]},pending:[],evQ:[],banner:[{k:'dem'}]});
 s.people.forEach(p=>{p.exp=null;p.loy=60});
 s.people[2].exp={type:'uwaga',due:2,from:0};
 s.f.dem={d:3,t:1,txt:'nad garbarnią znowu czuć chemię',kom:'inf'};
 return g;
}
const meeting=g=>g.attn().some(x=>x.kick==='Spotkanie z mieszkańcami');
const request=g=>g.attn().some(x=>x.title.includes('chce rozmowy z liderem'));
{
 const g=game(),s=g.S,p=s.people[2];
 g.act('alerts',{k:'wazne'});
 assert(request(g));
 s.ap=0;g.act('talk',{p:'2'});assert(request(g));
 s.ap=5;g.act('talk',{p:'2'});
 assert(!request(g),'Rozmowa nadal w Ważnych');
 assert.equal(s.ap,4);assert.equal(p.loy,67);
 assert(!g.vKadra().includes('chce rozmowy z liderem'));
 assert(meeting(g));
 g.save();g.act('cont',{});assert(!request(g));
 g.endTurn();
 assert.equal(g.S.log.filter(l=>l.txt.includes('oczekiwanie spełnione')).length,1);
}
{
 const g=game(),s=g.S;
 g.A.meet(1,2);assert(meeting(g));
 g.A.meet(3,1);assert.equal(s.f.demOk,1);assert(meeting(g));
 s.demP=2;g.act('demGo',{});
 assert.equal(s.f.demOk,2);
 assert(!meeting(g),'Garbarnia nadal w powiadomieniach');
 assert(request(g));
 assert(!g.vTeren().includes('nad garbarnią znowu czuć chemię'));
 assert.equal(g.bannerHTML({k:'dem'}),'');
 const ap=s.ap;g.act('demGo',{});assert.equal(s.ap,ap);
 g.save();g.act('cont',{});assert(!meeting(g));
 g.endTurn();
 assert(g.S.log.some(l=>l.txt.includes('Garbarnia docenili')));
 assert(!g.S.log.some(l=>l.txt.includes('oczekiwanie spełnione')));
}
console.log('OK · rozmowa z liderem i wizyta w Garbarni');
for(const talked of [true,false]){
 const g=game(),s=g.S,p=s.people[2];
 // W poprzedniej wersji obie akcje zapisywały ten sam numer tury.
 p.talk=s.turn;
 g.log(talked?'Rozmowa z: '+p.name+'. Lojalność +7.':p.name+' na spotkaniu w dzielnicy Garbarnia.','g');
 g.save();g.act('cont',{});
 assert.equal(request(g),!talked);
}
for(const diff of ['easy','normal','hard'])for(const due of [1,2]){
 for(const action of ['rola','stanowisko','obietnica']){
  const g=game(),s=g.S,p=s.people[2],role=action==='rola',pos=g.POSITIONS[0].id;
  s.diff=diff;
  p.exp={type:role?'rola':'stanowisko',role:'ska',due};
  const visible=()=>g.attn().some(x=>x.title.startsWith(p.name+': chce'));
  const check=()=>g.vKadra().includes(role?'chce być: skarbnik':'chce stanowiska w spółce');
  assert(visible()&&check());
  if(role){
   g.change('role',{p:2},{value:'rze'});assert(visible());
   g.change('role',{p:2},{value:'ska'});
  }else if(action==='obietnica'){
   g.act('promise',{p:2});
   assert(g.vKadra().includes('obietnica stanowiska'));
   assert(g.attn().some(x=>x.kick==='Niespełnione obietnice'));
  }else{
   s.gov=true;g.A.assign(pos,2);
  }
  assert(!visible()&&!check(),action+' nadal widoczne');
  g.save();g.act('cont',{});assert(!visible()&&!check());
  if(role)g.change('role',{p:2},{value:''});
  if(action==='stanowisko')g.A.assign(pos,'');
  if(action!=='obietnica')assert(visible()&&check(),'odwołanie musi przywrócić oczekiwanie');
 }
}
console.log('OK · funkcje, stanowiska, obietnice i cofnięcie decyzji');
