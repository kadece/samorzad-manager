/* Testy aktualizacji 1.3, część 1/5: profile postaci (Node, kod gry w vm, stałe ziarno) */
/* uruchomienie: node test-1.3-profile.js ../index.html [stara_wersja.html]
   stara wersja (np. git show 30814a0:index.html > /tmp/old12.html) jest potrzebna do porównań z 1.2; bez niej te testy są pomijane */
const load=require('./load');const fs=require('fs');const FILE=process.argv[2]||'../index.html',OLD=process.argv[3]||'/tmp/old12.html',HAS_OLD=fs.existsSync(OLD);if(!HAS_OLD)console.log('Brak pliku starej wersji: pomijam porównania z 1.2.');
let ok=0,bad=0;const T=(n,c,info)=>{if(c)ok++;else{bad++;console.log('BŁĄD:',n,info!==undefined?JSON.stringify(info):'')}};
const strip=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
function fresh(dk,seed){const g=load(FILE,seed||77);g.newGame();g.S.diff=dk;g.S.phase='play';g.S.kom={};return g}
const KEYS=['amb','hon','str','pop','inf'];
// 1. komplet profili, biografie 3–5 zdań, unikalne, parametry 0–100
{const g=fresh('easy');const P=g.PROF,keys=Object.keys(P);T('22 profile',keys.length===22,keys.length);
 const all=g.S.people.concat(g.S.pool);all.forEach(p=>T('profil dla '+(p.pk||p.name),!!g.profOf(p)));
 const bios=new Set();keys.forEach(k=>{const x=P[k];['edu','prev','bio'].forEach(f=>T(k+' pole '+f,typeof x[f]==='string'&&x[f].length>10));T(k+' staż',Number.isInteger(x.staz)&&x.staz>=0);
  const n=(x.bio.match(/[.!?…](\s|$)/g)||[]).length;T(k+' biografia 3–5 zdań',n>=3&&n<=5,n);bios.add(x.bio);
  T(k+' parametry 0–100',x.v.length===5&&x.v.every(v=>Number.isInteger(v)&&v>=0&&v<=100));T(k+' historie',Array.isArray(x.fh)&&Array.isArray(x.ch))});
 T('biografie unikalne',bios.size===keys.length);
 // Gaweł i Zięba z wydarzeń
 const gw=g.mkPerson(['Marcin Gaweł',46,'nauczyciel WF, trener młodzików',2,1,2,11,13,14,11,50],201);T('Gaweł ma profil i ambicję z profilu',gw.amb===70&&gw.a===14);
 const zi=g.mkPerson(['Krzysztof Zięba',31,'youtuber',1,0,1,7,19,19,4,55],200);T('Zięba ambicja 95 → a 19',zi.amb===95&&zi.a===19)}
// 2. parametry stałe między grami, ambicja zgodna z dotychczasową skalą
{const a=fresh('easy',1),b=fresh('easy',999);
 a.S.people.forEach(p=>{const q=b.S.people.find(x=>x.name===p.name);T('stałe parametry '+p.name,KEYS.every(k=>p[k]===q[k]));T('ambicja = a×5 '+p.name,p.a===Math.round(p.amb/5))});
 a.S.pool.forEach(p=>{const q=b.S.pool.find(x=>x.pk===p.pk);T('rekrut stałe parametry '+p.pk,q&&KEYS.every(k=>p[k]===q[k]))});
 // reszta losowania bez zmian względem 1.2 (lojalność, dyskrecja, rynek działaczy)
 const n=load(FILE,1);n.newGame();if(HAS_OLD){const o=load(OLD,1);o.newGame();
 T('lojalność i dyskrecja jak w 1.2',o.S.people.every((p,i)=>p.loy===n.S.people[i].loy&&p.ds===n.S.people[i].ds&&p.k===n.S.people[i].k&&p.c===n.S.people[i].c));
 T('rynek działaczy jak w 1.2',o.S.pool.map(p=>p.name).join()===n.S.pool.map(p=>p.name).join());
 T('oczekiwania jak w 1.2',JSON.stringify(o.S.people.map(p=>p.exp))===JSON.stringify(n.S.people.map(p=>p.exp)))}
 T('struktury na przyszłość',n.S.people.every(p=>Array.isArray(p.traits)&&p.ties&&typeof p.ties==='object'&&p.fac===null)&&n.S.facs&&typeof n.S.facs==='object')}
