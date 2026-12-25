const load=require('./load');
const FILE=process.argv[2]||require('node:path').join(__dirname,'..','index.html'),N=+process.argv[3]||200,ONLY=process.argv[4];
const h=(G,o,c)=>{const v=typeof o.h==='function'?o.h(G.S,c):o.h;return v||''};
function evPolicy(G,style){const S=G.S,p=S.pending[0],E=G.EV[p.id];
 const ok=E.opts.map((o,i)=>i).filter(i=>!G.optNeed(E.opts[i],p.ctx));
 let pick=ok[0];
 if(style==='corrupt'){const c=ok.find(i=>/Teczka \+|udżet \+|synekur/.test(h(G,E.opts[i],p.ctx)));if(c!=null)pick=c}
 else if(style==='clean'){const c=ok.filter(i=>!/Teczka \+/.test(h(G,E.opts[i],p.ctx)));if(c.length)pick=c[0]}
 else if(style==='random'){pick=ok[Math.floor(G.__rand()*ok.length)]}
 if(pick==null)G.act('evskip',{});else G.act('evopt',{i:pick});G.act('evok',{})}
const people=G=>G.S.people.filter(p=>!p.gone);
const avail=(G,p)=>!(p.out>G.S.turn)&&!G.busy(p.id)&&G.en(p)>0&&(p.enT!==G.S.turn||p.en>0);
const best=(G,f)=>people(G).filter(p=>avail(G,p)).sort((a,b)=>f(b)-f(a))[0];
function setLeads(G){const S=G.S;const used=new Set();
 people(G).forEach(p=>{if(p.exp&&p.exp.type==='jedynka'&&S.d[p.exp.d].lead==null&&!used.has(p.id)){S.d[p.exp.d].lead=p.id;used.add(p.id)}});
 S.d.forEach((x,i)=>{if(x.lead!=null&&!used.has(x.lead)&&G.S.people.find(p=>p.id===x.lead&&!p.gone)){used.add(x.lead);return}x.lead=null;const c=people(G).filter(p=>!used.has(p.id)).sort((a,b)=>(b.c/8+b.pr*.5+(b.d===i?1:0))-(a.c/8+a.pr*.5+(a.d===i?1:0)))[0];if(c){x.lead=c.id;used.add(c.id)}})}
function weakD(G){return G.S.d.map((x,i)=>[x.trust+(x.fat||0)*15,i]).sort((a,b)=>a[0]-b[0])[0][1]}
function freshD(G){const D=G.S.f.dem;if(D&&!G.S.f.demOk)return D.d;return G.S.d.map((x,i)=>[(x.fat||0)*10+x.trust*.3-(G.S.d.length&&[30,55,40,35,25,20][i])*.1,i]).sort((a,b)=>a[0]-b[0])[0][1]}
function ter(G,k){const S=G.S;if(!S.terOffer.includes(k)||S.terDone[k])return false;const ap=S.ap;S.selD=freshD(G);G.act('ter',{k});return S.ap<ap}
function generic(G){const S=G.S;// basic upkeep: talk to lowest-loyalty person if <30
 const low=people(G).sort((a,b)=>a.loy-b.loy)[0];if(low&&low.loy<30&&S.ap>0)G.A.talk(low.id)}
