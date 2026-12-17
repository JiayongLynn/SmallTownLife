// 同一份招标和市场结果由全城共用。未参与也能观察行情。
const tenders=[
 ['海边音乐节','文旅','给三千名乐迷安排补给摊。','主舞台积水，主办方想把摊位搬进体育馆。','加租室内场地','加开夜班巴士，预售票提前售罄。','隔壁城市撞档，艺人临时取消演出。',7,2,1],
 ['码头冷链线','航运','接下渔船到港后的第一批鲜货。','凌晨制冷机停了，冰库只够撑到天亮。','调外港冷藏车','新航线获批，鲜货当晚就进城。','通关延误，第一批货坏在码头。',8,0,2],
 ['老街花市','消费','把空铺改造成周末花市。','连日暴雨，露天花架开始积水。','搭棚抢救鲜花','游客排到了旧车站，沿街商户纷纷续约。','雨水泡坏了花根，开市当天半条街撤摊。',0,1,0],
 ['山海摄影季','文旅','承办沿海步道的摄影展和游客接待。','海风卷坏展板，原定步道临时封闭。','改租旧仓库办展','一张日出照片带火了整条步道。','交通管制延长，旅行团集体退票。',1,2,0],
 ['港区储能站','能源','为码头夜市铺设储能设备。','旧线路负荷超标，验收卡在最后一天。','更换配电柜','首批商户接入，夜市终于不用轮流停电。','验收延期，部分商户改签了别家。',4,0,2],
 ['小镇阅读周','消费','给学校和书店搭建流动书市。','一批书印错了页码，学校要求换货。','连夜补印','学校续订全年书单，书市挤满了人。','家长大量退订，仓库里还堆着半车书。',5,1,1]
];
function ventures(){
 const c=capital();
 if(!c.ventures){
  c.ventures={history:[],closed:[],dividends:0,record:0};
  for(const e of s.ledger)if(s.city.people.some((_,i)=>e.label===sender(i)+'分红'))c.ventures.dividends+=e.n;
 }
 return c.ventures
}
function offer(){
 const v=ventures();
 if(!v.current){
  const id=pick(tenders.map((_,i)=>i).filter(i=>i!==v.previous));
  v.current={id,start:s.t,signal:pick([-1,0,1]),draw:Math.random(),issue:Math.random()<.64}
 }
 return v.current
}
function operationRows(){
 const c=capital(),a=[];
 if(s.shop)a.push(['shop',s.shop,shops[s.shop.id][0],shops[s.shop.id][1],salvage()]);
 c.firms.forEach((f,i)=>{if(f.owned)a.push(['firm',f,sender(i),0,round(stake(f)*.95),i])});
 for(const [id,x] of Object.entries(c.shops))a.push(['chain',x,chains[id][1],chains[id][2],round(x.value*.95),+id]);
 return a
}
function account([kind,x,name,base]){
 if(!x.book){
  const purchase=kind==='firm'?'入股 · '+name:kind==='chain'?'收购 · '+name:'开一家'+name;
  const idx=s.ledger.map(e=>e.label).lastIndexOf(purchase);
  const history=s.ledger.slice(idx+1);
  const paid=kind==='shop'?x.total:history.filter(e=>e.label===name+(kind==='firm'?'分红':'经营')).reduce((n,e)=>n+e.n,0);
  x.book={cost:idx>=0?-s.ledger[idx].n:base,paid,unknown:idx<0,mode:0,fees:kind==='shop'?history.filter(e=>e.label==='做街头推广').length*600:0}
 }
 return x.book
}
function closeBook(x,price){
 const entry=operationRows().find(r=>r[1]===x);if(!entry)return;
 const b=account(entry),v=ventures();
 v.closed.unshift({name:entry[2],paid:b.paid,net:b.unknown?null:b.paid+price-b.cost-b.fees,t:s.t});
 v.closed.length=Math.min(v.closed.length,12)
}
function modeOf(x){return x.book?.mode||0}
function bookIncome(x,n){
 if(x.book)x.book.paid+=n
}
function switchMode(x,k){
 const top=popup.scrollTop;x.book.mode=k;render();openPanel('business');popup.scrollTop=top
}
const plans={
 firm:[['按股分红','正常营业时按上月持股份额价值的 0.4% 或 1.2% 分红，停业不分。'],['多分现金','分红 ×1.8，额外分红从公司估值扣除，影响以后分红。'],['留利扩张','不拿现金，分红用于扩张，管理费扣除后等额增加公司估值。']],
 shop:[['日常经营','每月口碑 −4，正常客流。'],['社区会员','每月拿出基础营收的 15% 维护熟客，口碑净增 6，逐月提高利润。'],['接团购','口碑至少 35 时多赚基础营收的 55%，否则少赚 20%。每月消耗 16 口碑。']],
 chain:[['原班经营','每月可能损失估值的 16%。'],['保底出租','每月收估值的 0.8%，免经营亏损，不能为项目供货。'],['连锁扩张','月盈亏放大至 1.7 倍，估值上限升至原价两倍，跌破原价 45% 仍会清盘。']]
};
function support(q){
 const a=tenders[q.id],c=capital(),list=[];
 if(s.shop&&s.shop.rep>=30)list.push([shops[s.shop.id][0],s.shop.id===a[8]?15:6]);
 for(const [id,x] of Object.entries(c.shops))if(modeOf(x)!==1)list.push([chains[id][1],+id===a[9]?12:4]);
 if(c.firms[a[7]].owned&&!c.firms[a[7]].refit&&s.city.people[a[7]].step>=2&&!biography(a[7]).split)list.push([sender(a[7]),15]);
 c.firms.forEach((f,i)=>{if(i!==a[7]&&f.owned&&f.pivot===1&&!f.refit)list.push([companyName(i,f),8])});return list
}
function odds(q){
 return clamp(66-fightContract(q)+q.signal*12+Math.min(12,ventures().record*4)+(q.bid?Math.min(30,support(q).reduce((n,x)=>n+x[1],0)):0)+(q.response==='fix'?22:0)-(q.problem?20:0),10,95)
}
function proceeds(q,won){
 if(q.response==='exit')return round(q.bid*.7);
 const share=q.response==='share';
 return round(q.bid*(won?(share?1.28:1.72):(share?.83:.35)))
}
function settleTender(q){
 const v=ventures(),a=tenders[q.id],won=q.draw<(q.lock??odds(q))/100;
 const rival=opponent(q.id);
 if(q.bid&&q.response!=='exit'){
  rival.heat=clamp(rival.heat+(won?1:-1),0,5);
  rival.cash=Math.max(0,rival.cash+round(q.bid*(won?-.12:.22)));
 }
 for(const f of capital().firms)if(q.bid&&q.response!=='exit'&&f.owned&&f.pivot===1&&!f.refit)f.value=clamp(f.value+(won?1:-1)*Math.min(round(f.value*.08),round(q.bid*.18)),0,30000000);
 const reply=a[won?5:6],sector=a[1];
 let msg=a[0]+' · '+reply;
 if(q.bid){
  const n=proceeds(q,won),profit=n-q.bid-(q.response==='fix'?round(q.bid*.16):0);
  pay(a[0]+'回款',n);v.profit=(v.profit||0)+profit;
  msg+=' 回款 '+money(n)+'，净盈亏 '+signed(profit)+'。';
  if(q.response!=='exit'){
   v.record=clamp(v.record+(won?1:-1),0,3);
   if(s.shop)s.shop.rep=clamp(s.shop.rep+(won?12:-8));
   if(q.response==='share'){remember(a[7],msg,won?8:-4);memory(a[7],msg)}
  }
  milestone('shop',msg);warn('shop',msg)
 }
 v.history.unshift({msg,t:s.t});v.history.length=Math.min(8,v.history.length);
 log('stock',msg+' '+sector+'板块额外'+(won?'上涨 9%':'下跌 9%')+'。','business');
 v.previous=q.id;v.current=null;
 return {sector,move:won?.09:-.09}
}
function projectTick(){
 rivalStores();
 const q=offer(),age=s.t-q.start;
 if(age===1){
  q.problem=q.issue;
  if(q.bid)warn('shop',tenders[q.id][0]+' · '+(q.problem?tenders[q.id][3]:'预订稳定，合作方提出共担风险。')+' 本月可在手机「经营账本」调整方案。')
 }
 if(age===2&&q.bid){
  q.lock=odds(q);
  log('shop','方案已定，月底交付。','business')
 }
 if(age>=3){
  const effect=settleTender(q);offer();return effect
 }
 return null
}
function projectCard(){
 const q=offer(),a=tenders[q.id],age=s.t-q.start,v=ventures();
 let html=box(row('<b>'+a[0]+'</b>',a[1]+' · 第 '+(age+1)+'/3 月')+
 note(a[2]+['预订偏冷','预订平稳','预订火热'][q.signal+1]+'。'+(age?(q.problem?a[3]:'进展顺利。'):'第二个月可能遇到变故。'))+
 note(opponent(q.id).name+'正在争单 · '+opponent(q.id).style+'，成功率 −'+fightContract(q)+' 个百分点（已计入）。')+row('当前成功率 '+(q.lock??odds(q))+'%',stamp(q.start+2)+'底交付')+
 note('成功或失败给'+a[1]+'股额外 ±9% 波动。履约口碑 +'+v.record*4+'%。'));
 if(!age&&!q.bid){
  const bonus=support(q);
  html+=note('本期适合口碑 30 以上的'+shops[a[8]][0]+'、'+chains[a[9]][1]+'和'+sender(a[7])+'的股份。'+(bonus.length?'参投后加成 '+bonus.map(([n,k])=>n+' +'+k+'%').join('、')+'，最高 30%。':'可独立投标。'));
  for(const n of [12000,50000,120000])html+=choice('投标 · '+money(n),'成功赚 '+money(round(n*.72))+'，失败亏 '+money(round(n*.65))+'。三档选一，资金锁到交付。',60,n,()=>{
   q.bid=n;return '已签约。下月留意履约消息。'
  },n===120000&&!v.record?'先成功交付一次':'')
 }else if(q.bid){
  html+=box(row('已投入',money(q.bid+(q.response==='fix'?round(q.bid*.16):0)))+row('成功 / 失败回款',money(proceeds(q,true))+' / '+money(proceeds(q,false)))+note((({fix:'已追加预算',share:'已共同承包',exit:'已约定撤单',hold:'坚持原方案'})[q.response]||'维持原方案')+' · '+(support(q).map(e=>e[0]).join('、')||'独立承接')));
  if(age===1&&!q.response){
   if(q.problem)html+=choice(a[4],'成功率提高 22 个百分点，最高 95%。',120,round(q.bid*.16),()=>{q.response='fix';return '已经安排补救。'});
   const i=a[7];
   html+=choice('请'+sender(i)+'分担','成功赚 28%，失败亏 17%，成败也影响交情。',60,0,()=>{q.response='share';return '双方签下分担协议。'},(friendById(i)?.love||0)<35||biography(i).split?'需要交情 35 且未决裂':'')+
    choice('撤单止损','交付日退回 70%，不影响口碑。',30,0,()=>{q.response='exit';return '已约定退款。'})+note('不处理则继续原方案。下月初锁定成功率。')
  }
 }else html+=note('本期已截标。可交易相关股票，下期再投标。')
 return html
}
const pivots=[
 ['婚庆花艺社','鲜花配送仓'],['旅拍工作室','证件照连锁'],['动漫展策划社','文创印刷厂'],
 ['宴席私厨','中央厨房'],['展馆设计所','节能工程队'],['文化沙龙','教材配送中心'],
 ['活动咖啡车','烘焙供应站'],['巡演经纪公司','录音棚出租'],['展会贸易行','冷链物流中心']
];
const ownership=f=>f.owned?(f.percent||25):0;
const companyName=(i,f)=>f.pivot?pivots[i][f.pivot-1]:sender(i)+'的生意';
function synergies(){
 const c=capital(),firms=c.firms.filter(f=>ownership(f)>50&&f.pivot===2&&!f.refit);
 return Math.min(3,firms.length)
}
function controlPanel(f,i,b){
 const pct=ownership(f),p=s.city.people[i],love=friendById(i)?.love||0,name=sender(i);
 let html=note(opponent(i).name+'竞购加价 '+rivalTerms(i)+'%（已计入报价）')+'<h3>'+companyName(i,f)+' · '+pct+'%</h3>'+note('控股线 51% · 原股东保留 '+(100-pct-(f.block||0))+'%。每四个月可增持一次，报价随估值、交情和经营压力变化。');
 if(pct<100){
  const extra=Math.min(15,100-pct),control=pct<51&&pct+extra>=51;
  const rival=opponent(i),blocked=Math.max(0,(f.block||0)+pct+extra-100);
  const premium=clamp(10+rivalTerms(i)+(blocked?22:0)+(control?20:0)+(pct>=70?12:0)-Math.floor(love/5)-(p.step<2?15:0),-10,45);
  const price=Math.max(1,round(f.value*extra/100*(1+premium/100)));
  const reluctant=love<35&&p.step>=2&&pct+extra>=51;
  const lock=underwriting().case?.id===i?'先处理急事':s.t<(f.purchase??-4)+4?'持有满四个月再谈':pct+extra>=51&&love<50&&!qualified(i)?'控股需交情 50 或专长':f.refit?'改造中':biography(i).split||biography(i).dispute?'合作破裂':p.away>dayNo()?'暂时离镇':f.value<2000?'暂停交易':'';
  const buy=(cost,force)=>choice('增持到 '+(pct+extra)+'%'+(control?' · 取得控股权':''),force?'额外溢价 30%，交情 −8。':(premium>=0?'溢价 ':'折价 ')+Math.abs(premium)+'% · 资金支付给原股东。',90,cost,()=>{
   opponent(i).heat=Math.min(5,opponent(i).heat+1);f.percent=pct+extra;
   const payout=round(cost*blocked/extra);
   f.block=(f.block||0)-blocked;rival.cash+=payout;f.savings+=cost-payout;f.purchase=s.t;b.cost+=cost;
   const msg='你持有'+name+'公司 '+f.percent+'% 的股份。'+(control?'现在可以决定主营业务。':'');
   remember(i,msg,force?-8:2);memory(i,msg);milestone('shop',msg);return msg
  },lock);
  if(f.block)html+=note(rival.name+'已持有 '+f.block+'%。'+(blocked?'这笔交易要从对手手中回购，报价已含溢价。':'继续观望可能被抢先。'));
  html+=reluctant?note(name+'：“这摊生意我做了这么久，想让我放手，得再加价。” 交情到 35 可正常谈。')+buy(round(price*1.3),true):buy(price,false)
 }
 if(underwriting().case?.id===i)return html+note('急事处理后才能调整股权或改建。');
 if(pct<51)return html+note('控股后可改建为'+pivots[i].join('或')+'。');
 if(f.refit)return html+note('装修中，本月底停发一次分红。');
 html+=note('改造当月停发分红，流失 10% 估值。交情低于 50 时强行转型会让原老板失望。');
 pivots[i].forEach((label,k)=>{
  if(f.pivot===k+1)return;
  const cost=round(4500+f.value*.08);
  html+=choice('改建 · '+label,k?'供应业务 · 分红 ×0.85，撤单概率减半。每家供应商让自营店和非出租门店每月分别多赚基础营收的 8% 和估值的 0.6%，最多三家。':'项目业务 · 分红 ×1.4，撤单概率翻倍。可支援全部招标，成败让估值额外变动 ±15%。',240,cost,()=>{
   f.pivot=k+1;f.refit=true;f.value=round(f.value*.9);b.fees+=cost;
   const msg='原来的招牌卸下来了，换成了“'+label+'”。';
   memory(i,msg);remember(i,msg,love<50?-10:3);milestone('shop',msg);
   send(i,love<50?'老客人在门口站了半天，问我以后还开不开。':'我把老客人的电话都留着了，一起把新店做起来。');return msg
  })
 });
 return html
}
function operatingPage(){
 const v=ventures(),ops=operationRows();
 let html=duelPanel()+groupLink()+roundSummary()+box(row('钱包',money(s.cash))+row('朋友分红累计',amount(v.dividends))+row('项目累计净收益',amount(v.profit||0))+row('供应企业',synergies()+' 家')+
 note('旧档从保留的流水起算。退出净盈亏含现金收益、费用及预计转让款，项目另计。'))+
 '<div class="flex">'+mini('入股与收购',go('wealth'))+mini('团队与分店',go('team'))+mini('开店',go('shop'))+mini('股市',go('stock'))+'</div>';
 if(ops.length)html+=box(ops.map(r=>row(r[2]+(r[0]==='firm'?' '+ownership(r[1])+'%':''),amount(account(r).paid))).join('')+note('以上为累计分红或经营盈亏。')+mini('管理持股和门店',()=>popup.querySelector('#operations').scrollIntoView()));
 html+='<h3>本期商机</h3>'+projectCard()+'<h3 id="operations" style="scroll-margin-top:72px">我的生意</h3>';
 if(!ops.length)html+=note('开店、买下同行或投资朋友后，可在这里管理经营方式和股份。');
 for(const r of ops){
  const [kind,x,name,base,sale,i]=r,b=account(r),firm=kind==='firm',plan=plans[kind];
  html+=box(row('<b>'+name+'</b>',plan[b.mode][0])+row('投入本金',b.unknown?'旧流水不全':money(b.cost))+
   row(firm?'上月分红':'上月经营',amount(x.last??x.profit??0))+row(firm?'累计分红':'累计经营',amount(b.paid))+
   row('改造、带教与分店净投入',money(b.fees))+row('现在可卖',money(sale))+
   row('退出净盈亏',b.unknown?'无法追溯':amount(b.paid+sale-b.fees-b.cost))+
   (firm?controlPanel(x,i,b):kind==='shop'?row('当前口碑',x.rep+'/100'):row('清盘警戒线',money(round(base*.45))))+
   '<h3>持续策略</h3>'+plan.map(([title,desc],k)=>opt(title,desc,k===b.mode?'执行中':'切换',()=>switchMode(x,k),k===b.mode)).join(''))
 }
 html+='<h3>竞争对手</h3>'+rivalsDesk().map(r=>box(row(r.name+' · '+r.style,money(r.cash))+note('竞争强度 '+r.heat+'/5 · 资金同时用于争订单、收购和股市抢筹。'))).join('');html+='<h3>项目回顾</h3>'+v.history.map(h=>note(stamp(h.t-1)+' · '+h.msg)).join('')+
 '<h3>最近退出</h3>'+v.closed.map(h=>box(row(stamp(h.t)+' · '+h.name,h.net===null?'成本未知':amount(h.net))+row('累计现金收益',amount(h.paid)))).join('');
 return html
}
function businessLink(){
 const q=offer();
 return mainBtn('经营账本 · '+tenders[q.id][0]+(q.bid?' · 履约中':''),go('business'))
}
function processStops(){
 s.shares.forEach((x,i)=>{
  if(!x.stop||!x.qty){autoStake(i);return}
  if(x.price<=x.stop.low||x.price>=x.stop.high){
   const label=x.price<=x.stop.low?'止损':'止盈';
   const before=s.cash;trade(i,-x.qty);const msg=stocks[i][0]+'全部'+label+'卖出，到账 '+money(s.cash-before)+'。';
   log('stock',msg,'stock');s.city.lastStop=msg
  }else autoStake(i)
 })
}
function tradingTools(i){
 const x=s.shares[i],q=offer(),sector=tenders[q.id][1];
 const set=(loss,gain)=>()=>{
  if(loss)x.stop={low:Math.floor(x.price*(1-loss)),high:Math.ceil(x.price*(1+gain))};else delete x.stop;
  refreshStock()
 };
 return note(tenders[q.id][0]+' · '+stamp(q.start+2)+'底影响'+sector+'股 ±9% · 当前成功率 '+(q.lock??odds(q))+'%')+
 row('累计已实现盈亏',amount(s.city.stockTotal??s.exchange.realized))+(s.city.lastStop?note(s.city.lastStop):'')+
 (x.qty?note(x.stop?'自动清仓 · 跌至 '+money(x.stop.low)+' 或涨至 '+money(x.stop.high)+'，按实际报价成交。':'自动清仓 · 按设定时股价计算，盘中与跨月均执行，跳空可能超出止损。')+
 '<div class="flex">'+mini('−8% / +15%',set(.08,.15))+mini('−15% / +30%',set(.15,.3))+(x.stop?mini('撤销',set(0)):'')+'</div>':'')
}
names.business='经营账本';panels.business=operatingPage;
// 同一位对手跨市场调动资金，买走的股份不再计入流通盘。
function rivalsDesk(){
 return ventures().rivals??=[
  {name:'梁岚',cash:280000,style:'专抢低价筹码',heat:0},
  {name:'何荣',cash:560000,style:'爱截大单',heat:0},
  {name:'唐骁',cash:950000,style:'偏好争夺控股权',heat:0}]
}
function opponent(i){return rivalsDesk()[(s.city.seed+i)%3]}
function listing(i){
 const x=s.shares[i];
 if(!x.listing)x.listing={size:Math.max(20000+i*2000,Math.ceil(x.qty/100)*100),other:0,mandate:0,div:0};
 return x.listing
}
function available(i){
 const l=listing(i);return l.size-l.other-s.shares[i].qty
}
function buyerLimit(i){
 const x=s.shares[i],l=listing(i);
 return Math.max(0,Math.min(available(i),Math.floor(l.size*.1)-(l.bought||0)))
}
function disclosedTrade(i,qty){
 const x=s.shares[i],l=listing(i),r=opponent(i),was=x.qty-qty;
 if(qty>0)l.bought=(l.bought||0)+qty;
 if(x.qty>=l.size*.05&&was<l.size*.05){
  l.news='首次达到 5%，触发举牌。'+r.name+'开始盯盘。';r.heat=Math.min(5,r.heat+1);
  log('stock',stocks[i][0]+l.news,'stock')
 }
 if(was<=l.size/2&&x.qty>l.size/2){
  l.news='拿到董事会多数席位，可以调整经营方向。';
  milestone('stock','控股了'+stocks[i][0]+'。','board'+i)
 }
 if(x.qty<=l.size/2)l.mandate=0;
 if(qty<0)delete l.auto;
 if(!x.qty)delete x.stop
}
function contest(i,monthly){
 const l=listing(i),x=s.shares[i],r=opponent(i);
 l.bought=0;
 if(x.qty<l.size*.05&&!l.other)return;
 const old=l.other;
 const aggressive=r===rivalsDesk()[2]||x.qty>=l.size*.3;
 const rate=(aggressive?.095:.05)+r.heat*.004;
 if(!l.raid&&l.other>0&&(x.qty<l.size*.05||r.cash<15000||Math.random()<.09)){
  const sold=Math.min(l.other,Math.ceil(l.size*.035));l.other-=sold;r.cash+=sold*x.price
 }else if(!l.raid&&l.other<=l.size/2&&Math.random()<(r===rivalsDesk()[0]&&x.price<stocks[i][1]?.94:.69)){
  const n=Math.min(available(i),Math.floor(r.cash/x.price),Math.floor(rate*l.size));
  l.other+=n;r.cash-=n*x.price
 }
 if(old!==l.other){
  l.news=r.name+(old<l.other?'抢购':'抛出')+Math.abs(old-l.other)+' 股。';
  if(old<=l.size/2&&l.other>l.size/2){l.news+='对方抢先控股。';log('stock',stocks[i][0]+l.news,'stock')}
 }
 if(monthly&&x.qty>l.size/2&&l.mandate===1){
  const n=round(x.qty*x.price*.014);pay(stocks[i][0]+'派息',n);l.div+=n
 }
}
function boardPanel(i){
 const x=s.shares[i],l=listing(i),r=opponent(i),pct=n=>(100*n/l.size).toFixed(2)+'%',limit=buyerLimit(i);
 const buy=n=>()=>{stopQuotes();if(trade(i,n))refreshStock()};
 const control=x.qty>l.size/2;
 let body=row('我 '+pct(x.qty)+(control?' · 控股':x.qty>=l.size*.05?' · 举牌':''),r.name+' '+pct(l.other)+(l.other>l.size/2?' · 控股':''))+
 note('总股本 '+l.size+' · 流通 '+available(i)+' · '+r.name+'可用 '+money(r.cash)+'。'+(l.news||'达到 5% 会引来对手。')+' 每轮最多买 10%，进一轮行情或跨月恢复。');
 const gap=Math.floor(l.size/2)+1-x.qty;
 if(!control&&x.qty)body+=note('控股还差 '+gap+' 股。'+(available(i)<gap?'流通股不足，可向对手协议收购，溢价 '+(l.other>l.size/2?45:22)+'%。':'按现价约需 '+money(gap*x.price)+'。'));
 const n=Math.min(limit,x.qty<l.size*.05?Math.ceil(l.size*.05)-x.qty:Math.floor(l.size/2)+1-x.qty);
 if(n>0)body+=mini((x.qty<l.size*.05?'买至举牌':'增持 '+n+' 股')+' · '+money(x.price*n),buy(n),x.price*n>s.cash);
 if(l.other&&!control){
  const block=Math.min(gap,l.other,Math.max(0,Math.floor(l.size*.1)-(l.bought||0)),Math.ceil(l.size*.05));
  if(block){
   const cost=Math.ceil(block*x.price*(l.other>l.size/2?1.45:1.22));
   body+=mini('从'+r.name+'手里协议收购 '+block+' 股 · '+money(cost),()=>{
    stopQuotes();if(s.cash<cost)return;
    l.other-=block;r.cash+=cost;
    if(!trade(i,block)){l.other+=block;r.cash-=cost;return}
    const premium=cost-block*x.price;pay('协议收购溢价',-premium);x.cost+=premium;l.news='协议成交，溢价已计入成本。';refreshStock()
   },s.cash<cost)
  }
 }
 if(control){
  body+=note('累计派息 '+money(l.div)+' · 失去多数席位后恢复常规。')+
   ['常规经营','现金派息 · 月末市值 1.4%，股价除息 −1%','激进扩张 · 月末额外 60% 涨 8%，否则跌 11%'].map((title,k)=>mini((l.mandate===k?'✓ ':'')+title,()=>{l.mandate=k;refreshStock()},l.mandate===k)).join('')
 }
 return box(body+takeoverTools(i))
}
function fightContract(q){
 const r=opponent(q.id);
 return r.cash>=20000?(r===rivalsDesk()[1]?12:6)+r.heat:0
}
function rivalTerms(i){
 const r=opponent(i);
 return r.cash>50000?5+r.heat*2:0
}
function autoStake(i){
 const x=s.shares[i],l=listing(i),a=l.auto;
 if(!a)return;
 const target=Math.floor(l.size/2)+1-x.qty;
 const n=Math.min(target,buyerLimit(i),Math.floor(Math.min(s.cash,a.left)/x.price));
 if(n>0&&x.price<=a.limit&&trade(i,n)){
  a.left-=n*x.price;
  l.news='委托买入 '+n+' 股，成交价 '+money(x.price)+'。'
 }
 if(a.left<3||x.qty>l.size/2||--a.turns<=0){
  delete l.auto;
  l.news+=x.qty>l.size/2?' 已取得控股权。':' 本次委托结束。'
 }
}
function takeoverTools(i){
 const x=s.shares[i],l=listing(i);
 if(l.auto)return note('正在增持 · 预算余 '+money(l.auto.left)+' · 限价 '+money(l.auto.limit)+' · 剩 '+l.auto.turns+' 轮')+mini('取消增持',()=>{delete l.auto;refreshStock()});
 if(x.qty<l.size*.05||x.qty>l.size*.5)return '';
 const limit=Math.ceil(x.price*1.1);
 return note('委托增持至过半 · 最多 6 轮，含跨月。单股限价 '+money(limit)+'，只买流通股，卖出即取消。')+
 [50000,150000].map(n=>mini('预算 '+money(n),()=>{l.auto={left:n,limit,turns:6};refreshStock()},s.cash<n)).join('')
}
// 对手会买走无人接手的门店。资金被门店占用，转手或租约到期后释放。
function rivalStores(){
 const v=ventures(),c=capital(),q=offer();
 v.held??={};
 for(const [id,deal] of Object.entries(v.held)){
  if(s.t>=deal.until){
   opponent(+id).cash+=chains[id][2];delete v.held[id]
  }
 }
 c.firms.forEach((f,i)=>{
  if(!f.owned||ownership(f)>=51||f.purchase===s.t-1||f.value<2000||(f.block||0)+ownership(f)+15>100||(f.block||0)>=55)return;
  const buyer=opponent(i),price=round(f.value*.15);
  if(buyer.cash>=price&&Math.random()<.45){
   buyer.cash-=price;f.savings+=price;f.block=(f.block||0)+15;
   const msg=buyer.name+'买走了'+sender(i)+'公司 15% 的股份，累计持有 '+f.block+'%。';
   log('shop',msg,'business');send(i,msg,'business')
  }
 });
 const id=q.id%3,cost=chains[id][2],r=opponent(id);
 if(s.t-q.start===1&&!v.held[id]&&!c.shops[id]&&r.cash>=cost){
  v.held[id]={until:s.t+3};r.cash-=cost;
  log('shop',r.name+'抢下'+chains[id][1]+'，三个月内转让加价 18%。','wealth')
 }
}
function shopPressure(){
 if(!s.shop||!s.city)return 0;
 const holder=ventures().held?.[s.shop.id];
 return holder?(modeOf(s.shop)===1?.04:.24):0
}
function shopStrategy(){
 const x=s.shop,p=shopPressure();
 return note('执行「'+plans.shop[modeOf(x)][0]+'」 · 月口碑变化 '+[-4,6,-16][modeOf(x)]+'。'+
 (p?opponent(x.id).name+'在附近压价，少赚基础营收的 '+round(100*p)+'%。社区会员可将影响降到 4%。':'')+
 '经营收益不含开店和推广投入，镇上经济'+weatherNames[s.market]+'。')
}
