'use strict';
const MAX_AP=8;
const jobs = [
  ['便利店店员', 3200, 0], ['摄影助理', 4500, 14], ['平面设计师', 6500, 30],
  ['产品经理', 9200, 50], ['创意总监', 13800, 75]
];
const shops = [['早餐摊', 8500, 3200], ['花店', 26000, 6100], ['海景咖啡馆', 68000, 11200]];
const homes = [['老街小公寓', 260000], ['河畔两居室', 525000], ['山海小别墅', 1060000], ['灯塔海景大宅',3600000], ['云岬庄园',12000000]];
// 前三只保留旧存档的顺序。每个行业都有两家公司，波动率是月度参数。
const stocks = [
  ['海湾电力',16,.05,'能源'],['晴海百货',32,.10,'消费'],['星云科技',65,.17,'科技'],
  ['潮汐风能',42,.14,'能源'],['老街食品',11,.07,'消费'],['灯塔芯片',88,.22,'科技'],
  ['远洋货运',28,.12,'航运'],['青港船厂',54,.18,'航运'],
  ['海角民宿',19,.16,'文旅'],['环岛巴士',12,.09,'文旅'],
  ['白帆药房',36,.06,'医药'],['春芽生物',73,.21,'医药']
];
const sessions=6;
const bulletins=[
  ['能源','热浪将至，电网准备迎峰','用电量创下新高','一场大雨让气温骤降',1],
  ['消费','夜市传出延长营业的消息','摊主拿到了夜间许可','街坊投诉，夜市提前打烊',1],
  ['科技','市里计划采购智能终端','采购清单正式公布','预算被砍，项目搁置',1],
  ['航运','外贸商在码头抢订舱位','出口订单接连落地','客户撤单，空箱堆满码头',1],
  ['文旅','海边音乐节有望重启','首批门票一抢而空','台风预警，演出取消',1],
  ['医药','社区打算增设门诊','新诊所开始招标','门诊计划暂缓',1],
  ['能源','海底电缆疑似老化','检修停机，供电受限','检测通过，全线恢复',-1],
  ['消费','老街传出封路施工的消息','路口围挡，客流锐减','施工改在深夜，客流回暖',-1],
  ['科技','新一批芯片可能延迟交付','关键零件断货','替代方案通过验收',-1],
  ['航运','近海浓雾，港口或将限航','多艘货轮滞留外海','海雾散去，航道重开',-1],
  ['文旅','海滩发现大片漂浮物','浴场暂停开放','海滩清理完毕，游客回流',-1],
  ['医药','药品冷链运输遭遇故障','首批货物报废','备用冷库及时启用',-1],
  ['能源','沿海工厂拟签长期供电合同','三家工厂签下长约','工厂改用自备电源',1],
  ['消费','码头要发一批购物券','商店门口排起长队','消费券仅限外地使用',1],
  ['科技','本地实验室传出技术突破','样机通过测试','测试数据被质疑',1],
  ['航运','邻市打算把货运转到晴海港','新航线正式通航','竞争港口压价抢单',1],
  ['文旅','热播剧组来晴海取景','游客涌入取景地','剧组临时转场',1],
  ['医药','老年体检项目可能扩容','体检预约排到下月','试点人数大幅缩减',1],
  ['能源','风暴逼近海上发电场','部分机组紧急停机','风暴转向，发电量回升',-1],
  ['消费','新商场传出低价促销计划','本地店铺被迫降价','新商场延期营业',-1],
  ['科技','工程师团队疑似集体离职','核心团队转投外地','公司宣布全员留任',-1],
  ['航运','燃油涨价，船队准备削减航次','多条航线停运','港口发放燃油补贴',-1],
  ['文旅','沿海公路疑似出现塌方','旅游大巴被迫绕行','临时便道提前贯通',-1],
  ['医药','部分常用药面临降价','新价格压缩利润','采购量翻倍，薄利多销',-1]
];
function newShare([,price]){return {price,raw:price,qty:0,cost:0,history:[price]}}
const sources=[['街坊耳语',.52],['晴海晚报',.68],['行业快讯',.84]];
// 已公布的线索随进度存档，打开面板不会重抽。每月不重复同一条消息。
function drawTip(seen){
  const cue=pick(bulletins.map((_,i)=>i).filter(i=>!seen.includes(i)));
  return {cue,source:pick([0,0,1,1,2])};
}
function newSession(last=-1){
  return {round:0,...drawTip([last]),seen:[],streak:0,rewarded:false,realized:0};
}
const surprises=[
  ['拿下大单',1],['获大股东增持',1],['宣布回购',1],['业绩超出预期',1],
  ['遭大股东减持',-1],['曝出财务疑点',-1],['核心业务中断',-1],['业绩大幅下滑',-1]
];
function breakingNews(previous){
  // 上轮出现个股异动后，部分资金会追涨杀跌，也可能反向交易。
  if(previous?.target>=0&&!previous.follow&&Math.random()<.45){
    const same=Math.random()<.5;
    return {target:previous.target,follow:true,title:same?'惯性延续':'盘中反转',move:previous.move*(same ? .5 : -.65)};
  }
  const roll=Math.random();
  if(roll<.10){
    const [title,sign]=pick([['资金入场，全线抢筹',1],['恐慌抛售蔓延',-1]]);
    return {target:-1,title,move:sign*(.04+Math.random()*.06)};
  }
  if(roll<.48){
    const [title,sign]=pick(surprises);
    return {target:Math.floor(Math.random()*stocks.length),title,move:sign*(.09+Math.random()*.11)};
  }
}
function restoreMarket(life){
  const shares=life.shares||[];
  life.shares=stocks.map((stock,i)=>shares[i]||newShare(stock));
  life.exchange??=newSession();
}
function quote(x,raw){
  if(x.listing)delete x.listing.book;
  x.raw=clamp(raw,3,9999);
  x.price=round(x.raw);
  x.history.push(x.price);
  if(x.history.length>24)x.history.shift();
}
function signal(cue){return bulletins[cue][4]}
function nextQuote(i,guess=0){
  const m=s.exchange;
  if(s.ended||s.arrival||inOpening()||s.pending!==null||m.round>=sessions||
    !Number.isInteger(i)||!stocks[i]||![-1,0,1].includes(guess))return false;
  const [sector]=bulletins[m.cue];
  const confirmed=Math.random()<sources[m.source][1];
  const event=breakingNews(m.last?.event);
  const shock=signal(m.cue)*(confirmed?1:-1)*(.05+.04*Math.random());
  const before=holdings();
  const marketMove=(Math.random()-.5)*.028+[0,.004,-.004][s.market];
  // 同行业共享消息冲击，个股仍有各自的波动。
  s.shares.forEach((x,j)=>{
    const [,,risk,industry]=stocks[j];
    const extra=event&&(event.target===-1||event.target===j) ? event.move : 0;
    const move=marketMove+extra+(industry===sector?shock:0);
    // 以元为最小报价，低价股也有独立的买卖盘压力，保留未取整的余量。
    const raw=x.raw||x.price;
    const pressure=(Math.random()-.5)*Math.max(1.6,raw*risk);
    quote(x,raw*(1+move)+pressure);
  });
  if(s.city){s.shares.forEach((_,j)=>contest(j,false));processStops()}
  m.round++;
  m.last={cue:m.cue,confirmed,event,delta:holdings()-before};
  if(guess){
    const actual=Math.sign(change(s.shares[i]));
    const hit=actual===guess;
    if(actual)m.streak=hit?m.streak+1:0;
    const reward=!m.rewarded&&m.streak>=3;
    if(reward){stats(0,5);m.rewarded=true;log('stock','连续猜中三轮行情，心情 +5。','stock')}
    m.last.prediction={i,guess,actual,reward};
  }
  m.seen.push(m.cue);
  if(m.round<sessions)Object.assign(m,drawTip(m.seen));
  s.peak=Math.max(s.peak,net());
  return true;
}