const STRATS={
 nic:{ev:'clean',turn(G){}},
 spotkania:{ev:'clean',turn(G){const S=G.S;while(S.ap>0){const ap=S.ap;const d=freshD(G);const p=best(G,p=>G.visitClash(d)===p?-1:p.c+p.pr*5+(p.d===d?12:0));if(!p)break;G.A.meet(d,p.id);if(S.ap===ap)break}}},
 happeningi:{ev:'clean',turn(G){const S=G.S;ter(G,'happ');}},
 teren:{ev:'clean',turn(G){const S=G.S;for(const k of ['minister','happ','petition','townhall','clean','picnic','picket','live'])ter(G,k)}},
 dogadywanie:{ev:'clean',turn(G){const S=G.S;let g=0;while(S.ap>0&&g++<20){const ap=S.ap;
   if(!S.gov&&S.cap>=20&&S.ap>=2&&G.chanceFlip()>=.6)G.A.flip();
   else if(!S.gov&&S.cap>=5){G.A.club(S.rel.BO<=S.rel.PL?'BO':'PL')}
   else if(S.gov&&S.cap>=5&&S.rel.BO<60)G.A.club('BO');
   if(S.ap===ap)break}}},
 lapowki:{ev:'corrupt',turn(G){const S=G.S;
   Object.keys({dev:1,gar:1,spa:1}).forEach(k=>{if(S.syn[k]==null){const p=people(G).filter(p=>!p.syn).sort((a,b)=>a.loy-b.loy)[0];if(p)G.A.syn(k,p.id)}});
   people(G).forEach(p=>{if(!p.promise)G.A.promise(p.id)});
   let g=0;while(S.ap>0&&g++<20){const ap=S.ap;if(S.turn>=9&&S.budget>=40000)G.A.camp(freshD(G));else{const e=['dev','gar','spa'].find(e=>S.elite[e]>=10);if(e)G.A.raise(e);else G.A.elite('dev')}if(S.ap===ap)break}}},
 lapowki_umiar:{ev:'corrupt',turn(G){const S=G.S;
   if(S.teczka<45)Object.keys({dev:1,gar:1,spa:1}).forEach(k=>{if(S.syn[k]==null){const p=people(G).filter(p=>!p.syn).sort((a,b)=>a.loy-b.loy)[0];if(p&&p.loy<50)G.A.syn(k,p.id)}});
   let g=0;if(S.teczka<45){const e=['dev','gar','spa'].find(e=>S.elite[e]>=10);if(e){G.A.raise(e);G.A.raise(e)}}
   if(S.turn>=9)while(S.ap>0&&S.budget>=40000&&g++<10)G.A.camp(freshD(G));
   while(S.ap>0&&g++<30){const ap=S.ap;const d=freshD(G);const p=best(G,p=>G.visitClash(d)===p?-1:p.c+p.pr*5+(p.d===d?12:0));G.A.meet(d,p.id);if(S.ap===ap)break}}},
 media:{ev:'clean',turn(G){const S=G.S;let g=0;while(S.ap>0&&g++<20){const ap=S.ap;const m=['kur','por','tv'].sort((a,b)=>S.media[a]-S.media[b])[0];if(S.media[m]<40)G.A.interview(m);else G.A.conf();if(S.ap===ap)break}}},
 atak:{ev:'clean',turn(G){const S=G.S;let g=0;while(S.ap>0&&g++<20){const ap=S.ap;G.A.leakRP(['kur','por','tv'][g%3]);if(S.ap===ap)break}}},
 interpelacje:{ev:'clean',turn(G){const S=G.S;let g=0;while(S.ap>0&&g++<20){const ap=S.ap;G.A.inter();if(S.ap===ap)break}}},
 kasa_kampania:{ev:'clean',turn(G){const S=G.S;let g=0;while(S.ap>0&&g++<20){const ap=S.ap;if(S.turn>=9&&S.budget>=40000)G.A.camp(freshD(G));else G.A.dues();if(S.ap===ap)break}}},
 dobry:{ev:'clean',turn(G){const S=G.S;let g=0;
   if(!S.gov&&S.cap>=20&&S.ap>=2&&G.chanceFlip()>=.6)G.A.flip();
   for(const k of ['happ','townhall','petition'])ter(G,k);
   if(S.rel.PL<45&&S.cap>=5)G.A.club('PL');if(S.rel.BO<30&&S.cap>=15)G.A.club('BO');
   for(let i=0;i<2;i++)G.A.inter();
   if(S.turn>=9){while(S.ap>0&&S.budget>=40000&&g++<10)G.A.camp(freshD(G))}
   while(S.ap>0&&g++<30){const ap=S.ap;const d=freshD(G);const p=best(G,p=>G.visitClash(d)===p?-1:p.c+p.pr*5+(p.d===d?12:0));G.A.meet(d,p.id);if(S.ap===ap)break}}},
 wladza:{ev:'clean',turn(G){const S=G.S;let g=0;
   if(!S.gov){if(S.cap>=20&&S.ap>=2&&G.chanceFlip()>=.5)G.A.flip();while(!S.gov&&S.cap>=5&&S.ap>0&&g++<5)G.A.club(S.rel.BO<=S.rel.PL?'BO':'PL')}
   if(S.gov){const W=G.S.people.filter(p=>!p.gone).sort((a,b)=>b.k-a.k)[0];if(S.pos.wice==null)G.A.assign('wice',W.id);
    const INV=[['hala',40],['park',13],['szk',10],['rower',8],['chod',3],['plac',1]];let h=0;while(S.ap>0&&h++<10){const v=INV.find(x=>x[1]<=S.cityFund);if(!v)break;G.A.invest(v[0],freshD(G))}}
   while(S.ap>0&&g++<30){const ap=S.ap;const d=freshD(G);const p=best(G,p=>G.visitClash(d)===p?-1:p.c+p.pr*5+(p.d===d?12:0));G.A.meet(d,p.id);if(S.ap===ap)break}}},
 // 1.11: próbuje przejąć większość, gdy tylko rozmowy mają sens, potem pilnuje umowy i inwestuje.
 przewrot:{ev:'clean',turn(G){const S=G.S;
   if(!S.gov&&S.turn<=8&&S.cap>=20&&S.ap>=2&&G.chanceFlip()>=.2)G.A.flip();
   if(S.gov&&S.coal&&S.coal.ult){const k=S.coal.ult.k;G.act('cult',{k,c:S.ap>=1&&S.cap>=5?'reneg':'give'})}
   STRATS.wladza.turn(G)}},
 mieszana:{ev:'random',turn(G){const S=G.S;for(const k of ['happ','petition','townhall','clean','picnic'])ter(G,k);
   if(!S.gov&&S.cap>=25&&S.ap>=2&&G.chanceFlip()>=.6)G.A.flip();
   if(S.turn>=9){let g=0;while(S.ap>0&&S.budget>=40000&&g++<10)G.A.camp(freshD(G))}
   let g=0;while(S.ap>0&&g++<20){const ap=S.ap;const d=freshD(G);const p=best(G,p=>G.visitClash(d)===p?-1:p.c+p.pr*5+(p.d===d?12:0));if(g%3===0&&S.cap>=5&&!S.gov)G.A.club(S.rel.BO<=S.rel.PL?'BO':'PL');else if(g%4===1)G.A.inter();else G.A.meet(d,p.id);if(S.ap===ap)break}}}
};
function yearPlan(G,name){const S=G.S;G.act('ysum',{});const sel=S.yr.sel;const free=people(G).filter(p=>!Object.values(sel).includes(p.id));
 const want={lapowki:['biz','rwl'],lapowki_umiar:['biz','rwl'],dogadywanie:['rwl','dyz'],kasa_kampania:['biz','fmo'],mieszana:['dyz','fun','fmo'],spotkania:['dyz'],teren:['fun','fmo'],media:['por'],atak:['sled'],interpelacje:['sled']}[name]||[];
 for(const id of want){if(Object.keys(sel).length>=3)break;if(sel[id]!=null)continue;const p=free.shift();if(!p)break;sel[id]=p.id;if(!G.confirmPlanDry()){delete sel[id];free.unshift(p)}}
 // BOT_FREE=1: klub obsadza też wszystkie akcje darmowe.
 if(process.env.BOT_FREE)for(const [id,D] of Object.entries(G.PROJ)){if(!D.free||sel[id]!=null)continue;const p=free.shift();if(p)sel[id]=p.id}
 if(!G.confirmPlan()){S.yr&&(S.yr.sel=Object.fromEntries(S.proj.map(p=>[p.id,p.pid])));if(S.yr)G.confirmPlan()}}
