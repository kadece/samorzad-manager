const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const handlers={},sounds=[];
class Audio {
 constructor(src){this.src=src;sounds.push(this)}
 addEventListener(ev,cb){this[ev]=cb}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
}
const ctx={Audio,window:{},setInterval(){},document:{readyState:'loading',getElementById(){return {}},addEventListener(ev,cb){handlers[ev]=cb}}};
vm.runInNewContext(html.match(/var SND=\(function\(\)\{[\s\S]*?\n\}\)\(\);/)[0],ctx);
const scene=(gov,phase='play')=>ctx.SND.scene({phase,gov});
const check=name=>assert.equal(sounds.at(-1).src,'audio/'+name+'.mp3');
scene(false);assert.equal(sounds.length,0);handlers.keydown({});check('tura3');
sounds.at(-1).ended();check('tura4');
const old=sounds.at(-1);
scene(true);check('protokol');old.ended();check('protokol');
for(const title of ['autopoprawka','po-godzinach','protokol']){
 sounds.at(-1).ended();check(title);
 const n=sounds.length;scene(true);assert.equal(sounds.length,n);
}
scene(true,'camp');check('kampania');scene(true,'election');check('liczenie');
scene(false);check('tura4');
const modal={querySelector(){return {focus(){}}}};
ctx.document.createElement=()=>modal;ctx.document.body={appendChild(){}};
ctx.SND.credits();assert.match(modal.innerHTML,/Autopoprawka/);
assert.doesNotMatch(modal.innerHTML,/href=""/);assert.match(modal.innerHTML,/href="https:/);
console.log('OK · muzyka władzy i opozycji');
