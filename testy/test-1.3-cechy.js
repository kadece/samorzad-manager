/* Testy aktualizacji 1.3, część 2/5: cechy osobowości. Każda cecha: ta sama gra (to samo ziarno) z cechą i bez niej. */
const load=require('./load');const FILE=process.argv[2]||'../index.html';
let ok=0,bad=0;const T=(n,c,info)=>{if(c)ok++;else{bad++;console.log('BŁĄD:',n,info!==undefined?JSON.stringify(info):'')}};
const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6)*Math.max(1,Math.abs(b));
const strip=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
/* gra bez żadnych cech, potem cecha tylko u wskazanej osoby */
function game(seed,dk){const g=load(FILE,seed||7);g.newGame();g.S.diff=dk||'easy';g.S.phase='play';g.S.kom={};g.S.pending=[];g.S.ap=30;g.S.cap=60;g.S.budget=500000;g.S.people.forEach(p=>p.traits=[]);return g}
function pair(seed,idx,tr,fn,dk){const a=game(seed,dk),b=game(seed,dk);if(tr)b.S.people[idx].traits=[].concat(tr);return[fn(a,a.S.people[idx]),fn(b,b.S.people[idx])]}
// --- katalog
{const g=game();const K=Object.keys(g.TRAITS);T('25 cech',K.length===25,K.length);
 K.forEach(k=>{const t=g.TRAITS[k];T(k+' ma nazwę, opis, efekt i opis efektu',['n','d','e','q'].every(f=>typeof t[f]==='string'&&t[f].length>=3))});
 T('opisy humorystyczne unikalne',new Set(K.map(k=>g.TRAITS[k].d)).size===25);
 const P=g.PTRAITS;T('22 postaci mają cechy',Object.keys(P).length===22&&Object.keys(P).every(k=>g.PROF[k]));
 const used=new Set();Object.entries(P).forEach(([k,ts])=>{T(k+': 2–3 cechy',ts.length>=2&&ts.length<=3);T(k+': znane cechy',ts.every(t=>g.TRAITS[t]));T(k+': bez powtórzeń',new Set(ts).size===ts.length);
  g.TRX.forEach(([x,y])=>T(k+': bez sprzeczności '+x+'/'+y,!(ts.includes(x)&&ts.includes(y))));ts.forEach(t=>used.add(t))});
 T('każda cecha przypisana komuś',used.size===25,[...K].filter(k=>!used.has(k)));
 // formy żeńskie i męskie
 let br=0;K.forEach(k=>['Anna Wrzosek','Tomasz Kęsik'].forEach(n=>{const t=g.TRAITS[k];[t.n,t.d,t.e,t.q].forEach(x=>{if(/[\[\]|]/.test(g.gt({name:n},x)))br++})}));T('formy rodzajowe rozwinięte',br===0,br);
 T('forma żeńska nazwy',g.gt({name:'Anna Wrzosek'},g.TRAITS.spol.n)==='Społeczniczka'&&g.gt({name:'Paweł Lis'},g.TRAITS.wyga.n)==='Stary wyga')}
// --- stabilność przypisania
{const a=load(FILE,1),b=load(FILE,999);a.newGame();b.newGame();
 a.S.people.forEach(p=>{const q=b.S.people.find(x=>x.name===p.name);T('stałe cechy '+p.name,p.traits.join()===q.traits.join()&&p.traits.length>=2)});
 a.S.pool.forEach(p=>{const q=b.S.pool.find(x=>x.pk===p.pk);T('stałe cechy rekruta '+p.pk,q&&p.traits.join()===q.traits.join()&&p.traits.length>=2)});
 const gw=a.mkPerson(['Marcin Gaweł',46,'nauczyciel WF, trener młodzików',2,1,2,11,13,14,11,50],201);T('Gaweł: cechy z wydarzenia',gw.traits.join()==='oport,chamb');
 // migracja: zapis v6 (pusta lista cech) i v5 (bez cech)
 for(const v of [5,6]){const s=JSON.parse(JSON.stringify(a.S));s.v=v;s.people.forEach(p=>{if(v===5)delete p.traits;else p.traits=[]});s.pool.forEach(p=>{if(v===5)delete p.traits;else p.traits=[]});const snap=JSON.stringify(s.people.map(p=>[p.k,p.c,p.a,p.ds,p.loy,p.amb]));
  T('zapis v'+v+' akceptowany',a.saveOk(s));a.migrate(s);T('v'+v+': cechy przypisane',s.people.every(p=>p.traits.length>=2)&&s.pool.every(p=>p.traits.length>=2));T('v'+v+': reszta bez zmian',JSON.stringify(s.people.map(p=>[p.k,p.c,p.a,p.ds,p.loy,p.amb]))===snap);T('v'+v+' → bieżąca wersja',s.v===a.SAVE_V&&s.v>=7)}
 const s=JSON.parse(JSON.stringify(a.S));s.people[0].traits=['wyga'];a.migrate(s);T('migracja nie nadpisuje istniejących cech',s.people[0].traits.join()==='wyga')}
