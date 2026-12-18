// Z katalogu testy: node test-pulpit.js ../index.html
const assert=require('node:assert/strict');
const load=require('./load');
for(const diff of ['easy','normal','hard']){
 const g=load(process.argv[2]||'../index.html',42);
 g.newGame();
 const s=g.S;
 Object.assign(s,{diff,phase:'play',turn:2,kom:{},pending:[],evQ:[]});
 s.people.forEach(p=>p.loy=[1,5,6,8].includes(p.id)?19:75);
 g.factions.refresh();
 s.turn++;
 g.factions.refresh();
 s.bonds.open={ids:[1,5],topic:'test',t:3};
 s.f.dem={d:1,txt:'Park <A>',kom:'rew'};
 s.people[2].exp={type:'uwaga',due:3,from:2};
 // element w sekcji „Ważne" (priorytet 40–69): otwarta obietnica z terminem za półrocze → p=44
 s.prm=[{n:1,t:2,to:1,kind:'funkcja',st:'open',due:s.turn+1,tk:'p'}];
 const html=g.vPulpit(),urgent=g.attn().filter(x=>x.p>=70);
 assert(urgent.length>3);
 const bar=html.split('class="alerts"')[1].split('</div>')[0];
 assert.equal(bar.match(/data-a="alerts"/g).length,3);
 assert(bar.includes('Pilne ('+urgent.length+')'));
 assert.equal(html.match(/class="notice"/g).length,urgent.length);
 assert(html.includes('Park &lt;A&gt;'));
 assert(html.indexOf('class="alerts"')<html.indexOf('class="map"'));
 const visible=()=>[...g.vPulpit().matchAll(/id="list-(\w+)" aria-label="[^"]+">/g)].map(m=>m[1]);
 assert.deepEqual(visible(),[]);
 const toggle=k=>g.act('alerts',{k});
 const ap=s.ap;
 toggle('pilne');
 assert.deepEqual(visible(),['pilne']);
 toggle('wazne');
 assert.deepEqual(visible(),['wazne']);
 toggle('wazne');
 assert.deepEqual(visible(),[]);
 assert.equal(s.ap,ap);
 toggle('pilne');
 assert(urgent.some(x=>x.kick.includes('termin mija')));
 assert.equal(html.match(/data-a="fac" data-id="sztab" data-choice="talk"/g).length,1);
 assert.equal(html.match(/data-a="settle" data-choice="med"/g).length,1);
 assert(g.vKadra().includes('Spór w klubie'));
 Object.assign(s.ui,{visit_3:true});
 g.change('demP',{},{value:'2'});
 assert(g.vPulpit().includes('data-ui="visit_3" open'));
 assert.deepEqual(visible(),['pilne']);
 s.pending.push({id:'budget'});
 assert(g.vPulpit().includes('data-a="inbox"'));
 s.pending=[];
 g.act('fac',{id:'sztab',choice:'talk'});
 assert(!g.vPulpit().includes('<b>Ultimatum do końca półrocza</b>'));
 assert(g.vPulpit().includes('Spór w klubie'));
 s.turn++;
 assert.deepEqual(visible(),[]);
}
console.log('OK · priorytety, liczniki, decyzje i rozwijanie spraw na Pulpicie');
{
 const g=load(process.argv[2]||'../index.html',42);
 const requests=[];
 class MockImage{
  decode(){
   assert.equal(this.fetchPriority,'low');
   assert.equal(this.decoding,'async');
   requests.push(this.src);
   return requests.length===2?Promise.reject(new Error('offline')):Promise.resolve();
  }
 }
 g.newGame();
 const before=JSON.stringify(g.S);
 g.preloadDistricts(MockImage);
 g.preloadDistricts(MockImage);
 assert.equal(JSON.stringify(g.S),before);
 assert.equal(requests.length,6);
 assert.equal(new Set(requests).size,6);
 Object.assign(g.S,{phase:'play',kom:{},pending:[],evQ:[]});
 for(const d of [5,0,3,1,2,4,1]){
  g.act('selD',{d:String(d)});
  const html=g.vPulpit();
  assert(html.includes('class="dskmap" href="'+requests[d]+'"'));
  const svg=html.match(/<svg viewBox="0 0 (\d+) (\d+)"[^>]*aria-label="Mapa dzielnic">([\s\S]*?)<\/svg>/);
  assert(svg);
  const [,w,h,body]=svg;
  assert(body.includes('<clipPath id="map-frame"><rect width="'+w+'" height="'+h+'"/></clipPath>'));
  const clipped=body.match(/<g [^>]*clip-path="url\(#map-frame\)"[^>]*>([\s\S]*?)<\/g>/)[1];
  for(const name of ['river','rail','rail2'])assert(clipped.includes('class="'+name+'"'));
  assert(!clipped.includes('dskmap'));
  assert.equal((body.match(/data-a="selD"/g)||[]).length,6);
 }
 console.log('OK · sześć obrazów w tle, zgodne adresy mapy i obsługa błędu dekodowania');
}
