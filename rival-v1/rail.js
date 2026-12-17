'use strict';
const destinations=[
 {name:'江临市',fare:180,time:120,story:'穿过跨江桥，写字楼下的午餐队伍排到了路口。',shops:[['金融街','商务餐厅',96000,7600,12400,3],['滨江里','婚礼影棚',148000,11200,18800,1]],job:'给会展中心拍开幕照',item:0},
 {name:'云岚市',fare:320,time:210,story:'山间的小火车停在茶园边，游客正往温泉街赶。',shops:[['茶山路','山景咖啡馆',72000,4200,9500,6],['温泉街','文创旗舰店',133000,8300,15200,2]],job:'带客人走一趟茶山步道',item:2}
];
function railway(){
 return s.city.rail??={away:null,sites:{},rep:[0,0],reports:[]}
}
function railTime(i){
 const r=districtOutcome(0)?.route;
 return destinations[i].time-(r==='public'?30:0)
}
function railFare(i){
 return destinations[i].fare+(districtOutcome(0)?.route==='private'?60:0)
}
function trainTrip(i,back){
 const r=railway(),d=destinations[i],fare=railFare(i),free=back&&s.cash<fare;
 return choice(back?(free?'帮列车员理货换返程票':'坐火车回晴海'):'前往'+d.name,
 back?'回到晴海旧车站。':d.story+' 往返分别购票。',railTime(i)+(free?120:0),free?0:fare,()=>{
  r.away=back?null:i;s.city.place='station';
  if(!back)milestone('rail','第一次坐火车来到'+d.name+'。','arrive'+i);
  return back?'回到晴海镇。':d.story
 })
}
function railPanel(){
 const r=railway();
 if(r.away!=null)return cityGuide(r.away);
 return allLeases()+box(row('晴海旧车站',money(s.cash))+note('通勤会消耗时间和精力。异地门店自带当地班组，返回晴海后继续营业。'))+
 destinations.map((d,i)=>trainTrip(i,false)).join('')+mini('查看全部门店',go('team'))+r.reports.slice(0,4).map(note).join('')
}
function renderAway(map){
 const r=railway(),i=r.away,d=destinations[i];
 map.className='city awayMap';
 const hills=i===1;
 const skyline=Array.from({length:21},(_,n)=>{
  const h=hills?24+(n*23)%41:60+(n*59)%230;
  return '<g transform="translate('+n*37+' '+(385-h)+')"><rect width="34" height="'+h+'" fill="'+(n%2?'#234657':'#386276')+'"/><rect x="5" y="6" width="24" height="'+(h-8)+'" fill="url(#lights)"/>'+(hills?'<path d="M-6 0 L17 -18 L40 0Z" fill="#99492f"/>':'')+'</g>'
 }).join('');
 map.innerHTML='<svg class="railArt" viewBox="0 0 780 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="evening" x2="0" y2="1"><stop stop-color="#204068"/><stop offset=".5" stop-color="#ffba80"/><stop offset="1" stop-color="#295669"/></linearGradient><pattern id="lights" width="10" height="14" patternUnits="userSpaceOnUse"><rect width="4" height="7" fill="#ffdc94"/></pattern></defs><rect width="780" height="640" fill="url(#evening)"/><circle cx="440" cy="210" r="45" fill="#ffe3aa"/><path d="M0 380L130 239L215 305L330 '+(hills?135:287)+'L510 298L617 176L780 310V415H0Z" fill="#386375"/>'+skyline+'<path d="M0 380H780V640H0Z" fill="'+(hills?'#264c40':'#173b52')+'"/><path d="M-20 605Q300 407 810 430 M-20 633Q300 417 810 440" fill="none" stroke="#dbb98b" stroke-width="5"/><path d="M0 390H780" stroke="#eb945d" stroke-width="9"/></svg>'+
 '<div class="railHud">'+row('<b>'+d.name+'</b>',money(s.cash))+row(tinyDay()+' '+clockText(now()),'健康 '+s.hp+' · 精力 '+s.city.energy)+'</div>'+
 '<div class="railPins">'+d.shops.map(([street,label],j)=>btn(icon('shop')+street+' · '+(r.sites[i+'-'+j]?label:'看铺'),go('outlet'+j),'landmark')).join('')+'</div>'+
 '<div class="railDock">'+note(d.story)+mainBtn('当地事务与返程',go('rail'))+mini('时间安排',go('next'))+mini('存档',go('save'))+'</div>'
}
function cityGuide(i){
 const d=destinations[i],r=railway();
 return duelPanel()+allLeases()+researchTrip(i)+box(row(d.name+' · 人脉 '+r.rep[i],money(s.cash))+note('本地人脉能提高议价能力。晴海的邀约照常计时。'))+
 d.shops.map(([street,label],j)=>mini(street+' · '+label,go('outlet'+j))).join('')+
 choice(d.job,'赚 ¥360，认识本地商户，人脉 +8。',240,0,()=>{
  r.shift=dayNo();r.rep[i]=clamp(r.rep[i]+8);pay(d.job,360);return '收工后拿到了商户的名片。'
 },r.shift===dayNo()?'今天做过了':'')+
 choice('住一晚客栈','精力 +80，健康 +5。',480,120,()=>{s.city.energy=clamp(s.city.energy+80);stats(5,4);return '在陌生的城市醒来。'})+
 trainTrip(i,true)
}
function outletPage(j){
 const r=railway(),i=r.away,d=destinations[i],key=i+'-'+j,x=r.sites[key];
 const [street,name,cost,rent,base,friend]=d.shops[j],price=round(cost*(1-r.rep[i]/500));
 const support=ownership(capital().firms[friend])>50;
 let html=box(row(street+' · '+name,money(s.cash))+row('月租及班组工资',money(rent+(x?.extra||0)))+row('基准月收入',money(base))+
 note(sender(friend)+'的公司控股后可引流 +15%。'+(support?'已获得引流。':'')+(i?'旅游旺季收入高，淡季可能亏损。':'商圈稳定，远洲常打价格战。')));
 if(!x)html+=choice('找房东谈铺租','人脉 +15，降低签约成本。本市每月一次。',150,0,()=>{
  r.negotiated??={};r.negotiated[i]=s.t;r.rep[i]=clamp(r.rep[i]+15);return '房东同意把转让费往下压。'
 },r.negotiated?.[i]===s.t?'本月已谈':'')+
 choice('签约开店','含装修、设备和当地团队。转让回收实付价的 45%。',180,price,()=>{
  r.sites[key]={price,last:0,total:0,policy:0,next:s.t+3};const msg=d.name+'的'+name+'开张了。';milestone('shop',msg);return msg
 });
 else html+=row('上月',amount(x.last))+row('累计',amount(x.total))+foreignPolicy(x,'outlet'+j)+choice('转让门店','到手 '+money(round(x.price*.45)),90,0,()=>{
  pay(name+'转让',round(x.price*.45));delete r.sites[key];return '完成交接。'
 });
 return leaseActions(key,'outlet'+j)+html+mini('返回车站',go('rail'))
}
function foreignPolicy(x,page){
 return note('保底合约锁定基准收入的 82%，不受淡旺季、引流或价格战影响。')+
 ['自由经营','保底合约'].map((name,j)=>mini((x.policy===j?'✓ ':'')+name,()=>{x.policy=j;render();openPanel(page)},x.policy===j)).join('')
}
function foreignValue(){return Object.values(s.city?.rail?.sites||{}).reduce((n,x)=>n+round(x.price*.45),0)}
function foreignTick(){
 const r=s.city?.rail;if(!r)return;
 for(const [key,x] of Object.entries(r.sites)){
  const [i,j]=key.split('-').map(Number),d=destinations[i],[,name,,cost,base,id]=d.shops[j];
  const busy=[4,5,7,8,10].includes(date(s.t-1).month),war=Math.random()<(i?.18:.32);
  const factor=(i?(busy?1.35:.69):1)+(Math.random()-.5)*.48+(ownership(capital().firms[id])>50?.15:0)-(war?.42:0);
  if(s.t>=x.next&&!x.review&&!x.notice)x.notice=(dayNo()+1)*1440;
  x.last=round(base*(x.policy?.82:factor))-cost-(x.extra||0);x.total+=x.last;pay(d.name+name,x.last);
  const line=d.name+' · '+name+' · '+(x.policy?'保底':war?'远洲降价':i&&busy?'旺季':'正常经营')+' '+signed(x.last);
  r.reports.unshift(line);r.reports.length=Math.min(10,r.reports.length);log('shop',line,'team')
 }
}
Object.assign(names,{rail:'城际列车',outlet0:'商圈选址',outlet1:'商圈选址'});
Object.assign(panels,{rail:railPanel,outlet0:()=>outletPage(0),outlet1:()=>outletPage(1)});
function leaseDeadline(key){
 const x=railway().sites[key];return x?.review?Math.max(0,Math.ceil((x.review.due-now())/1440)):null
}
function leaseAlert(){
 const r=s.city?.rail;if(!r)return;
 for(const [key,x] of Object.entries(r.sites)){
  const [i,j]=key.split('-').map(Number),d=destinations[i],name=d.shops[j][1];
  if(x.review&&now()>=x.review.due){
   x.extra=x.review.ask;delete x.review;x.next=s.t+6;
   warn('shop',name+'续约期限已到。当地团队保住了铺面，接受每月加租 '+money(x.extra)+'。')
  }else if(!x.review&&now()>=x.notice){
   x.review={due:now()+14*1440,ask:round(d.shops[j][3]*.28)};
   delete x.notice;
   warn('shop',d.name+' · '+name+'房东收到远洲的报价。14 天后每月加租 '+money(x.review.ask)+'。未处理默认续租。去城际列车查看。')
  }
 }
}
function leaseActions(key,page){
 const r=railway(),x=r.sites[key];if(!x?.review)return '';
 const [i,j]=key.split('-').map(Number),d=destinations[i],a=x.review.ask;
 function renew(extra){
  x.extra=extra;delete x.review;x.next=s.t+6;
  const msg=d.shops[j][1]+'续签完成，月租比原价多 '+money(extra)+'。';log('shop',msg,'rail');return msg
 }
 return box(row(d.name+' · '+d.shops[j][1],'剩 '+leaseDeadline(key)+' 天')+
 note('远洲想租下铺面。往返车费 '+money(2*railFare(i))+'，单程 '+spanText(railTime(i))+'。不处理默认续租。')+
 choice('直接续租','每月比原价多 '+money(a),0,0,()=>renew(a))+
 (r.away===i?choice('当面重谈','用半天核对客流，涨幅减至 '+money(round(a*.25))+'。',240,0,()=>renew(round(a*.25)),now()+240>x.review.due?'来不及谈判':''):
 r.away==null?trainTrip(i,false):note('先回晴海换车。'))+
 choice('授权撤店','关闭门店，回收 '+money(round(x.price*.45)),0,0,()=>{pay('异地撤店',round(x.price*.45));delete r.sites[key];return '门店已交还房东。'}))
}
function allLeases(){
 return Object.keys(railway().sites).map(k=>leaseActions(k,'rail')).join('')
}