// --- efekty, każda cecha
const P=1; // Tomasz Kęsik, Garbarnia (3)
// medialne zwierzę: konferencja (wizerunek) i wywiad (relacje z mediami)
{let n=0;for(let sd=1;sd<40&&n<3;sd++){const r=pair(sd,P,'media',(g,p)=>{g.S.image=0;g.A.role(p.id,'rze');const i0=g.S.image;g.A.conf();return g.S.image-i0});if(r[0]>0&&r[1]>0){n++;T('media: konferencja ×1,25 (ziarno '+sd+')',near(r[1]/r[0],1.25,1e-6),r)}}
 const r=pair(3,P,'media',(g,p)=>{g.A.role(p.id,'rze');const m0=g.S.media.kur;g.A.interview('kur');return g.S.media.kur-m0});T('media: wywiad relacje 12 → 15',r[0]===12&&r[1]===15,r)}
// celebryta: zasięg ×1,2, transmisja, wpadki częstsze
{let n=0;for(let sd=1;sd<40&&n<2;sd++){const r=pair(sd,P,'celeb',(g,p)=>{g.S.image=0;g.A.role(p.id,'rze');const i0=g.S.image;g.A.conf();return g.S.image-i0});if(r[0]>0&&r[1]>0){n++;T('celebryta: konferencja ×1,2',near(r[1]/r[0],1.2,1e-6),r)}}
 const g=game();const p=g.S.people[P];p.traits=['celeb'];T('celebryta: transmisja dodatnia ×1,5',near(g.liveG(p,2),3));T('celebryta: transmisja ujemna ×1,5',near(g.liveG(p,-2),-3));
 const cnt=tr=>{const g=load(FILE,4242);g.newGame();g.S.phase='play';g.S.pending=[];g.S.people.forEach(x=>x.traits=[]);const p=g.S.people[P];if(tr)p.traits=[tr];g.A.role(p.id,'rze');let w=0;for(let i=0;i<3000;i++){g.S.ap=5;p.enT=null;p.ref=false;const l0=g.S.log.length;g.A.conf();if(g.S.log[0]&&/wpadką/.test(g.S.log[0].txt))w++}return w/3000};
 const w0=cnt(null),w1=cnt('celeb');T('celebryta: wpadki o ok. 8 pkt proc. częściej',w1-w0>.05&&w1-w0<.11,[w0,w1])}
// lokalny baron: spotkanie w swojej dzielnicy ×1,3, w innej bez zmian
{const r=pair(5,P,'baron',(g,p)=>{g.S.d[3].trust=20;g.A.meet(3,p.id);return g.S.d[3].trust-20});T('baron: spotkanie w swojej dzielnicy ×1,3',near(r[1]/r[0],1.3,1e-6),r);
 const r2=pair(5,P,'baron',(g,p)=>{g.S.d[1].trust=20;g.A.meet(1,p.id);return g.S.d[1].trust-20});T('baron: w innej dzielnicy bez zmian',near(r2[1],r2[0]),r2);
 const r3=pair(5,P,'baron',(g,p)=>{g.S.d[3].trust=20;g.A.clean(3,p.id);return g.S.d[3].trust-20});T('baron: sprzątanie w swojej dzielnicy ×1,3',near(r3[1]/r3[0],1.3,1e-6),r3)}
// społecznik: spotkania ×1,2; nepotyzm −5
{const r=pair(5,P,'spol',(g,p)=>{g.S.d[1].trust=20;g.A.meet(1,p.id);return g.S.d[1].trust-20});T('społecznik: spotkanie ×1,2',near(r[1]/r[0],1.2,1e-6),r);
 const r2=pair(5,P,'spol',(g,p)=>{g.S.d[1].trust=20;g.A.townhall(1,p.id);return g.S.d[1].trust-20});T('społecznik: spotkanie otwarte ×1,2',near(r2[1]/r2[0],1.2,1e-6),r2);
 const r3=pair(5,P,'spol',(g,p)=>{g.S.d[1].trust=20;g.A.clean(1,p.id);return g.S.d[1].trust-20});T('społecznik: sprzątanie bez zmian',near(r3[1],r3[0]),r3);
 const r4=pair(5,P,'spol',(g,p)=>{p.loy=60;g.S.elite.dev=50;const q=g.S.people[4];g.A.syn('dev',q.id);return p.loy});T('społecznik: synekura dla kogoś: lojalność −5',near(r4[0]-r4[1],5),r4)}
