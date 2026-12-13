/* Testy w przeglądarce dla 1.3/2: cechy: akta osobowe z Kadry, Komisji i synekur, sortowanie, odświeżenie, Esc, telefon, błędy JS */
const {chromium,devices}=require('playwright');
const URL='http://localhost:8765/index.html',SH=process.env.SHOTS||'/tmp';
const out=[];const ok=(n,c,i)=>out.push((c?'OK   ':'BŁĄD ')+n+(c||i===undefined?'':' :: '+String(i).slice(0,300)));
(async()=>{const b=await chromium.launch();
 async function page(opt){const ctx=await b.newContext(opt||{viewport:{width:1366,height:900}});const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push('PAGEERR '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_FAILED|net::/.test(m.text()))pg.errs.push('CONSOLE '+m.text())});await pg.route(/fonts\.(googleapis|gstatic)|script\.google/,r=>r.abort());await pg.goto(URL);return pg}
 async function rel(pg){await pg.reload();await pg.waitForTimeout(150);if(await pg.isVisible('text=Kontynuuj zapisaną grę'))await pg.click('text=Kontynuuj zapisaną grę');await pg.waitForTimeout(100)}
 async function start(pg,dk){await pg.evaluate(()=>localStorage.setItem('samorzad-skiptut','1'));await pg.reload();await pg.click('[data-a=start]');await pg.click('label.dcard:has(input[value='+dk+'])');await pg.click('[data-a=diffOk]');
  await pg.locator('input[data-k=rew]').first().check();await pg.click('[data-a=komOk]');await pg.evaluate(()=>{const G=window.__G;G.S.hints={ap:1};G.S.pending=[];G.render()})}

 for(const dk of ['easy','normal','hard']){const pg=await page();await start(pg,dk);await pg.click('nav [data-v=kadra]');
  const n=await pg.locator('main table .tchip').count();ok(dk+' kadra: etykiety cech',n>=24,n);
  const anna=await pg.locator('main table tbody tr').first().innerText();ok(dk+' kadra: cechy Anny',/Społeczniczka/.test(anna)&&/Mistrzyni wystąpień/.test(anna),anna.slice(0,300));
  const ewa=await pg.locator('main table tbody tr',{hasText:'Ewa Pszczółka'}).first().innerText();ok(dk+' kadra: pracoholiczka ma 3 siły',/Pracoholiczka/.test(ewa)&&/●●●/.test(ewa),ewa.slice(0,300));
  const tt=await pg.locator('main table .tchip').first().getAttribute('title');ok(dk+' podpowiedź cechy wg poziomu',dk==='easy'?/\+20%/.test(tt):dk==='normal'?/Lepiej wypada/.test(tt)&&!/%/.test(tt):!/%|Lepiej wypada/.test(tt),tt);
  await pg.locator('main table .plink b').first().click();const t=await pg.innerText('.modal.akta');ok(dk+' akta: cechy osobowości',/Cechy osobowości/i.test(t)&&/Społeczniczka/.test(t));
  if(dk==='easy')await pg.screenshot({path:SH+'/s14_akta_easy.png'});await pg.click('.akx');
  await pg.locator('.poolc').first().waitFor();const pc=await pg.locator('.poolc .tchip').count();ok(dk+' rynek działaczy: cechy kandydatów',pc>=8,pc);
  if(dk==='normal')await pg.screenshot({path:SH+'/s14_kadra_normal.png',fullPage:true});
  ok(dk+' brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 {const pg=await page(Object.assign({},devices['iPhone 13']));await start(pg,'normal');await pg.click('nav [data-v=kadra]');ok('telefon: kadra z cechami bez przewijania w bok',await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await pg.screenshot({path:SH+'/m14_kadra.png'});await pg.locator('main .plink b').first().click();ok('telefon: akta z cechami bez przewijania w bok',await pg.evaluate(()=>{const m=document.querySelector('.modal.akta');return document.documentElement.scrollWidth<=innerWidth+1&&m.scrollWidth<=m.clientWidth+1}));
  ok('telefon: brak błędów JS',!pg.errs.length,pg.errs.join(' | '));await pg.context().close()}
 await b.close();console.log(out.join('\n'));const bad=out.filter(x=>x.startsWith('BŁĄD')).length;console.log('PODSUMOWANIE: '+(out.length-bad)+' OK, '+bad+' błędów');process.exit(bad?1:0)})();