// 3. widoczność wg poziomu
{const e=fresh('easy'),nm=fresh('normal'),h=fresh('hard');const pe=e.S.people[0],pn=nm.S.people[0],ph=h.S.people[0];
 T('łatwy: liczba',strip(e.fmtPrm(pe,'amb'))===String(pe.amb));
 const W=[[0,'bardzo niska'],[19,'bardzo niska'],[20,'niska'],[39,'niska'],[40,'przeciętna'],[59,'przeciętna'],[60,'wysoka'],[79,'wysoka'],[80,'bardzo wysoka'],[100,'bardzo wysoka']];
 W.forEach(([v,w])=>{pn.amb=v;T('normalny próg '+v,strip(nm.fmtPrm(pn,'amb'))===w,strip(nm.fmtPrm(pn,'amb')))});
 pn.inf=85;T('normalny wpływy (l. mnoga)',strip(nm.fmtPrm(pn,'inf'))==='bardzo duże');
 ph.amb=90;const o1=strip(h.fmtPrm(ph,'amb'));T('trudny: obserwacja, bez liczb',o1.length>25&&!/\d/.test(o1),o1);T('trudny: bez nazwy progu',!/wysok|nisk|przeciętn/.test(o1));
 T('trudny: stała w półroczu',strip(h.fmtPrm(ph,'amb'))===o1);ph.amb=85;T('trudny: ten sam próg = ta sama obserwacja',strip(h.fmtPrm(ph,'amb'))===o1);ph.amb=50;T('trudny: inny próg = inna obserwacja',strip(h.fmtPrm(ph,'amb'))!==o1);
 // każdy próg każdego parametru ma co najmniej 3 warianty, formy rodzajowe bez nawiasów
 const G=h.PRO;let br=0,cnt=0;KEYS.forEach(k=>{T('5 progów '+k,G[k].length===5);G[k].forEach((L,b)=>{T(k+' próg '+b+' ≥3 warianty',L.length>=3);L.forEach(t=>{cnt++;['Anna Wrzosek','Tomasz Kęsik'].forEach(nmx=>{const x=h.gt({name:nmx},t);if(/[\[\]|]/.test(x))br++})})})});
 T('formy rodzajowe rozwinięte',br===0,br);T('liczba obserwacji ≥75',cnt>=75,cnt);
 // warianty dla kolejnych półroczy
 const seen=new Set();for(let t=1;t<=10;t++){h.S.turn=t;ph.amb=90;seen.add(strip(h.fmtPrm(ph,'amb')))}T('obserwacje zmieniają się między półroczami',seen.size>=2,seen.size)}
// 4. ukryte wartości: w obrębie progu widok nie zmienia się (normalny i trudny), na łatwym tak
for(const dk of ['easy','normal','hard']){const g=fresh(dk);const p=g.S.people[1];g.S.ui.prof=p.id;
 p.amb=61;p.hon=41;const a=strip(g.vProf()),ak=strip(g.vKadra());p.amb=78;p.hon=58;const b=strip(g.vProf()),bk=strip(g.vKadra());
 if(dk==='easy')T('łatwy: akta pokazują dokładną zmianę',a!==b);else{T(dk+': akta nie zdradzają wartości w progu',a===b);T(dk+': kadra nie zdradza wartości w progu',ak===bk)}}
