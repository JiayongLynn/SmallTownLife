'use strict';
const alternatives=[
 ['骑自己的车回家',35,0,1,0],['借工具自己换屏',150,90,4,1],['帮同学拍婚礼照抵礼金',300,0,12,3],
 ['当音乐节志愿者换入场券',300,0,13,5],['早起挂平价门诊',180,120,4,0],
 ['买零件帮家里修冰箱',210,150,8,1],['给老师整理底片换旁听',180,0,5,3],
 ['用闲置木料搭猫窝',120,0,8,1],['找物业协调楼上赔修',150,0,4,2],
 ['在本地组织一场骑行',240,0,12,0],['给孩子做一支小乐器',160,35,10,1],
 ['亲手做一桌纪念日晚餐',150,75,14,0],['赶制便当打折卖掉',180,0,6,0],
 ['用旧货架拼一张书桌',240,60,5,1],['跟孩子一起包饺子',120,38,11,0],
 ['剪一条同事告别短片',150,0,11,5],['参加社区健康讲座和筛查',180,0,5,0],
 ['剪一段校园回忆发到群里',150,0,10,5],['和房东商量用工时抵材料',240,0,8,2],
 ['采访放映员，留下口述史',160,0,10,5]
];
function otherWays(){
 const k=s.pending,[name,time,cost,mood,field]=alternatives[k];
 const ride=k===0||k===9,skilled=[1,2,5,11,12,13,15,17,19].includes(k);
 const lock=ride&&!closet().ride?'需要代步工具':skilled&&recordFor(field).skill<8?'需'+tracks[field][1]+' 8':'';
 const act=(title,f)=>{
  if(s.pending!==k)return;
  s.pending=null;
  if(f){
   const b=biography(f.id);b.owed=dayNo()+3;
   remember(f.id,'我替你解决了「'+events[k][0]+'」。',3);
  }else if(!ride)gainField(field);
  if(k===11&&bond())connect(s.partner,10);
  stats(k===4||k===16?6:0,f?5:mood,k===6?4:1);
  log('star',events[k][0]+' · '+title,'book');return title;
 };
 let html=choice(name,'心情 +'+mood+(skilled?' · 需要专业技能':''),time,cost,()=>act(name),lock);
 const friend=s.contacts.find(f=>f.love>=30&&s.city.people[f.id].away<=dayNo()&&!biography(f.id).owed&&s.city.people[f.id].trust>=0);
 const requests={0:'接我回去',1:'借部备用机',5:'帮忙找台闲置冰箱',7:'一起搭窝',8:'帮忙联系维修队',12:'借用冰柜',13:'借用工具',18:'一起粉刷'};
 if(friend&&requests[k]){
  const title='请'+personName(friend.id)+requests[k];
  html+=choice(title,'三天后要还人情 · 心情 +5',30,0,()=>act(title,friend));
 }
 return html;
}
function favorDue(i){
 const b=biography(i);
 if(!b.owed||dayNo()<b.owed)return;
 if(!b.reminded){b.reminded=true;send(i,'上次我帮了你，这周能来帮我'+journeys[i][5]+'吗？腾两个小时就好。')}
 if(dayNo()>=b.owed+7){delete b.owed;delete b.reminded;remember(i,'我找你帮忙，你一直没回话。',-8);send(i,'我自己想办法吧。')}
}
function repayFavor(i){
 const b=biography(i);
 if(!b.owed||dayNo()<b.owed)return '';
 return choice('还人情 · '+journeys[i][5],'好感 +12，还剩 '+(b.owed+7-dayNo())+' 天',120,0,()=>{
  delete b.owed;delete b.reminded;remember(i,'你记得我当初帮过你。',12);send(i,'多亏你来了！');return '还了人情。'
 });
}
