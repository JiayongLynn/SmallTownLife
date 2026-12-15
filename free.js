'use strict';
function freeLife(name){
  const life=newLife(name);
  life.cash=life.peak=life.low=120;
  life.arrival=true;
  life.ledger=[{t:0,label:'到站时的现金',n:120}];
  life.log=[{t:0,i:'wallet',msg:'18 岁，揣着 ¥120 到了晴海镇。'},
    {t:0,i:'house',msg:'默认月支出 ¥1,800，点钱包可换房、调整伙食。',go:'wallet'},
    {t:0,i:'pin',msg:'夜市灯亮了，码头也在招人。',go:'roam'}];
  return life;
}
function renderArrival(){
  $('game').classList.add('opening');
  const enter=panel=>()=>{
    s.arrival=false;render();
    if(panel)openPanel(panel)
  };
  const card=(img,label,text,panel)=>btn(tileArt(img)+'<span class="offerBody"><strong>'+label+'</strong><small>'+text+'</small></span>',enter(panel),'shift');
  $('game').innerHTML='<div class="rainScene"><div class="rain"></div></div><header><h1>'+icon('logo')+'小城人生</h1><div class="toolbox">'+
    btn('三天房租挑战',go('challenge'),'sideMode')+btn(icon('save'),go('save'),'square',false,'存档管理')+
    btn(icon('settings'),go('settings'),'square',false,'游戏设置')+'</div></header>'+
    '<div class="openingBody"><div class="deadline">'+icon('pin')+'晴海镇 · 港口老街</div>'+
    '<h2 class="headline">兜里只剩 <em>¥120</em></h2>'+
    '<p class="landlord">末班车开走了。房租月底交，算上吃饭和车费，默认月支出为 <b>¥1,800</b>。</p>'+
    '<div class="arrivalName">'+escapeHTML(s.name)+' · 18 岁 · 初到晴海镇</div>'+
    mainBtn('走进小镇',enter())+'</div>'+
    '<section class="shiftBoard arrival"><div class="chooseHead"><h2>今晚想去哪儿？</h2></div><div class="shifts">'+
    card(5,'夜市摆摊','挑货、定价，自己当老板','stall')+
    card(6,'码头接活','搬货拿日结，也能跟船学手艺','pier')+
    card(7,'海边闲逛','吹吹风，看看会遇见谁','shore')+'</div></section>';
  baseId=counter;
  if(!saved)notify('浏览器未允许保存，关闭后进度会丢失')
}
const venues=[
  ['港口夜市',25,[1.35,1.15,.78]],['老车站',12,[1,1.35,.65]],['海边步道',5,[.84,.72,1.42]]
];
const goods=[['热饮',3,10],['饭团',5,14],['手作明信片',2,9]];
function weather(){return ['小雨','晴天','多云','阵雨','晴天','海风'][s.t%6]}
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
  if(!spend(1,o.capital))return;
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
  const id=pick(locals.map((_,i)=>i));
  const familiar=!!friendById(id);
  connect(id,familiar?12:20);stats(5,8);
  const msg=(familiar?'碰到老朋友':'在堤坝上认识了')+locals[id][0]+'，对方'+locals[id][2];
  log('social',msg,'social');return msg;
}
function registerFree(){
  Object.assign(names,{roam:'逛逛小镇',stall:'街头摆摊',shore:'海边步道',pier:'老码头',receipt:'收摊算账'});
  panels.roam=()=>note(weather()+' · 经济'+weatherNames[s.market]+' · 剩余 '+s.ap+' 点行动')+
    opt('街头摆摊','自己挑地点、定价和备货量，还可以拉朋友入伙。','去看看',go('stall'))+
    opt('老码头','临时工日结，或跟师傅学手艺。','去看看',go('pier'))+
    opt('海边步道','吹风、遇见路人，或接拍游客照。','去看看',go('shore'))+
    opt('小镇行情','房价、股价和最近的生意怎么样？','查看',go('town'));
  panels.shore=()=>note('堤坝那头有人在唱歌，有游客在等日落。')+
    choice('沿海边走走','随机遇见一位街坊 · 健康 +5 · 心情 +8',1,0,stroll)+
    choice('给游客拍照','收入随能力、天气变化，心情 +3。',1,0,()=>{
      const n=round((150+9*s.skill)*(weather()==='晴天'?1.55:.85)*(.55+Math.random()));
      pay('游客约拍',n);s.totalEarned+=n;return doAction('work','帮游客拍照，收到 '+money(n)+'。',0,3,1);
    })+mini('去其他地方',go('roam'));
  panels.pier=()=>note('货船刚靠岸，包工头在找人。搬货和跟船都要忙上一周。')+
    choice('搬货，拿现钱','收入 ¥1,350 · 健康 −14 · 心情 −5',2,0,()=>{
      pay('码头短工',1350);s.totalEarned+=1350;return doAction('work','在码头搬了一周货，拿到 ¥1,350。',-14,-5)
    },s.hp<=14?'先休息':'')+choice('跟船学手艺','补贴 ¥380 · 能力 +4 · 健康 −5',2,0,()=>{
      pay('跟船补贴',380);s.totalEarned+=380;return doAction('learn','学会了看潮汐表，师傅给了 ¥380。',-5,0,4)
    },s.hp<=5?'先休息':'')+mini('去其他地方',go('roam'));
  const select=(id,list,k)=>'<select id="'+id+'">'+list.map(([n,i])=>'<option value="'+i+'" '+(k===i?'selected':'')+'>'+n+'</option>').join('')+'</select>';
  const field=(label,html)=>'<label>'+label+html+'</label>';
  panels.stall=()=>{
    const prev=s.lastStall||{};
    return note(weather()+' · 经济'+weatherNames[s.market]+' · 可用 '+money(s.cash)+' · 剩余 '+s.ap+' 点行动')+
    '<div class="stallForm">'+
    field('在哪里卖',select('venue',venues.map(([name,fee],i)=>[name+' · 摊租 '+money(fee),i]),prev.place??0))+
    field('卖什么',select('goods',goods.map(([name,cost],i)=>[name+' · 成本 '+money(cost),i]),prev.item??0))+
    '<div class="flex">'+field('进货量（份）','<input id="batch" type="number" min="1" max="250" value="'+(prev.qty||30)+'">')+
    field('每份售价（元）','<input id="price" type="number" min="1" max="80" value="'+(prev.price||10)+'">')+'</div>'+
    field('和谁一起',select('helper',[['独自出摊',-1],...s.contacts.map(p=>[locals[p.id][0]+' · 分营业额 15%',p.id])],prev.friend??-1))+'</div>'+
    '<div class="box" id="preview" aria-live="polite"></div>'+mainBtn('出摊 · 1 点行动',()=>{
      const x=sellBatch(...stallValues());
      if(x){render();openPanel('receipt')}
    })+note('出摊消耗 5 健康，能力 +1。定价越高，顾客越少。滞销的货当天清掉。朋友帮忙能多招揽 35% 的顾客，好感 +8。')+
    mini('去其他地方',go('roam'))
  };
  panels.receipt=()=>{
    const x=s.lastStall;
    return box(row('本次净收益',amount(x.profit))+row(goods[x.item][0]+' · 售出',x.sold+' / '+x.qty+' 份')+
      row('进货和摊租',amount(-x.capital))+row('营业额',amount(x.revenue))+(x.friend>=0?row('朋友分成',amount(-x.share)):'')+row('钱包余额',money(s.cash)))+
      note(x.sold===x.qty?'收摊时一份都没剩。下次要多备点货吗？':'剩下 '+(x.qty-x.sold)+' 份没卖出。下次可以换地点、调低价格或少进货。')+
      mainBtn('再摆一次',go('stall'),!s.ap)+mini('回到小镇',closePanel)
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
  const lock=reason(1,a.capital)||(s.hp<=5?'先休息':'');
  $('preview').innerHTML=row('本钱',money(a.capital))+row('常见售价',money(a.usual))+
    row('预计卖出',a.sold(.48)+' 至 '+a.sold(1.52)+' 份')+
    row('预计盈亏',amount(a.net(a.sold(.48)))+' 至 '+amount(a.net(a.sold(1.52))))+
    (lock?'<span class="red">'+lock+'</span>':'');
  button.disabled=!!lock;
}