const locals = [
 ['林小满','花店店员','在街角给你包了一束雏菊。'],['沈屿','摄影师','教你用旧相机拍海浪。'],
 ['许知夏','插画师','在速写本里画了一只橘猫。'],['陈树','厨师','让你尝了新研发的紫菜饭团。'],
 ['陆遥','建筑师','带你逛了老街的骑楼。'],['江宁','书店店主','推荐了一本旧游记。'],
 ['苏禾','咖啡师','在拿铁上画了一朵云。'],['周雨','乐队主唱','邀请你去听周末的排练。']
];
const seasons = ['春','夏','秋','冬'];
const weatherNames = ['平稳','繁荣','低迷'];
const clamp = (n,low=0,high=100)=>Math.max(low,Math.min(high,n));
const pick = list => list[Math.floor(Math.random()*list.length)];
const round = Math.round;
const money = n => (n<0?'−':'')+'¥'+Math.abs(round(n)).toLocaleString('en-US');
const signed = n => (n>0?'+':'')+money(n);
const date = (t=s.t)=>({year:2026+(s?.era||0)+Math.floor((t+2)/12),month:(t+2)%12+1,season:Math.floor(t%12/3),age:18+Math.floor(t/12)});
const stamp = t=>date(t).year+'年'+date(t).month+'月';
function newLife(name='林一'){
  return {ver:1,name,t:0,hp:90,mood:85,skill:5,cash:5000,ap:MAX_AP,apMax:MAX_AP,job:-1,raise:0,months:0,
    contacts:[],partner:-1,married:false,kids:[],due:0,shop:null,home:null,houseIndex:1,houseChange:0,
    market:0,cycle:5,shares:stocks.map(newShare),exchange:newSession(),
    log:[{t:0,i:'sprout',msg:'18 岁，我坐末班车到了晴海镇。'},
         {t:0,i:'wallet',msg:'租了间小屋，手里还有 '+money(5000)+'。'},
         {t:0,i:'star',msg:'楼下的便利店还在招人。',go:'work'}],
    ledger:[{t:0,label:'初始积蓄',n:5000}],record:[],pending:null,ended:false,cat:-1,flags:{},lastEvent:-1,
    totalEarned:0,laidOff:0,peak:5000,low:5000,years:0};
}
let s = newLife();
function log(i,msg,go=''){
  s.log.push({t:s.t,i,msg,go});
  if(s.log.length>1000)s.log.shift();
}
function warn(i,msg){
  s.news ||= [];
  s.news.push({i,msg});
}
function milestone(i,msg,key){
  if(key && s.flags[key])return;
  if(key)s.flags[key]=true;
  s.record.push({t:s.t,i,msg});
}
function pay(label,n){
  n=round(n);
  if(!n)return;
  s.cash+=n;
  if(s.cash<s.low)s.low=s.cash;
  s.ledger.push({t:s.t,label,n});
  if(s.ledger.length>1500)s.ledger.shift();
}
function stats(hp=0,mood=0,skill=0){
  for(const [k,v] of Object.entries({hp,mood,skill}))s[k]=clamp(s[k]+v);
}
function bond(){return s.contacts.find(p=>p.id===s.partner)}
function holdings(){return s.shares.reduce((total,x)=>total+x.price*x.qty,0)}
function value(i){return round(homes[i][1]*s.houseIndex)}
function equity(){return s.home?value(s.home.id)-s.home.loan:0}
function net(){return s.cash+holdings()+equity()+salvage()+businessAssets()+foreignValue()-(s.city?.hardship?.loan?600:0)}
function salary(){return s.job<0?0:jobs[s.job][1]+s.raise}
function salvage(){return s.shop?round(shops[s.shop.id][1]*.35)+resaleSites():0}
function childAge(t){return Math.floor((s.t-t)/12)}
function principal(){return s.home?.loan?Math.ceil(s.home.loan/s.home.left):0}
function bills(){
  const a=[['餐饮交通',-900],livingCost()];
  if(s.city?.hardship?.loan?.due===s.t+1)a.push(['归还朋友垫款',-600]);
  if(s.plot?.ferryDebt&&s.t>s.plot.borrowedAt)a.push(['归还船费',-Math.min(800,s.plot.ferryDebt)]);
  if(s.home?.loan)a.push(['房贷本金',-principal()],['房贷利息',-round(s.home.loan*.003)]);
  if(s.job>=0)a.push(['税后工资',salary()]);
  if(date().age>=60)a.push(['退休金',2000+Math.floor(s.years/12)*80]);
  if(s.married)a.push(['伴侣分担家用',1200]);
  const children=s.kids.filter(t=>childAge(t)<18).length;
  if(children)a.push(['抚养费用',-children*1300]);
  if(s.cash<0)a.push(['欠款利息',-Math.ceil(-s.cash*.01)]);
  if(s.cash<=0&&s.cash+a.reduce((sum,[,n])=>sum+n,0)<0)a[0]=['节食与交通',-360];
  return a;
}
function forecast(){return bills().reduce((total,[,n])=>total+n,0)}
function direction(n){return (n>0?'+':'')+(n*100).toFixed(1)+'%'}
function change(x){return x.price/(x.history.at(-2)||x.price)-1}
function trade(i,qty,blockSale=false){
  if(!Number.isInteger(i)||!s.shares[i])return false;
  const x=s.shares[i];let cost=qty*x.price;
  if(!Number.isSafeInteger(qty)||!qty||x.qty+qty<0||cost>0&&cost>s.cash)return false;
  if(s.city&&qty>0&&qty>buyerLimit(i))return false;
  if(s.city&&qty<0&&!blockSale){const a=saleBook(i,-qty);cost=-a.cash;quote(x,a.price);listing(i).book=a.book}
  const basis=x.cost;
  if(qty<0&&s.city?.review?.ids.includes(i)){s.city.review.sold-=qty;s.city.review.volume-=cost}
  x.cost=qty>0?x.cost+cost:round(x.cost*(x.qty+qty)/x.qty);
  x.qty+=qty;
  if(qty<0&&school().tradeMonth!==s.t){s.school.tradeMonth=s.t;gainField(4)}
  if(s.city)disclosedTrade(i,qty);
  if(qty<0){
   const delta=-cost-(basis-x.cost);
   if(s.city)s.city.stockTotal=(s.city.stockTotal??s.exchange.realized)+delta;
   s.exchange.realized+=delta;
  }
  const label=(qty>0?'买入':'卖出')+stocks[i][0]+' '+Math.abs(qty)+' 股';
  pay(label,-cost);
  log('stock',label+'，'+signed(-cost)+'。','stock');
  return true;
}
function spend(ap,fee=0){
  if(s.city){if(fee>0&&s.cash<fee)return false;queueMinutes(ap);return true}
  if(s.ap<ap||fee>0&&s.cash<fee)return false;
  s.ap-=ap;
  return true;
}
function befriend(){
  const ids=locals.map((_,i)=>i).filter(id=>!s.contacts.some(p=>p.id===id));
  if(!ids.length)return;
  const id=pick(ids),name=locals[id][0];
  s.contacts.push({id,love:24,seen:s.t});
  log('social','认识了'+name+'，对方'+locals[id][2],'social');
  milestone('social','交到了第一个朋友，'+name+'。','friend');
}
function leavePartner(reason){
  const p=bond();
  p.love=10;
  const msg=locals[p.id][0]+reason;
  log('heart',msg,'social');milestone('heart',msg);
  s.married=false;s.partner=-1;
}
function jobLoss(reason){
  const severance=round(salary()*.5);
  pay('离职补偿',severance);
  const msg=reason+'，失去了'+jobs[s.job][0]+'的工作，补偿 '+money(severance)+'。';
  warn('work',msg+' 从本月起停薪，每月固定支出仍需照付。');log('work',msg,'work');milestone('work',msg);
  s.job=-1;s.raise=s.months=0;s.laidOff++;stats(0,-15);
}
function marketTick(){
  if(s.city)closeReview();
  if(--s.cycle<=0){
    s.market=pick([0,0,1,2].filter(x=>x!==s.market));
    s.cycle=4+Math.floor(Math.random()*7);
    log('chart','小镇经济转为'+weatherNames[s.market]+'，招工和客流也会受影响。','town');
  }
  const bad=s.market===2,good=s.market===1;
  const crash=Math.random()<(bad?.085:.019),bubble=Math.random()<(good?.06:.023);
  const housingCrash=Math.random()<(bad?.04:.007);
  const prev=s.houseIndex;
  s.houseIndex=clamp(prev*(1+(housingCrash?-.16-Math.random()*.15:(Math.random()-.5)*.036+[.002,.012,-.008][s.market])),.32,3.8);
  s.houseChange=s.houseIndex/prev-1;
  if(s.city){industryMonth();rivalMonth()}
  const project=s.city?projectTick():null;
  let loss=0;
  for(const [i,x] of s.shares.entries()){
    const r=(Math.random()*2-1)*stocks[i][2]+[.008,.034,-.023][s.market]+(crash?-.21-Math.random()*.17:bubble?.17:0);
    const old=x.price;
    const mandate=x.listing?.mandate;
    const extra=mandate===1?-.01:mandate===2?(Math.random()<.6?.08:-.11):0;
    quote(x,(x.raw||x.price)*(1+r+extra+climate(i)*.018+(s.city?earningsTick(i):0)+(project?.sector===stocks[i][3]?project.move:0)));
    if(s.city){contest(i,true);takeoverRound(i)}
    loss+=(x.price-old)*x.qty;
  }
  s.exchange=newSession(s.exchange.cue);
  if(s.city)rotateCompanies();
  if(s.city)processStops();
  if(crash&&loss<0)warn('stock','股市暴跌，持仓缩水 '+money(-loss)+'，当前市值 '+money(holdings())+'。');
  if(housingCrash&&s.home)warn('house','房价下跌 '+Math.abs(s.houseChange*100).toFixed(1)+'%，住房贬值 '+money(round(homes[s.home.id][1]*prev)-value(s.home.id))+'。剩余贷款 '+money(s.home.loan)+'。');
  if(crash||bubble||loss)log('stock',(crash?'股市暴跌！':bubble?'股市大涨！':'')+(loss?'持仓市值变化 '+signed(loss)+'。':'查看最新行情。'),'stock');
  if(housingCrash||s.home&&Math.abs(s.houseChange)>.02){
    log('house',(housingCrash?'房价大跌 ':'房价变动 ')+direction(s.houseChange)+(s.home?'，净房产 '+money(equity()):'。'),'house');
    if(housingCrash&&s.home)milestone('house','遇到楼市下跌 '+direction(s.houseChange)+'，房贷照还。');
  }
  return crash&&holdings()>0||housingCrash&&!!s.home;
}
function shopTick(){
  const shop=s.shop,[name,,base]=shops[shop.id];
  const accident=Math.random()<.08;
  const mode=modeOf(shop),bonus=mode===1?-.15:mode===2?(shop.rep>=35?.55:-.2):0;
  const original=round(base*(bonus-shopPressure()+.08*synergies()+((Math.random()-.5)*1.55+[.34,.66,-.11][s.market]+shop.rep/170-(accident?1.25:0))));
  const profit=branchTick(original);
  bookIncome(shop,profit);shop.profit=profit;shop.total+=profit;
  pay(name+'经营',profit);
  shop.rep=clamp(shop.rep+(mode===1?6:mode===2?-16:-4));
  log('shop',name+(accident?'设备故障，维修后':'本月')+'净收益 '+signed(profit)+'。','shop');
  if(profit < -base*.55)warn('shop',name+'遭遇大额亏损，本月损失 '+money(-profit)+'。'+(accident?'设备故障增加了维修支出。':'客流不足，收入没能覆盖成本。'));
  return profit < -base*.55;
}
const events=[
  ['雨夜的末班车','最后一班公交刚开走，雨越下越大。','打车回家',65,[0,2],'冒雨走回去',[-6,-3]],
  ['碎掉的手机屏','从口袋里滑出去的手机，屏幕裂成了蛛网。','换块屏幕',480,[0,3],'贴张膜凑合用',[0,-8]],
  ['老同学的喜帖','高中同学发来一张喜帖，想趁机聚一聚吗？','赴宴随礼',600,[0,10],'视频送祝福',[0,1]],
  ['海边音乐节','喜欢的乐队要来镇上演出了。','买票去现场',360,[0,16],'在家听歌',[1,2]],
  ['深夜牙疼','一阵牙疼打乱了睡眠。','去诊所处理',850,[8,2],'排队看公益门诊',[2,-7]],
  ['老家的来电','家里的冰箱坏了，家人想找你帮忙。','帮忙换新',1600,[0,9],'帮忙找二手货',[0,-3]],
  ['海风夜校','图书馆开了一个摄影班，最后两个名额。','报名上课',520,[0,3,8],'借本书自学',[0,0,1]],
  ['邻里的邀请','街坊准备给流浪猫搭一座新窝。','一起买材料',120,[0,9],'去帮忙搬木板',[-3,5]],
  ['漏水的天花板','楼上水管爆裂，墙面泡了水。','找师傅修补',960,[0,2],'自己动手',[-7,-2,2]],
  ['难得的长假','朋友约你去隔壁城市看海。','一起旅行',1300,[12,18],'留在家里休息',[5,0]],
  ['孩子的兴趣班','孩子在琴行门口驻足了好一会儿。','报名试一学期',1800,[0,12],'一起学唱歌',[-2,6]],
  ['两个人的纪念日','伴侣在日历上悄悄画了一个圈。','订一顿烛光晚餐',550,[0,9],'写一封手写信',[0,5]],
  ['停电的晚上','冰柜里的食材快要化了，出租发电机的师傅在店门口等答复。','租一晚发电机',320,[0,2],'整夜搬货换冰',[-10,-3]],
  ['有点晃的书桌','次卧的角落一直空着，正好能布置一间小书房。','定制书桌',2100,[0,6,5],'重新拧紧旧桌腿',[-2,0,1]],
  ['两代人的周末','孩子带着第一笔工资回家，要请你下馆子。','悄悄把钱塞回去',600,[0,12],'欣然赴约',[0,6]],
  ['告别老同事','办公室的老搭档要去别的城市了，大家商量着为他送行。','请大家吃饭',680,[0,10],'送一本旧相册',[0,3]],
  ['体检的提醒','镇上寄来了退休居民体检通知，预约就在这周。','加做详细检查',780,[15,1],'参加常规检查',[4,0]],
  ['毕业后的第一个夏天','老同学相约回母校，给操场边那棵大树拍照。','买票回去看看',450,[0,12],'请同学帮忙拍张照',[0,2]],
  ['房东想重新粉刷','可以出一点钱挑自己喜欢的墙面，也可以保留旧墙纸。','刷成薄荷绿',380,[0,7],'挂上喜欢的海报',[0,1]],
  ['小镇的旧电影院','放映员准备退休了，他打算再放一次开业时的老片。','请朋友一起看',125,[0,8],'帮忙收拾胶片',[-2,3,1]]
];
function chooseEvent(){
  const age=date().age;
  const eligible=[s.kids.some(t=>childAge(t)>=4&&childAge(t)<18),!!bond(),!!s.shop,!!s.home&&s.home.id!==0,
    s.kids.some(t=>childAge(t)>=18),s.job>=0,age>=60,age<=21&&date().season===1,!s.home,s.contacts.length>0];
  return pick(events.map((_,i)=>i).filter(i=>i!==s.lastEvent&&(i<10||eligible[i-10])));
}
function resolveEvent(expensive){
  const e=events[s.pending];
  if(!e||expensive&&s.cash<e[3])return;
  const delta=expensive?e[4]:e[6];
  if(expensive)pay(e[0],-e[3]);
  stats(...delta);
  if(s.pending===11&&bond())bond().love=clamp(bond().love+(expensive?15:8));
  log('star',e[0]+'，'+(expensive?e[2]+'，花了 '+money(e[3]):e[5])+'。');
  s.pending=null;
  checkEnd();
}
function checkEnd(){
  s.peak=Math.max(s.peak,net());
  if(s.hp<=0||date().age>=80){
    s.ended=true;s.pending=null;
  }
}
function nextMonth(){
  if(s.arrival||inOpening()||s.ended||s.pending!==null)return true;
  if(s.city){offer();operationRows().forEach(account)}
  const startingBalance=s.cash;
  resolveRent();
  const bill=bills(),total=forecast(),repay=principal();
  for(const [k,n] of bill)pay(k,n);
  if(repay){
    s.home.loan-=repay;s.home.left--;
    if(!s.home.loan){log('house','终于还清了最后一笔房贷。');milestone('house','还清了房贷。')}
  }
  if(s.plot?.ferryDebt&&s.t>s.plot.borrowedAt){
    s.plot.ferryDebt-=Math.min(800,s.plot.ferryDebt);
    if(!s.plot.ferryDebt)log('wallet','船费还清了，苏禾寄回了欠条。','paths');
  }
  const prev=s.t++;
  log('wallet',date(prev).month+' 月固定收支合计 '+signed(total)+'。','wallet');
  let stop=marketTick();
  if(s.city)stop=rentReview(['房租','短住旅店'].includes(bill[1][0]),bill[0][1]===-360)||stop;
  if(s.shop)stop=shopTick()||stop;
  if(s.city){foreignTick();fairTick();if(s.city.consortium)groupAdvance()}
  stop=wealthTick()||stop;
  const bad=s.market===2,age=date().age;
  stats((s.city?s.city.energy>=50?2:0:s.ap>=2?2:0)-(s.job>=0?1:0)-(age>=60?2:0)-(s.cash<0?4:0), (s.city?s.city.energy>=80?2:0:s.ap>=4?2:0)-(s.job>=0?2:0)-(s.cash<0?6:0));
  if(s.job>=0){
    gainField(pathsByJob[s.job][0],3);s.years++;s.months++;s.totalEarned+=salary();
    if(age>=60){
      log('work','正式退休，今后每月可领取退休金。');milestone('work','告别职场，迎来退休。');
      s.job=-1;s.raise=0;stop=true;
    }else if(Math.random()<(.009+(bad?.052:0)+(s.mood<25?.045:0)+(s.hp<30?.04:0))){
      jobLoss(bad?'公司缩减业务':s.mood<25?'工作状态不佳':'公司重组裁员');stop=true;
    }else if(s.months%12===0&&s.raise<jobs[s.job][1]&&Math.random()<.68){
      s.raise+=400;log('work','通过年度考核，月薪涨到 '+money(salary())+'。','work');
    }
  }
  const socialChanges=s.city?circleTick():[];
  for(const p of s.contacts){
    if(s.t-p.seen>2)p.love=Math.max(0,p.love-(p.id===s.partner?4:1));
  }
  if(bond()&&bond().love<=15){
    leavePartner(s.married?'和你协议离婚了。':'和你分手了。');stop=true;
  }else if(bond()&&bond().love<=32)log('heart','你们渐渐疏远了，给彼此留点时间吧。','social');
  if(s.due===s.t){
    s.kids.push(s.t);s.due=0;stats(-5,22);
    log('family','迎来了第 '+s.kids.length+' 个孩子！每月抚养费 ¥1,300。','family');
    milestone('family','第 '+s.kids.length+' 个孩子出生。');stop=true;
  }
  if(s.kids.some(t=>s.t-t===216))log('family','孩子成年了，开始独立生活。','family');
  if(s.t%12===0){log('cake','今天满 '+age+' 岁了，生日快乐！');stats(0,6)}
  const roll=Math.random();
  if(roll<.08){
    const n=pick([180,280,500,1100,1850]),label=pick(['突发肠胃炎','自行车送修','洗衣机故障','行李遗失']);
    pay(label,-n);stats(-3,-4);log('wallet',label+'，意外支出 '+money(n)+'。','wallet');
  }else if(roll<.14){
    const n=pick([180,300,660,1200]);
    pay('闲置物品转卖',n);log('wallet','清理旧物时卖出了 '+money(n)+'。','wallet');
  }else if(roll<(s.t<24?.38:.24)){
    s.pending=chooseEvent();
    s.lastEvent=s.pending;if(!smallErrand())stop=true;
  }
  if(s.t===1&&s.pending===null&&!s.city?.townLife?.errand){s.pending=chooseEvent();s.lastEvent=s.pending;if(!smallErrand())stop=true}
  const friend=pick(s.contacts.filter(p=>p.id!==s.partner&&p.love>=45));
  if(friend&&Math.random()<.13){
    const name=locals[friend.id][0];
    if(s.job<0&&age<60){
      pay('朋友介绍的临时工作',960);s.totalEarned+=960;
      log('social',name+'帮忙介绍了一份临时工作，赚了 ¥960。','social');
    }else{
      stats(0,7);log('social',name+'带着晚饭来串门，心情 +7。','social');
    }
    friend.seen=s.t;
  }
  if(s.city){reportMonth(startingBalance,socialChanges);if(townLife().pairs.some(p=>p.invite===s.t))stop=true}
  if(s.cash<0){log('wallet','钱包透支，下月欠款利息 1%，可以去打零工。','work');stop=true}
  if(s.hp<=25||s.mood<=20){log('heart','状态不太好，注意休息。','rest');stop=true}
  s.ap=MAX_AP;
  checkEnd();
  return stop||!!s.shop?.team?.issue||s.ended||!!s.news?.length;
}

