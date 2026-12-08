const fs=require('fs'),vm=require('vm');
module.exports=function(file,seed){
 const html=fs.readFileSync(file,'utf8');
 const i=html.indexOf('<script>\n{');const j=html.indexOf('</script>',i);
 let code=html.slice(i+8,j);
 let s=seed>>>0||1;const rand=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296};
 const el={innerHTML:'',remove(){},focus(){},querySelector:()=>null,classList:{add(){},remove(){}},style:{},value:''};
 const ctx={window:{__TEST__:true},document:{getElementById:()=>el,querySelectorAll:()=>[],addEventListener(){}},localStorage:{setItem(){},getItem(){return null}},setTimeout,setInterval:()=>0,clearInterval(){},console,__rand:rand};
 ctx.window.document=ctx.document;
 vm.createContext(ctx);code=code.replace('window.__G={','window.__G={chanceFlip:()=>cl(.2+(S.rel.BO+S.rel.PL)/250+S.cap/300,.05,.85),confirmPlanDry:()=>{const sv=JSON.stringify(S);const r=confirmPlan();S=JSON.parse(sv);return r},darkMax,campErr,cTeamOf,cands,cRenum,finishLose:()=>finish(false,"bez",null),avgTrust,avgLoy,');vm.runInContext('Math.random=__rand;'+code,ctx);
 return ctx.window.__G;
};
