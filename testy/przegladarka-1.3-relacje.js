const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 for(const width of [390,1366]){
 const p=await b.newPage({viewport:{width,height:844}}),errors=[];
 p.setDefaultTimeout(2500);p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({path:require('node:path').join(__dirname,'../index.html'),contentType:'text/html'}):r.abort());
 await p.goto('http://localhost/');
 await p.evaluate(()=>{let g=window.__G;g.newGame();Object.assign(g.S,{phase:'play',diff:'normal',kom:{},pending:[],evQ:[]});g.endTurn();g.S.pending=[];g.S.evQ=[];g.save();g.render()});
 const pick=s=>p.locator('[data-a="'+s+'"]').first().click();
 await p.reload();await pick('cont');
 // Od #43 sprawy są w zwiniętym pasku Pilne / Ważne / Okazje: rozwijamy kategorię ze sporem.
 const list=await p.evaluate(()=>document.querySelector('[data-choice=med]').closest('.alert-list').id.replace('list-',''));
 await p.locator('[data-a=alerts][data-k='+list+']').click();
 await p.locator('details.notice:has([data-choice=med]) > summary').click();
 assert(await p.locator('[data-choice=med]').isVisible());
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await p.locator('[data-choice=med]').click();
 assert.equal(await p.evaluate(()=>__G.S.bonds.history.length),1);
 await p.waitForTimeout(500);await p.locator('nav [data-a=view][data-v=kadra]').first().click();
 await p.locator('[data-a=prof][data-p="5"]:visible').first().click();
 assert((await p.locator('.akta').innerText()).includes('Po mediacji'));
 await p.reload();await pick('cont');assert.equal(await p.evaluate(()=>__G.S.bonds.open),null);
 assert.deepEqual(errors,[]);console.log('PASS',width);await p.close();
 }
 }finally{await b.close()}
})()
