// Testy regresyjne zapisu/odczytu i poprawek fazy 1. Z katalogu testy: node test-zapis.js ../index.html
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';

// 1. save/load: pełny roundtrip przez localStorage
{const g=load(file,42);g.newGame();g.S.turn=5;g.S.budget=123456;
 assert.equal(g.save(),true);
 const raw=g.load();assert(raw,'load() po save() zwraca stan');
 assert.equal(raw.turn,5);assert.equal(raw.budget,123456);}

// 2. load(): fallback na kopię zapasową, gdy główny slot jest uszkodzony
{const g=load(file,42);g.newGame();g.S.turn=7;g.save();g.S.turn=8;g.save();
 g.__store['samorzad-l1']='{uszkodzony json';
 const raw=g.load();assert(raw,'load() sięga po kopię zapasową');
 assert.equal(raw.turn,7,'kopia zapasowa to poprzedni zapis');}

// 3. save(): błąd pamięci (limit/tryb prywatny) nie rzuca wyjątku i zwraca false
{const g=load(file,42);g.newGame();
 const orig=g.__ls.setItem;g.__ls.setItem=()=>{throw new Error('QuotaExceededError')};
 let res,threw=false;try{res=g.save()}catch(e){threw=true}
 assert(!threw,'save() nie rzuca przy błędzie zapisu');assert.equal(res,false);
 g.__ls.setItem=orig;}

// 4. act('cont'): poprawny zapis wczytuje się z migracją
{const g=load(file,42);g.newGame();g.S.turn=4;g.S.phase='play';g.save();
 g.newGame();assert.equal(g.S.turn,1);
 g.act('cont',{});
 assert.equal(g.S.turn,4,'cont wczytuje zapisany stan');}

// 5. act('cont'): zapis niezgodny z wersją nie crashuje i nie zostawia martwego stanu
{const g=load(file,42);g.newGame();g.save();
 g.__store['samorzad-l1']=JSON.stringify({v:99,people:[],d:[]});
 g.__store['samorzad-l1-bak']=null;delete g.__store['samorzad-l1-bak'];
 g.act('cont',{});
 assert.equal(g.S.turn,1,'po niezgodnym zapisie startuje nowa gra');
 assert.equal(g.S.phase,'intro');}

// 6. act('cont'): zapis v13 z uszkodzoną strukturą koalicji nie wysypuje migracji (guardy migrate17)
{const g=load(file,42);g.newGame();g.S.phase='play';g.S.turn=3;
 g.S.coal={st:'deal',parts:['BO'],t:2}; // brak give/terms/stab — stara wersja robocza 1.6
 g.save();g.newGame();
 g.act('cont',{});
 assert.equal(g.S.turn,3,'uszkodzona koalicja nie blokuje wczytu');}

// 7. loadState: odrzuca śmieci i nieobsługiwane wersje, przyjmuje poprawny zapis
{const g=load(file,42);g.newGame();
 assert.throws(()=>g.loadState({foo:1}),/to nie jest zapis gry/i);
 assert.throws(()=>g.loadState({v:99,people:[],d:[],polls:[],proj:[]}),/wersja zapisu/i);
 const good=JSON.parse(JSON.stringify(g.S));good.turn=6;
 g.loadState(good);
 assert.equal(g.S.turn,6,'loadState wczytuje poprawny stan');}

// 8. sparta: koszt funduszu jest jawny w opisie i blokuje opcję przy zbyt niskim funduszu
{const g=load(file,42);g.newGame();g.S.phase='play';g.S.gov=true;g.S.cityFund=5;
 const o=g.EV.sparta.opts[0];
 const h=typeof o.h==='function'?o.h(g.S,null):o.h;
 assert(h.includes('fundusz miasta'),'opis ujawnia koszt z funduszu: '+h);
 assert.equal(g.optNeed(o,{}),'brak pieniędzy w funduszu');
 g.S.cityFund=20;
 assert.equal(g.optNeed(o,{}),null,'przy wystarczającym funduszu opcja dostępna');
 g.S.gov=false;
 const h2=typeof o.h==='function'?o.h(g.S,null):o.h;
 assert(!h2.includes('fundusz miasta'),'w opozycji opis nie wspomina funduszu');}

// 9. recCost: pr=0 kosztuje 0, nie 10 (bug ||10)
{const g=load(file,42);
 assert.equal(g.recCost({pr:0}),0);
 assert.equal(g.recCost({pr:2}),7);
 assert.equal(g.recCost({pr:9}),10,'nieznany poziom → 10');}

console.log('OK · zapis/odczyt, kopia zapasowa, migracje, sparta, recCost');