function campaign(G,name){const S=G.S,C=S.camp;
 C.off=Math.min(150000,Math.floor(S.budget/30000)*30000);C.unoff=name==='lapowki'?[100000,60000,30000,0].find(v=>v<=G.darkMax()):0;
 G.act('cnext',{});
 const ps=people(G);const fin=G.cBotStaff?G.cBotStaff():ps.slice().sort((a,b)=>b.k-a.k).find(p=>!S.d.some(x=>x.lead===p.id));if(!G.cBotStaff&&fin){C.list[fin.id]='';C.roles.fin=fin.id}
 C.roles.pel=ps.filter(p=>p!==fin).sort((a,b)=>b.k-a.k)[0].id;C.roles.deb=ps.filter(p=>p!==fin&&p.id!==C.roles.pel).sort((a,b)=>b.c-a.c)[0].id;C.mayor=name==='dogadywanie'?'none':C.roles.deb;if(G.hallWM&&G.hallWM()){if(!G.lastTerm())C.mayor=S.pres.id;else{const h=G.heirP();C.mayor=h&&h.id!==C.roles.pel&&h!==fin?h.id:ps.filter(p=>p!==fin&&p.id!==C.roles.pel&&p.id!==S.pres.id).sort((a,b)=>b.c-a.c)[0].id}}
 const rest=ps.filter(p=>p!==fin&&p.id!==C.roles.pel&&p.id!==C.roles.deb).sort((a,b)=>b.c-a.c);['spo','med','pla','ulo'].forEach(t=>C.roles[t]=[]);let k=0;for(const t of ['spo','med','pla','ulo'])for(let j=0;j<3;j++){const p=rest[k%rest.length];if(rest.length&&G.cTeamOf(p)<1&&!C.roles[t].includes(p.id)){C.roles[t].push(p.id)}k++}
 G.act('cnext',{});if(S.camp.step!=='lists')throw new Error('roles stuck '+G.campErr('roles'));
 if(G.cBotLists)G.cBotLists();
 {const SE=[5,6,5,5,5,5];let sl=0,sy=0;S.d.forEach((x,d)=>{const named=people(G).filter(p=>C.list[p.id]===d).length;const need=SE[d]+1;const u=Math.min(Math.floor(x.sym||0),Math.max(0,need-named));sy+=u;sl+=Math.max(0,need-named-u)});S.f._sl=sl;S.f._sy=sy}

 G.act('cnext',{});if(S.camp.step!=='events'){throw new Error('camp stuck '+G.campErr(S.camp.step))}
 while(S.camp.step==='events'){const e=G.CEV[S.camp.ev[S.camp.evi]];let i=e.o.findIndex(o=>!o.need||o.need());G.act('cev',{i});G.act('cevok',{})}
 G.act('cnext',{})}
