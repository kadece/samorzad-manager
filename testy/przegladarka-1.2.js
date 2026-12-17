/* Testy w przeglądarce dla 1.2: start na każdym poziomie, samouczek/bez, nazwa poziomu, zapis, odświeżenie w trakcie wydarzenia, telefon, błędy JS */
const {chromium,devices}=require('playwright');
const URL='http://localhost:8765/index.html';
const out=[];const ok=(n,c,i)=>out.push((c?'OK   ':'BŁĄD ')+n+(c||i===undefined?'':' :: '+String(i).slice(0,300)));
(async()=>{const b=await chromium.launch();
 async function page(opt){const ctx=await b.newContext(opt||{viewport:{width:1366,height:900}});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push('PAGEERR '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_FAILED|net::/.test(m.text()))pg.errs.push('CONSOLE '+m.text())});await pg.route(/fonts\.(googleapis|gstatic)|script\.google/,r=>r.abort());await pg.goto(URL);return pg}
 const shots=[];
 for(const dk of ['easy','normal','hard']){for(const skip of [true,false]){const pg=await page();
  await pg.evaluate(s=>localStorage.setItem('samorzad-skiptut',s?'1':''),skip);await pg.reload();
  await pg.click('[data-a=start]');ok(dk+' ekran wyboru',await pg.isVisible('text=Wybór trybu sprawowania funkcji publicznej'));
  ok(dk+' rekomendowany',(await pg.textContent('.dgrid')).includes('rekomendowany'));
  if(dk==='normal'&&skip)shots.push(await pg.screenshot({path:'/tmp/s12_diff.png',fullPage:true}));
  await pg.click('label.dcard:has(input[value='+dk+'])');ok(dk+' zaznaczenie karty',await pg.isChecked('input[value='+dk+']'));
  await pg.click('[data-a=diffOk]');await pg.waitForTimeout(200);
  const st=await pg.evaluate(()=>({d:window.__G.S.diff,ph:window.__G.S.phase,tut:window.__G.S.tut}));ok(dk+(skip?' bez samouczka':' z samouczkiem')+' start',st.d===dk&&(skip?st.ph==='kom':st.ph==='play'&&st.tut===1),JSON.stringify(st));
  if(!skip){for(let i=0;i<8;i++){const t=await pg.$('#tut [data-a=tut]');if(!t)break;await t.click();await pg.waitForTimeout(80)}}
  if(await pg.isVisible('[data-a=komOk]')){await pg.locator('input[data-k=rew]').first().check();await pg.click('[data-a=komOk]');await pg.waitForTimeout(150)}
  await pg.evaluate(()=>{window.__G.S.hints={ap:1}});
  const nm={easy:'Samorządowiec',normal:'Stary wyjadacz',hard:'Polska powiatowa'}[dk];ok(dk+' nazwa poziomu w nagłówku',(await pg.textContent('header .brand')).includes(nm));
  if(skip){
   // kadra: lojalność wg poziomu
   await pg.click('nav [data-v=kadra]');const kt=await pg.textContent('main');ok(dk+' kadra pokazuje lojalność wg poziomu',dk==='easy'?/\d\d/.test(kt):dk==='normal'?/(Lojaln|Neutraln|Niezadowolon|Bardzo lojaln)/.test(kt):/„/.test(kt));
   if(dk==='hard')shots.push(await pg.screenshot({path:'/tmp/s12_kadra_hard.png',fullPage:true}));
   await pg.click('nav [data-v=rada]');await pg.click('nav [data-v=media]');await pg.click('nav [data-v=sondaze]');if(dk==='normal')await pg.screenshot({path:'/tmp/s12_sondaze.png',fullPage:true});
   await pg.click('nav [data-v=pulpit]');
   // wydarzenie, doradca, odświeżenie w trakcie wydarzenia
   await pg.evaluate(()=>{const G=window.__G;G.S.pending.unshift({id:'favor',ctx:{}});G.S.showEv=true;G.save();G.render()});
   await pg.click('[data-a=adv]');await pg.waitForTimeout(100);const adv1=await pg.textContent('.advbox');
   const ev1=await pg.textContent('.modal');if(dk==='hard')await pg.screenshot({path:'/tmp/s12_event_hard.png'});
   await pg.reload();await pg.waitForTimeout(150);if(await pg.isVisible('text=Kontynuuj zapisaną grę'))await pg.click('text=Kontynuuj zapisaną grę');await pg.waitForTimeout(150);
   const st2=await pg.evaluate(()=>({d:window.__G.S.diff}));ok(dk+' odświeżenie nie zmienia poziomu',st2.d===dk);
   const ev2=await pg.textContent('.modal');ok(dk+' odświeżenie: ta sama treść wydarzenia i porady',ev1===ev2&&ev2.includes(adv1.slice(0,40)),ev1.slice(0,80)+' vs '+ev2.slice(0,80));
   await pg.click('.modal [data-a=evopt][data-i="0"]');await pg.waitForTimeout(100);const res1=await pg.textContent('.modal');const b1=await pg.evaluate(()=>window.__G.S.budget);
   await pg.reload();await pg.waitForTimeout(150);if(await pg.isVisible('text=Kontynuuj zapisaną grę'))await pg.click('text=Kontynuuj zapisaną grę');await pg.waitForTimeout(150);
   const b2=await pg.evaluate(()=>window.__G.S.budget);ok(dk+' odświeżenie: decyzja nie rozliczona drugi raz',b1===b2&&!(await pg.$('.modal [data-a=evopt]')),b1+' '+b2);
   if(dk==='normal')await pg.screenshot({path:'/tmp/s12_feedback_normal.png'});
   await pg.click('[data-a=evok]');
  }
  ok(dk+(skip?'':' (samouczek)')+' brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}}
 // stary zapis (v4 z 1.1) wczytany jako Samorządowiec
 {const pg=await page();await pg.evaluate(()=>{localStorage.setItem('samorzad-skiptut','1')});await pg.reload();await pg.click('[data-a=start]');await pg.click('label.dcard:has(input[value=hard])');await pg.click('[data-a=diffOk]');await pg.locator('input[data-k=rew]').first().check();await pg.click('[data-a=komOk]');
  await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('samorzad-l1'));delete s.diff;delete s.hx;delete s.dq;s.v=4;s.delayed=[{t:s.turn+1,d:1,tr:2,msg:'stara sprawa'}];localStorage.setItem('samorzad-l1',JSON.stringify(s))});
  await pg.reload();await pg.waitForTimeout(150);ok('stary zapis: przycisk kontynuacji z nazwą poziomu',(await pg.textContent('body')).includes('Samorządowiec'));await pg.click('text=Kontynuuj zapisaną grę');await pg.waitForTimeout(150);
  const st=await pg.evaluate(()=>({d:window.__G.S.diff,v:window.__G.S.v,dq:window.__G.S.dq.length,hx:!!window.__G.S.hx}));ok('stary zapis: migracja',st.d==='easy'&&st.v>=5&&st.dq===1&&st.hx,JSON.stringify(st));
  ok('stary zapis: brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 // pełna kadencja w przeglądarce (bot w stronie) + podsumowanie
 for(const dk of ['normal','hard']){const pg=await page();await pg.evaluate(()=>localStorage.setItem('samorzad-skiptut','1'));await pg.reload();await pg.click('[data-a=start]');await pg.click('label.dcard:has(input[value='+dk+'])');await pg.click('[data-a=diffOk]');await pg.locator('input[data-k=rew]').first().check();await pg.click('[data-a=komOk]');
  const r=await pg.evaluate(()=>{const G=window.__G,S=()=>G.S;S().hints={ap:1};let g=0;while(S().phase!=='end'&&g++<400){const s=S();
   if(s.phase==='play'){while(s.pending.length){const E=G.EV[s.pending[0].id];let i=E.opts.findIndex(o=>{try{return!(o.ok&&!o.ok())&&!(o.ap&&s.ap<o.ap)}catch(e){return false}});if(i<0){G.act('evskip',{})}else G.act('evopt',{i:String(i)});G.act('evok',{})}
    for(let k=0;k<4&&s.ap>0;k++){const p=s.people.find(p=>!p.gone);G.A.meet(k%6,p.id)}G.act('end',{})}
   else if(s.phase==='year'){G.act('ysum',{});G.confirmPlan()||(s.yr.sel={},G.confirmPlan())}
   else if(s.phase==='camp'){const C=s.camp;if(C.step==='budget')G.act('cnext',{});else if(C.step==='roles'){const ps=s.people.filter(p=>!p.gone&&!p.rival);const fin=ps.slice().sort((a,b)=>b.k-a.k).find(p=>!s.d.some(x=>x.lead===p.id));if(fin){C.list[fin.id]='';C.roles.fin=fin.id}C.roles.pel=ps.filter(p=>p!==fin).sort((a,b)=>b.k-a.k)[0].id;C.roles.deb=ps.filter(p=>p!==fin&&p.id!==C.roles.pel).sort((a,b)=>b.c-a.c)[0].id;C.mayor=C.roles.deb;const rest=ps.filter(p=>p!==fin&&p.id!==C.roles.pel&&p.id!==C.roles.deb).sort((a,b)=>b.c-a.c);['spo','med','pla','ulo'].forEach(t=>C.roles[t]=[]);let k=0;for(const t of ['spo','med','pla','ulo'])for(let j=0;j<3;j++){const p=rest[k%rest.length];if(rest.length&&G.cTeamOf(p)<1&&!C.roles[t].includes(p.id))C.roles[t].push(p.id);k++}G.act('cnext',{});if(C.step==='roles')return 'roles: '+G.campErr('roles')}else if(C.step==='lists'){G.act('cnext',{})}else if(C.step==='events'){const e=G.CEV[C.ev[C.evi]];G.act('cev',{i:String(e.o.findIndex(o=>!o.need||o.need()))});G.act('cevok',{})}else if(C.step==='sum'){G.act('cnext',{})}if(g>390)return'stuck camp '+C.step}
   else if(s.phase==='election'){s.elec.shown=6;['RP','BO','PL'].forEach(k=>{s.elec.sel[k]=s.elec.r.seats[k]>0;s.elec.offer[k]=2});G.negotiate();if(s.phase==='election')G.finishLose()}
   else return'faza '+s.phase}
   G.render();return S().phase});
  ok(dk+' pełna kadencja do końca',r==='end',r);const txt=await pg.innerText('body');ok(dk+' podsumowanie „Teraz już można powiedzieć”',txt.includes('Teraz już można powiedzieć')&&txt.includes('ODTAJNIONO')&&txt.includes('INFORMACJA POUFNA'));
  ok(dk+' podsumowanie: prawdziwe poparcie',txt.toLowerCase().includes('prawdziwe poparcie'));if(dk==='normal')await pg.screenshot({path:'/tmp/s12_end.png',fullPage:true});
  ok(dk+' kadencja: brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 // telefon
 {const pg=await page(Object.assign({},devices['iPhone 13']));await pg.evaluate(()=>localStorage.setItem('samorzad-skiptut','1'));await pg.reload();await pg.click('[data-a=start]');
  await pg.screenshot({path:'/tmp/m12_diff.png',fullPage:true});const w=await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);ok('telefon: wybór poziomu bez przewijania w bok',w);
  await pg.click('label.dcard:has(input[value=hard])');await pg.click('[data-a=diffOk]');await pg.locator('input[data-k=rew]').first().check();await pg.click('[data-a=komOk]');await pg.evaluate(()=>{window.__G.S.hints={ap:1};const G=window.__G;G.S.pending.unshift({id:'favor',ctx:{}});G.S.showEv=true;G.render()});
  await pg.click('[data-a=adv]');await pg.screenshot({path:'/tmp/m12_event.png',fullPage:true});await pg.click('.modal [data-a=evopt][data-i="0"]');await pg.screenshot({path:'/tmp/m12_feedback.png'});await pg.click('[data-a=evok]');
  for(const v of ['kadra','sondaze','rada','media']){await pg.click('nav [data-v='+v+']');await pg.waitForTimeout(80);const w2=await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);ok('telefon: '+v+' bez przewijania w bok',w2);if(v==='kadra'||v==='sondaze')await pg.screenshot({path:'/tmp/m12_'+v+'.png',fullPage:true})}
  ok('telefon: brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 const bad=out.filter(x=>x.startsWith('BŁĄD')).length;console.log(out.join('\n'));console.log('PODSUMOWANIE:',out.filter(x=>x.startsWith('OK')).length,'OK,',bad,'błędów');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log(out.join('\n'));console.log('WYJĄTEK',e.message);process.exit(1)});
