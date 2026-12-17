const fs=require('fs'),vm=require('vm');
module.exports=function(file,seed){
 const html=fs.readFileSync(file,'utf8');
 const i=html.indexOf('<script>\n{');const j=html.indexOf('</script>',i);
 let code=html.slice(i+8,j);
 let s=seed>>>0||1;const rand=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296};
 const el={innerHTML:'',classList:{add(){},remove(){}},style:{},value:''};
 const store={};const localStorage={setItem(k,v){store[k]=String(v)},getItem(k){return Object.prototype.hasOwnProperty.call(store,k)?store[k]:null},removeItem(k){delete store[k]}};
 const ctx={window:{__TEST__:true},document:{getElementById:()=>el,querySelectorAll:()=>[],addEventListener(){}},localStorage,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},console,__rand:rand};
 ctx.window.document=ctx.document;
 vm.createContext(ctx);code=code.replace('window.__G={','window.__G={chanceFlip:()=>cl(.2+(S.rel.BO+S.rel.PL)/250+S.cap/300,.05,.85),confirmPlanDry:()=>{const sv=JSON.stringify(S);const r=confirmPlan();S=JSON.parse(sv);return r},darkMax,campErr,cTeamOf,cands,cRenum,finishLose:()=>finish(false,"bez",null),avgTrust,avgLoy,');vm.runInContext('Math.random=__rand;'+code,ctx);
 ctx.window.__G.__ls=localStorage;ctx.window.__G.__store=store;return ctx.window.__G;
};
