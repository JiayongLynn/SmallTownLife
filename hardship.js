// 欠租包含在钱包透支中，不再单独扣款。朋友垫款是独立负债。
function hardship(){
 return s.city.hardship??={missed:false,out:false,hostUntil:0,used:[],loan:null}
}
function displaced(){return !s.home&&!!s.city?.hardship?.out}
function sheltered(){return displaced()&&dayNo()<hardship().hostUntil}
function trouble(){
 const h=s.city?.hardship;
 return displaced()||h?.missed||s.cash<=0||h?.loan
}
function hardshipStage(){
 if(displaced())return sheltered()?'借住朋友家':'无家可归';
 if(s.city?.hardship?.missed)return '房租告急';
 if(s.cash<=-3000)return '债务缠身';
 return s.cash<=0?'身无分文':'还款安排'
}
function rescueLink(){
 return trouble()?mainBtn(hardshipStage()+' · 自救与求助',go('rescue')):''
}
function resolveRent(){
 const h=s.city?.hardship;
 if(!h)return;
 if(s.home){h.out=h.missed=false;h.hostUntil=0}
 if(h.missed&&s.cash>=0){
  h.missed=false;log('house','补齐了欠租，房东把催租单收了回去。','wallet')
 }
}
function rentReview(renting,lean){
 const h=hardship();
 let stop=false;
 if(lean){stats(-5,-4);log('heart','这个月靠馒头和清粥省了 ¥540，健康 −5。','rescue')}
 if(h.loan&&h.loan.due<=s.t){
  const i=h.loan.id;h.loan=null;
  const late=s.cash<0;
  remember(i,late?'靠透支才还上了周转款。':'如约还清了周转款。',late?-3:5);
  send(i,late?'钱收到了。下次别硬撑，先把饭吃上。':'收到了，等你安顿好了来家里吃饭。')
 }
 if(renting&&s.cash<0){
  stop=true;
  if(h.missed){
   h.warned=false;h.out=true;h.missed=false;s.city.room=0;h.hostUntil=0;
   const msg='连续两次交租时仍有欠款，房东收走了钥匙。今晚只能睡车站。点「自救」找临工或借宿，攒够 ¥900 就能重新租房。';
   warn('house',msg);milestone('house',msg);stats(0,-10)
  }else{
   h.missed=true;
   warn('house','房东把催租单塞进门缝。欠款已计入钱包，先把余额补到零就能保住房间。下次交租仍未补齐会被收房。')
  }
 }else resolveRent();
 if(s.cash<=-3000&&!h.deep){
  warn('wallet','欠款达到 ¥3,000。朋友可能不敢再借钱给你。去自救页找日结工作、卖股票或转让生意。');stop=true
 }
 h.deep=s.cash<=-3000;
 return stop
}
// 每过一个午夜结算一次，快进也不能绕过露宿。
function streetNight(){
 if(!displaced())return;
 const h=hardship();
 if(dayNo()===h.hostUntil){
  warn('house',sender(h.host)+'帮你把行李送到了车站。三晚借宿结束，今晚开始要自己找住处了。');return
 }
 if(dayNo()<h.hostUntil)return;
 const loss=sky().includes('雨')?6:4;
 stats(-loss,-3);
 log('heart','车站的长椅又冷又硬。健康 −'+loss+'，心情 −3。','rescue');
 checkEnd();
 if(!s.ended&&(!h.warned&&s.hp<=25||s.hp<=6)){
  h.warned=true;
  warn('heart','露宿后健康只剩 '+s.hp+'。归零会结束人生。去「自救」领热粥、找朋友借宿或重新租房。')
 }
 if(s.hp>25)h.warned=false
}
function rescuePage(){
 const h=hardship(),day=dayNo(),out=displaced();
 let html=box(row(hardshipStage(),amount(s.cash))+row('健康 '+s.hp,'精力 '+s.city.energy)+
 note(out?(sheltered()?sender(h.host)+'留了张沙发，还能住 '+(h.hostUntil-day)+' 晚。':'每晚露宿健康 −4，雨天 −6，心情 −3。健康归零会结束人生。'):
 h.missed?'欠租已计入钱包，补到零即解除催租。下次交租仍欠款会被收房。':'月底钱包没钱且固定收支无法补足时，餐饮交通缩到 ¥360，健康 −5，心情 −4。')+
 (h.loan?note(sender(h.loan.id)+'垫了 ¥600，'+stamp(h.loan.due-1)+'底自动还款。'):''));
 if(out){
  html+=choice('重新租下合租房','预付本月房租，下个月起月租 ¥900。',60,900,()=>{
   h.out=false;h.hostUntil=0;h.prepaid=s.t;s.city.room=0;stats(0,12);
   const msg='在老街重新拿到一把钥匙。今晚终于能关灯睡觉了。';
   milestone('house',msg);return msg
  })+mainBtn(sheltered()?'借宿一晚 · 8 小时':'车站长椅休息 · 8 小时',()=>{
   const safe=sheltered();
   s.city.energy=clamp(s.city.energy+(safe?80:48));if(safe)stats(5,3);
   elapse(480,true);finish(safe?'在沙发上睡了一觉。':'抱着行李，勉强打了个盹。')
  })
 }
 if(out||s.cash<=0||h.missed){
  html+=choice('社区食堂领热粥','每天一次 · 健康 +6，精力 +20',30,0,()=>{
   h.meal=day;stats(6,1);s.city.energy=clamp(s.city.energy+20);return '喝完热粥，手指终于暖起来了。'
  },h.meal===day?'今天领过了':'');
  const friends=s.contacts.filter(f=>{
   const p=s.city.people[f.id],b=biography(f.id);
   return p.away<=day&&!b.split&&!b.dispute&&p.trust>=0
  });
  const ally=friends.find(f=>biography(f.id).backed||f.love>=50);
  const wage=ally?380:240;
  html+=choice(ally?sender(ally.id)+'介绍的帮工':'车站卸货 · 日结','现结 '+money(wage)+' · 每天一次，消耗 11 精力',240,0,()=>{
   h.shift=day;pay('救急临工',wage);s.totalEarned+=wage;
   return '收工，拿到了 '+money(wage)+'。'
  },h.shift===day?'明天再来':s.city.energy<11?'先休息':'');
  html+='<h3>开口求助</h3>';
  if(!friends.length)html+=note('暂时没有能开口的朋友。社区食堂和车站临工每天都在。');
  for(const f of friends){
   const i=f.id,b=biography(i),name=sender(i),trusted=b.backed||f.love>=50;
   if(out&&!sheltered()&&trusted&&!h.used.includes(i)){
    html+=choice('向'+name+'借宿','住三晚，每位朋友只能收留一次。',30,0,()=>{
     h.warned=false;h.host=i;h.hostUntil=day+3;h.used.push(i);
     const msg=b.backed?'当初你帮过我。今晚别睡车站了，我给你铺了床。':'沙发有点窄，你先住三晚。';
     send(i,msg);memory(i,'你无处可去时，'+name+'留你住了三晚。');return msg
    })
   }
   if(!h.loan&&s.cash<0)html+=choice('向'+name+'借 ¥600','下月底归还。交情和欠债都会影响答复。',15,0,()=>{
    (h.asked??={})[i]=s.t;
    const ok=trusted&&(s.cash>-3000||b.backed)&&b.fund>=0;
    const msg=ok?'我先转六百给你，缓过来记得还。':b.fund<0?'我自己也在借钱，实在腾不出来。':'对不起，这笔钱我不敢借。';
    if(ok){pay(name+'垫款',600);h.loan={id:i,due:s.t+2}}
    send(i,msg);memory(i,msg);return name+'：'+msg
   },h.asked?.[i]===s.t?'本月问过了':'')
  }
 }
 return html+(out?"":mini("回家休息",()=>travel("home")))+'<h3>变卖与周转</h3>'+mini('旧物摊',go('swap'))+mini('股票',go('stock'))+mini('生意股权',go('wealth'))+
 (s.shop?mini('转让店铺',go('sellShop')):'')+(s.home?mini('房产',go('house')):'')+mini('找工作',go('work'))
}
names.rescue='自救与求助';panels.rescue=rescuePage;
