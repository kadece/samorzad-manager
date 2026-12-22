/* Testy jednostkowe i funkcjonalne aktualizacji 1.2 (uruchamiane w Node na kodzie gry) */
const load=require('./load');const FILE=process.argv[2]||'../index.html';
let ok=0,bad=0;const T=(n,c,info)=>{if(c)ok++;else{bad++;console.log('BŁĄD:',n,info!==undefined?JSON.stringify(info):'')}};
const G=load(FILE,77);
function fresh(dk,seed){const g=load(FILE,seed||77);g.newGame();g.S.diff=dk;g.S.phase='play';g.S.kom={};return g}
const strip=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
// 8. progi lojalności
{const g=fresh('normal');const B=[[100,0],[90,0],[89,1],[75,1],[74,2],[60,2],[59,3],[45,3],[44,4],[30,4],[29,5],[15,5],[14,6],[0,6],[89.6,0],[14.4,6]];
 B.forEach(([v,b])=>T('loyBand '+v,g.loyBand(v)===b,[v,g.loyBand(v),b]));
 const p=g.S.people[0];p.loy=37;T('nazwa progu',g.loyName(37,{name:'Jan Kowal'})==='Niezadowolony');T('nazwa żeńska',g.loyName(37,{name:'Anna Wrzosek'})==='Niezadowolona');
 // obserwacje: co najmniej 4 warianty na próg, stabilne w półroczu
 const h=fresh('hard');const q=h.S.people[1];q.loy=20;const a=strip(h.formatLoyalty(q)),b=strip(h.formatLoyalty(q));T('obserwacja stabilna',a===b);
 q.loy=22;T('ten sam próg = ta sama obserwacja',strip(h.formatLoyalty(q))===a);q.loy=50;T('inny próg = inna obserwacja',strip(h.formatLoyalty(q))!==a);
 const seen=new Set();for(let t=1;t<=40;t++){h.S.turn=t;q.loy=20;seen.add(strip(h.formatLoyalty(q,{noTrend:1})))}T('min. 4 warianty obserwacji',seen.size>=4,seen.size);
 // trend z rzeczywistych zmian
 const e=fresh('normal');const r=e.S.people[2];e.S.turn=3;e.S.hx.loy[r.id]=[[2,60],[3,58]];r.loy=64;T('trend poprawia',e.loyTrend(r)[1]==='Poprawia się');r.loy=59;T('trend bez zmian',e.loyTrend(r)[1]==='Bez większych zmian');r.loy=53;T('trend pogarsza',e.loyTrend(r)[1]==='Pogarsza się');r.loy=40;T('trend gwałtownie',e.loyTrend(r)[1]==='Gwałtownie się pogarsza')}
// 9. progi relacji
{const g=fresh('normal');const B=[[100,0],[76,0],[75,1],[51,1],[50,2],[26,2],[25,3],[11,3],[10,4],[-10,4],[-11,5],[-25,5],[-26,6],[-50,6],[-51,7],[-75,7],[-76,8],[-100,8]];
 B.forEach(([v,b])=>T('relBand '+v,g.relBand(v)===b,[v,g.relBand(v),b]));
 T('relacje łatwy liczba',strip(fresh('easy').formatRelationship(-47,'party','RP')).trim()==='−47');T('relacje normalny opis',strip(g.formatRelationship(-47,'party','RP')).trim()==='Bardzo chłodne');
 const h=fresh('hard');const t=strip(h.formatRelationship(-47,'party','RP'));T('relacje trudny bez liczby',!/\d/.test(t)&&t.length>15,t);
 ['party:RP','media:kur','eli:dev','eli:gar','eli:szp','eli:kos'].forEach(x=>{const [k,i]=x.split(':');const s=new Set();for(let v=-100;v<=100;v+=5)s.add(strip(h.formatRelationship(v,k,i)));T('relacje trudny 9 opisów '+x,s.size===9,s.size)})}
