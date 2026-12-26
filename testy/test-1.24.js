// 1.24: potrzeby działaczy: etat u elit, potrzeba trwa do skutku, obietnica ją wstrzymuje, jedna kara, nowe potrzeby bez sprzeczności.
const assert=require('node:assert/strict'),load=require('./load'),file=process.argv[2]||'../index.html';
const game=(gov=false,seed=42)=>{const g=load(file,seed);g.newGame();Object.assign(g.S,{phase:'play',kom:{},pending:[],evQ:[],gov,council:{RP:13,BO:3,PL:9},turn:4,ap:20});
 g.S.elite.dev=g.S.elite.gar=g.S.elite.spa=40;g.S.people.forEach(p=>{p.loy=50;p.exp=null;p.a=5;p.tr=[]});return g};
const lis=g=>g.S.people.find(p=>p.name==='Paweł Lis');
const need=(g,p,type,x={})=>{p.exp={type,due:g.S.turn+1,from:g.S.turn,...x}};
const settle=(g,p)=>{const l=p.loy;g.settleExp(p);g.prmTurn();return p.loy-l};

/* Etat u elit spełnia potrzebę stanowiska, także w starym zapisie */
for(const k of ['dev','gar','spa']){const g=game(),p=lis(g);need(g,p,'stanowisko');assert(g.expText(p).includes('chce stanowiska'));
 g.A.syn(k,p.id);assert(!g.expText(p).includes('chce'),k);assert.equal(settle(g,p),10);assert.equal(p.exp,null)}
{const g=game(),p=lis(g);g.A.syn('dev',p.id);need(g,p,'stanowisko');g.S=g.migrate(JSON.parse(JSON.stringify(g.S)));assert(!g.expText(lis(g)).includes('chce'));assert.equal(settle(g,lis(g)),10)}

/* Potrzeba trwa do skutku */
{const g=game(),p=lis(g),s=g.S;need(g,p,'stanowisko');
 assert.equal(settle(g,p),0);s.turn++;assert.equal(settle(g,p),-15);assert.equal(s.f.unmet,1);
 for(let i=0;i<4;i++){s.turn++;assert.equal(settle(g,p),-2);assert.equal(p.exp.type,'stanowisko')}
 assert.equal(s.f.unmet,1);assert(g.expText(p).includes('wciąż się upomina'));g.vPulpit();
 g.A.assign('mpk',String(p.id));assert.equal(settle(g,p),5);assert.equal(p.exp,null);assert(p.expCd>s.turn)}
{const g=game(),p=lis(g);need(g,p,'uwaga');p.exp.late=1;g.A.talk(p.id);assert.equal(p.exp,null);assert.equal(settle(g,p),5);
 need(g,p,'uwaga');g.A.talk(p.id);assert.equal(settle(g,p),10)}

/* Obietnica stanowiska wstrzymuje potrzebę; premia dopiero za dotrzymanie, a złamanie nie opłaca się bardziej niż brak reakcji */
{const g=game(true),p=lis(g),s=g.S;need(g,p,'stanowisko');g.A.promise(p.id);assert.equal(p.loy,65);assert(g.expText(p).includes('obietnica stanowiska'));
 assert.equal(settle(g,p),0);s.turn++;assert.equal(settle(g,p),0);assert(p.exp);
 g.A.assign('mpk',String(p.id));assert.equal(settle(g,p),10);assert.equal(s.prm[0].st,'kept')}
{const g=game(true),p=lis(g),s=g.S;need(g,p,'stanowisko');g.A.promise(p.id);s.turn+=2;
 assert.equal(settle(g,p),-30);assert.equal(p.loy,35);assert.equal(s.f.unmet,1);assert.equal(p.exp.late,1);
 s.turn++;assert.equal(settle(g,p),-2)}
{const g=game(true),p=lis(g);g.A.promise(p.id);g.S.turn+=2;assert.equal(settle(g,p),-15,'bez potrzeby kara jak dotąd');assert.equal(p.exp,null)}

/* Obietnica funkcji: jedna kara */
{const g=game(),p=lis(g),s=g.S;need(g,p,'rola',{role:'rze'});p.loy=58;g.prmNew({tk:'p',to:p.id,kind:'funkcja',role:'rze',src:'gabinet',due:s.turn+1});
 assert(g.expText(p).includes('obietnica funkcji'));assert.equal(settle(g,p),0);s.turn++;assert.equal(settle(g,p),-23);assert.equal(s.f.unmet,1);assert.equal(p.exp.late,1)}
{const g=game(),p=lis(g);need(g,p,'rola',{role:'rze'});g.prmNew({tk:'p',to:p.id,kind:'funkcja',role:'ska',src:'gabinet',due:g.S.turn+1});assert(g.expText(p).includes('chce być'),'obietnica innej funkcji nie wstrzymuje potrzeby')}

/* Nowe potrzeby: nic, co ta osoba już ma; zawsze ta sama funkcja; dwie osoby nie chcą naraz tej samej */
{const g=game(true),s=g.S,p=lis(g),q=s.people[2];g.A.syn('dev',p.id);p.wantRole='rze';q.wantRole='ska';need(g,q,'rola',{role:'ska'});
 const seen=new Set();for(let i=0;i<300;i++){const e=g.newExp(p);seen.add(e.type);assert.notEqual(e.type,'stanowisko');if(e.type==='rola')assert.equal(e.role,'rze')}
 assert(seen.has('rola')&&seen.has('uwaga')&&seen.has('jedynka'));
 g.A.role(p.id,'rze');p.jed=1;for(let i=0;i<100;i++)assert.equal(g.newExp(p).type,'uwaga');
 g.A.role(p.id,'');p.wantRole='ska';for(let i=0;i<100;i++)assert.equal(g.newExp(p).type,'uwaga','skarbnikiem chce już być ktoś inny')}

{const g=game(),p=lis(g);need(g,p,'rola',{role:'ska'});g.A.role(p.id,'ska');settle(g,p);assert.equal(p.wantRole,'ska','po spełnieniu pamięta, czego chciał')}

/* Przerwa po spełnieniu */
{const g=game(),p=lis(g),s=g.S;p.a=20;need(g,p,'uwaga');g.A.talk(p.id);settle(g,p);const cd=p.expCd;assert(cd-s.turn>=2&&cd-s.turn<=3);
 for(let i=0;i<50;i++){g.settleExp(p);assert.equal(p.exp,null)}s.turn=cd;let n=0;while(!p.exp&&n++<200)g.settleExp(p);assert(p.exp)}

/* Między kadencjami */
{const g=game(),p=lis(g);need(g,p,'jedynka',{d:1});assert.equal(g.carryExp(p),null);need(g,p,'stanowisko');g.S.turn=11;assert.equal(g.carryExp(p).due,12)}
console.log('OK test-1.24: potrzeby działaczy');