// 5. akta osobowe: sekcje, brak pustych wartości
for(const dk of ['easy','normal','hard']){const g=fresh(dk);g.S.people.concat(g.S.pool).forEach(p=>{g.S.ui.prof=p.id;const v=g.vProf(),t=strip(v);
  ['I. Dane osobowe','II. Charakterystyka','III. Kariera polityczna','IV. Obowiązki','V. Oczekiwania','VI. Historia','Otrzymane funkcje','Kandydowanie w wyborach','Wykształcenie','Dzielnica pochodzenia','Staż w samorządzie','Poprzednia działalność','Ambicja','Uczciwość','Odporność na stres','Popularność lokalna','Wpływy wewnętrzne'].forEach(sec=>{if(!t.includes(sec))T(dk+' '+p.name+' sekcja '+sec,false)});
  T(dk+' '+p.name+' bez undefined/NaN',!/undefined|NaN|null/.test(t));T(dk+' akta mają przycisk zamknięcia',v.includes('data-a="profX"'));
  T(dk+' akta: biografia',t.includes(g.profOf(p).bio.slice(0,30)))});
 g.S.ui.prof=null;T(dk+' bez akt pusto',g.vProf()==='')}
// 6. sortowanie
{const e=fresh('easy');e.S.ui.ksort='pop';const s=e.kadraSorted(e.S.people);T('łatwy: sort malejąco po wartości',s.every((p,i)=>!i||s[i-1].pop>=p.pop));
 for(const dk of ['normal','hard']){const g=fresh(dk);g.S.ui.ksort='amb';const s1=g.kadraSorted(g.S.people).map(p=>p.id);T(dk+': sort po progach',g.kadraSorted(g.S.people).every((p,i,a)=>!i||g.prBand5(a[i-1].amb)>=g.prBand5(p.amb)));
  g.S.people.forEach(p=>{const b=g.prBand5(p.amb);p.amb=[0,20,40,60,80][b]+((p.id*7)%20)});const s2=g.kadraSorted(g.S.people).map(p=>p.id);T(dk+': kolejność nie zdradza wartości w progu',s1.join()===s2.join())}
 const g=fresh('normal');g.S.ui.ksort='amb';T('kadra pokazuje sortowany parametr',strip(g.vKadra()).includes('Ambicja: '));g.S.ui.ksort='';T('bez sortu: zwykła kolejność',g.kadraSorted(g.S.people)[0].id===g.S.people[0].id)}
// 7. historia funkcji i kandydowania z rzeczywistych zdarzeń
{const g=fresh('easy');const S=g.S;S.ap=20;S.cap=60;const p=S.people[2];g.A.role(p.id,'rze');T('historia: funkcja w klubie',p.fh.some(h=>h.x==='funkcja w klubie: rzecznik'&&h.t===S.turn));
 g.A.promise(S.people[3].id);T('historia: obietnica',S.people[3].fh.some(h=>/obietnica/.test(h.x)));
 const r=S.pool.find(p=>g.mkAvail?g.mkAvail(p):true);g.A.recruit(r.id);T('historia: przystąpienie',r.fh.some(h=>/przystąpienie/.test(h.x))&&r.joinT===S.turn);
 const n0=p.fh.length;g.A.role(p.id,'rze');g.fhAdd(p,'funkcja w klubie: rzecznik');T('historia: bez duplikatów w półroczu',p.fh.length===n0+0||p.fh.filter(h=>h.x==='funkcja w klubie: rzecznik'&&h.t===S.turn).length===1);
 g.S.ui.prof=p.id;T('akta pokazują funkcję z gry',strip(g.vProf()).includes('funkcja w klubie: rzecznik'));T('akta pokazują funkcję sprzed gry',strip(g.vProf()).includes('2018'))}
{const g=fresh('easy');g.S.kom={};g.S.phase='kom';g.change('komT',{k:'rew',p:String(g.S.people[0].id)},{checked:true});g.act('komOk',{});T('historia: komisja na start',g.S.people[0].fh.some(h=>/Rewizyjna/.test(h.x)))}
// pełna kadencja botem: kandydowanie zapisane zgodnie z wynikiem
{process.env.KEEP=1;process.env.DIFF='normal';const B=require('./bot');const out=B.run('dobry',4242);const S=JSON.parse(out.state);
 const c=S.people.filter(p=>!p.gone&&p.ch&&p.ch.length);T('po wyborach są wpisy kandydowania',c.length>0,c.length);
 let cons=true;(S.elec&&S.elec.cv||[]).forEach(cv=>cv&&cv.named.forEach(x=>{const p=S.people.find(q=>q.id===x.id);const h=p&&p.ch.find(z=>!z.mayor);if(!h||h.won!==(x.el?1:0)||h.v!==x.v)cons=false}));T('wpisy zgodne z wynikiem wyborów',cons);
 const g=load(FILE,1);g.S=S;S.phase='play';S.ui.prof=c[0].id;T('akta: kandydowanie z gry',/miejsce na liście Wspólnego Miasta/.test(strip(g.vProf())));
 delete process.env.DIFF}
