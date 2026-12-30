const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=process.argv[2]||'index.html',load=require('./load');
const g=load(file,88);g.newGame();
const s=g.S;
Object.assign(s,{phase:'play',pending:[],evQ:[],kom:{},view:'kadra',ap:9,cap:60});
const pics=new Set();
for(let i=0;i<20;i++){
 const p={id:302+i,name:i%2?'Igor Krukowski':'Ida Kania',age:25,startYear:0};
 for(let stage=0;stage<4;stage++){
  s.life.year=stage*5;
  const html=g.portrait(p,'s');
  const src=html.match(/src="(portrety\/wiek\/rynek[1-5]\.webp)"/)[1];
  assert(fs.existsSync(path.resolve(path.dirname(file),src)));
  pics.add(html.match(/<img.*?style="[^"]+"/)[0]);
  s.life.year+=4;assert.equal(g.portrait(p,'s'),html);
 }
}
assert.equal(pics.size,80);
for(let term=2;term<=4;term++){
 const h=load(file,39);h.newGame();const S=h.S;
 Object.assign(S,{termNo:term,turn:10*(term-1)+1,phase:'play',gov:true,mf:h.newCity(),pending:[],evQ:[],cap:50,ap:8});
 h.loadState(JSON.parse(JSON.stringify(S)));
 const m=h.S,years=[];
 for(let t=1;t<=10;t++){
  m.turn=10*(term-1)+t;m.pending=[];m.evQ=[];m.ap=8;
  h.cityNewYear();h.genEvents();
  assert.equal(h.cityOpen(),t%2===1);
  if(h.cityOpen()){
   years.push(h.cityYear());
   h.cityNewYear();assert.equal(m.mf.prov,1);assert(!h.cityOpen());
  }
 }
 assert.equal(new Set(years).size,5);
 assert.equal(years[0],2025+(term-1)*5);
}
console.log('OK · pięć sesji budżetowych na kadencję i 80 wariantów portretów');