// 10. prawdopodobieństwo
{const g=fresh('normal');const B=[[0,'Niemożliwe'],[.004,'Znikome szanse'],[.14,'Znikome szanse'],[.15,'Małe szanse'],[.29,'Małe szanse'],[.30,'Ryzykowne'],[.44,'Ryzykowne'],[.45,'Szanse wyrównane'],[.55,'Szanse wyrównane'],[.56,'Raczej się uda'],[.70,'Raczej się uda'],[.71,'Duże szanse'],[.85,'Duże szanse'],[.86,'Bardzo duże szanse'],[.996,'Bardzo duże szanse'],[1,'Pewne']];
 B.forEach(([p,w])=>T('prob '+p,g.formatProbability(p)===w,[p,g.formatProbability(p)]));
 const e=fresh('easy');T('prob łatwy %',e.formatProbability(.37)==='37%');T('prob łatwy 0',e.formatProbability(0)==='0%');T('prob łatwy 100',e.formatProbability(1)==='100%');T('prob łatwy 99.6 nie 100',e.formatProbability(.996)==='99%');
 const h=fresh('hard');T('prob trudny pewne',h.formatProbability(1)==='Pewne');T('prob trudny niemożliwe',h.formatProbability(0)==='Niemożliwe');T('prob trudny bez liczb',!/\d/.test(h.formatProbability(.5)))}
// 16. mnożniki: pewne/niemożliwe zostają, granice 0–100%, tylko na trudnym, brak podwójnego mnożenia
{const e=fresh('easy'),n=fresh('normal'),h=fresh('hard');
 T('pMod łatwy bez zmian',e.pMod(.4,'scandal')===.4&&e.pMod(.4,'nego')===.4);T('pMod normalny bez zmian',n.pMod(.4,'scandal')===.4);
 T('pMod trudny afera',Math.abs(h.pMod(.4,'scandal')-.46)<1e-9);T('pMod trudny negocjacje',Math.abs(h.pMod(.5,'nego')-.45)<1e-9);
 T('pMod pewne',h.pMod(1,'nego')===1&&h.pMod(1,'scandal')===1);T('pMod niemożliwe',h.pMod(0,'scandal')===0);T('pMod <100%',h.pMod(.95,'scandal')<1);T('pMod >0%',h.pMod(.001,'nego')>0);
 T('evMul afera tylko raz',h.evMul('journo')===1.15&&h.DIFF.hard.mod.scandal===1.15);T('evMul negatywne',h.evMul('flood')===1.15);T('evMul pozytywne',h.evMul('sparta')===.9);T('evMul łatwy',e.evMul('flood')===1);
 // 1.6: „przewrót" to rozmowy koalicyjne — chFlip to iloczyn szans partnerów (formuła w test-1.6-koalicja.js)
 h.S.rel.BO=20;h.S.rel.PL=10;h.S.cap=30;const cf=h.chFlip();T('przewrót trudny w (0,1]',cf>0&&cf<=1,[cf]);
 e.S.rel.BO=20;e.S.rel.PL=10;e.S.cap=30;const ce=e.chFlip();T('przewrót łatwy w (0,1]',ce>0&&ce<=1,[ce]);
 h.S.council.BO=0;h.S.council.PL=0;T('przewrót bez 16 głosów = 0',h.chFlip()===0,[h.chFlip()]);
 // błąd sondażowy: trudny ×1,25 dla pracowni, własne bez mnożnika (rozrzut wyników)
 const sd=(dk,id)=>{const g=fresh(dk,999);const v=[];for(let i=0;i<300;i++){const p=g.mkPoll(id);v.push(p.city.WM-p.real)}const m=v.reduce((a,b)=>a+b,0)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/v.length)};
 const r1=sd('hard','pow')/sd('easy','pow'),r2=sd('hard','own')/sd('easy','own');T('błąd sondażu trudny ~×1,25',r1>1.15&&r1<1.35,r1);T('własny sondaż bez mnożnika',Math.abs(r2-1)<1e-9,r2);
 // niespełnione oczekiwanie ×1,15
 const t=fresh('hard');const p=t.S.people[1];p.loy=60;p.exp={type:'stanowisko',due:1};p.pos=null;p.promise=0;p.a=5;t.S.pending=[];t.S.evQ=[];const L0=p.loy;t.endTurn();const dl=L0-p.loy;T('niespełnione oczekiwanie trudny',dl>=17.25-2-0.01-4&&dl<=17.25+2.01+4,dl)}