// ulubieniec seniorów
{const r=pair(5,P,'senior',(g,p)=>{g.S.d[0].trust=20;g.A.meet(0,p.id);return g.S.d[0].trust-20});T('senior: Stare Miasto ×1,2',near(r[1]/r[0],1.2,1e-6),r);
 const r2=pair(5,P,'senior',(g,p)=>{g.S.d[1].trust=20;g.A.meet(1,p.id);return g.S.d[1].trust-20});T('senior: Osiedle Słoneczne bez zmian',near(r2[1],r2[0]),r2)}
// zielony aktywista
{const r=pair(5,P,'green',(g,p)=>{g.S.d[1].trust=20;g.A.flowers(1,p.id);return g.S.d[1].trust-20});T('zielony: kwiaty ×1,3',near(r[1]/r[0],1.3,1e-6),r);
 const r2=pair(5,P,'green',(g,p)=>{g.S.d[1].trust=20;g.A.meet(1,p.id);return g.S.d[1].trust-20});T('zielony: spotkanie bez zmian',near(r2[1],r2[0]),r2)}
// chorobliwie ambitny: niespełnione oczekiwanie funkcji
for(const dk of ['easy','hard']){const r=pair(9,P,'chamb',(g,p)=>{g.S.people.forEach(x=>x.exp=null);p.loy=70;p.a=10;p.role=null;p.exp={type:'rola',role:'rze',due:g.S.turn};g.endTurn();return p.loy},dk);const m=dk==='hard'?1.15:1;T('ambitny ('+dk+'): pominięcie ×2',near(r[0]-r[1],15*m,1e-3),r)}
// beton partyjny
{const g=game();const p=g.S.people[0];p.traits=['beton'];T('beton: ryzyko ×0,5',g.leaveM(p)===.5);p.loy=25;p.radny=true;T('beton: przy lojalności 25 nie jest kuszony',!g.EV.defect.ctx()||g.EV.defect.ctx().p!==p.id);p.traits=[];T('bez cechy: jest kuszony',g.EV.defect.ctx()&&g.EV.defect.ctx().p===p.id)}
// człowiek dewelopera
{const r=pair(3,P,'devm',(g,p)=>{g.S.elite.dev=0;g.A.elite('dev');return g.S.elite.dev});T('deweloper: spotkanie z biznesem 10 → 15',r[0]===10&&r[1]===15,r);
 const r2=pair(3,P,'devm',(g,p)=>{g.S.elite.dev=0;g.S.teczka=10;g.traitTurn(p);return[g.S.elite.dev,g.S.teczka]});T('deweloper: co półrocze relacje +1, Teczka +0,5',r2[1][0]===1&&near(r2[1][1],10.5)&&r2[0][0]===0,r2)}
// przebiegły intrygant
{const r=pair(3,P,'intr',(g,p)=>{p.inf=40;g.traitTurn(p);return p.inf});T('intrygant: wpływy +3 co półrocze',r[1]-r[0]===3,r);
 const r2=pair(3,P,'intr',(g,p)=>{p.inf=40;g.A.role(p.id,'prz');g.S.rel.BO=0;g.A.club('BO');return g.S.rel.BO});T('intrygant: rozmowy z klubem +1',r2[1]-r2[0]===1,r2)}
// stary wyga i konfliktowy: negocjacje
{const r=pair(3,P,'wyga',(g,p)=>{p.inf=40;g.A.role(p.id,'prz');g.S.rel.BO=0;g.A.club('BO');return g.S.rel.BO});T('wyga: rozmowy ×1,15',r[1]>=r[0]&&r[1]===Math.max(2,Math.round(r[0]*1.15)),r);
 const r2=pair(3,P,'konfl',(g,p)=>{p.inf=40;g.A.role(p.id,'prz');g.S.rel.BO=0;g.A.club('BO');return g.S.rel.BO});T('konfliktowy: rozmowy ×0,8',r2[1]<=r2[0]&&r2[1]===Math.max(2,Math.round(r2[0]*.8)),r2);
 const f=pair(3,P,'wyga',(g,p)=>{g.A.role(p.id,'prz');g.S.rel.BO=10;g.S.rel.PL=10;g.S.cap=30;g.cStart();return g.cChance('BO')});T('wyga: szansa na zgodę BO ×1,15',near(f[1]/f[0],1.15,1e-6),f);
 const f2=pair(3,P,'konfl',(g,p)=>{g.A.role(p.id,'prz');g.S.rel.BO=10;g.S.rel.PL=10;g.S.cap=30;g.cStart();return g.cChance('BO')});T('konfliktowy: szansa na zgodę BO ×0,8',near(f2[1]/f2[0],.8,1e-6),f2)}
