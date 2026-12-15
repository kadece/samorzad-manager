// Uruchomienie: node testy/test-grafiki.js
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const line = name => {
  const row = html.split('\n').find(l => l.startsWith('const '+name+'='));
  assert(row, 'Brak deklaracji '+name);
  return row;
};
const values = (row, re) => [...row.matchAll(re)].map(m=>m[1]);
const portraits = new Set([
  ...values(line('PIMG'), /:'([^']+)'/g),
  ...values(line('NPC'), /img:'([^']+)'/g),
  ...values(line('ELIMG'), /:'([a-z-]+)'/g),
  ...values(html.split('const RECRUITS=[')[1].split('];')[0], /'([a-z-]+)'\]/g)
]);
assert(line('PIMG').includes("'Krzysztof Zięba':'youtuber'"));
function check(file, size) {
  const data = fs.readFileSync(path.join(root,file));
  assert.equal(data.readUInt16BE(0),0xffd8,file);
  // JPEG sekwencyjny lub progresywny. Wymiary odczytujemy z SOF.
  for(let i=2;i+9<data.length;){
    const tag=data.readUInt16BE(i);
    if([0xffc0,0xffc1,0xffc2].includes(tag)){
      if(size)assert.deepEqual([data.readUInt16BE(i+7),data.readUInt16BE(i+5)],size,file);
      return;
    }
    i+=2+data.readUInt16BE(i+2);
  }
  assert.fail('Nie rozpoznano wymiarów '+file);
}
for(const p of portraits){
  for(const [dir,w] of [['',480],['m2/',144],['m3/',216]])
    check('portrety/'+dir+p+'.jpg',[w,w*4/3]);
}
const slugs = name => new Set(values(line(name),/'([^']+)'/g));
assert.equal(slugs('DSK').size,6);
for(const d of slugs('DSK')) check('dzielnice/'+d+'.jpg',[760,600]);
for(const t of slugs('TLA')) check('tla/'+t+'.jpg');
for(const i of slugs('EVIMG')) check('ilustracje/'+i+'.jpg');
for(const slug of ['wierzbin','koalicja','wieczna-opozycja'])
  check('ilustracje/'+slug+'.jpg',[1152,648]);
console.log('OK: '+portraits.size+' portretów w 3 rozmiarach, 6 dzielnic, '+slugs('TLA').size+' teł i '+slugs('EVIMG').size+' ilustracji wydarzeń i 3 ilustracje fabularne.');

// Nazwiska rekrutów zmieniają się między grami. Grafika ma podążać za rolą.
const load = require('./load');
{
  const g=load(path.join(root,'index.html'),42);
  g.newGame();
  const scene=h=>h.match(/class="hero" src="ilustracje\/([a-z-]+)\.jpg"/)?.[1];
  assert.equal(scene(g.vBrief()),'wierzbin');
  g.S.end={win:true,seats:{WM:10},extra:['PL']};
  assert.equal(scene(g.vEnd()),'koalicja');
  for(const why of ['rozpad','pucz','bez']){
    g.S.end={win:false,why,seats:{WM:8}};
    assert.equal(scene(g.vEnd()),'wieczna-opozycja');
  }
}
for(let seed=1;seed<=35;seed++){
  const g=load(path.join(root,'index.html'),seed);
  g.newGame();
  g.S.phase='play';
  g.S.kom={};
  g.EV.celeb.opts[0].r();
  assert(g.S.people.some(p=>p.name==='Krzysztof Zięba'));
  for(const p of [...g.S.people,...g.S.pool]){
    g.S.ui.prof=p.id;
    const match=g.vProf().match(/src="portrety\/([\w-]+)\.jpg"/);
    assert(match && portraits.has(match[1]),p.name);
    if(p.pk)assert.equal(match[1],p.pk);
    if(p.name==='Krzysztof Zięba')assert.equal(match[1],'youtuber');
  }
}
console.log('OK: portrety w aktach w 35 grach po przyjęciu Zięby.');
