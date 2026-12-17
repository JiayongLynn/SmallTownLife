'use strict';
// 同轮共享买盘。按累计成交额之差结算，拆单不会绕过滑点。
function saleBook(i,n){
 const x=s.shares[i],l=listing(i),book=l.book||{start:x.price,sold:0,depth:l.size*[.95,1.35,.65][s.market]};
 const {start,sold,depth}=book;
 const floor=Math.max(3,start*.55),slope=start*.56/depth;
 function value(q){
  const t=Math.min(q,(start-floor)/slope);
  return round(t*(start-slope*t/2)+(q-t)*floor)
 }
 const end=sold+n;
 return {cash:value(end)-value(sold),price:Math.max(floor,start-slope*end),book:{...book,sold:end}}
}
function ticketText(i,n){
 const x=s.shares[i];
 if(!Number.isSafeInteger(n)||n<=0)return '请输入正整数';
 let text='买入 '+money(n*x.price);
 if(n<=x.qty){
  const a=saleBook(i,n);
  text+=' · 卖出到账 '+money(a.cash)+' · 卖后报价 '+money(round(a.price))
 }
 return text
}
const resolutions=['保留现金','扩张产能','回购注销','增发融资'];
function outlook(i){
 const l=listing(i);
 l.reserve??=round(l.size*s.shares[i].price*.08);
 return l.forecast??={orders:pick([-1,0,1]),margin:pick([-1,0,1]),noise:pick([-1,0,1]),delegate:pick([0,1,2,3])}
}
function researchCity(i){return [1,4,8,9,10,11].includes(i)?1:0}
function researchTrip(city){
 return '<details><summary>走访上市公司 · 季报调研</summary>'+stocks.map(([name],i)=>{
  if(researchCity(i)!==city)return '';
  const f=outlook(i);
  return f.seen?note(name+' · '+fieldNote(i)):choice('走访'+name,'核实毛利和机构意向，结果保留到本季末。',90,0,()=>{f.seen=true;return name+' · '+fieldNote(i)})
 }).join('')+'</details>'
}
function fieldNote(i){
 const f=outlook(i);
 return (i===8?['客房打折，保洁涨价','房价平稳','旺季房价上涨']:['降价抢单，成本上升','毛利平稳','采购成本下降'])[f.margin+1]+'，机构偏向'+resolutions[f.delegate]
}
function ballot(i,k){
 const l=listing(i),f=outlook(i),x=s.shares[i];
 const free=available(i),support=f.delegate===k?.78:.24;
 const votes=x.qty+Math.floor(free*support);
 return {pct:(100*votes/l.size).toFixed(2),pass:k>=2?votes*3>=l.size*2:votes*2>l.size}
}
function meeting(i){
 const x=s.shares[i],l=listing(i),f=outlook(i),city=destinations[researchCity(i)].name;
 let text=row('季度股东会',(3-s.t%3)+' 个月后揭晓')+note('订单'+['回落','持平','增长'][f.orders+1]+' · '+(f.seen?fieldNote(i):'去'+city+'走访可核实毛利和机构意向。'))+note('公司储备 '+money(l.reserve??round(l.size*x.price*.08))+' · '+opponent(i).name+'持有 '+l.other+' 股，反对你的提案。');
 if(l.report)text+=note('上季 · '+l.report);
 if(x.qty<l.size*.05)return box(text+note('持股满 5% 可提案。'));
 text+=note('全员出席，季末按当时持股投票。普通案过半，回购注销和增发须至少 2/3。每季一次，提交后锁定。');
 if(f.vote!=null)return box(text+note('已提案 · '+resolutions[f.vote]+(f.subscribe?'，按比例跟投':'')+' · '+(f.seen?'预计支持 '+ballot(i,f.vote).pct+'%':'待表决')));
 return box(text+['利润波动减半','盈亏影响放大，耗储备 4% 市值','从公众手中回购，最多占总股本 4%','折价一成增发 20%，放弃认购后持股降至 '+(100*x.qty/(l.size*1.2)).toFixed(2)+'%','同一增发案，季末按比例认购，现价约需 '+money(round(x.qty*.18*x.price))+'，不足则放弃'].map((desc,j)=>{
  const k=Math.min(j,3);
  return opt(resolutions[k]+(j===4?' · 跟投':j===3?' · 放弃认购':''),desc,f.seen?ballot(i,k).pct+'%':'提案',()=>{f.vote=k;f.subscribe=j===4;refreshStock()})
 }).join(''))
}
function earningsTick(i){
 if(s.t%3)return 0;
 const x=s.shares[i],l=listing(i),f=outlook(i),cap=l.size*x.price,r=opponent(i);
 const synergy=l.synergy>0?1:0;if(synergy)l.synergy--;
 const profit=synergy+f.orders+2*f.margin+f.noise;
 let move=profit*.035;
 l.reserve=Math.max(0,(l.reserve??round(cap*.08))+round(cap*profit*.01));
 let msg='业绩'+(profit>0?'超预期':profit<0?'低于预期':'符合预期');
 if(f.vote!=null){
  const k=f.vote,b=ballot(i,k);
  msg+='，'+resolutions[k];
  if(x.qty<l.size*.05)msg+='因减持失效';
  else if(!b.pass)msg+='仅获 '+b.pct+'% 支持，否决';
  else{
   msg+='获 '+b.pct+'% 支持，通过';
   if(k===0)move*=.5;
   if(k===1){
    const cost=round(cap*.04);
    if(l.reserve>=cost){l.reserve-=cost;move*=1.8}else msg+='，资金不足暂缓'
   }
   if(k===2){
    const n=Math.min(available(i),Math.floor(l.reserve/x.price),Math.floor(l.size*.04));
    move+=n/l.size;l.size-=n;l.reserve-=n*x.price;msg+='，注销 '+n+' 股'
   }
   if(k===3){
    const n=Math.floor(l.size*.2),price=x.price*.9,quota=Math.floor(n*x.qty/l.size),cost=round(quota*price);
    const own=f.subscribe&&s.cash>=cost?quota:0;
    const rival=Math.min(n-own,Math.floor(r.cash/price)),major=x.qty>l.size/2;
    if(own){pay('增发认购',-cost);x.qty+=own;x.cost+=cost}
    r.cash-=round(rival*price);l.other+=rival;l.size+=n;l.reserve+=round(n*price);
    move-=.1*n/l.size;
    msg+='，你认购 '+own+' 股，'+r.name+'认购 '+rival+' 股，其余由公众承接';
    if(major&&x.qty<=l.size/2){l.mandate=0;msg+='，失去绝对控股'}
   }
  }
 }
 l.report=msg+' · 财报影响 '+(move*100).toFixed(1)+'%（另计行情）';
 if(x.qty||f.vote!=null)log('stock',stocks[i][0]+l.report,'stock');
 delete l.forecast;
 return move
}
// 同一时间只允许一宗重组，核查独立于持仓，清仓后仍结算。
function dealPanel(i){
 const d=s.city.review,x=s.shares[i],l=listing(i);
 if(d){
  if(!d.ids.includes(i))return note('另有重组正在核查。');
  const n=bidSize(i),r=opponent(i);
  return box(row(d.ids.map(j=>stocks[j][0]).join(' × '),'下月核查')+note(d.headline)+
   note('核查期间减持已记录 '+d.sold+' 股。'+(d.falsehood?'虚假消息查实将处罚，卖出会加重处罚。':'大股东退出将终止谈判。'))+
   (n?mini('协议转让给'+r.name+' · '+n+' 股，到账 '+money(n*x.price),()=>{
    const q=bidSize(i);
    if(!q)return;
    const cost=q*x.price;
    if(trade(i,-q,true)){r.cash-=cost;l.other+=q;d.bid[i]=0;refreshStock()}
   }):note(r.name+'暂不接盘。')))
 }
 const history=s.city.reviewResult?.includes(stocks[i][0])?note(s.city.reviewResult):'';
 if(x.qty<l.size*.05||s.t<s.city.nextReview)return history;
 const partners=stocks.map((_,j)=>j).filter(j=>j!==i&&s.shares[j].qty>=listing(j).size*.05);
 return history+'<details><summary>并购风声 · 两家公司各持股 5%</summary>'+note('真实谈判需 ¥8,000 尽调费，成功后两家公司共享渠道。虚构消息可能被当场质疑，核查罚金为两家公司初始市值的 3% 加减持金额的 30%。每半年限一案。')+
 (partners.length?partners.map(j=>box(row(stocks[j][0],stocks[j][3]===stocks[i][3]?'同行 · 成功率 70%':'跨界 · 成功率 35%')+
 mini('正式启动谈判',()=>openReview(i,j,false),s.cash<8000)+mini('放出虚假合并传闻',()=>openReview(i,j,true)))).join(''):note('还需另一家公司达到举牌线。'))+'</details>'
}
function bidSize(i){
 const d=s.city.review,x=s.shares[i];
 return Math.min(x.qty,d.bid[i]||0,Math.floor(opponent(i).cash/x.price))
}
function openReview(i,j,falsehood){
 if(s.city.review||s.t<s.city.nextReview||(!falsehood&&s.cash<8000))return;
 if(!falsehood)pay('并购尽调',-8000);
 const ids=[i,j],believed=Math.random()<.55;
 const d=s.city.review={ids,falsehood,sold:0,volume:0,bid:{},base:0,success:Math.random()<(stocks[i][3]===stocks[j][3]?.7:.35),
 headline:falsehood?(believed?'市场追捧传闻，交易所发函问询。':'对手公开质疑，买盘撤走。'):'双方进入尽调，交易尚未确定。'};
 s.city.nextReview=s.t+6;
 for(const id of ids){
  const x=s.shares[id],l=listing(id);
  d.base+=x.price*l.size;
  quote(x,x.price*(falsehood?(believed?1.08:.94):1.02));
  if(believed)d.bid[id]=Math.floor(l.size*pick([.08,.25,1]))
 }
 log('stock',d.headline,'stock');refreshStock()
}
function closeReview(){
 const d=s.city.review;
 if(!d)return;
 let msg=d.ids.map(i=>stocks[i][0]).join(' × ');
 const ok=!d.falsehood&&d.success&&!d.sold;
 if(d.falsehood){
  const fee=round(d.base*.03+d.volume*.3);
  pay('虚假披露处罚',-fee);msg+=' · 传闻被查实为虚假，罚款 '+money(fee)
 }else msg+=ok?' · 谈判达成，渠道整合，下两季毛利改善。':d.sold?' · 减持导致谈判破裂。':' · 估值分歧，谈判告吹。';
 for(const i of d.ids){
  const x=s.shares[i];
  quote(x,x.price*(d.falsehood?.82:ok?1.06:.93));
  if(ok)listing(i).synergy=2
 }
 s.city.reviewResult=msg;delete s.city.review;warn('stock',msg)
}
