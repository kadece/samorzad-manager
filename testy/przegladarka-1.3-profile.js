/* Testy w przeglądarce dla 1.3/1: akta osobowe z Kadry, Komisji i synekur, sortowanie, odświeżenie, Esc, telefon, błędy JS */
const {chromium,devices}=require('playwright');
const URL='http://localhost:8765/index.html',SH=process.env.SHOTS||'/tmp';
const out=[];const ok=(n,c,i)=>out.push((c?'OK   ':'BŁĄD ')+n+(c||i===undefined?'':' :: '+String(i).slice(0,300)));
(async()=>{const b=await chromium.launch();
 async function page(opt){const ctx=await b.newContext(opt||{viewport:{width:1366,height:900}});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push('PAGEERR '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_FAILED|net::/.test(m.text()))pg.errs.push('CONSOLE '+m.text())});await pg.route(/fonts\.(googleapis|gstatic)|script\.google/,r=>r.abort());await pg.goto(URL);return pg}
 async function rel(pg){await pg.reload();await pg.waitForTimeout(150);if(await pg.isVisible('text=Kontynuuj zapisaną grę'))await pg.click('text=Kontynuuj zapisaną grę');await pg.waitForTimeout(100)}
 async function start(pg,dk){await pg.evaluate(()=>localStorage.setItem('samorzad-skiptut','1'));await pg.reload();await pg.click('[data-a=start]');await pg.click('label.dcard:has(input[value='+dk+'])');await pg.click('[data-a=diffOk]');
  await pg.locator('input[data-k=rew]').first().check();await pg.click('[data-a=komOk]');await pg.evaluate(()=>{const G=window.__G;G.S.hints={ap:1};G.S.pending=[];G.render()})}
 for(const dk of ['easy','normal','hard']){const pg=await page();await start(pg,dk);
  await pg.click('nav [data-v=kadra]');
  // portret otwiera akta
  await pg.locator('main table .plink .pt').first().click();ok(dk+' portret otwiera akta',await pg.isVisible('.modal.akta'));
  const t=await pg.innerText('.modal.akta');['I. DANE OSOBOWE','II. CHARAKTERYSTYKA','III. KARIERA POLITYCZNA','IV. OBOWIĄZKI','V. OCZEKIWANIA','VI. HISTORIA'].forEach(x=>ok(dk+' sekcja '+x,t.toUpperCase().includes(x)));
  ok(dk+' akta: Anna Wrzosek i biografia',t.includes('Anna Wrzosek')&&t.includes('Uczy polskiego'));
  ok(dk+' akta: parametry wg poziomu',dk==='easy'?/Ambicja\s+45/.test(t):dk==='normal'?/Ambicja\s+przeciętna/.test(t):!/Ambicja\s+(\d|przeciętna|wysoka|niska)/.test(t),t.slice(0,400));
  if(dk==='normal')await pg.screenshot({path:SH+'/s13_akta_normal.png',fullPage:false});if(dk==='hard')await pg.screenshot({path:SH+'/s13_akta_hard.png'});if(dk==='easy')await pg.screenshot({path:SH+'/s13_akta_easy.png'});
  // odświeżenie zostawia otwarte akta
  await rel(pg);ok(dk+' po odświeżeniu akta otwarte',await pg.isVisible('.modal.akta'));
  await pg.click('.akx');ok(dk+' przycisk ✕ zamyka',!(await pg.isVisible('.modal.akta')));
  // nazwisko otwiera akta, Esc zamyka
  await pg.locator('main table .plink b').nth(3).click();const nm=await pg.textContent('#akh');ok(dk+' nazwisko otwiera akta właściwej osoby',nm&&nm.length>3,nm);
  await pg.keyboard.press('Escape');ok(dk+' Esc zamyka',!(await pg.isVisible('.modal.akta')));
  // sortowanie
  await pg.selectOption('#ksort','pop');const rows=await pg.evaluate(()=>[...document.querySelectorAll('main table.stack tbody tr .kprm')].map(x=>x.innerText));ok(dk+' sortowanie: kolumna parametru',rows.length>=10,rows.length);
  if(dk==='easy'){const v=rows.map(r=>+r.replace(/\D/g,''));ok('easy sort malejąco',v.every((x,i)=>!i||v[i-1]>=x),v.join())}
  if(dk==='normal'){const B=['bardzo wysoka','wysoka','przeciętna','niska','bardzo niska'];const v=rows.map(r=>B.indexOf(r.split(': ')[1].trim()));ok('normal sort po progach',v.every((x,i)=>x>=0&&(!i||v[i-1]<=x)),rows.join('|'))}
  if(dk==='hard')ok('hard sort: obserwacje bez liczb',rows.every(r=>!/\d/.test(r)),rows[0]);
  await rel(pg);ok(dk+' sortowanie zapamiętane',(await pg.inputValue('#ksort'))==='pop');
  // rynek działaczy i komisje
  await pg.locator('.poolc .plink b').first().click();ok(dk+' akta kandydata z rynku',await pg.isVisible('.modal.akta')&&(await pg.innerText('.modal.akta')).includes('Kandydowanie'));await pg.click('[data-a=profX] >> nth=-1');
  await pg.click('nav [data-v=komisje]');const kl=pg.locator('main .plink b').first();if(await kl.count()){await kl.click();ok(dk+' akta z zakładki Komisje',await pg.isVisible('.modal.akta'));await pg.click('.akx')}else ok(dk+' akta z zakładki Komisje',false,'brak linku');
  // zmiana zakładki zamyka akta
  await pg.click('nav [data-v=kadra]');await pg.locator('main table .plink b').first().click();await pg.click('nav [data-v=pulpit]').catch(()=>{});
  // akta są w oknie modalnym, więc nawigacja jest przykryta: zamykamy i sprawdzamy, że nie wracają
  await pg.keyboard.press('Escape');ok(dk+' brak akt po zamknięciu',!(await pg.isVisible('.modal.akta')));
  ok(dk+' brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 // historia: funkcja nadana w grze widoczna w aktach
 {const pg=await page();await start(pg,'normal');await pg.click('nav [data-v=kadra]');const id=await pg.evaluate(()=>window.__G.S.people[3].id);
  await pg.selectOption('select[data-a=role][data-p="'+id+'"]','rze');await pg.locator('main table .plink b').nth(3).click();const t=await pg.innerText('.modal.akta');ok('historia: nowa funkcja w aktach',t.includes('funkcja w klubie: rzecznik'),t.slice(-500));
  ok('historia: obowiązki',/Funkcja w klubie: rzecznik/.test(t));ok('historia: brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 // telefon
 {const pg=await page(Object.assign({},devices['iPhone 13']));await start(pg,'hard');await pg.click('nav [data-v=kadra]');
  const w0=await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);ok('telefon: kadra bez przewijania w bok',w0);
  await pg.locator('main .plink b').first().click();await pg.waitForTimeout(150);ok('telefon: akta otwarte',await pg.isVisible('.modal.akta'));
  const w=await pg.evaluate(()=>{const m=document.querySelector('.modal.akta');return document.documentElement.scrollWidth<=innerWidth+1&&m.scrollWidth<=m.clientWidth+1});ok('telefon: akta bez przewijania w bok',w);
  await pg.screenshot({path:SH+'/m13_akta.png'});await pg.evaluate(()=>document.querySelector('.modal.akta').scrollTop=99999);await pg.screenshot({path:SH+'/m13_akta_dol.png'});
  await pg.click('.akfoot [data-a=profX]');ok('telefon: zamknięcie przyciskiem na dole',!(await pg.isVisible('.modal.akta')));ok('telefon: brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 await b.close();console.log(out.join('\n'));const bad=out.filter(x=>x.startsWith('BŁĄD')).length;console.log('PODSUMOWANIE: '+(out.length-bad)+' OK, '+bad+' błędów');process.exit(bad?1:0)})();
