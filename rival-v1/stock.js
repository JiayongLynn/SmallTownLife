'use strict';
let quoteTimer=null;
function stopQuotes(){
  clearTimeout(quoteTimer);
  quoteTimer=null;
  const button=$('autoSwitch')?.querySelector('button');
  if(button){button.textContent='自动 · 8秒';button.classList.remove('playing')}
}
function scheduleQuotes(){
  stopQuotes();
  if(!popup.open||!$('autoSwitch')||document.hidden)return;
  const button=$('autoSwitch').querySelector('button');
  button.textContent='暂停看盘';
  button.classList.add('playing');
  quoteTimer=setTimeout(()=>{
    if(!popup.open||!$('autoSwitch')||document.hidden)return stopQuotes();
    playQuote(0);
    scheduleQuotes();
  },8000);
}
popup.addEventListener('close',stopQuotes);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopQuotes()});
popup.addEventListener('focusin',e=>{if(e.target.id==='orderQty')stopQuotes()});

function refreshStock(){
  stopQuotes();
  const top=popup.scrollTop;
  render();
  openPanel('stock');
  popup.scrollTop=top;
}
function playQuote(guess){
  if(nextQuote(s.exchange.selected??0,guess))refreshStock();
}
function selectStock(i){
  s.exchange.selected=i;
  refreshStock();popup.scrollTop=0;
}
function executeOrder(i,side,all=false){
  const n=all?s.shares[i].qty:Number($('orderQty').value);
  stopQuotes();
  if(n<=0||!trade(i,side*n))return notify('请检查股数、余额与持仓');
  refreshStock();
  notify(s.log.at(-1).msg);
}
function percent(x){
  const d=change(x);
  return '<b class="num '+(d?color(d):'flatPrice')+'">'+direction(d)+'</b>';
}
function spark(x){
  const prices=x.history,low=Math.min(...prices),high=Math.max(...prices);
  if(prices.length===1)return '<div class="chart emptyChart">点「下一轮」开始记录走势</div>';
  const points=prices.map((p,i)=>i*300/(prices.length-1)+','+(low===high?25:46-42*(p-low)/(high-low))).join(' ');
  const ink=change(x)>=0?'#73d9b3':'#ff8e7c';
  return '<svg class="chart" viewBox="0 0 300 50" preserveAspectRatio="none" role="img" aria-label="最近 '+prices.length+' 次报价，最低 '+low+'，最高 '+high+'">'+
    '<polygon fill="'+ink+'" opacity=".10" points="0,50 '+points+' 300,50"/>'+
    '<polyline fill="none" stroke="'+ink+'" stroke-width="2" points="'+points+'"/></svg>';
}
function report(last){
  if(!last)return '<small>每月 6 轮，不推进小镇时间。消息可能反转，留意盘中突发事件。</small>';
  const [sector,,yes,no]=bulletins[last.cue];
  const p=last.prediction;
  let html='<small>上轮 · '+sector+' '+(last.confirmed?yes:no)+' · 持仓 '+amount(last.delta)+'</small>';
  const e=last.event;
  if(e)html+='<small class="flash">突发 · '+(e.target<0?'大盘':stocks[e.target][0])+' '+e.title+' · 冲击 '+direction(e.move)+'</small>';
  if(p)html+='<small>'+stocks[p.i][0]+' 猜'+(p.guess>0?'涨':'跌')+' · '+
    (p.actual===0?'平盘，保留连胜':p.actual===p.guess?'猜中了！':'猜错了')+(p.reward?' 心情 +5':'')+'</small>';
  return html;
}
function marketNews(m){
  const [sector,headline]=bulletins[m.cue],up=signal(m.cue)>0;
  const closed=m.round>=sessions;
  const [source,odds]=sources[m.source];
  const related=stocks.map(([name,,,industry],i)=>industry===sector?
    btn(name,()=>selectStock(i),'stockTag'):'').join('');
  return '<section class="wire">'+
    row('<b>'+date().month+' 月 · '+(closed?'已收盘':'第 '+(m.round+1)+' / '+sessions+' 轮')+'</b>',
      closed?'下月重新开盘':'<strong class="'+(up?'green':'red')+'">'+sector+' '+(up?'利好 ↑':'利空 ↓')+'</strong>')+
    (closed?'<p>仍可按现价交易，月底还有一次市场结算。</p>':
      '<small>'+source+' · 兑现概率 '+round(100*odds)+'%</small><h3>'+headline+'</h3><div class="related">'+related+'</div>')+
    '<div role="status">'+report(m.last)+'</div>'+
    (closed?'':'<div class="flex">'+mainBtn('下一轮',()=>playQuote(0))+
      '<span id="autoSwitch">'+mini('自动 · 8秒',()=>quoteTimer?stopQuotes():scheduleQuotes())+'</span></div>')+
    '</section>';
}
function orderCard(i,m){
  const [name,,risk,sector]=stocks[i],x=s.shares[i];
  const max=Math.max(0,Math.min(buyerLimit(i),Math.floor(s.cash/x.price)));
  const qty=Math.min(10,max||x.qty||1);
  const guess=m.round<sessions?'<div class="predict">'+
    '<small>猜下一轮 · 连中 '+m.streak+' 次<br>'+(m.rewarded?'本月已领取奖励':'连中 3 次心情 +5')+'</small>'+
    mini('猜涨',()=>playQuote(1))+mini('猜跌',()=>playQuote(-1))+'</div>':'';
  return '<section class="box order">'+
    row('<b>'+name+'</b> <small>'+sector+' · '+(risk<.09?'低':risk<.16?'中':'高')+'波动</small>',
      '<strong class="largeNum num">'+money(x.price)+'</strong> '+percent(x))+
    spark(x)+
    row('持有 '+x.qty+' 股','浮盈亏 '+amount(x.price*x.qty-x.cost))+
    '<small>可买 '+max+' 股'+(x.qty?' · 均价 ¥'+(x.cost/x.qty).toFixed(2):'')+' · <span id="orderValue">'+ticketText(i,qty)+'</span></small>'+
    '<div class="flex"><input aria-label="'+name+'股数" type="number" min="1" step="1" id="orderQty" value="'+qty+'">'+
    mini('买入',()=>executeOrder(i,1),!max)+mini('卖出',()=>executeOrder(i,-1),!x.qty)+mini('清仓 '+money(saleBook(i,x.qty).cash),()=>executeOrder(i,-1,true),!x.qty)+'</div>'+
    dealPanel(i)+meeting(i)+boardPanel(i)+tradingTools(i)+guess+'</section>';
}
popup.addEventListener('input',e=>{
  if(e.target.id!=='orderQty')return;
  const qty=Number(e.target.value);
  $('orderValue').textContent=ticketText(s.exchange.selected??0,qty);
});
panels.stock=()=>{
  const m=s.exchange,i=m.selected??0;
  const board=stocks.map(([name,,,sector],j)=>{
    if(!visibleStock(j))return '';
    const x=s.shares[j];
    return btn('<span><b>'+name+'</b><small>'+sector+' · '+companyStatus(j)+(x.qty?' · '+x.qty+'股':'')+'</small></span>'+
      '<span class="num">'+money(x.price)+percent(x)+'</span>',()=>selectStock(j),'ticker'+(i===j?' selected':''));
  }).join('');
  return '<div class="exchange">'+duelPanel()+mini('经营账本 · 本期项目',go('business'))+
    '<div class="balances"><span>可用 '+money(s.cash)+'</span><span>市值 '+money(holdings())+'</span><span>本月已实现 '+amount(m.realized)+'</span></div>'+
    '<div class="terminal">'+marketNews(m)+orderCard(i,m)+'</div>'+
    '<div class="watchlist"><div class="row"><b>行情筛选</b><small>点选交易 · 涨跌对比上次报价</small></div>'+
    marketFilters()+'<div class="tickerGrid">'+(board||note('当前筛选没有公司'))+'</div></div>'+
    '<p>卖单会消耗本轮买盘，大额减持可能压低成交均价。清仓按钮显示预计到账金额。买卖不推进小镇时间。猜涨跌会立即推进一轮，无需持股。自动看盘每 8 秒推进一轮，操作或离开时暂停。走势图保留最近 24 次报价。</p></div>';
};
