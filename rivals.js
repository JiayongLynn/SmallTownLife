'use strict';
const attacks=['压价截走长单','包下核心渠道','挖走主力团队'];
const counters=['锁定老客','组建直销队','员工分成'];
function rivalState(){
 return ventures().duel??={past:[],round:0}
}
function rivalTargets(){
 const pool=[];
 s.shares.forEach((x,i)=>{
  const l=listing(i);
  if(x.qty>=l.size*.05)pool.push({i,stock:true,name:stocks[i][0],value:x.price*x.qty,weak:x.distress>0||x.scale<0,leader:industryLeader(i)})
 });
 capital().firms.forEach((f,i)=>{
  if(ownership(f)>=51&&f.value>=20000)pool.push({i,stock:false,name:sender(i)+'的公司',value:stake(f),weak:!f.last,leader:ownership(f)===100})
 });
 return pool
}
function rivalMonth(){
 const d=rivalState(),team=rivalsDesk();
 if(d.active&&s.t>=d.active.end)finishDuel(d,team);
 if(s.t%3!==1||d.active)return;
 const pool=rivalTargets();
 if(!pool.length)return;
 // 各自经营的外地业务随盈亏积累资本，不按玩家钱包补钱。
 team.forEach((r,j)=>{
  const rate=pick([-.05,.015,.04,.065])+(s.market===2?-.04:0);
  r.flow=round(r.cash*rate)+[25000,45000,65000][j];
  r.cash=Math.max(0,r.cash+r.flow);
  // 外部基金分轮出资，有业绩门槛，也要按季支付管理成本。
  const level=r.fundLevel||0;
  const line=[1500000,6000000,24000000][level];
  if(line&&pool.some(t=>t.value>=line/2)&&(r.wins||0)>=[0,2,5][level]){
   r.fundLevel=level+1;r.backing=(r.backing||0)+line;r.cash+=line;
   log('stock',r.name+'获得机构第 '+r.fundLevel+' 轮注资 '+money(line)+'。','business')
  }
  const charge=Math.min(r.cash,round((r.backing||0)*.012));
  r.cash-=charge;r.flow-=charge
 });
 const j=[0,1,2].map(a=>(a+d.round)%3).find(a=>team[a].cash>=10000);
 if(j==null)return;
 d.round=j+1;
 const r=team[j];
 const score=t=>t.value*(j===0&&t.weak||j===1&&t.leader||j===2&&t.stock?3:1)*(r.target===t.name?1.4:1);
 pool.sort((a,b)=>score(b)-score(a));
 const t=pool[0],budget=Math.min(round(r.cash*.3),Math.max(3000,round(t.value*.04)));
 r.cash-=budget;
 const move=r.blocked!=null?(r.blocked+pick([1,2]))%3:j;
 const q=d.active={...t,j,move,budget,end:s.t+2,roll:Math.random(),repeat:r.blocked!=null};
 r.target=t.name;
 warn('stock',r.name+'投入 '+money(budget)+'，准备在'+q.name+attacks[move]+'。本季结束前到股市或经营账本应对。')
}
function odds(q,k){
 const r=rivalsDesk()[q.j];
 const pressure=clamp(round(400*q.budget/q.value),0,18);
 return clamp(40+((k===q.move)?45:k===3?28:k==null?-20:8)-pressure+(q.stock&&outlook(q.i).seen?10:0)-(k!=null&&r.last===k?22:0),5,95)
}
function duelExpense(q,k){
 return round(q.budget*[.32,.48,.25,.13][k])
}
function finishDuel(d,team){
 const q=d.active,r=team[q.j],k=q.answer;
 delete d.active;
 const t=rivalTargets().find(a=>a.stock===q.stock&&a.i===q.i&&a.name===q.name);
 let result;
 if(!t)result='你已退出或降至参与门槛以下，对手接走合同。';
 else{
  const win=q.roll*100<(q.chance??odds(q,null));
  r.last=k??null;r.blocked=win?k??null:null;
  if(win)r.losses=(r.losses||0)+1;
  else r.wins=(r.wins||0)+1;
  r.heat=clamp(r.heat+(win?1:-1),0,5);
  const shift=win?1:-2;
  if(t.stock&&!win){
   const l=listing(t.i);
   if(opponent(t.i)===r&&available(t.i)>0&&l.other<l.size*.5&&s.shares[t.i].qty<l.size*.5){
    l.raid=s.t+1;
    warn('stock',r.name+'利用合同胜利，下月将溢价争夺'+t.name+'的控股权。')
   }
  }
  result=(k==null?'交给团队处理':k===3?'主动让利':counters[k])+(win?'，守住合同。':'，合同被抢。');
  if(t.stock){
   const f=outlook(t.i);f.orders+=shift;
   result+='本季订单评分 '+(win?'+1':'−2')+'。'
  }else{
   const firm=capital().firms[t.i],delta=round(firm.value*(win?.04:-.09));
   firm.value=clamp(firm.value+delta,0,30000000);
   if(!win)firm.deployUntil=Math.max(s.t+1,firm.deployUntil||0);
   result+=win?'估值上涨 4%。':'估值下跌 9%，本月和下月暂停分红。'
  }
  if(!win)r.cash+=round(q.budget*1.45)
 }
 const msg=q.name+' · '+r.name+attacks[q.move]+'。'+result;
 d.past.unshift(stamp(s.t)+' · '+msg);d.past.length=Math.min(d.past.length,6);
 log('stock',msg,'business');warn('stock',msg)
}
function duelPanel(){
 const d=rivalState(),q=d.active,team=rivalsDesk();
 let html='';
 if(q){
  const r=team[q.j];
  html=box(row('<b>'+r.name+' · '+attacks[q.move]+'</b>',stamp(q.end-1)+'底前')+
   note(q.name+' · 对手投入 '+money(q.budget)+'。'+(q.repeat?'上次被你挡住，这次换了打法。':'')+(q.stock?'守住订单评分 +1，失守 −2，影响本季财报。走访后再决定可提高胜算。':'守住估值 +4%，失守 −9% 并停两期分红。'))+
   (q.answer!=null?note('已决定 · '+[...counters,'主动让利'][q.answer]+' · 胜算 '+q.chance+'%'):
    note('团队自行应对胜算 '+odds(q,null)+'%。选定后本季无法更改。除让利外，同一方案 5 个月内不能再用。')+
    [...counters,'主动让利'].map((label,k)=>{
     const fee=duelExpense(q,k),busy=s.t<d.busy?.[k];
     return opt(label+' · '+(busy?'执行中':odds(q,k)+'%'),busy?'上次方案尚未结束':k===r.last?'上次用过，对手有准备':k===q.move?'针对这次攻势':k===3?'压缩利润争取续约':'常规应对',money(fee),()=>{
      if(busy||q.answer!=null||s.cash<fee||d.active!==q)return;
      q.answer=k;q.chance=odds(q,k);if(k!==3){d.busy??={};d.busy[k]=s.t+5};pay(label,-fee);
      const page=popup.dataset.page;render();openPanel(page)
     },busy||s.cash<fee)
    }).join('')))
 }
 return html+'<details><summary>资本对手 · 最近交锋</summary>'+note('持股满 5% 或控股估值至少两万的街坊企业，会引来季度竞争。对手记得上次的应对方式。')+
 team.map((r,j)=>box(row(r.name+' · '+['盯经营弱点','截龙头订单','争上市公司'][j],money(r.cash))+note('对方战绩 '+(r.wins||0)+' 胜 '+(r.losses||0)+' 负 · 机构累计注资 '+money(r.backing||0)+' · 本季外地业务净收入 '+money(r.flow||0)))).join('')+d.past.map(a=>note(a)).join('')+'</details>'
}