// ideowiec
{const r=pair(3,P,'ideo',(g,p)=>{p.loy=60;g.A.cfavor('PL');return p.loy});T('ideowiec: przysługa dla innego klubu −4',near(r[0]-r[1],4),r);
 let done=0;for(let sd=1;sd<60&&!done;sd++){const r2=pair(sd,P,'ideo',(g,p)=>{p.loy=60;g.S.rel.PL=60;g.S.rel.BO=60;const q=g.S.people[0];const L=g.S.log.length;g.A.bill(1,q.id);return[p.loy,/przechodzi/.test(JSON.stringify(g.S.log[0]))]});if(r2[1][1]){done=1;T('ideowiec: przyjęta uchwała +3',near(r2[1][0]-r2[0][0],3),r2)}}T('ideowiec: znaleziono przyjętą uchwałę',done)}
// karierowicz
{const r=pair(3,P,'karier',(g,p)=>{p.loy=40;g.A.role(p.id,'ska');return p.loy});T('karierowicz: funkcja ×2 (8 → 16)',r[0]===48&&r[1]===56,r);
 const r2=pair(3,P,'karier',(g,p)=>{g.S.gov=true;p.loy=20;const P_=g.POSITIONS[0];g.A.assign(P_.id,String(p.id));return[p.loy-20,P_.loy]});T('karierowicz: stanowisko ×2',r2[0][0]===r2[0][1]&&r2[1][0]===2*r2[0][1],r2)}
// wieczny malkontent
{const g=game();const p=g.S.people[P];p.loy=60;p.idle=1;g.idleHit(p);T('bez cechy: pół roku bez zadań nic',p.loy===60);p.idle=2;g.idleHit(p);T('bez cechy: rok bez zadań −4',p.loy===56);
 p.traits=['malk'];p.loy=60;p.idle=1;g.idleHit(p);T('malkontent: pół roku bez zadań −8',p.loy===52)}
// przyjaciel przedsiębiorców
{const r=pair(3,P,'bizf',(g,p)=>{const b=g.S.budget;g.A.dues();return g.S.budget-b});T('przedsiębiorcy: zbiórka ×1,2',near(r[1]/r[0],1.2,1e-3),r)}
// człowiek proboszcza
{const r=pair(3,P,'church',(g,p)=>{g.S.elite.kos=0;g.A.elite('kos');g.traitTurn(p);return g.S.elite.kos});T('proboszcz: spotkanie 10 → 15 i +1 co półrocze',r[0]===10&&r[1]===16,r)}
// partyjny skarbnik
{const r=pair(3,P,'skarb',(g,p)=>{const b=g.S.budget;g.A.nbpic(1,p.id);return b-g.S.budget});T('skarbnik: piknik 8000 → 7200',r[0]===8000&&r[1]===7200,r);
 const r2=pair(3,P,'skarb',(g,p)=>{const b=g.S.budget;g.A.flowers(1,p.id);return b-g.S.budget});T('skarbnik: kwiaty 3000 → 2700',r2[0]===3000&&r2[1]===2700,r2)}
// mistrz wystąpień
{const r=pair(3,P,'orator',(g,p)=>{g.S.turn=9;g.S.image=0;g.S.media={kur:0,por:0,tv:0};g.A.debate();return g.S.image});T('mistrz: debata +2 (przed modyfikatorem mediów)',r[1]-r[0]>1.9,r);
 const r2=pair(3,P,'orator',(g,p)=>{g.S.turn=9;g.A.role(p.id,'sza');const c=g.S.d[1].camp;g.A.camp(1);return g.S.d[1].camp-c});T('mistrz: kampania ×1,15 jako szef sztabu',near(r2[1]/r2[0],1.15,1e-6),r2)}
// urzędnicza dusza
{const g=game();const p=g.S.people[P];p.radny=true;g.S.kom={bud:[p.id],inf:[p.id]};T('bez cechy: 2 komisje = 1 energia',g.emax(p)===1);p.traits=['urzed'];T('urzędnicza dusza: 2 komisje = 2 energii',g.emax(p)===2);
 const r=pair(3,P,'urzed',(g,p)=>{g.S.cap=20;p.radny=true;g.S.kom={bud:[p.id]};const o=g.EV.budget.opts.find(o=>o.kom==='bud');const c=g.S.cap;o.r();return g.S.cap-c});T('urzędnicza dusza: sprawa na komisji kapitał +1',r[1]-r[0]===1,r)}
