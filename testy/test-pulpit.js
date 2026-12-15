// Z katalogu testy: node test-pulpit.js ../index.html
const assert=require('node:assert/strict');
const load=require('./load');
for(const diff of ['easy','normal','hard']){
 const g=load(process.argv[2]||'../index.html',42);
 g.newGame();
 const s=g.S;
 Object.assign(s,{diff,phase:'play',turn:2,kom:{},pending:[],evQ:[]});
 s.people.forEach(p=>p.loy=[1,5,6,8].includes(p.id)?19:75);
 g.factions.refresh();
 s.turn++;
 g.factions.refresh();
 s.bonds.open={ids:[1,5],topic:'test',t:3};
 s.f.dem={d:1,txt:'Park <A>',kom:'rew'};
 s.people[2].exp={type:'uwaga',due:3,from:2};
 const html=g.vPulpit(),urgent=g.attn().filter(x=>x.p>=70);
 assert(urgent.length>3);
 assert.equal((html.split('Pozostałe pilne')[0].match(/class="notice"/g)||[]).length,3);
 assert(html.includes('Pozostałe pilne ('+(urgent.length-3)+')'));
 assert(html.includes('Park &lt;A&gt;'));
 assert(html.includes('data-ui="attn_wazne"><summary>'));
 assert(urgent.some(x=>x.kick.includes('termin mija')));
 assert.equal(html.match(/data-a="fac" data-id="sztab" data-choice="talk"/g).length,1);
 assert.equal(html.match(/data-a="settle" data-choice="med"/g).length,1);
 assert(g.vKadra().includes('Spór w klubie'));
 Object.assign(s.ui,{visit_3:true,moreUrgent_3:true,attn_wazne:true});
 g.change('demP',{},{value:'2'});
 for(const key of ['visit_3','moreUrgent_3','attn_wazne'])assert(g.vPulpit().includes('data-ui="'+key+'" open'));
 s.pending.push({id:'budget'});
 assert(g.vPulpit().split('Pozostałe pilne')[0].includes('data-a="inbox"'));
 s.pending=[];
 g.act('fac',{id:'sztab',choice:'talk'});
 assert(!g.vPulpit().includes('<b>Ultimatum do końca półrocza</b>'));
 assert(g.vPulpit().includes('Spór w klubie'));
}
console.log('OK · priorytety, liczniki, decyzje i rozwijanie spraw na Pulpicie');
