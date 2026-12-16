/* Z katalogu testy: node test-1.4-gabinet.js ../index.html
   1.4 cz. 2: Gabinet — wiadomości bez losowań, odpowiedzi, wspólny rejestr obietnic (klub, media, elita, mieszkańcy, działacz), rozliczenie, zapis v11. */
const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'../index.html';
const game=(seed=42)=>{const g=load(file,seed);g.newGame();Object.assign(g.S,{phase:'play',kom:{},pending:[],evQ:[],turn:2});g.S.people.forEach(p=>{p.loy=50;p.exp=null});return g};
const reload=g=>{g.S=g.migrate(JSON.parse(JSON.stringify(g.S)));return g.S};
const ask=(g,id,c)=>{const s=g.S;s.msgs.push({n:s.msgs.length+1,id,c,t:s.turn,due:s.turn,st:'new'});return s.msgs.length};
const open=s=>s.prm.filter(x=>x.st==='open');

/* Wiadomości nie zużywają losowań i są takie same przy tym samym stanie */
{const a=game(1),b=game(99);let n=0;const mr=Math.random;
 a.msgGen();b.msgGen();
 assert.equal(a.S.msgs.map(m=>m.id).join(),b.S.msgs.map(m=>m.id).join(),'ten sam stan, te same wiadomości niezależnie od ziarna');
 assert(a.S.msgs.length>=1&&a.S.msgs.length<=a.BAL.msg.perTurn);
 const c=game(5);const before=JSON.stringify(c.S.f);c.msgGen();c.msgGen();assert.equal(c.S.msgs.length,a.S.msgs.length,'druga generacja w tej samej turze nic nie dodaje');
}
/* Klub: obietnica głosów spełniona przysługą w Radzie */
{const g=game(),s=g.S;const n=ask(g,'klub',{k:'BO',topic:'test'});const r0=s.rel.BO;
 g.act('msg',{n,i:0});assert.equal(s.rel.BO,r0+4);assert.equal(open(s).length,1);assert.equal(open(s)[0].tk,'party');
 g.act('msg',{n,i:0});assert.equal(s.rel.BO,r0+4,'druga odpowiedź nic nie zmienia');
 const t=reload(g);g.A.cfavor('BO');assert.equal(t.prm[0].st,'kept');
 t.ui.prof=null;delete t.ui.prof;assert(g.vGabinet().includes('dotrzymana'));
}
/* Media: obietnica wywiadu złamana z końcem półrocza */
{const g=game(),s=g.S;const n=ask(g,'media',{m:'por'});g.act('msg',{n,i:0});const m0=s.media.por;
 g.prmTurn();assert.equal(s.prm[0].st,'broken');assert.equal(s.media.por,m0+g.BAL.prm.brk.media);
 g.prmTurn();assert.equal(s.media.por,m0+g.BAL.prm.brk.media,'kara raz');
}
/* Publiczna obietnica mieszkańcom: spełniona przyjętą uchwałą albo złamana z karą wizerunku */
{const g=game(),s=g.S;const n=ask(g,'osiedle',{d:3});g.act('msg',{n,i:0});const x=open(s)[0];
 assert.equal(x.pub,1);assert.equal(x.d,3);assert.equal(x.due,s.turn+1);
 const im=s.image;s.turn=x.due;g.prmTurn();assert.equal(x.st,'broken');assert(s.image<im,'wizerunek spada po złamaniu publicznej obietnicy');
}
{const g=game(),s=g.S;Object.assign(s,{gov:true,cityFund:50});const n=ask(g,'koalicja',{k:'PL',d:2});g.act('msg',{n,i:0});
 g.A.invest('plac',2);assert.equal(s.prm[0].st,'kept','inwestycja w tej dzielnicy spełnia obietnicę koalicjantowi');
}
/* Elita i działacz */
{const g=game(),s=g.S;const n=ask(g,'deweloper',{e:'dev',about:'łąki w Lipkach'});const tz=s.teczka;g.act('msg',{n,i:0});assert.equal(s.teczka,tz+2);
 g.A.elite('dev');assert.equal(s.prm[0].st,'kept');
 const p=s.people[3];p.role=null;const n2=ask(g,'rola',{p:p.id,role:'rze'});g.act('msg',{n:n2,i:0});
 g.A.role(p.id,'rze');assert.equal(s.prm[1].st,'kept');
 const q=s.people[4];const n3=ask(g,'rola',{p:q.id,role:'ska'});g.act('msg',{n:n3,i:0});g.A.fire(q.id);g.prmTurn();assert.equal(s.prm[2].st,'void','odejście adresata');
}
/* Przypomnienie: przesunięcie terminu stanowiska tylko raz */
{const g=game(),s=g.S;s.gov=true;const p=s.people[2];g.A.promise(p.id);const x=open(s)[0];s.turn=x.due;
 g.msgGen();const m=s.msgs.find(m=>m.id==='przypomnienie');assert(m,'przypomnienie w ostatnim półroczu');
 g.act('msg',{n:m.n,i:0});assert.equal(x.due,s.turn+1);assert.equal(x.ext,1);
 s.msgCd={};s.turn=x.due;s.msgs=[];g.msgGen();assert(!s.msgs.some(m=>m.id==='przypomnienie'),'drugiego przesunięcia nie ma');
}
/* Bez odpowiedzi: wiadomość przepada z drobną urazą */
{const g=game(),s=g.S;const n=ask(g,'media',{m:'tv'});const m0=s.media.tv;g.msgTurn();assert.equal(s.msgs[n-1].st,'late');assert.equal(s.media.tv,m0-2);
 g.act('msg',{n,i:0});assert.equal(s.prm.length,0,'po terminie nie można odpowiedzieć');
}
/* Widok, licznik na zakładce, Pulpit */
{const g=game(),s=g.S;ask(g,'klub',{k:'PL',topic:'test'});s.view='gabinet';
 const h=g.vGabinet();assert(h.includes('Prośba o głosy')&&h.includes('Rejestr obietnic'));
 assert(g.vPulpit().includes('na odpowiedź'));
}
/* Łatwy i normalny: ta sama mechanika, inne podpowiedzi */
{const r=['easy','normal'].map(d=>{const g=game();g.S.diff=d;const n=ask(g,'klub',{k:'BO',topic:'t'});const h=g.vGabinet();g.act('msg',{n,i:1});return{h,st:JSON.stringify([g.S.rel,g.S.image,g.S.prm])}});
 assert.equal(r[0].st,r[1].st);assert(r[0].h.includes('+6')&&!r[1].h.includes('+6'));
}
/* Zapis v10 bez Gabinetu */
{const g=game(),s=g.S;delete s.msgs;delete s.msgCd;s.v=10;assert(g.saveOk(s));const t=g.migrate(s);assert.equal(t.v,g.SAVE_V);assert(Array.isArray(t.msgs));g.S=t;g.msgGen();assert(t.msgs.length>=1)}
console.log('OK · Gabinet: wiadomości bez losowań, odpowiedzi, rejestr dla klubów, mediów, elit i mieszkańców, rozliczenie, zapis v11');
