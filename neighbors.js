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
 if(!f||b.deal||b.dispute||b.ask||day<(b.quiet||0)||p.away>day||s.city.people.some(x=>x.life?.ask))return;
 const close=b.backed||p.trust>=20||f.love+impression(i)>=55;
 const struggling=s.cash<0||(!s.home&&s.cash+forecast()<0)||(!s.shop&&salary()<3500&&net()<5000);
 let kind,body;
 if(p.step===3&&struggling){
  if(p.trust>=0&&(close||Math.random()<(s.city.arcs[i]?turns[s.city.arcs[i].key][2]:journeys[i][6]))){
   kind='job';
   body=(b.backed?'上次我快撑不下去，是你帮我顶住的。':'最近手头紧吗？')+'我这儿缺个人'+journeys[i][5]+'，给你留了个班。';
  }else{
   kind='party';body='周末办庆功宴，大家都来。你现在在哪儿高就？';
  }
 }else if(p.step<2&&b.failures&&(net()>6000||salary()>=4500||b.helped)){
  kind='need';body=(b.helped?'还记得我给你留的那班活吗？':'有件事挺难开口。')+'我想重新开工，还差一笔周转钱。能帮我一把吗？';
 }else if(!b.split&&p.step>=2&&close&&p.trust>=0){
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
 if(b.reply&&day>=b.reply.day){send(i,b.reply.text);memory(i,b.reply.text);delete b.reply}
 favorDue(i);twist(i,b,day);
 if(b.ask&&day>=b.ask.until){
  memory(i,'等了一周没回音，这事就算了。');delete b.ask;b.quiet=day+21;
 }
 if(b.deal&&day>=b.deal.due){
  const won=b.deal.won??(Math.random()<b.deal.odds),paid=won?850:100;
  b.orders=(b.orders||0)+1;
  if(b.deal.betray){
   const text=b.deal.poach?'客户把合同发给你核对，才发现对方删掉你的名字，独自领走了 ¥850。':'对方说项目赔了，客户却出示了全额付款的回单。你的 ¥850 被扣下了。';
   b.dispute={text,proof:b.deal.proof};delete b.deal;b.fund+=850;b.breaches=(b.breaches||0)+1;
   remember(i,'合伙款被截留',-12);stats(0,-8);memory(i,text);send(i,'那笔钱……我们单独聊聊。');log('social',personName(i)+'的账对不上。','feed');return;
  }
  pay(personName(i)+'合伙分账',paid);b.fund+=paid-300;delete b.deal;
  const msg=(won?'交货顺利！':'客户临时减单。')+'各分到 '+money(paid)+'，扣掉本金净'+(won?'赚 ¥550':'亏 ¥200')+'。';
  send(i,msg);memory(i,msg);remember(i,msg,won?8:-3);log('social',personName(i)+'：'+msg,'feed');
 }
}
function neighborChoice(i){
 const b=biography(i),p=s.city.people[i],a=b.ask;
 if(b.dispute)return dispute(i,b);
 if(!a&&!b.deal&&!b.split&&s.city.arcs[i]&&p.away<=dayNo()&&(b.quiet||0)<=dayNo()&&(i===8||friendById(i))){
  return opt('商量合伙','每人投入 ¥300，七天结算。'+(b.orders?'已经合作 '+b.orders+' 次。':'首单由客户直接结算。'),'谈谈',()=>{
   b.ask={kind:'team',until:dayNo()+7,body:'一起做一单'+journeys[i][5]+'的活？'};save();openPanel('person');
  });
 }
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
  const risk=partnerRisk(i);
  html+=note(risk?'这次由对方代收。'+(b.fund<0?'最近对方手头紧，催你尽快打款。':'留一份签字单，出了纠纷更容易追回钱。'):'本单客户直接分账。');
  for(const proof of risk?[false,true]:[false]){
   html+=act(proof?'留签字凭据再接单':'一起接单','成功率 '+round(100*odds)+'%，正常分账 ¥850 或 ¥100。'+(proof?'另花一小时核对合同。':''),proof?180:120,300,5,'收到本金，七天后给你对账。',()=>{
    const won=Math.random()<odds;
    b.deal={due:dayNo()+7,odds,won,proof,betray:won&&Math.random()<risk*(proof?.5:1),poach:Math.random()<.5};
   });
  }
 }
 return html+act('婉拒','保持联系',5,0,0,'知道啦，下回再约。')+act('借口太忙，暂时疏远','好感 −8，两个月内不再主动邀约',5,0,-8,'那我先不打扰你了。');
}
function neighborhood(){
 return note('点头像查看经历。每个人都在自己谋生，近况随时间变化。')+s.city.people.map((p,i)=>{
  const b=biography(i);
  return btn(face(i)+'<span>'+personName(i)+' · '+roleNow(i)+'<small>'+(b.events[0]?.msg||people[i][1])+'</small></span><b class="cost">'+(b.dispute?'待对账':b.ask?'等你回复':b.deal?'合伙中':'查看')+'</b>',engage(i),'option');
 }).join('');
}

