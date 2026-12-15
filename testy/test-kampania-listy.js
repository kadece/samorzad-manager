// Z katalogu testy: node test-kampania-listy.js ../index.html
const assert=require('node:assert/strict');
const load=require('./load');
function game(diff,small=false){
 const g=load(process.argv[2]||'../index.html',42);
 g.newGame();
 const s=g.S;
 s.turn=10;s.diff=diff;
 if(small){
  s.people.slice(6).forEach(p=>p.gone='poza klubem');
  s.d.forEach((x,i)=>x.lead=i);
 }else s.d[0].lead=0;
 g.startCampaign();
 g.act('cnext',{});
 s.camp.roles.pel=1;
 s.camp.mayor='none';
 return g;
}
for(const diff of ['easy','normal','hard']){
 const g=game(diff),s=g.S,c=s.camp;
 const fin=id=>g.change('cRole',{k:'fin'},{value:String(id)});
 fin(0);
 assert(g.vCamp().includes('Listę otworzy '+s.people[6].name));
 fin(3);
 assert.equal(c.list[0],0);
 assert.equal(s.d[0].lead,0);
 fin(0);
 assert.equal(c.list[3],1);
 g.act('cnext',{});
 assert.equal(c.list[0],'');
 assert.equal(s.d[0].lead,6);
 assert.equal(c.pos[6],0);
 assert(g.vCamp().includes('Skład list'));
 const [first,second]=g.cands(1);
 second.exp={type:'jedynka',d:1};
 const loy=second.loy;
 g.act('cUp',{p:second.id});
 g.act('cDown',{p:second.id});
 assert.equal(second.loy,loy);
 assert(second.exp);
 c.qp=first.id;
 g.CEV.quit.o[2].r();
 assert.equal(s.d[1].lead,second.id);
 assert.equal(c.pos[second.id],0);
 g.act('cRem',{p:6});
 assert.equal(s.d[0].lead,null);
 for(const p of s.people)if(p.id!==0)c.list[p.id]=0;
 assert(g.campErr('lists').includes('za dużo'));
 assert(g.vCamp().includes('Nadmiar osób'));
 g.act('cnext',{});
 assert.equal(c.step,'lists');
 g.cBotLists();
 assert.equal(g.campErr('lists'),'');
 assert.equal(s.d.reduce((n,x,i)=>n+g.cands(i).length,0),11);
 const h=game(diff,true),f=h.cBotStaff();
 assert(h.S.d.some(x=>x.lead===f.id));
 h.act('cnext',{});
 assert.equal(h.S.camp.step,'lists');
 assert(!h.S.d.some(x=>x.lead===f.id));
 h.act('cnext',{});
 assert.equal(h.S.camp.step,'events');
}
console.log('OK · zmiany w sztabie, jedynki, rezygnacja, limity i mały klub');