// 8. migracja starych zapisów
for(const v of HAS_OLD?[4,5]:[]){const o=load(OLD,31);o.newGame();o.S.phase='play';const old=JSON.parse(JSON.stringify(o.S));old.v=v;if(v===4){delete old.diff;delete old.hx;delete old.dq}
 old.people[1].a=7;old.people[1].loy=33;const snap=JSON.stringify(old.people.map(p=>[p.k,p.c,p.a,p.ds,p.loy,p.role,p.exp]));
 const g=load(FILE,1);T('zapis v'+v+' akceptowany',g.saveOk(old));g.migrate(old);
 T('v'+v+': cechy bez zmian',JSON.stringify(old.people.map(p=>[p.k,p.c,p.a,p.ds,p.loy,p.role,p.exp]))===snap);
 T('v'+v+': ambicja z dotychczasowej',old.people[1].amb===35);T('v'+v+': nowe parametry z profilu',old.people[0].hon===g.PROF['Anna Wrzosek'].v[1]);
 T('v'+v+': puste historie, struktury',old.people.every(p=>Array.isArray(p.fh)&&p.fh.length===0&&Array.isArray(p.ch)&&p.ch.length===0&&Array.isArray(p.traits)&&p.fac===null));
 T('v'+v+': rekruci z profilem',old.pool.every(p=>p.hon!=null));T('v'+v+' → v6',old.v===g.SAVE_V&&g.SAVE_V>=6);
 g.S=old;old.ui.prof=old.people[0].id;T('v'+v+': akta działają',strip(g.vProf()).includes('Dane osobowe'));
 const again=JSON.parse(JSON.stringify(old));g.migrate(again);T('v'+v+': migracja idempotentna',JSON.stringify(again.people)===JSON.stringify(old.people))}
// 9. zapis i odświeżenie: akta i sortowanie zostają, parametry się nie zmieniają
for(const dk of ['easy','normal','hard']){const g=fresh(dk,5);g.S.ui.prof=g.S.people[4].id;g.S.ui.ksort='hon';const st=JSON.stringify(g.S);const a=strip(g.vProf());
 const g2=load(FILE,12345);g2.S=g2.migrate(JSON.parse(st));T(dk+': po odświeżeniu te same akta',strip(g2.vProf())===a);T(dk+': sortowanie zapamiętane',g2.S.ui.ksort==='hon');T(dk+': poziom bez zmian',g2.S.diff===dk)}
// 10. łatwy i normalny: identyczna mechanika (te same wartości po newGame)
{const a=fresh('easy',8),b=fresh('normal',8);T('łatwy = normalny: postaci',JSON.stringify(a.S.people)===JSON.stringify(b.S.people))}
console.log('Testy 1.3/1: zaliczone '+ok+' · niezaliczone '+bad);process.exit(bad?1:0);