// 角色的职业固定，除两位开场人物外，机遇和资金压力每代重新抽取一次。
locals.push(['顾川','批发商','总说第一单生意最难做。']);
people.push(['货栈','我想让镇上的小店都能拿到批发价。','去外地找新货源了。','拿到了第一笔长期订单。','码头有了自己的仓库。']);
spots.push('pier');
journeys.push(['码头理货员','跑单商贩','货栈老板','三条街的店铺都来订货','一船货泡了水，赔掉了定金','清点货箱',.55]);
const turns=[
 ['老客户突然把整年的订单给了我。',2500,.8,.08],
 ['合伙人带走了客户，房租还得我一个人交。',-1700,.48,.38],
 ['老家的房子漏雨，攒下的钱全寄回去了。',-1200,.9,.12],
 ['有人愿意出钱，让我再试一次。',1600,.6,.18],
 ['一张大额欠条到期了。我得尽快弄到钱。',-1900,.35,.55],
 ['离开上一家店，靠自己接第一单。',600,.75,.22],
 ['前老板把老客户介绍给我，还免了三个月租金。',2000,.5,.3]
];
function setupNeighbors(){
 const c=s.city;if(!c)return;
 if(!c.people[8])c.people.push({step:1,away:0,met:-1,trust:0,voice:-1,earn:0,history:[],next:dayNo()+4});
 if(c.arcs)return;
 const bag=turns.map((_,i)=>i);
 c.arcs=c.people.map((p,i)=>{
  if(i===0||i===3)return null;
  const key=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
  return {key,day:dayNo()+3+Math.floor(Math.random()*22)};
 });
}
function twist(i,b,day){
 const arc=s.city.arcs[i];
 if(!arc||arc.done||day<arc.day)return;
 arc.done=true;
 const [msg,amount]=turns[arc.key];
 b.fund+=amount;
 const p=s.city.people[i];
 p.step=b.fund<0?0:b.fund<1400?1:b.fund<3200?2:3;
 if(!p.step)b.failures++;
 memory(i,msg);post(i,msg);
 if(friendById(i))send(i,msg);
 p.next=Math.max(p.next,day+6);
}
function partnerRisk(i){
 const b=biography(i),p=s.city.people[i],arc=s.city.arcs[i];
 if(!arc||!b.orders||b.direct)return 0;
 return clamp(turns[arc.key][3]+(b.fund<0?.17:0)-(p.trust>=30?.1:0)+(b.breaches?.15:0),.03,.85);
}
function dispute(i,b){
 const d=b.dispute;
 function resolve(title,hint,cash,trust,msg,mode){
  return choice(title,hint,60,0,()=>{
   delete b.dispute;
   if(cash){pay(personName(i)+'追回货款',cash);b.fund-=cash}
   if(mode==='split')b.split=true;
   if(mode==='direct')b.direct=true;
   if(mode==='again')b.quiet=dayNo()+7;
   remember(i,title,trust);memory(i,msg);send(i,title,'',true);send(i,msg);
   log('social',personName(i)+'：'+msg,'feed');return msg;
  });
 }
 const back=d.proof?850:300;
 return box('<b>那笔没到账的尾款</b>'+note(d.text)+note(d.proof?'你有签字的分账单。':'只留了转账记录，能证明的只有本金。'))+
 resolve('追款后散伙','追回 '+money(back)+'，不再合伙',back,-18,'钱转了。以后各做各的。','split')+
 resolve('当面对账，改成客户直付','收回 ¥300，以后直接分账，不再经对方的手',300,-4,'以后让客户直接付两份。这次算我欠你。','direct')+
 resolve('给一次机会','放弃这笔钱，今后仍有风险',0,5,'谢谢你没把事情闹大。下周我再联系你。','again');
}