function election(G){const S=G.S;S.elec.shown=7;const s=S.elec.r.seats;
 if(s.WM>=16){G.negotiate();return}
 const combos=[['RP'],['BO'],['PL'],['BO','PL'],['RP','BO'],['RP','PL']];
 for(let t=0;t<2&&S.phase==='election';t++){
  if(S.elec.bid&&process.env.NO_BID!=='1'){G.acceptBid();return}
  let bestC=null,bv=-1;
  for(const c of combos){if(s.WM+c.reduce((a,k)=>a+s[k],0)<16)continue;c.forEach(k=>S.elec.offer[k]=2);const v=c.reduce((a,k)=>a*G.chance(k,2,c),1);if(v>bv){bv=v;bestC=c}}
  if(!bestC){G.finishLose();return}
  Object.keys(S.elec.sel).forEach(k=>S.elec.sel[k]=bestC.includes(k));G.negotiate()}}
let REC=0; // liczba rekrutacji w serii (BOT_REC=1)
function run(name,seed){const G=load(FILE,seed);const st=STRATS[name];G.newGame();if(process.env.DIFF)G.S.diff=process.env.DIFF;G.act('go',{});if(G.S.phase==='kom'){const rad=G.S.people.filter(p=>p.radny&&!p.gone);const K=['rew','bud','inf','zdr','kul'];rad.forEach((p,i)=>{const el={checked:true};G.change('komT',{k:K[i%5],p:String(p.id)},el)});G.act('komOk',{})}G.S.phase='play';let guard=0;const tr={};
 while(G.S.phase!=='end'&&guard++<200){const S=G.S;
  if(S.phase==='year'){yearPlan(G,name);continue}
  if(S.phase==='camp'){campaign(G,name);continue}
  if(S.phase==='election'){election(G);continue}
  while(S.pending.length&&S.phase==='play'){evPolicy(G,process.env.BOT_EV||st.ev)}
  if(S.phase!=='play')continue;
  if(S.turn>=9)setLeads(G);
  // 1.3.5: BOT_FAC=1 – bot odpowiada na ultimatum frakcji (rozmowa, a bez zasobów powołanie). Domyślnie wyłączone, wyniki bez zmian.
  if(process.env.BOT_FAC&&G.factions){const f=G.factions.urgent();if(f&&!f.reply)G.act('fac',{id:f.id,choice:S.ap>=1&&S.cap>=5?'talk':'grant'})}
  // 1.6: licznik ultimatów koalicjantów; z BOT_FAC=1 bot renegocjuje, a bez zasobów oddaje stanowisko
  if(S.coal&&S.coal.st==='deal'&&S.coal.ult){if(S.f._ultT!==S.coal.ult.t){S.f._ultT=S.coal.ult.t;S.f._ult=(S.f._ult||0)+1}if(process.env.BOT_FAC){const k=S.coal.ult.k;if(S.ap>=1&&S.cap>=5)G.act('cult',{k,c:'reneg'});else G.act('cult',{k,c:'give'})}}
  // 1.23: BOT_REC=1: bot raz na półrocze werbuje najlepszą dostępną osobę, na którą go stać. Domyślnie wyłączone.
  if(process.env.BOT_REC&&S.ap>=3&&S._recT!==S.turn){const q=S.pool.filter(p=>(!G.mkAvail||G.mkAvail(p))&&S.cap>=G.recCost(p)).sort((a,b)=>b.pr-a.pr||b.c-a.c)[0];if(q){S._recT=S.turn;REC++;G.act('recruit',{p:q.id})}}
  if(S.gov)S.f.everGov=1;generic(G);st.turn(G);if(S.gov)S.f.everGov=1;
  if(S.gov){// spend fund on investments with leftover AP? use first AP for investments
  }
  if(S.turn>=9)setLeads(G);
  const views=['pulpit','teren','kadra','miasto','rada','media','sondaze','kampania','wladza'];for(const v of views){S.view=v;G.render()}S.view='pulpit';
  const t0=S.turn;G.act('end',{});
  // 1.3.5: pierwsze kliknięcie może tylko ostrzec o ultimatum frakcji; bot zamyka półrocze mimo to
  if(G.S.phase==='play'&&G.S.turn===t0&&!G.S.pending.length)G.act('end',{});
 }
 if(!G.S.end||G.S.phase!=='end')throw new Error('Nieukończona gra: '+name+' / '+seed+' / '+G.S.phase);
 const S=G.S;const chs=Object.values(S.ch||{});return{lost:S.coal&&S.coal.st==='lost'?1:0,ult:S.f._ult||0,chA:chs.filter(c=>c.s||c.end).length,chE:chs.filter(c=>c.end).length,sl:S.f._sl,sy:S.f._sy,all:S.end&&S.end.seats,ex:S.end&&S.end.extra,win:S.end&&S.end.win,why:S.end&&S.end.why,seats:S.end&&S.end.seats?S.end.seats.WM:null,gov:S.f.everGov||0,rel:S.rel,tz:S.teczka,tr:G.avgTrust(),rp:S.d.reduce((s,x)=>s+x.rp,0)/6,img:S.image,loy:G.avgLoy(),share:S.elec?S.elec.r.city.WM:null,state:process.env.KEEP?JSON.stringify(Object.assign({},S,{diff:null})):null}}
