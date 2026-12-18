const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=process.argv[2]||'index.html';
const g=require('./load')(file,87);
g.newGame();
const s=g.S;
s.phase='play';
const volunteer=s.pool.find(p=>p.pk==='julia-sikora'),nowik=s.people[8],kamila=s.people[5];
function profile(p){s.ui.prof=p.id;return g.vProf()}
assert.match(profile(volunteer),/Studentka i wolontariuszka/);
s.turn=2;g.advanceYear(()=>1);
assert.match(profile(kamila),/magister socjologii/);
assert.match(profile(nowik),/student,/);
s.turn=4;g.advanceYear(()=>1);
assert.doesNotMatch(profile(volunteer),/studentka|w trakcie/i);
assert.match(profile(volunteer),/pracowniczka socjalna/);
assert.match(profile(nowik),/przerwane studia informatyczne/);
assert.match(g.vKadra(),/pracowniczka socjalna/);
g.save();g.act('cont',{});
assert.match(g.vKadra(),/specjalista ds. mediów/);
function check(markup){
 const src=markup.match(/src="([^"]+)"/)[1];
 assert.ok(fs.existsSync(path.resolve(path.dirname(file),src)),src);
 return src;
}
const team=g.S.people.concat(g.S.pool.filter(p=>p.pk),[{name:'Krzysztof Zięba',age:31,id:200},{name:'Marcin Gaweł',age:46,id:201}]);
assert.equal(team.length,22);
for(const p of team){
 const stages=new Set();
 for(const y of [0,4,5,9,10,15,20]){
  g.S.life.year=y;
  const html=g.portrait(p,'m');
  assert.equal(check(html),check(g.portrait(p,'s')));
  assert.equal(html.includes('portrety/wiek/'),y>=5,p.name);
  stages.add(html);
 }
 assert.equal(stages.size,5,p.name);
}
g.S.elec={cv:[{named:[{id:0,el:true},{id:1,el:false}]}]};
assert.match(g.electedGallery(),/Anna Wrzosek/);
assert.doesNotMatch(g.electedGallery(),/Kęsik/);
for(const kind of ['retire','death','energy','break','lesson','tribute'])check(g.lifeIllustration(kind));
console.log('OK · profile, portrety, wybory i ilustracje wydarzeń');
