'use strict';
// 职业起点、站稳脚跟、独立事业、机会、危机、合作内容、性格倾向。
const journeys=[
 ['花店学徒','夜市花摊主','街角花店老板','婚庆公司订了整车花','冷藏车坏了，一车玫瑰全烂了','包婚礼花束',.85],
 ['照相馆助理','独立摄影师','影棚老板','一张渔港晨雾登上了杂志封面','海水泡坏了两台相机，客户还要退款','整理底片',.48],
 ['印刷厂校对','签约插画师','绘本工作室主理人','小读者排队来找我签绘本','出版社停业，半年稿费没了着落','给样书装订',.7],
 ['排档帮厨','鱼汤主厨','鱼汤馆老板','外公的鱼汤上了本地美食榜','冰柜停电，整批鲜鱼都报废了','守一晚汤锅',.95],
 ['绘图员','驻场设计师','设计事务所合伙人','老车站改造方案中标了','工程停工，我垫的材料款收不回来','清点建材',.32],
 ['书店店员','读书会发起人','独立书店老板','学校给读书会下了大单','仓库漏雨，新书只好按废纸卖','整理书架',.82],
 ['咖啡学徒','咖啡师','海盐咖啡馆老板','海盐冰咖啡排队排到了街角','房东突然收铺，装修的钱全搭进去了','赶制冷萃',.6],
 ['酒馆驻唱','乐队主唱','巡演制作人','第一场专场的票卖光了','巡演临时取消，场地定金没退','布置舞台',.42]
];
function biography(i){
 const p=s.city.people[i];
 return p.life??={fund:Math.max(-1000,p.earn||0),events:[],peak:p.step,failures:0};
}
function roleNow(i){
 const p=s.city.people[i];
 return p.step?journeys[i][p.step-1]:biography(i).failures?'停业后打零工':'找活中';
}
function memory(i,msg){
 const a=biography(i).events;
 a.unshift({stamp:stamp(s.t)+s.city.day+'日',msg});a.length=Math.min(a.length,24);
}
function approach(i){
 const p=s.city.people[i],b=biography(i),f=friendById(i),day=dayNo();
 if(!f||b.ask||day<(b.quiet||0)||p.away>day||s.city.people.some(x=>x.life?.ask))return;
 const close=b.backed||p.trust>=20||f.love>=55;
 const struggling=s.cash<0||(!s.home&&s.cash+forecast()<0)||(!s.shop&&salary()<3500&&net()<5000);
 let kind,body;
 if(p.step===3&&struggling){
  if(p.trust>=0&&(close||Math.random()<journeys[i][6])){
   kind='job';
   body=(b.backed?'上次我快撑不下去，是你帮我顶住的。':'最近手头紧吗？')+'我这儿缺个人'+journeys[i][5]+'，给你留了个班。';
  }else{
   kind='party';body='周末办庆功宴，大家都来。你现在在哪儿高就？';
  }
 }else if(p.step<2&&b.failures&&(net()>6000||salary()>=4500||b.helped)){
  kind='need';body=(b.helped?'还记得我给你留的那班活吗？':'有件事挺难开口。')+'我想重新开工，还差一笔周转钱。能帮我一把吗？';
 }else if(p.step>=2&&close&&p.trust>=0){
  kind='team';body='有单活，咱俩各出 ¥300，七天后分账。赔了也一起认，干吗？';
 }else return;
 b.ask={kind,body,until:day+7};send(i,body);memory(i,body);
}
function moveNeighbor(i){
 const p=s.city.people[i],b=biography(i),j=journeys[i],old=p.step;
 const loss=Math.random()<[.27,.16,.49][s.market];
 const amount=loss?-(750+old*390):550+Math.floor(Math.random()*750);
 b.fund=clamp(b.fund+amount,-1500,6500);p.earn+=amount;
 p.step=b.fund<0?0:b.fund<1400?1:b.fund<3200?2:3;
 let msg;
 if(!p.step&&old){b.failures++;msg=j[4]+'。停下来，先找份零工。'}
 else if(old===3&&p.step<3){b.failures++;msg=j[4]+'。只好缩小规模，从头攒钱。'}
 else if(old<3&&p.step===3)msg=(b.failures?'走了这么久的弯路，终于又能挂出招牌了。':'今天终于自己做主了。')+'以后请叫我'+j[2]+'！';
 else if(old!==p.step)msg=(!old&&b.failures?'重新开工了。':'')+(loss?j[4]:j[3])+'。现在是'+roleNow(i)+'。';
 else msg=loss?j[4]+'。先把这个月熬过去。':pick([j[3]+'。今晚加个菜。','今天结了账，攒下了 '+money(amount)+'。']);
 b.peak=Math.max(b.peak,p.step);
 memory(i,msg);post(i,msg);approach(i);
}
function neighborDay(i){
 const b=biography(i),day=dayNo();
 if(b.ask&&day>=b.ask.until){
  memory(i,'等了一周没回音，这事就算了。');delete b.ask;b.quiet=day+21;
 }
 if(b.deal&&day>=b.deal.due){
  const won=Math.random()<b.deal.odds,paid=won?850:100;
  pay(personName(i)+'合伙分账',paid);b.fund+=paid-300;delete b.deal;
  const msg=(won?'交货顺利！':'客户临时减单。')+'各分到 '+money(paid)+'，扣掉本金净'+(won?'赚 ¥550':'亏 ¥200')+'。';
  send(i,msg);memory(i,msg);remember(i,msg,won?8:-3);log('social',personName(i)+'：'+msg,'feed');
 }
}
function neighborChoice(i){
 const b=biography(i),p=s.city.people[i],a=b.ask;
 if(!a)return b.deal?note('合伙项目还有 '+(b.deal.due-dayNo())+' 天分账。'):'';
 const act=(title,desc,time,cost,delta,msg,run)=>choice(title,desc,time,cost,()=>{
  delete b.ask;b.quiet=dayNo()+(delta<0?60:28);
  if(run)run();remember(i,title,delta);memory(i,msg);send(i,title,'',true);send(i,msg);
  log('social',personName(i)+'：'+msg,'feed');return msg;
 });
 let html=box('<b>'+personName(i)+' · 还有 '+(a.until-dayNo())+' 天回复</b>'+note(a.body));
 if(a.kind==='job'||a.kind==='party'){
  const job=a.kind==='job';
  html+=act(job?'接下这班活':'坦白最近缺钱',job?'现结 ¥680，记下这份人情':'放下顾虑，看看对方的反应',job?240:30,0,8,
   job?'钱转过去了。下回我有难处，也来找你。':'那今晚别带礼物了。来帮我搭把手，工钱照给。',()=>{
    if(job){pay(personName(i)+'介绍的活',680);s.totalEarned+=680;b.helped=true}
    else b.ask={kind:'job',until:dayNo()+7,body:'来帮我'+journeys[i][5]+'，算你一班工钱。'};
   });
  html+=act('带礼物去庆祝','好感 +12，心情 +8',120,160,12,'你还记得我最早是怎么起步的，真好。',()=>stats(0,8));
 }else if(a.kind==='need'){
  html+=act('出钱帮忙','赠送 ¥600，对方记住这份人情',30,600,16,'这钱我记下了。以后我有活，第一个找你。',()=>{b.backed=true;b.fund+=600});
  html+=act('陪着跑客户','花半天，帮对方争取订单',300,0,10,'今天有人肯跟我一起挨家敲门，心里踏实多了。',()=>{b.backed=true;b.fund+=400});
 }else{
  const odds=[.65,.8,.4][s.market];
  html+=act('一起接单','成功率 '+round(100*odds)+'%，七天后收回 ¥850 或 ¥100',120,300,5,'收到本金，七天后给你对账。',()=>{b.deal={due:dayNo()+7,odds}});
 }
 return html+act('婉拒','保持联系',5,0,0,'知道啦，下回再约。')+act('借口太忙，暂时疏远','好感 −8，两个月内不再主动邀约',5,0,-8,'那我先不打扰你了。');
}
function neighborhood(){
 return note('点头像查看经历。每个人都在自己谋生，近况随时间变化。')+s.city.people.map((p,i)=>{
  const b=biography(i);
  return btn(face(i)+'<span>'+personName(i)+' · '+roleNow(i)+'<small>'+(b.events[0]?.msg||people[i][1])+'</small></span><b class="cost">'+(b.ask?'等你回复':b.deal?'合伙中':'查看')+'</b>',engage(i),'option');
 }).join('');
}