module.exports={run,STRATS,yearPlan,campaign,election};
if(require.main===module){let totalErrs=0;const names=ONLY?ONLY.split(','):Object.keys(STRATS);
 // Każda strategia ma własny proces. Po 150 kampaniach zwalniamy
 // wszystkie konteksty VM, zanim zacznie się następna seria.
 if(names.length>1){
  const {spawnSync}=require('node:child_process');
  for(const name of names){
   if(!Object.hasOwn(STRATS,name))throw Error('Nieznana strategia: '+name);
   const child=spawnSync(process.execPath,[__filename,FILE,String(N),name],{stdio:'inherit'});
   if(child.error)throw child.error;
   if(child.status!==0)process.exitCode=1;
  }
 }else for(const n of names){let LOST=0,ULT=0,CHA=0,CHE=0,SL=0,SY=0,rb=0,rpl=0,w=0,seats=0,cnt=0,why={},tz=0,tr=0,share=0,gov=0,rpv=0,errs=0;
  for(let i=0;i<N;i++){let r;try{r=run(n,1000+i*7919)}catch(e){errs++;if(errs<3)console.log(n,'ERR',e.stack.split('\n').slice(0,3).join(' | '));continue}
   cnt++;LOST+=r.lost||0;ULT+=r.ult||0;CHA+=r.chA||0;CHE+=r.chE||0;SL+=r.sl||0;SY+=r.sy||0;rb+=r.rel.BO;rpl+=r.rel.PL;if(r.win)w++;why[r.why]=(why[r.why]||0)+1;if(r.seats!=null)seats+=r.seats;tz+=r.tz;tr+=r.tr;share+=r.share||0;gov+=r.gov;rpv+=r.rp}
  console.log(n.padEnd(14),...(process.env.BOT_REC?['rekrutacje',(REC/cnt).toFixed(1)]:[]),'wygr',(w/cnt*100).toFixed(0).padStart(3)+'%','mand',(seats/cnt).toFixed(1).padStart(5),'udział',(share/cnt*100).toFixed(1).padStart(5),'zauf',(tr/cnt).toFixed(1),'RP',(rpv/cnt).toFixed(1),'tecz',(tz/cnt).toFixed(0),'przewrót',(gov/cnt*100).toFixed(0)+'%','słupy',(SL/cnt).toFixed(1),'symp',(SY/cnt).toFixed(1),'relBO/PL',(rb/cnt).toFixed(0)+'/'+(rpl/cnt).toFixed(0),JSON.stringify(why),'historie',(CHA/cnt).toFixed(1)+'/'+(CHE/cnt).toFixed(1),'utrata większości',(LOST/cnt*100).toFixed(0)+'%','ultimata',(ULT/cnt).toFixed(2),errs?'ERR'+errs:'');totalErrs+=errs}if(totalErrs){console.log('BŁĄD: '+totalErrs+' błędnych przebiegów');process.exit(1)}}
