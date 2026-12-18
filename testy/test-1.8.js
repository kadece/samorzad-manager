const assert=require('node:assert/strict');
const load=require('./load');
const file=process.argv[2]||'index.html';
function game(){
 const g=load(file,87);g.newGame();
 Object.assign(g.S,{phase:'play',pending:[],evQ:[],kom:{},view:'pulpit'});
 return g;
}
{
 const g=game(),s=g.S;
 const layer=value=>g.change('layer',{},{value});
 const ap=s.ap;
 assert.match(g.vPulpit(),/Oficjalny wynik wyborów 2024/);
 const poll=g.mkPoll('own');
 poll.ds[0].WM=.25;
 poll.real=.85;
 assert.equal(g.districtData(0,poll).label,'19%–31%');
 g.mkPoll('pow');
 assert.match(g.vPulpit(),/19%–31%/);
 layer('visit');
 assert.equal(s.ap,ap);
 s.ap=0;g.A.meet(0,0);
 assert.equal(g.districtData(0,poll).label,'0');
 s.ap=10;g.A.meet(0,0);
 assert.equal(g.districtData(0,poll).label,'1');
 layer('protest');
 s.pending=[{id:'protest',ctx:{d:2}}];
 assert.equal(g.districtData(2,poll).label,'Trwa');
 g.act('evopt',{i:'1'});
 assert.equal(g.districtData(2,poll).label,'1');
 g.act('evok',{});
 layer('build');
 s.gov=true;s.cityFund=30;
 g.A.invest('plac',4);
 assert.equal(g.districtData(4,poll).label,'1 / 0');
 s.inv[0].left=1;
 s.log.unshift({txt:'TAJNE',t:1});
 g.endTurn();
 assert.equal(g.districtData(4,poll).label,'0 / 1');
 assert.equal(s.issues.length,1);
 assert.match(g.newspaper(),/Otwarcie/);
 assert.match(g.newspaper(),/zachowało dystans/);
 assert.doesNotMatch(g.newspaper(),/TAJNE|wewnętrzny/);
 layer('poll');
 assert.match(g.vPulpit(),/wcześniejszego półrocza|Instytut Badań/);
 const archive=JSON.stringify(s.issues);
 g.act('cont',{});
 assert.equal(JSON.stringify(g.S.issues),archive);
}
{
 const g=game(),s=g.S;
 g.mkPoll('own');
 g.closeIssue();g.closeIssue();
 assert.equal(s.issues.length,1);
 assert.doesNotMatch(g.newspaper(),/wewnętrzny|Barometr/);
 s.turn=2;
 g.closeIssue();
 g.change('paper',{},{value:'1'});
 assert.match(g.newspaper(),/wydanie 1/);
 s.issues[0].stories[0][1]='<test>';
 assert.match(g.newspaper(),/&lt;test&gt;/);
 g.act('readPaper',{});
 assert.match(g.newspaper(),/wydanie 2/);
 assert.equal(s.view,'media');
 assert.throws(()=>g.loadState({...s,issues:[{t:1,stories:[]}]}));
}
console.log('OK · warstwy, archiwum, dane publiczne i wznowienie');
