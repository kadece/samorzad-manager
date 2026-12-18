process.env.KEEP=1;const {run,STRATS}=require('./bot');
let same=0,diff=0;const names=Object.keys(STRATS).filter(n=>STRATS[n].ev!=='random');
const N=+process.argv[3]||20;if(!N){console.log('Podaj liczbę iteracji jako 3. argument');process.exit(2)}
for(let i=0;i<N;i++){const n=names[i%names.length],seed=5000+i*131;
 process.env.DIFF='easy';const a=run(n,seed);process.env.DIFF='normal';const b=run(n,seed);
 if(a.state===b.state)same++;else{diff++;const A=JSON.parse(a.state),B=JSON.parse(b.state);const ks=Object.keys(A).filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k]));console.log('RÓŻNICA',n,seed,ks.slice(0,8).join(','))}}
console.log('identyczne:',same,'różne:',diff);
