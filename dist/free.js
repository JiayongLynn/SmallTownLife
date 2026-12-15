'use strict';
function freeLife(name){
  const life=newLife(name);
  life.cash=life.peak=life.low=120;
  life.arrival=true;
  life.ledger=[{t:0,label:'到站时的现金',n:120}];
  life.log=[{t:0,i:'wallet',msg:'18 岁，揣着 ¥120 到了晴海镇。'},
    {t:0,i:'house',msg:'租金和生活费每月要花 ¥1,800。',go:'wallet'},
    {t:0,i:'pin',msg:'夜市灯亮了，码头也在招人。',go:'roam'}];
  return life;
}
const venues=[
  ['港口夜市',25,[1.35,1.15,.78]],['老车站',12,[1,1.35,.65]],['海边步道',5,[.84,.72,1.42]]
];
const goods=[['热饮',3,10],['饭团',5,14],['手作明信片',2,9]];
function weather(){return s.city?sky():'小雨'}
function offerNumbers(place,item,qty,price,help){
  const [,fee,fit]=venues[place], [name,cost,usual]=goods[item];
  const capital=fee+cost*qty;
  const rain=['小雨','阵雨'].includes(weather());
  const flow=[1,1.25,.68][s.market]*(rain?[1.32,.95,.58][item]:item===2?1.18:1);
  const demand=round(55*flow*fit[item]*(1+s.skill/240)*(help?1.35:1)*Math.pow(usual/price,1.9));
  const sold=rate=>Math.min(qty,Math.max(0,round(rate*demand)));
  const net=n=>n*price-capital-(help?Math.floor(n*price*.15):0);
  return {name,fee,cost,usual,capital,sold,net};
}
function sellBatch(place,item,qty,price,friend,rate=.48+Math.random()*1.04){
  const f=s.contacts.find(x=>x.id===friend);
  if(![place,item,qty,price].every(Number.isSafeInteger)||!venues[place]||!goods[item]||qty<1||qty>250||price<1||price>80||s.hp<=5)return;
  const o=offerNumbers(place,item,qty,price,!!f);
  if(!spend(s.city?180:1,o.capital))return;
  const sold=o.sold(rate),revenue=sold*price,profit=o.net(sold);
  pay('出摊进货及摊租',-o.capital);pay('摆摊营业额',revenue);
  if(f){pay('搭档分成',-Math.floor(revenue*.15));connect(friend,8)}
  stats(-5,profit>=0?4:-4,1);
  const msg='在'+venues[place][0]+'卖了 '+sold+' 份'+o.name+'，净'+(profit<0?'亏':'赚')+money(Math.abs(profit))+'。';
  log('shop',msg,'stall');
  if(profit>0)milestone('shop','第一次靠摆摊赚钱。','street');
  s.lastStall={place,item,qty,price,sold,revenue,profit,fee:o.fee,capital:o.capital,share:revenue-profit-o.capital,friend};
  checkEnd();
  return s.lastStall;
}
function stroll(){
  const id=pick(locals.map((_,i)=>i).filter(i=>!s.city||s.city.people[i].away<=dayNo()));
  if(id==null){stats(5,8);return '今天，海边只有你。'}
  const familiar=!!friendById(id);
  connect(id,familiar?12:20);stats(5,8);
  const msg=(familiar?'碰到老朋友':'在堤坝上认识了')+locals[id][0]+'，对方'+locals[id][2];
  log('social',msg,'social');return msg;
}
function registerFree(){
  Object.assign(names,{roam:'逛逛小镇',stall:'街头摆摊',shore:'海边步道',pier:'老码头',receipt:'收摊算账'});
    const select=(id,list,k)=>'<select id="'+id+'">'+list.map(([n,i])=>'<option value="'+i+'" '+(k===i?'selected':'')+'>'+n+'</option>').join('')+'</select>';
  const field=(label,html)=>'<label>'+label+html+'</label>';
  panels.stall=()=>{
    const prev=s.lastStall||{};
    return note(weather()+' · 经济'+weatherNames[s.market]+' · 可用 '+money(s.cash)+' · '+clockText(now()))+
    '<div class="stallForm">'+
    field('在哪里卖',select('venue',venues.map(([name,fee],i)=>[name+' · 摊租 '+money(fee),i]),prev.place??0))+
    field('卖什么',select('goods',goods.map(([name,cost],i)=>[name+' · 成本 '+money(cost),i]),prev.item??0))+
    '<div class="flex">'+field('进货量（份）','<input id="batch" type="number" min="1" max="250" value="'+(prev.qty||30)+'">')+
    field('每份售价（元）','<input id="price" type="number" min="1" max="80" value="'+(prev.price||10)+'">')+'</div>'+
    field('和谁一起',select('helper',[['独自出摊',-1],...s.contacts.filter(p=>s.city.people[p.id].away<=dayNo()).map(p=>[locals[p.id][0]+' · 分营业额 15%',p.id])],prev.friend??-1))+'</div>'+
    '<div class="box" id="preview" aria-live="polite"></div>'+mainBtn('出摊 · 3 小时',()=>{
      const x=sellBatch(...stallValues());
      if(x){s.city.place=['market','station','sea'][x.place];finish();if(!popup.open)openPanel('receipt')}
    })+note('出摊消耗 5 健康，能力 +1。定价越高，顾客越少。滞销的货当天清掉。朋友帮忙能多招揽 35% 的顾客，好感 +8。')+
    mini('去其他地方',go('roam'))
  };
  panels.receipt=()=>{
    const x=s.lastStall;
    return box(row('本次净收益',amount(x.profit))+row(goods[x.item][0]+' · 售出',x.sold+' / '+x.qty+' 份')+
      row('进货和摊租',amount(-x.capital))+row('营业额',amount(x.revenue))+(x.friend>=0?row('朋友分成',amount(-x.share)):'')+row('钱包余额',money(s.cash)))+
      note(x.sold===x.qty?'收摊时一份都没剩。下次要多备点货吗？':'剩下 '+(x.qty-x.sold)+' 份没卖出。下次可以换地点、调低价格或少进货。')+
      mainBtn('再摆一次',go('stall'))+mini('回到小镇',closePanel)
  }
}
function stallValues(){return ['venue','goods','batch','price','helper'].map(k=>Number($(k).value))}
function previewStall(){
  if(!$('preview'))return;
  const [v,i,q,p,f]=stallValues();
  const button=popup.querySelector('.primary');
  button.disabled=true;
  if(!Number.isInteger(q)||!Number.isInteger(p)||q<1||q>250||p<1||p>80){
    $('preview').textContent='进货 1 至 250 份，售价 1 至 80 元，请填写整数。';return
  }
  const a=offerNumbers(v,i,q,p,f>=0);
  const lock=v===0&&hour()>=1&&hour()<17?'夜市 17:00 开张':reason(1,a.capital)||(s.hp<=5?'先休息':'');
  $('preview').innerHTML=row('本钱',money(a.capital))+row('常见售价',money(a.usual))+
    row('预计卖出',a.sold(.48)+' 至 '+a.sold(1.52)+' 份')+
    row('预计盈亏',amount(a.net(a.sold(.48)))+' 至 '+amount(a.net(a.sold(1.52))))+
    (lock?'<span class="red">'+lock+'</span>':'');
  button.disabled=!!lock;
}