// lojalny przyjaciel
{const g=game();const p=g.S.people[P];p.loy=50;p.traits=['loyal'];g.loy(p,-10);T('lojalny: spadek ×0,6',near(p.loy,44));g.loy(p,10);T('lojalny: wzrost bez zmian',near(p.loy,54))}
// oportunista
{const g=game();const p=g.S.people[P];p.traits=['oport'];g.S.polls=[{t:1,id:'kur',city:{WM:.18}},{t:2,id:'kur',city:{WM:.20}}];p.loy=50;g.traitTurn(p);T('oportunista: sondaż +2 pkt → lojalność +3',near(p.loy,53),p.loy);
 g.S.polls.push({t:3,id:'kur',city:{WM:.10}});p.loy=50;g.traitTurn(p);T('oportunista: spadek ograniczony do −6',near(p.loy,44),p.loy);p.traits=[];p.loy=50;g.traitTurn(p);T('bez cechy: sondaże bez wpływu',p.loy===50)}
// pracoholik, leń
{const g=game();const p=g.S.people[P];T('energia bazowa 2',g.emax(p)===2);p.traits=['work'];T('pracoholik: 3',g.emax(p)===3);p.traits=['lazy'];T('leń: 1',g.emax(p)===1);p.radny=true;g.S.kom={bud:[p.id],inf:[p.id],zdr:[p.id]};T('leń z 3 komisjami: 0, nie mniej',g.emax(p)===0);
 g.S.kom={};p.traits=['work'];g.S.view='kadra';let e=null;try{g.vKadra();g.S.ui.prof=p.id;g.vProf()}catch(x){e=x.message}T('pracoholik: widoki bez błędu',!e,e);
 const g2=game();const q=g2.S.people[P];q.traits=['work'];let n=0;for(let i=0;i<3;i++){const ap=g2.S.ap;g2.A.meet(1,q.id);if(g2.S.ap<ap)n++}T('pracoholik: 3 spotkania w półroczu',n===3,n)}
// nieprzewidywalny
{let ref=0,tot=0;for(let sd=1;sd<=400;sd++){const g=game(sd);const p=g.S.people[P];p.traits=['unpred'];const ap=g.S.ap,e0=g.en(p);g.A.meet(1,p.id);tot++;if(g.S.ap===ap){ref++;if(ref===1){T('odmowa: PA zostają',g.S.ap===ap);T('odmowa: siły zostają',g.en(p)===e0);g.A.meet(1,p.id);T('odmowa: w tym półroczu nadal odmawia',g.S.ap===ap)}}}
 T('nieprzewidywalny: odmawia w ok. 20% półroczy',ref/tot>.14&&ref/tot<.26,ref/tot);
 const g=game(3);const p=g.S.people[P];const ap=g.S.ap;g.A.meet(1,p.id);T('bez cechy: nigdy nie odmawia',g.S.ap===ap-1)}
// prezentacja wg poziomu
for(const dk of ['easy','normal','hard']){const g=game(3,dk);const p=g.S.people[0];p.traits=['spol','orator','work'];g.S.ui.prof=p.id;const t=strip(g.vProf());
 T(dk+': akta mają sekcję cech',t.includes('Cechy osobowości')&&t.includes('Społeczniczka')&&t.includes(g.TRAITS.spol.d.slice(0,20)));
 T(dk+': efekt wg poziomu',dk==='easy'?t.includes('+20% skuteczności spotkań'):dk==='normal'?t.includes('Lepiej wypada na spotkaniach')&&!t.includes('+20%'):!t.includes('+20%')&&!t.includes('Lepiej wypada na spotkaniach'));
 const k=g.vKadra();T(dk+': kadra pokazuje cechy',k.includes('class="tchip"')&&strip(k).includes('Mistrzyni wystąpień'))}
// łatwy i normalny: ta sama mechanika z cechami
{const a=load(FILE,11),b=load(FILE,11);a.newGame();b.newGame();a.S.diff='easy';b.S.diff='normal';[a,b].forEach(g=>{g.S.phase='play';g.S.pending=[];g.A.meet(1,g.S.people[1].id);g.A.conf();g.endTurn()});T('łatwy = normalny po turze z cechami',JSON.stringify(a.S.people)===JSON.stringify(b.S.people)&&JSON.stringify(a.S.d)===JSON.stringify(b.S.d))}
console.log('Testy 1.3/2: zaliczone '+ok+' · niezaliczone '+bad);process.exit(bad?1:0);
