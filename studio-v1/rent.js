'use strict';
// A three-night prologue. Legacy saves never acquire these costs.
function rentLife(name){
  const life=newLife(name);
  life.cash=life.low=life.peak=120;
  life.rent={shifts:[],stage:'earn',paid:false};
  life.ledger=[{t:0,label:'到站时的现金',n:120}];
  life.log=[{t:0,i:'wallet',msg:'18 岁，带着 ¥120 来到晴海镇。'}];
  return life;
}
function inOpening(){return s.rent&&s.rent.stage!=='city'}
function rentOffers(){
  const days=s.rent.shifts,night=days.length;
  const clerk=days.filter(x=>x.id==='clerk').length;
  const stall=days.some(x=>x.id==='stall');
  const moved=days.at(-1)?.id==='dock';
  return [
    {id:'clerk',art:5,label:['便利店夜班','替店长顶班','独自看店'][clerk],gain:[220,260,320][clerk],health:6,
      detail:clerk<2?'健康 −6 · 下次加薪':'健康 −6 · 连班奖金已计入'},
    {id:'dock',art:6,label:'码头卸货',gain:360,health:23,detail:'健康 −23 · 不能连干两天',
      lock:moved?'昨晚刚搬完，今晚得歇一歇':s.hp<=23?'体力不支':''},
    {id:'stall',art:2,label:stall?'回夜市出摊':'夜市卖热饮',gain:420,health:9,chance:stall?75:60,
      detail:(stall?'75%':'60%')+' 成功 · 失败亏 ¥100 · 健康 −9',lock:s.cash<100?'还差 '+money(100-s.cash)+' 本钱':''}
  ];
}
function takeShift(id,roll=Math.random()){
  if(s.rent?.stage!=='earn')return;
  const offer=rentOffers().find(x=>x.id===id);
  if(!offer||offer.lock)return;
  const r=s.rent,failed=offer.chance&&roll*100>=offer.chance;
  const delta=failed?-100:offer.gain;
  const cost=offer.health;
  const line=failed?'雨越下越大，剩下的热饮全砸在了手里。':
    id==='dock'?'最后一个箱子落地，手抖得握不住筷子。':
    id==='stall'?'散场的人挤满小摊，最后一杯也卖完了。':
    ['店长把工资折好递给你，明晚来能多拿四十。','店长留了把钥匙，明晚独自看店给三百二。','熬过最后一班，店长把连班奖金也结了。'][r.shifts.filter(x=>x.id==='clerk').length];
  pay(offer.label,delta);stats(-cost,failed?-8:1,id==='clerk'?2:0);
  if(delta>0)s.totalEarned+=delta;
  r.shifts.push({id,label:offer.label,delta,cost,line});
  log('work',offer.label+'，'+signed(delta)+'。'+line);
  if(r.shifts.length===3)r.stage='deadline';
  checkEnd();
}
function settleRent(){
  const r=s.rent;
  if(r?.stage!=='deadline'&&!(r?.stage==='earn'&&s.cash>=900))return;
  r.paid=s.cash>=900;
  if(r.paid){pay('首月房租',-900);stats(0,10)}
  else stats(0,-12);
  const msg=r.paid?'交清了第一笔房租，今晚终于能睡个好觉。':'没凑够房租，搬进了按天收费的旅店。前三个月每月多花 ¥450。';
  milestone('house',msg);log('house',msg,'wallet');
  r.stage='city';
  checkEnd();
}
function livingCost(){
  if(s.home)return ['物业费',-estateFee(s.home.id)];
  if(displaced())return ['暂无住所',0];
  if(s.city?.hardship?.prepaid===s.t)return ['房租已预付',0];
  if(s.rent?.paid&&s.t===0)return ['首月房租已付',0];
  if(s.rent&&!s.rent.paid&&s.t<3)return ['短住旅店',-1350];
  return ['房租',-[900,1450,2300][s.city?.room||0]];
}
function renderOpening(){
  const r=s.rent,played=r.shifts.length,done=r.stage==='deadline',due=Math.max(0,900-s.cash);
  const nights=3-played,last=r.shifts.at(-1),enough=due===0;
  const title=done?(enough?'房租凑齐了。':'房间租给别人了。'):enough?'房租有着落了。':'房租还差 <em>'+money(due)+'</em>';
  const notice=done?(enough?'“钥匙在门垫底下，早点歇着。”':'“抱歉，有人付了全款。” 你拎着行李，走进车站旁的旅店。'):
    enough?'可以提前交租休息，也可以再干一晚，为下个月留点余钱。':
    ['房东说，“三号晚九点，九百块。交不上，房子就租给别人。”','房东又发来消息，“明天就到期了。钱凑齐了吗？”','房东发来最后一条消息，“今晚九点，我在楼下等你。”'][played];
  const head='<header><h1>'+icon('logo')+'小城人生</h1><div class="toolbox">'+btn(icon('save'),go('save'),'square',false,'存档管理')+btn(icon('settings'),go('settings'),'square',false,'游戏设置')+'</div></header>';
  const shifts=rentOffers().map(o=>btn(tileArt(o.art)+
    '<span class="offerBody"><strong>'+o.label+'</strong><b class="num">'+(o.chance?'最高 ':'')+signed(o.gain)+'</b><small>'+(o.lock||o.detail)+'</small></span>',()=>{takeShift(o.id);chime(true);render()},'shift',!!o.lock)).join('');
  const receipt=last?'<div class="receipt" role="status"><b>'+last.label+' <span class="'+color(last.delta)+'">'+signed(last.delta)+'</span></b><span>健康 −'+last.cost+'</span><p>'+last.line+'</p></div>':'';
  const payNow=()=>{settleRent();finish(r.paid?'已交首月房租，本月不再扣租。':'住进旅店，前三个月每月房费 ¥1,350。')};
  const decision=done?'<div class="consequence"><div><h2>'+(enough?'交租后剩 '+money(s.cash-900):'前三个月，每月多花 ¥450')+'</h2><p>'+(enough?'本月房租已计入这次付款，月底只需付餐饮交通费。':'旅店每月 ¥1,350，月底结账。三个月后恢复普通月租。')+'</p></div>'+mainBtn(enough?'交租，拿钥匙':'住进旅店，继续谋生',payNow)+'</div>':
    '<div class="chooseHead"><h2>今晚，去哪儿赚钱？</h2>'+(enough?mini('提前交租',payNow):'<span>每晚只能选一份活</span>')+'</div><div class="shifts">'+shifts+'</div>';
  $('game').className='opening';
  $('game').innerHTML='<div class="rainScene"><div class="rain"></div></div>'+head+
    '<div class="openingBody"><div class="deadline"><span class="timer">'+icon('calendar')+(done?'交租日':'还剩 '+nights+' 天')+'</span><span>晴海镇 · 3 月 '+Math.min(3,played+1)+' 日</span></div>'+
    '<h2 class="headline">'+title+'</h2><p class="landlord">'+notice+'</p>'+
    '<div class="rentBar"><span>'+icon('wallet')+' 现金 <b class="num">'+money(s.cash)+'</b></span><span>'+icon('heart')+' 健康 <b class="num">'+s.hp+'</b></span></div>'+
    '<div class="meter"><i style="width:'+clamp(s.cash/9)+'%"></i></div><div class="rentCaption"><span>'+escapeHTML(s.name)+' · 18 岁</span><span>首月房租 ¥900</span></div>'+receipt+'</div>'+
    '<section class="shiftBoard">'+decision+'</section>';
  baseId=counter;
  if(!saved)notify('浏览器未允许保存，关闭后进度会丢失');
}
function registerChallenge(){
  names.challenge='三天房租挑战';
  panels.challenge=()=>note('带着 ¥120 来到晴海镇，三天内凑齐 ¥900 房租。当前进度会另存为挑战前存档，随时可从存档管理返回。')+
    mainBtn('保留当前进度，开始挑战',()=>{
      if(!save('.beforeRent'))return notify('无法备份当前进度，未切换');
      s=rentLife(s.name);finish()
    })+mini('继续原来的生活',closePanel);
  names.returnLife='返回挑战前';
  panels.returnLife=()=>note('当前挑战的自动进度会被替换。如需保留，可先手动保存。')+mainBtn('确认返回挑战前',()=>{s=load('.beforeRent')||s;finish('已回到原来的生活')})+mini('取消',closePanel);
}
