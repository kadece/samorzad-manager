/* Odpala wszystkie testy node'owe (test-*.js) ze zbiorczym raportem.
   Użycie: node testy/run-all.js [ścieżka do index.html]
   Kod wyjścia: 0 = wszystko przeszło, 1 = co najmniej jeden test nie przeszedł, 2 = błąd użycia. */
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');

const root=path.join(__dirname,'..');
const file=path.resolve(process.argv[2]||path.join(root,'index.html'));
if(!fs.existsSync(file)){console.error('Nie znaleziono pliku gry: '+file);process.exit(2)}

const tests=fs.readdirSync(__dirname).filter(f=>/^test-.*\.js$/.test(f)).sort();
if(!tests.length){console.error('Brak plików test-*.js w '+__dirname);process.exit(2)}

let bad=0;
for(const t of tests){
 const r=spawnSync(process.execPath,[path.join(__dirname,t),file],{cwd:__dirname,encoding:'utf8'});
 const out=((r.stdout||'')+(r.stderr||'')).trim();
 const last=out.split('\n').pop()||'';
 const ok=r.status===0;
 if(!ok)bad++;
 console.log((ok?'OK   ':'BŁĄD ')+t+(ok?'':' (exit '+r.status+')'));
 if(!ok&&last)console.log('     '+last.slice(0,300));
}
console.log('\n'+(tests.length-bad)+'/'+tests.length+' testów przeszło');
process.exit(bad?1:0);
