'use strict';
function inboxTasks(){
 const c=s.city,tasks=[];
 const add=(i,label,when,action=goThread(i))=>tasks.push({i,label,when,action});
 for(const d of c.deals)if(d.due>=now()&&['open','promised'].includes(d.status))
  add(d.id,(d.status==='open'?'待答复':'已约好')+' · '+gigs[d.key][2]+' · '+(Math.floor(d.due/1440)===dayNo()?'今天':'明天')+clockText(d.due),d.due);
 c.people.forEach((p,i)=>{
  const b=p.life;if(!b)return;
  if(b.ask&&b.ask.until>dayNo())add(i,'等你回复 · '+b.ask.body+' · 剩 '+(b.ask.until-dayNo())+' 天',b.ask.until*1440);
  if(b.owed&&dayNo()>=b.owed&&dayNo()<b.owed+7)add(i,'还人情 · 剩 '+(b.owed+7-dayNo())+' 天',(b.owed+7)*1440);
  if(b.dispute)add(i,'合伙款有争议 · 待对账',Infinity)
 });
 for(const p of townLife().pairs)if(p.invite===s.t&&p.stage===3)add(p.a,'和'+sender(p.b)+'的婚礼 · 本月',now()+(monthDays()-c.day+1)*1440,go('circles'));
 return tasks.sort((a,b)=>a.when-b.when)
}
function inboxBar(){
 const n=unread().length;
 return '<div class="flex">'+mini('只看待办 · '+inboxTasks().length,go('tasks'))+mini('全部已读 · '+n,()=>{
  for(const m of s.city.messages)m.read=true;
  render();openPanel('phone');notify('已清除未读标记，待办和聊天记录已保留。')
 },!n)+'</div>'
}
names.tasks='待处理消息';
panels.tasks=()=>{
 const a=inboxTasks();
 return mini('返回全部消息',go('phone'))+(a.length?a.map(x=>opt(sender(x.i),x.label,'查看',x.action)).join(''):note('没有待办，安心忙自己的事吧。'))
}
function stalls(){
 return s.city.bazaar??={regulars:{},history:[],reputation:0}
}
const combos=[1,0,5,1,3,2,0,3,9,8,2,2];
function pitch(v,i,qty,price,mode){
 const regular=stalls().regulars[v]||0,usual=goods[i][2],side=combos[i];
 const bundle=mode===2,extra=bundle?round(goods[side][2]*.72):0;
 const buy=bundle?Math.max(0,qty-stockLeft(side)):0;
 const peak=v===1||v===7?hour()>=6&&hour()<10:v===0||v===5?hour()>=17:v===4?hour()>=11&&hour()<14:hour()>=14&&hour()<19;
 const cheap=price<=usual*.85;
 const factor=(1+regular/180)*(peak?1.22:1)*(mode===1?(cheap?1.32:.8):bundle?(peak?1.05:.69):mode===3?.82:1);
 return {regular,side,extra,buy,factor,peak,cheap,bundle,fee:mode===3?12:0}
}
function stallReview(v,i,o,sold,margin){
 const a=stalls(),p=o.plan;
 const short=o.wanted>sold;
 const high=o.unit-p.extra>o.usual*1.35;
 const change=!o.wanted?0:high?-6:!sold?-3:short?-2:o.mode===3?13:o.mode===1&&p.cheap?7:3;
 const next=clamp(p.regular+change);a.regulars[v]=next;
 const msg=(p.bundle&&sold?'套餐搭售 '+sold+' 份'+goods[p.side][0]+'。':'')+
 (!o.wanted?'没有客人下单。':high?'定价过高，熟客转去了别家。':!sold?'没能开张。':short?'有人排到了却没买到，下次可多备货。':o.mode===3?'试吃带来了回头客。':o.mode===1&&p.cheap?'实惠的价格传开了。':'按时收摊，老客记住了你。')+
 '熟客 '+p.regular+' → '+next+'。';
 return msg
}
function previewPitch(o){
 const p=o.plan;
 return note((p.peak?'客流高峰 +22%':'普通时段')+' · 熟客 '+p.regular+' · '+(o.mode===1?(p.cheap?'薄利走量生效，客流 +32%':'需降到 '+money(Math.floor(o.usual*.85))+' 以内，否则客流 −20%'):p.bundle?'每份搭配'+goods[p.side][0]+'，加收 '+money(p.extra)+'，需补 '+p.buy+' 份。平峰套餐需求较低。':o.mode===3?'花 ¥12 推广，客流 −18%，供货充足则熟客 +13。':'常规销售。'))+row('实际单价',money(o.unit))
}
const leases=[
 ['旧站早市',12000,12,660,1],['港口夜市',36000,24,980,0],['灯塔周末市集',78000,40,1350,6]
];
function fairTick(){
 const a=stalls(),f=a.active;if(!f)return;
 const [name,cost,cap,rent,v]=leases[f.id],rain=Math.random()<.28;
 const rival=opponent(f.id),war=rival.cash>30000&&Math.random()<.35;
 const fill=clamp(.87+(Math.random()-.5)*.28+(a.regulars[v]||0)/500+a.reputation/500+[0,.1,-.15][s.market]+[.14,0,-.23][f.rate]+(f.ads?.13:0)-(rain?.14:0)-(war?.16:0),0,1);
 const count=round(cap*fill),rentIncome=round(count*rent*[.78,1,1.32][f.rate]);
 const fee=round(cost*.18)+(f.ads?round(cap*65):0);
 const i=f.supply,n=i<0?0:Math.min(stockLeft(i),count*(rain&&i===6?35:16));
 const supply=n?round(n*goods[i][2]*.74):0,basis=n?useCrates(i,n):0;
 const delta=rentIncome+supply-fee;
 pay(name+'租金及供货净回款',delta);
 f.total+=delta-basis;f.months++;
 a.reputation=clamp(a.reputation+(fill>=.85?6:fill<.6?-9:0));
 const text=stamp(s.t-1)+' · '+name+' · '+(rain?'下雨':'晴天')+(war?'，'+rival.name+'低租抢人':'')+'。入驻 '+count+'/'+cap+'，租金 '+money(rentIncome)+'，费用 '+money(fee)+'，供货 '+n+' 份，毛利 '+signed(supply-basis)+'。';
 a.history.unshift({text,total:f.total});a.history.length=Math.min(9,a.history.length);
 log('shop',text,'fair');
 if(f.months>=3){warn('shop',name+'三个月期满。扣除承包费和货物成本后净盈亏 '+signed(f.total)+'。');milestone('shop',name+'承包结束，净盈亏 '+signed(f.total)+'。');delete a.active}
}
function fairPage(){
 const a=stalls(),f=a.active;
 let html=box(row('市集口碑 '+a.reputation,money(s.cash))+note('承包三个月，先付承包费，每月底自动招商收租。熟客和口碑提高入驻率，雨天和同行抢客会降低入驻率。'));
 if(!f)leases.forEach(([name,cost,cap,rent,v],id)=>{
  html+=choice('承包'+name,cap+' 个摊位 · 标准月租 '+money(rent)+'/摊 · 每月运营 '+money(round(cost*.18))+' · 当地熟客 '+(a.regulars[v]||0),180,cost,()=>{
   a.active={id,months:0,rate:1,supply:-1,total:-cost,ads:false};return '承包成功。回到市集管理设置租金和供货。'
  })
 });
 else{
  const [name,cost,cap,rent]=leases[f.id];
  const update=()=>{render();openPanel('fair')};
  html+=box(row(name,'剩 '+(3-f.months)+' 个月')+row('累计净盈亏',amount(f.total))+note('低租提高入驻率 14 个百分点，高租降低 23 个百分点。')+
   '<div class="flex">'+['低租','标准','高租'].map((title,k)=>mini((k===f.rate?'✓ ':'')+title+money(round(rent*[.78,1,1.32][k])),()=>{f.rate=k;update()})).join('')+'</div>'+
   mini((f.ads?'停用':'启用')+'招商广告 · 每月 '+money(cap*65)+' · 入驻率 +13%',()=>{f.ads=!f.ads;update()})+
   note('按常见售价的 74% 给入驻摊主供货，每摊每月 16 份，雨天雨伞 35 份。只扣现有库存，不自动进货。')+
   '<select aria-label="供货商品" id="supply">'+[['不供货'],...goods].map(([label],k)=>'<option value="'+(k-1)+'" '+(f.supply===k-1?'selected':'')+'>'+label+(k?' · 库存 '+stockLeft(k-1):'')+'</option>').join('')+'</select>')
 }
 return html+mini('摆摊与进货',go('stall'))+a.history.map(h=>box(note(h.text)+row('累计净盈亏',amount(h.total)))).join('')
}
popup.addEventListener('change',e=>{if(e.target.id==='supply'&&stalls().active){stalls().active.supply=Number(e.target.value);save()}});
names.fair='市集承包';panels.fair=fairPage;
// 每个地点每天有固定状况。切换商品或重开窗口不会重抽。
function streetRisk(v){
 const a=stalls(),m=streetMarket();
 if(a.day!==dayNo()){
  a.day=dayNo();a.checked=[];a.rolls=venues.map(()=>Math.random());save()
 }
 const rain=weather().includes('雨'),outdoors=[0,2,5,6,7].includes(v);
 const risk=.09+(rain&&outdoors?.13:0)+(v===m.closed?.17:0);
 const roll=a.rolls[v],checked=a.checked.includes(v);
 const event=roll<risk*.24?0:roll<risk?1:roll<risk+.17?2:roll>.89?4:3;
 const details=['临时封场','施工围挡挡住了入口','附近摊主打折分走客流','街面客流正常','旅行团临时到访'];
 const mult=[0,.14,.45,1,1.46][event];
 const clue=checked?details[event]:(risk>.2?'高风险，露天风雨或街区冷清':'一般风险，可能临时封场');
 return {event,checked,clue,detail:details[event],mult,risk,low:checked?.35*mult:0,high:1.5*(checked?mult:1.46)}
}
function scoutStreet(){
 const [v,item,qty,price,friend]=stallValues(),a=stalls();
 if(streetRisk(v).checked)return;
 s.stallDraft={place:v,item,qty,price,friend,mode:Number($('pitchMode').value)};
 const top=popup.scrollTop;
 elapse(30);streetRisk(v);a.checked.push(v);render();
 if(s.ended||s.pending!==null||s.news?.length||s.shop?.team?.issue||currentStory()&&s.plot.shown!==currentStory().key&&s.t>=1){closePanel();resume();return}
 openPanel('stall');popup.scrollTop=top
}
function spoiled(i,q,n){return goods[i][3]<2?Math.ceil((q-n)*.5):0}
function riskNote(v,o){
 const r=streetRisk(v);
 const b=popup.querySelector('.scout');
 b.disabled=r.checked;b.textContent=r.checked?'今天已踩点 · '+venues[v][0]:'先去踩点 · 30 分钟';
 return note('当地情况 · '+r.clue+'。'+(r.checked?'':'踩点可提前发现封场、施工和促销。')+'未踩点遇封场照付摊租。'+
 (goods[o.item][3]<2||o.plan.bundle&&goods[o.plan.side][3]<2?'已备餐饮卖不完损耗一半（向上取整），未拿出摊的库存不受影响。':''))
}
