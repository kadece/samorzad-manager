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
