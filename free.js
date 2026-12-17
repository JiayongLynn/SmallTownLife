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
  ['港口夜市',25,[1.35,1.15,.78,.75,1.1,.85],'夜班工人来吃宵夜'],
  ['老车站',12,[1,1.35,.65,1.3,.6,.5],'赶车的人要带路餐'],
  ['海边步道',5,[.84,.72,1.42,.9,1.15,.8],'游客爱挑纪念品'],
  ['小学门口',15,[.9,1.1,.45,.6,1.65,.4],'放学后玩具最抢手'],
  ['写字楼下',40,[1.55,1.4,.45,1,.3,.9],'午休喝咖啡、买便当'],
  ['花鸟集市',28,[.75,.7,1.1,.85,1,1.6],'熟客专程来买花'],
  ['灯塔观景台',55,[.95,.6,1.6,.7,.7,1.45],'情侣喜欢花和伴手礼'],
  ['渔港早市',18,[1.15,1.2,.35,1.55,.45,.45],'出海前补给日用品']
];
const goods=[
  ['热饮',3,10,0],['饭团',5,14,1],['手作明信片',2,9,2],
  ['冰柠茶',4,12,0],['烤鱿鱼',10,23,1],['贝壳风铃',9,22,2],
  ['折叠雨伞',12,26,3],['防晒帽',8,19,3],['泡泡棒',3,9,4],
  ['纸风筝',6,16,4],['向日葵',7,18,5],['满天星花束',18,38,5]
];
function drawRivals(){
  const rivals={};
  venues.forEach((_,v)=>goods.forEach(([,cost,usual],i)=>{
    if(Math.random()>.32)return;
    const type=pick([0,1,2]);
    rivals[v+'-'+i]={type,price:usual+type-2,floor:cost+1+type,
      left:8+Math.floor(Math.random()*46),round:0};
  }));
  if(!s.t)rivals['0-0']={type:0,price:9,floor:5,left:10,round:0};
  return rivals;
}
function rivalAt(v,i){const r=streetMarket().rivals[v+'-'+i];return r&&(s.city?.capital?.shops[r.type]||s.city?.capital?.ventures?.held?.[r.type])?undefined:r}
function addCrates(i,q,cost){
  (s.crateCost??=[])[i]=inventoryCost(i)+cost;
  (s.crates??=[])[i]=stockLeft(i)+q;
}
function inventoryCost(i){return s.crateCost?.[i]??stockLeft(i)*goods[i][1]}
function useCrates(i,q){
  if(!q)return 0;
  const cost=round(inventoryCost(i)*q/stockLeft(i));
  (s.crateCost??=[])[i]=inventoryCost(i)-cost;
  s.crates[i]-=q;
  return cost;
}
function buyRival(v,i){
  const r=rivalAt(v,i);
  if(!r?.left||s.cash<r.price*r.left)return false;
  const cost=r.price*r.left;
  pay('包下同行的'+goods[i][0],-cost);
  addCrates(i,r.left,cost);
  r.left=0;
  return true;
}
function bid(v,i,price){
  const r=rivalAt(v,i);
  if(!r?.left||!stockLeft(i)||r.round>=3||!Number.isInteger(price)||price<1||price>80)return false;
  const old=r.price;
  r.round++;
  if(price<=old){
    const match=Math.random()<[.95,.65,.25][r.type];
    if(match)r.price=Math.min(old,Math.max(r.floor,price-(r.type===1?0:1)));
  }else if(Math.random()<[.15,.45,.8][r.type]){
    r.price=Math.min(price,old+2,goods[i][2]+3);
  }
  r.reply='你报 '+money(price)+'，'+(r.price===old?'对方坚持原价。':r.price<old?'对方压到 '+money(r.price)+'。':'对方跟着涨到 '+money(r.price)+'。');
  return true;
}
function streetMarket(){
  if(s.street?.month!==s.t){
    const place=s.t===0?3+Math.floor(Math.random()*4):Math.floor(Math.random()*venues.length);
    s.street={month:s.t,place,closed:s.t===0?7:(place+1+Math.floor(Math.random()*(venues.length-1)))%venues.length,
      item:s.street?.month===s.t-1?s.street.next:s.t===0?6:Math.floor(Math.random()*goods.length),next:Math.floor(Math.random()*goods.length),visits:{}};
  }
  s.street.rivals??=drawRivals();
  return s.street;
}
function streetNews(){
  const m=streetMarket();
  return note('本月热卖 · '+goods[m.item][0]+' 需求 +50%。赶集 · '+venues[m.place][0]+'人流 +40%，'+venues[m.closed][0]+'修路减半。下月热卖预告 · '+goods[m.next][0]+'。');
}
function stockLeft(i){return s.crates?.[i]||0}
function restock(i,q){
  if(!Number.isInteger(i)||!goods[i]||!Number.isSafeInteger(q)||q<1||q>250)return;
  const cost=q*goods[i][1];
  if(cost>s.cash)return;
  pay('囤货 · '+goods[i][0],-cost);
  addCrates(i,q,cost);
  return true;
}
function weather(){return sky()}
function offerNumbers(place,item,qty,price,help,mode=0){
  const [,rent,fit]=venues[place], [name,cost,usual]=goods[item];
  const plan=pitch(place,item,qty,price,mode),unit=price+plan.extra,fee=rent+plan.fee;
  const buy=Math.max(0,qty-stockLeft(item)),capital=fee+cost*buy+plan.buy*goods[plan.side][1];
  const rain=['小雨','阵雨'].includes(weather());
  const m=streetMarket(),visits=m.visits[place+'-'+item]||0;
  const climate=rain?[1.32,.95,.58,.5,.8,.7,2.2,.35,.45,.25,.8,.8][item]:
    item===9&&weather()==='海风'?2:[1,1,1.18,1.4,1,1,.45,1.6,1,1,1,1][item];
  const crowd=place===m.place?1.4:place===m.closed?.5:1;
  const hot=item===m.item?1.5:1;
  const flow=localMultiplier([1,0,2].indexOf(place),false)*[1,1.25,.68][s.market]*climate*crowd*hot*Math.max(.35,.8**visits);
  const base=29*(goods[item][3]<2?1+recordFor(0).skill/500:1)*flow*fit[goods[item][3]]*(1+s.skill/240)*(help?1.35:1);
  const demand=n=>round(base*Math.min(2,Math.pow(usual/n,2.35)));
  const rival=rivalAt(place,item);
  function split(rate,uncapped=false){
    const customers=round(rate*demand(price)*plan.factor);
    if(!rival?.left)return [uncapped?customers:Math.min(qty,customers),0];
    const theirs=round(rate*demand(rival.price));
    const share=price===rival.price ? .5 : price<rival.price ? .2 : .8;
    const taken=Math.min(rival.left,round(Math.min(customers,theirs)*share));
    const ours=uncapped?customers-taken:Math.min(qty,customers-taken);
    return [ours,Math.min(rival.left,Math.max(taken,theirs-ours))];
  }
  const sold=rate=>split(rate)[0];
  const net=n=>n*unit-capital-(help?Math.floor(n*unit*.15):0);
  return {item,name,fee,cost,usual,capital,sold,net,buy,split,unit,mode,plan};
}
function sellBatch(place,item,qty,price,friend,rate=undefined,mode=0){
  const f=s.contacts.find(x=>x.id===friend);
  if(![place,item,qty,price].every(Number.isSafeInteger)||!venues[place]||!goods[item]||qty<1||qty>250||price<1||price>80||s.hp<=5)return;
  const o=offerNumbers(place,item,qty,price,!!f,mode);
  const conditions=streetRisk(place);
  if((conditions.checked&&!conditions.event)||!spend(180,o.capital))return;
  rate??=conditions.mult*(.35+Math.random()*1.15);
  const sold=o.sold(rate),revenue=sold*o.unit,profit=o.net(sold);
  pay('出摊进货及摊租',-o.capital);pay('摆摊营业额',revenue);
  if(f){pay('搭档分成',-Math.floor(revenue*.15));connect(friend,8)}
  const rival=rivalAt(place,item),otherSold=o.split(rate)[1];
  o.wanted=o.split(rate,true)[0];
  if(rival)rival.left-=otherSold;
  addCrates(item,o.buy,o.buy*o.cost);
  if(sold){gainField(2);if(goods[item][3]<2)gainField(0)}
  const side=o.plan.side;
  if(o.plan.buy)addCrates(side,o.plan.buy,o.plan.buy*goods[side][1]);
  const waste=spoiled(item,qty,sold),sideWaste=o.plan.bundle?spoiled(side,qty,sold):0;
  const margin=revenue-Math.floor(f?revenue*.15:0)-o.fee-useCrates(item,sold+waste)-(o.plan.bundle?useCrates(side,sold+sideWaste):0);
  const remaining=stockLeft(item);
  delete s.stallDraft;
  const key=place+'-'+item,m=streetMarket();
  m.visits[key]=(m.visits[key]||0)+1;

  stats(-5,margin>=0?4:-4,1);
  recordStreet(place,item,sold,price);
  const msg='在'+venues[place][0]+'卖了 '+sold+' 份'+o.name+'，净'+(margin<0?'亏':'赚')+money(Math.abs(margin))+'。';
  log('shop',msg,'stall');
  if(margin>0)milestone('shop','第一次靠摆摊赚钱。','street');
  s.lastStall={mode,review:conditions.detail+'。'+(waste+sideWaste?'餐饮损耗 '+(waste+sideWaste)+' 份。':'')+stallReview(place,item,o,sold,margin),place,item,qty,price,sold,revenue,profit,margin,remaining,otherSold,fee:o.fee,capital:o.capital,share:revenue-profit-o.capital,friend};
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
  const envelope=()=>storyState().envelope?'':opt('捡到一只鼓鼓的信封','摊车底下压着 ¥2,400，封口写着「末班船」。','拆开看',()=>{
    storyState().envelope=true;
    s.plot.queue.unshift({key:'envelope',due:s.t,id:6});render();openPanel('story');
  });
  const select=(id,list,k)=>'<select id="'+id+'">'+list.map(([n,i])=>'<option value="'+i+'" '+(k===i?'selected':'')+'>'+n+'</option>').join('')+'</select>';
  const field=(label,html)=>'<label>'+label+html+'</label>';
  panels.stall=()=>{
    const prev=s.stallDraft||s.lastStall||{};
    return wholesaleCard()+mini('市集承包 · 招商与供货',go('fair'))+note(weather()+' · 经济'+weatherNames[s.market]+' · 可用 '+money(s.cash)+' · '+clockText(now()))+
    (s.plot?.route?opt('末班船 · 每月送餐','交 20 份饭团，收 ¥240。',s.plot.sent===s.t?'本月已送':stockLeft(1)<20?'库存不足':'交货',()=>{
      useCrates(1,20);s.plot.sent=s.t;pay('末班船送餐',240);render();openPanel('stall');notify('苏禾已签收，收到 ¥240');
    },s.plot.sent===s.t||stockLeft(1)<20):'')+
    streetNews()+box('<b>我的货仓</b>'+ (goods.map(([name],i)=>stockLeft(i)?row(name,stockLeft(i)+' 份'):'').join('')||'<small>还没有存货</small>'))+
    '<div class="stallForm">'+
    field('在哪里卖',select('venue',venues.map(([name,fee],i)=>[name+' · 摊租 '+money(fee),i]),prev.place??0))+
    field('卖什么',select('goods',goods.map(([name,cost],i)=>[name+' · 成本 '+money(cost),i]),prev.item??0))+
    '<div class="flex">'+field('数量（份）','<input id="batch" type="number" min="1" max="250" value="'+(prev.qty||30)+'">')+
    field('每份售价（元）','<input id="price" type="number" min="1" max="80" value="'+(prev.price||10)+'">')+'</div>'+
    field('经营策略',select('pitchMode',[['常规销售',0],['薄利走量 · 需八五折',1],['套餐搭售',2],['推广拉客',3]],prev.mode||0))+field('和谁一起',select('helper',[['独自出摊',-1],...s.contacts.map(p=>[locals[p.id][0]+' · 分营业额 15%',p.id])],prev.friend??-1))+'</div>'+
    '<section id="competition"><div id="rivalInfo"></div><div class="flex">'+
    btn('低他 ¥1',()=>rivalAction('cut'),'mini bid')+btn('照标价喊',()=>rivalAction('match'),'mini bid')+btn('提价 ¥2',()=>rivalAction('raise'),'mini bid')+
    '</div>'+btn('包下余货',()=>rivalAction('buy'),'mini take')+'</section>'+
    btn('先去踩点',scoutStreet,'mini scout')+
    '<div class="box" id="preview"   aria-live="polite"></div>'+mainBtn('出摊 · 3 小时',()=>{
      const x=sellBatch(...stallValues(),undefined,Number($('pitchMode').value));
      if(x){s.city.place=['market','station','sea','books','store','market','sea','pier'][x.place];finish();if(!popup.open)openPanel('receipt')}
    })+btn('只进货',()=>{
      const [place,i,q,price,friend]=stallValues();
      if(restock(i,q)){s.stallDraft={place,item:i,qty:q,price,friend,mode:Number($('pitchMode').value)};render();openPanel('stall');notify(goods[i][0]+'入库 '+q+' 份')}
    },'mini purchase')+note('出摊消耗 5 健康，能力 +1。定价越高，顾客越少。优先用库存，不足自动补货。未损耗的余货可跨月保存。只进货按填写数量额外购入，不耗时间。朋友帮忙能多招揽 35% 的顾客，好感 +8。')+
    mini('去其他地方',go('roam'))
  };
  panels.receipt=()=>{
    const x=s.lastStall;
    return box(row('本次利润',amount(x.margin))+row('现金变动',amount(x.profit))+row(goods[x.item][0]+' · 售出',x.sold+' / '+x.qty+' 份')+
      row('进货和摊租',amount(-x.capital))+row('营业额',amount(x.revenue))+(x.friend>=0?row('朋友分成',amount(-x.share)):'')+row('钱包余额',money(s.cash)))+
      note(x.review||'')+wholesaleCard()+(x.otherSold?note('同行卖出 '+x.otherSold+' 份，还剩 '+(rivalAt(x.place,x.item)?.left||0)+' 份。'):'')+
      note('余货已收好，仓库里还有 '+x.remaining+' 份'+goods[x.item][0]+'。')+envelope()+
      mainBtn('再摆一次',go('stall'))+mini('回到小镇',closePanel)
  }
}
function stallValues(){return ['venue','goods','batch','price','helper'].map(k=>Number($(k).value))}
function rivalAction(action){
  const [v,i,q,p,f]=stallValues(),r=rivalAt(v,i);
  if(!r?.left)return;
  const before=s.cash,held=stockLeft(i),count=r.left;
  let price=p;
  if(action==='buy'){
    if(!buyRival(v,i))return;
  }else{
    price=action==='cut'?r.price-1:action==='raise'?Math.min(80,Math.max(p,r.price)+2):p;
    if(!bid(v,i,price))return;
  }
  s.stallDraft={place:v,item:i,qty:action==='buy'?Math.min(250,stockLeft(i)):q,price,friend:f,mode:Number($('pitchMode').value)};
  const scroll=popup.scrollTop;
  render();openPanel('stall');
  if(action==='buy'){
    const receipt=document.createElement('div');
    receipt.className='box';
    receipt.setAttribute('role','status');
    receipt.innerHTML='<b class="green">已包下 '+count+' 份'+goods[i][0]+' · 扣款 '+money(before-s.cash)+'</b>'+
      row('钱包',money(before)+' → '+money(s.cash))+row('货仓',held+' → '+stockLeft(i)+' 份')+
      note('已入库。下方数量是本次准备出售的份数，出摊还需付摊租。');
    popup.querySelector('.content').prepend(receipt);
    popup.scrollTop=0;
  }else popup.scrollTop=scroll;
}
function showRival(v,i){
  const r=rivalAt(v,i),board=$('competition');
  board.hidden=!r?.left;
  if(!r?.left)return;
  const [name,style]=[['阿杰','爱打价格战'],['周姐','喜欢跟价'],['老高','看重利润']][r.type];
  $('rivalInfo').innerHTML=row('<b>'+name+'也卖'+goods[i][0]+'</b>',money(r.price)+' × '+r.left+' 份')+
    note(style+' · 还可喊价 '+(3-r.round)+' 次。'+(r.reply||'低价先卖，同行卖光后客人会回流。'));
  const empty=!stockLeft(i);
  if(empty)$('rivalInfo').innerHTML+=note('没有'+goods[i][0]+'，暂时不能喊价。先点下方「只进货」，也可以直接包下余货。');
  board.querySelectorAll('.bid').forEach(b=>b.disabled=empty||r.round>=3);
  const buy=board.querySelector('.take');
  const total=r.price*r.left;
  buy.textContent='包下 '+r.left+' 份 · '+money(total)+(total>s.cash?'（还差 '+money(total-s.cash)+'）':' 入库');
  $('rivalInfo').innerHTML+=row('可用 '+money(s.cash),'已有 '+stockLeft(i)+' 份');
  const unit=Math.ceil((total+venues[v][1])/(r.left*($('helper').value==='-1'?1:.85)));
  $('rivalInfo').innerHTML+=note('只卖这批货，含摊租和分成，全部卖完每份至少 '+money(unit)+' 才保本。');
  buy.disabled=r.price*r.left>s.cash;
}
function previewStall(event){
  if(!$('preview'))return;
  if(event?.target.id==='goods')$('price').value=goods[Number($('goods').value)][2];
  const [v,i,q,p,f]=stallValues();
  for(const option of $('venue').options){
    const j=Number(option.value);
    option.textContent=venues[j][0]+' · '+money(venues[j][1])+(rivalAt(j,i)?.left?' · 有同行':'');
  }
  showRival(v,i);
  const button=popup.querySelector('#preview + .primary');
  const purchase=popup.querySelector('.purchase');
  const valid=Number.isInteger(q)&&q>=1&&q<=250;
  purchase.disabled=!valid||s.cash<q*goods[i][1];
  purchase.textContent=valid?'只进货 · 另买 '+q+' 份 '+goods[i][0]+' · '+money(q*goods[i][1]):'只进货';
  button.disabled=true;
  if(!Number.isInteger(q)||!Number.isInteger(p)||q<1||q>250||p<1||p>80){
    $('preview').textContent='进货 1 至 250 份，售价 1 至 80 元，请填写整数。';return
  }
  const a=offerNumbers(v,i,q,p,f>=0,Number($('pitchMode').value));
  const cost=inventoryCost(i)+a.buy*a.cost;
  const side=a.plan.side,sideCost=a.plan.buy*goods[side][1];
  const margin=n=>a.net(n)+a.buy*a.cost+sideCost-round(cost*(n+spoiled(i,q,n))/(stockLeft(i)+a.buy))-(a.plan.bundle?round((inventoryCost(side)+sideCost)*(n+spoiled(side,q,n))/(stockLeft(side)+a.plan.buy)):0);
  const r=streetRisk(v);
  const lock=r.checked&&!r.event?'这里今天封场，换个地点吧':v===0&&hour()>=1&&hour()<17?'夜市 17:00 开张':reason(180,a.capital)||(s.hp<=5?'先休息':'');
  const d=stalls().order;
  const alert=d?.accepted&&(d.i===i||a.plan.bundle&&a.plan.side===d.i)?note('团购留货提醒 · 已答应交 '+d.count+' 份'+goods[d.i][0]+'，这次出摊可能动用备货。'):'';
  const middle=a.sold(.925*(r.checked?r.mult:1));
  $('preview').innerHTML=alert+riskNote(v,a)+previewPitch(a)+row('中等客流试算 · '+middle+' 份',amount(margin(middle)))+note(venues[v][3]+' · 同地同款本月已摆 '+(streetMarket().visits[v+'-'+i]||0)+' 次，重复出摊客流会减少。')+row('用库存 '+(q-a.buy)+' · 补货 '+a.buy+' · 含摊租',money(a.capital))+row('常见售价',money(a.usual))+
    row('销量范围',a.sold(r.low)+' 至 '+a.sold(r.high)+' 份')+
    row('低 / 高客流利润',amount(margin(a.sold(r.low)))+' 至 '+amount(margin(a.sold(r.high))))+
    row('预计现金变化',amount(a.net(a.sold(r.low)))+' 至 '+amount(a.net(a.sold(r.high))))+
    (lock?'<span class="red">'+lock+'</span>':'');
  button.disabled=!!lock;
}
