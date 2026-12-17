'use strict';
let teamTab='main',branchIndex=-1;
function teamNav(tab,index=-1){
 teamTab=tab;branchIndex=index;openPanel('team')
}
function storePage(){
 const t=s.shop?team():null;
 if(!t||teamTab==='store'&&branchIndex>=0&&!t.sites[branchIndex])teamTab='main';
 const nav='<div class="flex">'+mini('门店总览',()=>teamNav('main'))+mini('员工与招聘',()=>teamNav('staff'),!t)+mini('开分店',()=>teamNav('expand'),!t)+mini('月报',go('digest'))+'</div>';
 if(teamTab!=='main'){
  if(teamTab==='store'&&branchIndex<0)return nav+shopPage();
  return nav+teamPage()
 }
 let html=nav+allLeases();
 if(!t)html+=mainBtn('开第一家自营店',go('shop'));
 else{
  const boss=manager(t);
  html+=box(row('本地连锁 · '+shops[s.shop.id][0],amount(s.shop.profit))+row('月薪合计',money(t.staff.reduce((n,e)=>n+e.wage,0)))+
   (boss?mini(boss.name+(t.auto?'托管中 · 暂停':' · 开启托管'),()=>{t.auto=!t.auto;refreshTeam()}):note('目前亲自管理。员工能力达 60 可升店长。')));
  html+=rushCard();
  for(const i of [-1,...Object.keys(t.sites).map(Number)]){
   const crew=staffing(t,i),name=i<0?'总店':districts[i][1];
   html+=opt(name+' · '+(crew.map(e=>e.name).join('、')||(i<0?'自己照看':'空岗，仍付租金')),
    i<0?'营业与推广':('月租 '+money(districts[i][3])+' · 客流 '+t.area[i].flow+' · 调人与定价'),
    signed(i<0?t.last[0]?.net??s.shop.profit:t.sites[i].last),()=>teamNav('store',i))
  }
  if(t.outcome)html+=note(t.outcome)
 }
 html+='<h3>收购店 · 原班人马</h3>';
 for(const [id,x] of Object.entries(capital().shops)){
  account(['chain',x,chains[id][1],chains[id][2]]);
  html+=box(row(chains[id][1],amount(x.last))+plans.chain.map(([label],k)=>mini((modeOf(x)===k?'✓ ':'')+label,()=>{x.book.mode=k;refreshTeam()})).join(''))
 }
 html+=mini('收购或转让',go('wealth'))+'<h3>异地店 · 本地团队</h3>';
 for(const [key,x] of Object.entries(railway().sites)){
  const [i,j]=key.split('-').map(Number),d=destinations[i];
  html+=box(row(d.name+' · '+d.shops[j][1],amount(x.last))+row('累计净收益',amount(x.total))+foreignPolicy(x,'team'))
 }
 return html+mini('城际列车',go('rail'))+townLife().events.slice(0,2).map(note).join('')
}
function rushCard(){
 const t=team(),keys=Object.keys(t.sites).map(Number);
 if(!keys.length||!t.staff.length)return '';
 const i=keys[s.t%keys.length],j=keys[(s.t+1)%keys.length]===i?-1:keys[(s.t+1)%keys.length];
 const star=t.staff.slice().sort((a,b)=>b.skill-a.skill)[0];
 const targets=[i,j];
 return box(row('两场生意撞期',star.name+' · 能力 '+star.skill)+note(opponent(i).name+'正在抢团单。派骨干去一处，另一处会流失熟客。月底结算，未选时店长优先保老客。')+
  targets.map((k,n)=>mini((t.focus===k?'✓ ':'')+(k<0?'总店':districts[k][1])+(n?'守老客 · 口碑 +6':'争团单 · 胜则 +¥4,000'),()=>{t.focus=k;refreshTeam()})).join(''))
}
function rushResult(t){
 const keys=Object.keys(t.sites).map(Number);
 if(!keys.length||!t.staff.length){delete t.focus;return}
 const i=keys[(s.t-1)%keys.length],other=keys[s.t%keys.length],j=other===i?-1:other;
 const e=t.staff.slice().sort((a,b)=>b.skill-a.skill)[0],r=opponent(i),bid=t.focus===i;
 const win=bid&&Math.random()<clamp((e.skill+e.loyalty/4-r.heat*5)/100,.15,.92);
 s.shop.rep=clamp(s.shop.rep+(bid?-5:6));r.heat=clamp(r.heat+(win?1:-1),0,5);
 t.outcome=e.name+(bid?(win?'拿到了团单，多赚 ¥4,000。':'输给了'+r.name+'。')+'另一处流失熟客，口碑 −5。':'保住了熟客，口碑 +6。团单给了'+r.name+'。');
 bulletin(t.outcome);delete t.focus;
 return {i:bid?i:j,gain:win?4000:0}
}
panels.team=storePage;