// 5–6. ta sama decyzja na wszystkich poziomach: różny opis, identyczne skutki
{const res={};for(const dk of ['easy','normal','hard']){const g=fresh(dk,4242);g.S.pending=[{id:'favor',ctx:{}}];const html=g.vEvent();const S0=JSON.stringify(Object.assign({},g.S,{diff:0}));g.act('evopt',{i:'0'});res[dk]={html:strip(html),fb:strip(g.vEvent()),st:JSON.stringify(Object.assign({},g.S,{diff:0,log:g.S.log.map(l=>l.txt)}))}}
 T('opis łatwy z liczbami',/Teczka \+8/.test(res.easy.html));T('opis normalny bez liczb ukrytych',!/Teczka \+8|Deweloper \+15/.test(res.normal.html)&&/Deweloper będzie wdzięczny/.test(res.normal.html),res.normal.html.slice(0,300));
 T('opis trudny narracja',/Grądzki dziękuje/.test(res.hard.html));T('koszt dokładny na normalnym',/kasa klubu \+50 tys\. zł/.test(res.normal.html));T('koszt dokładny na trudnym',/kasa klubu \+50 tys\. zł/.test(res.hard.html));
 T('skutki identyczne easy=normal',res.easy.st===res.normal.st);
 T('feedback łatwy liczby',/Lipki −3/.test(res.easy.fb)&&/Teczka \+8/.test(res.easy.fb),res.easy.fb.slice(-200));T('feedback normalny opis',/Lipki/.test(res.normal.fb)&&!/Lipki −3/.test(res.normal.fb),res.normal.fb.slice(-250));T('feedback trudny bez liczb ukrytych',!/−3|\+8|\+15/.test(res.hard.fb.replace(/kasa klubu \+50 tys\. zł/,'')),res.hard.fb.slice(-250));
 T('feedback: pieniądze dokładnie na każdym',[res.easy,res.normal,res.hard].every(r=>/kasa klubu \+50 tys\. zł/.test(r.fb)))}
// 11–13. doradcy
{const g=fresh('normal',31);const S=g.S;S.kom={inf:[]};const r=S.people.filter(p=>p.radny);S.people.forEach(p=>{p.k=8;p.c=8;p.out=0});
 S.pending=[{id:'parking',ctx:{}}];let A=g.getAdvisorOpinion('parking',{});T('doradca bez komisji, przeciętny',A.who&&A.tier===1,A);
 S.kom.inf=[r[1].id];A=g.getAdvisorOpinion('parking',{});T('komisja: wybrany radny z komisji',A.who&&A.who.id===r[1].id,A&&A.who&&A.who.name);T('komisja podnosi jakość porady',A.tier===2&&/komisji/.test(A.txt),A);
 S.people.forEach(p=>p.k=18);A=g.getAdvisorOpinion('parking',{});T('wysoka kompetencja = pełna porada',A.tier===4,A.tier);
 T('porada nie wymyśla skutków',['Stare Miasto','Lipki'].some(x=>A.txt.includes(x))||/media|kosztuje|radzie/.test(A.txt),A.txt);
 S.people.forEach(p=>{p.out=S.turn+2});A=g.getAdvisorOpinion('parking',{});T('brak doradcy',!A.who&&/Nikt z naszych ludzi nie zna wystarczająco dobrze tej sprawy/.test(A.txt));
 S.people.forEach(p=>{p.out=0;p.k=3});S.kom.inf=[];A=g.getAdvisorOpinion('parking',{});T('niekompetentni = brak porady',!A.who,A);
 // stabilność po odświeżeniu (deterministyczna)
 S.people.forEach(p=>p.k=12);const a1=g.getAdvisorOpinion('parking',{}).txt,a2=g.getAdvisorOpinion('parking',{}).txt;T('porada stabilna',a1===a2)}
