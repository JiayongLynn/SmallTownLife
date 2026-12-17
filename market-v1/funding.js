'use strict';
// 投资门槛由项目规模、实际营业月数与合作记录决定，不看玩家年龄。
const mandates=[
 ['婚庆花材冷库',2,32000,3],['商业摄影棚',3,93000,7],['绘本发行',3,51000,5],
 ['档口扩建',0,24000,2],['工程投标保证金',1,480000,14],['教材配送',2,115000,9],
 ['咖啡烘焙线',0,178000,10],['跨城巡演',3,275000,12],['冷链车队',4,620000,16]
];
function underwriting(){
 return capital().funding??={until:0,completed:0,history:[]}
}
function qualified(i){
 const p=s.city.people[i],b=biography(i);
 return b.backed||b.orders>0||p.trust>=25||(s.school?.records[mandates[i][1]]?.skill||0)>=25
}
function investWeight(){
 return capital().firms.reduce((n,f)=>n+(f.owned?1:0),0)
}
function roundOffer(f,i){
 const u=underwriting(),p=s.city.people[i],b=biography(i),[label,field,min,months]=mandates[i];
 const relation=friendById(i)?.love||0,match=qualified(i);
 const waiting=Math.max(0,months-(f.openMonths||0));
 const quoted=f.round&&s.t<f.round.end;
 const need=months>=10?50:months>=5?35:20;
 const rival=opponent(i);
 const fee=quoted?f.round.mark:0;
 const price=round(Math.max(min*.70,f.value)*.25*(1+(fee+(f.block||0)*.4-(match?6:0))/100));
 const lock=b.split||b.dispute?'合作有纠纷':p.step<2?'尚未开业':waiting?'再营业 '+waiting+' 个月':
  !quoted?(f.reopen>s.t?stamp(f.reopen)+'后再谈':'暂不融资'):
  u.until>s.t?'交接中 · 剩 '+(u.until-s.t)+' 月':
  p.away>dayNo()?'暂时离镇':p.trust<0?'先修复信任':relation<need?'交情需 '+need:
  months>=10&&!match&&!u.completed?'需要履约记录或专长':'';
 const text=label+' · '+(quoted?'剩 '+(f.round.end-s.t)+' 个月 · '+(fee>0?rival.name+'竞价':'公开招股')+' · 估值 '+money(f.value)+' · 报价 '+money(price):'起步估值 '+money(min))+
 (months>=10?' · 看重'+tracks[field][1]+'或合作经历':'')+(match?' · 熟手优惠':'');
 return {price,lock,text,quoted}
}
function acceptRound(f,i,price){
 const u=underwriting();
 u.until=s.t+(mandates[i][3]>=10?6:4);
 u.owner=i;
 f.round=null;f.review=s.t+4;
 // 记录交接前的成本，旧账本仍然按原始流水恢复。
 f.book={cost:price,paid:0,unknown:false,mode:0,fees:0}
}
function finishPlacement(f,i){
 const r=opponent(i),[,,floor]=mandates[i],u=underwriting();
 const amount=Math.min(20,60-(f.block||0)),price=round(Math.max(f.value,floor)*amount/100*(1+f.round.mark/100));
 let msg=sender(i)+'决定暂缓扩张。';
 if(amount>0&&price<=r.cash&&s.city.people[i].step>=2){
  r.cash-=price;f.savings+=price;f.block=(f.block||0)+amount;
  msg=r.name+'以 '+money(price)+' 入股'+sender(i)+'的生意，现持 '+f.block+'%。';
 }
 f.round=null;f.reopen=s.t+4+Math.floor(Math.random()*5);
 log('shop',msg,'wealth');u.history.unshift(msg);u.history.length=Math.min(5,u.history.length)
}
function fundingTick(){
 const c=capital(),u=underwriting();
 if(u.until===s.t&&u.owner!=null){
  const f=c.firms[u.owner];if(f.owned){u.completed++;memory(u.owner,'你陪我把第一轮交接做完了。');log('shop',sender(u.owner)+'的交接完成，可以承接新投资。','wealth')}
  u.owner=null
 }
 const pool=[];
 c.firms.forEach((f,i)=>{
  const [,,floor,min]=mandates[i],p=s.city.people[i];
  if(f.openMonths==null)f.openMonths=p.step>=2?Math.min(s.t,Math.floor(f.value/4500)):0;
  if(p.step>=2)f.openMonths++;
  if(f.owned)return;
  if(f.round&&s.t>=f.round.end)finishPlacement(f,i);
  if(!f.round&&p.step>=2&&f.openMonths>=min&&!(s.t<f.reopen))pool.push(i)
 });
 const available=c.firms.filter(f=>f.round).length;
 if(available<2&&pool.length){
  const i=pick(pool),f=c.firms[i],floor=mandates[i][2],r=opponent(i);
  if(!f.established){
   f.value=Math.max(f.value,floor);f.established=true
  }
  f.round={end:s.t+3,mark:r.cash>floor*.25?4+Math.floor(Math.random()*10):0};
  const msg=mandates[i][0]+'准备招股，三个月内决定，出让 25%。';
  post(i,msg);if(friendById(i))send(i,msg,'wealth')
 }
 reviewTick()
}
function oversight(f){
 if(!f.owned)return 1;
 const load=Math.max(0,investWeight()-2-(s.shop?.team?.auto?1:0));
 return 1-Math.min(.48,load*.08)
}
const trials=[
 ['冷库温控坏了，周末婚礼可能要退单','借冷藏车','帮忙分拣鲜花'],
 ['甲方拒付尾款，还催着交原片','请律师催款','陪着重谈授权'],
 ['印刷厂涨价，首批绘本卡在仓库','换印刷厂','重排印版'],
 ['厨房检查没通过，明早可能开不了门','换设备','通宵整改'],
 ['承包商撤资，工地快要停工','垫工程款','重排工期'],
 ['学校推迟付款，书商催着结账','结清货款','协商分批配送'],
 ['烘焙机烧坏了，连锁客户催货','租备用机','借同行场地'],
 ['场馆临时取消，观众在要求退票','换场馆','协调改期'],
 ['冻货滞港，仓储费每天都在涨','付加急费','帮忙重新报关']
];
function reviewTick(){
 const u=underwriting(),firms=capital().firms;
 if(u.case){
  const {id}=u.case,f=firms[id];if(f.owned)resolveReview('pass');else u.case=null
 }
 if(s.t<(u.next||0))return;
 const list=firms.map((f,i)=>f.owned&&f.value>0&&s.t>=(f.review||0)?i:-1).filter(i=>i>=0);
 if(!list.length)return;
 const id=pick(list),f=firms[id];
 u.case={id,amount:Math.max(300,round(stake(f)*.085)),roll:Math.random(),loss:10+Math.floor(Math.random()*12)};
 u.next=s.t+(investWeight()>=5?3:5);
 const msg=sender(id)+'：'+trials[id][0]+'。本月底前请在经营账本决定。';
 send(id,msg,'business');warn('shop',msg)
}
function resolveReview(action){
 const u=underwriting(),d=u.case,i=d.id,f=capital().firms[i],name=sender(i);
 const chance=qualified(i)?.88:.48;
 const saved=action==='fund'||(action==='work'&&d.roll<chance);
 const loss=action==='work'?Math.ceil(d.loss/2):d.loss;
 const change=saved?0:round(f.value*loss/100);
 if(action==='fund')account(['firm',f,name,0]).fees+=d.amount;
 f.value-=change;f.review=s.t+6;
 if(!saved)f.suspended=s.t+(action==='pass'?0:1);
 const msg=name+' · '+(saved?'保住了订单。':'订单受损，公司估值减少 '+money(change)+'，停分红一期。');
 remember(i,msg,saved?6:action==='pass'?-6:1);memory(i,msg);send(i,msg);
 log('shop',msg,'business');u.history.unshift(msg);u.history.length=Math.min(5,u.history.length);u.case=null;return msg
}
function reviewBox(){
 const u=underwriting(),d=u.case;if(!d)return '';
 const f=capital().firms[d.id],i=d.id,t=trials[i];
 return box(row('<b>'+sender(i)+' · 本月急事</b>',money(s.cash))+note(t[0]+'。不处理会停发一期分红，你的持股预计缩水 '+money(round(stake(f)*d.loss/100))+'，交情 −6。')+
 choice(t[1],'保住订单，交情 +6，计入投入费用。',60,d.amount,()=>resolveReview('fund'))+
 choice(t[2],(qualified(i)?'88%':'48%')+' 机会保住订单。失败损失减半，停发一期分红。',480,0,()=>resolveReview('work'),s.city.energy<22?'精力需 22':'')+
 choice('让公司自己承担','保留现金，承受 '+d.loss+'% 估值损失。',0,0,()=>{const msg=resolveReview('pass');f.suspended=s.t+1;return msg}))
}
function roundSummary(){
 const u=underwriting(),c=capital(),n=investWeight(),factor=n?oversight(c.firms.find(f=>f.owned)):1;
 return reviewBox()+box(row('持股 '+n+' 家','分红到手 '+round(factor*100)+'%')+
 note('前两家无需外包，店长托管可再管一家。其余每家产生 8% 的组合分红管理费，最高 48%。')+
 note(u.until>s.t?sender(u.owner)+'的项目交接中，'+stamp(u.until)+'可再投。': '可接一家新项目。首投交接 4 个月，大项目 6 个月。增持和日常经营不受交接限制。')+
 c.firms.map((f,i)=>f.round?row(sender(i)+' · '+mandates[i][0],'还剩 '+(f.round.end-s.t)+' 月'):'').join('')+
 (c.firms.some(f=>f.round)?mini('看本期报价',()=>{openPanel('wealth');$('financeList').scrollIntoView()}):'')+
 (u.history[0]?note(u.history[0]):''))
}