// 14–15. sondaże
{const g=fresh('normal',55);g.S.turn=3;g.S.polls.push({t:3,id:'pow',city:{WM:.25,RP:.4,PL:.2,BO:.15},real:.2},{t:3,id:'kur',city:{WM:.13,RP:.45,PL:.27,BO:.15},real:.2});
 const sp=g.samePolls();T('dwa sondaże z półrocza',sp.length===2);g.S.view='pulpit';const H=strip(g.vPulpit());T('pulpit pokazuje zakres',/13–25%/.test(H),H.slice(0,500));T('pulpit nazwy pracowni',/Pracownia Opinii Wierzbin: 25%/.test(H)&&/Sonda Kuriera Wierzbińskiego: 13%/.test(H));T('komunikat o metodologii',/Badania przeprowadzono w tym samym półroczu/.test(H));
 const V=strip(g.vSondaze());T('sondaże: data, próba, ocena',/400 osób/.test(V)&&/ocena jakości/.test(g.vSondaze()),V.slice(0,300));T('historia pracowni',/Ta sama pracownia w kolejnych półroczach/.test(V));
 const h=fresh('hard',55);h.S.turn=3;h.S.polls.push({t:3,id:'pow',city:{WM:.25,RP:.4,PL:.2,BO:.15}});const VH=h.vSondaze();T('trudny: ograniczone oceny',/brak oceny|ocena jakości niedostępna/.test(VH));T('trudny: komentarz działacza',/Co mówią nasi ludzie o sondażach/.test(VH));
 T('prawdziwe poparcie nie w sondażach',!/real/.test(strip(VH)))}
// 17. konsekwencje odroczone: raz, w turze aktywacji, zapis
{const g=fresh('normal',66);const S=g.S;S.pending=[];S.evQ=[];const t0=S.d[4].trust;g.dqAdd({src:'test',at:S.turn+1,fx:{tr:[[4,-3]]},msg:'Test konsekwencji.',lbl:'test'});
 const q=S.dq[S.dq.length-1];T('kolejka: pola',q.id&&q.src&&q.t0===S.turn&&q.at===S.turn+1&&q.fx&&q.msg&&q.done===0);
 g.dqRun();T('nie przed czasem',q.done===0);S.turn++;const tA=S.d[4].trust;g.dqRun();T('naliczone w turze aktywacji',q.done===S.turn&&Math.abs(S.d[4].trust-(tA-3))<1e-9);const tB=S.d[4].trust;g.dqRun();g.dqRun();T('bez podwójnego naliczenia',S.d[4].trust===tB);
 const js=JSON.parse(JSON.stringify(S));T('kolejka w zapisie',js.dq.some(x=>x.id===q.id&&x.done))}
// 18–19. zapis i migracja
{const g=fresh('hard',88);const s=JSON.parse(JSON.stringify(g.S));T('poziom w zapisie',s.diff==='hard'&&s.v===g.SAVE_V);
 const old=JSON.parse(JSON.stringify(g.S));delete old.diff;delete old.hx;delete old.dq;old.v=4;old.delayed=[{t:3,d:2,tr:2,msg:'stare'}];const bud=old.budget,turn=old.turn;
 T('stary zapis akceptowany',g.saveOk(old));g.migrate(old);T('stary zapis = Samorządowiec',old.diff==='easy');T('puste struktury historii',old.hx&&old.hx.dec.length===0&&old.hx.from===turn);T('zasoby bez zmian',old.budget===bud&&old.turn===turn);T('stare odroczone przeniesione',old.dq.length===1&&old.dq[0].at===3&&old.delayed.length===0);
 for(const dk of ['easy','normal','hard']){const x=fresh(dk,5);const s2=JSON.parse(JSON.stringify(x.S));T('zapis/odczyt '+dk,g.saveOk(s2)&&s2.diff===dk)}}
// 20. odświeżenie w trakcie wydarzenia: ta sama treść, brak ponownego rozliczenia
{const g=fresh('normal',91);g.S.pending=[{id:'phone',ctx:{p:g.S.people[1].id}}];const a=g.vEvent(),b=g.vEvent();T('treść wydarzenia stabilna',a===b);
 g.act('evopt',{i:'2'});const st=JSON.stringify(g.S);g.act('evopt',{i:'0'});T('brak ponownego rozliczenia',JSON.stringify(g.S)===st);
 const re=JSON.parse(st);g.S=re;T('po odświeżeniu wynik ten sam',strip(g.vEvent())===strip(g.vEvent()))}
// 22. podsumowanie: tylko prawdziwe dane
{const g=fresh('normal',101);const F=g.secretFacts();T('podsumowanie działa na początku gry',Array.isArray(F));const p=g.S.people.find(p=>p.radny&&p.id!==0);g.S.hx.loy[p.id]=[[1,25],[2,22],[3,28]];g.S.hx.gift.push({t:3,id:p.id,what:'stanowisko w radzie nadzorczej',loy:28});g.S.turn=4;
 const F2=g.secretFacts().map(x=>x[1]).join(' ');T('najbliżej odejścia + co przekonało',F2.includes(p.name)&&/przekonało/.test(F2)&&/stanowisko w radzie nadzorczej/.test(F2),F2.slice(0,400));
 const h=fresh('normal',102);const F3=h.secretFacts().map(x=>x[1]).join(' ');T('bez danych brak zmyśleń',!/przekonało/.test(F3))}
// 7. ukryte parametry: zmiana wartości w obrębie progu nie zmienia ekranu (normalny i trudny)
for(const dk of ['normal','hard']){const mk=(L,R,M,E,Z,K)=>{const g=fresh(dk,123);const S=g.S;S.hx.loy={};S.people.forEach(p=>{p.loy=L;if(dk==='hard'){p.k=K;p.c=K;p.a=K;p.ds=K}});S.rel.RP=R;S.media.kur=M;S.elite.gar=E;S.teczka=Z;S.pending=[{id:'favor',ctx:{}},{id:'phone',ctx:{p:S.people[1].id}}];
  const out=[];for(const v of ['pulpit','teren','kadra','miasto','rada','komisje','media','sondaze','finanse','kampania','wladza']){S.view=v;g.render();out.push(v+':'+g.vPulpit.length)}
  const views={kadra:g.vKadra(),rada:g.vRada0(),media:g.vMedia(),sondaze:g.vSondaze(),pulpit:g.vPulpit(),event:g.vEvent()};return views};
 const A=mk(47,-24,-30,12,12,10),B=mk(57,-12,-45,24,22,13);
 for(const k in A)T('ukrycie '+dk+' '+k,A[k]===B[k],k);
 const ea=(()=>{const g=fresh('easy',123);g.S.people.forEach(p=>p.loy=47);return g.vKadra()})(),eb=(()=>{const g=fresh('easy',123);g.S.people.forEach(p=>p.loy=57);return g.vKadra()})();T('kontrola: łatwy pokazuje różnicę',ea!==eb)}
// dziennik: na normalnym i trudnym bez liczb ukrytych parametrów
{const g=fresh('normal');T('log normalny',g.fmtLog('Rozmowa z: Anna Wrzosek. Lojalność +7.')==='Rozmowa z: Anna Wrzosek. Lojalność rośnie.',g.fmtLog('Rozmowa z: Anna Wrzosek. Lojalność +7.'));T('log relacje',g.fmtLog('Rozmowy z klubem Blok Obywatelski. Relacje +12.')==='Rozmowy z klubem Blok Obywatelski. Relacje się wyraźnie poprawiają.');
 const h=fresh('hard');T('log trudny',h.fmtLog('Rozmowa z: Anna Wrzosek. Lojalność +7.')==='Rozmowa z: Anna Wrzosek.',h.fmtLog('Rozmowa z: Anna Wrzosek. Lojalność +7.'));T('log kapitał zostaje',/Kapitał \+2/.test(h.fmtLog('Konferencja prasowa. Cytują was wszystkie lokalne media. Kapitał +2.')));
 T('log łatwy bez zmian',fresh('easy').fmtLog('Lojalność +7.')==='Lojalność +7.')}
// pokrycie opisów: każda opcja ma ręczny opis (poza dynamicznymi zastępstwami)
{const g=fresh('normal');const S=g.S;let miss=[];for(const gov of [false,true])for(const garb of [null,'tak']){S.gov=gov;S.f.garb=garb;for(const [id,e] of Object.entries(g.EV))e.opts.forEach(o=>{if(o.kom)return;let t;try{t=typeof o.t==='function'?o.t(S,{c:[0,1]}):o.t}catch(x){return}if(/^Zastępstwo|^Nie ma nikogo|^Wskażcie/.test(t))return;if(!g.ED[id+'|'+t])miss.push(id+'|'+t)})}T('opisy dla wszystkich opcji',!miss.length,miss)}
console.log('Testy 1.2: zaliczone',ok,'· niezaliczone',bad);process.exit(bad?1:0);
