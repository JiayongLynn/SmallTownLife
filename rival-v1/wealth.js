const chains=[['阿杰','车站便利店',88000],['周姐','夜市食铺',320000],['老高','港口批发仓',1280000]];
function estateFee(id){return [240,240,240,3800,12500][id]||240}
function capital(){
 return s.city.capital??={shops:{},firms:s.city.people.map(()=>({value:0,savings:0,owned:false}))}
}
function stake(f){return round(f.value*ownership(f)/100)}
function businessAssets(){
 const c=s.city?.capital;
 return c?c.firms.reduce((n,f)=>n+(f.owned?stake(f):0),0)+Object.values(c.shops).reduce((n,x)=>n+x.value,0):0
}
function rankName(i){return i>=9?chains[i-9][0]:sender(i)}
function standings(){
 const rows=capital().firms.map((f,i)=>({i,n:f.savings+biography(i).fund+f.value-round(f.value*(f.block||0)/100)-(f.owned?stake(f):0)}));
 chains.forEach(([,name,cost],id)=>rows.push({i:9+id,n:cost+(capital().reserves?.[id]||0)}));
 return [...rows,{i:-1,n:net()}].sort((a,b)=>b.n-a.n)
}
function wealthTick(){
 if(!s.city)return false;
 const c=capital(),bad=s.market===2;
 c.reserves??=[0,0,0];
 chains.forEach(([,name,cost],id)=>{
  const rate=c.shops[id] ? .002 : Math.random()*.06-(bad?.05:.018);
  c.reserves[id]=Math.max(-round(cost*.8),c.reserves[id]+round(cost*rate))
 });
 fundingTick();
 let stop=false;
 c.firms.forEach((f,i)=>{
  const p=s.city.people[i],b=biography(i),level=p.step;
  const shock=Math.random()<(bad?.047:.012)*(f.pivot===1?2:f.pivot===2?.5:1);
  const income=[-450,550,2100,6200][level];
  f.savings=Math.max(-50000,f.savings+round(income*(.5+Math.random()))-(shock?6000:0));
  const old=f.value;
  const growth=[-.045,-.018,.006,.017][level]+(Math.random()-.5)*.105-(bad?.021:0)+(s.market===1?.009:0);
  f.value=Math.min(30000000,Math.max(0,round(old*(shock?.68:1+growth)+[0,0,350,850][level]+(level>=2&&f.established?Math.max(0,mandates[i][2]-old)*.045:0))));
  if(shock&&old>25000){
   const msg='大客户撤单，赔了违约金。接下来得先找份工撑住。';
   b.fund=-900;p.step=0;b.failures++;memory(i,msg);post(i,msg);
   if(f.owned)send(i,msg+' 你手里那份现在值 '+money(stake(f))+'。','wealth');
  }
  if(f.owned){
   const mode=modeOf(f),normal=f.deployUntil>=s.t||shock||f.refit||f.suspended===s.t?0:round(old*[0,0,.004,.012][level]*ownership(f)/100*(f.pivot===1?1.4:f.pivot===2?.85:1));
   f.refit=false;
   const gross=mode===1?round(normal*1.8):mode===2?0:normal;
   f.last=round(gross*oversight(f));
   f.value=clamp(f.value+(mode===2?round(normal*oversight(f)):normal-gross),0,30000000);
   bookIncome(f,f.last);ventures().dividends+=f.last;
   if(f.last)pay(sender(i)+'分红',f.last)
  }else f.refit=false;
 });
 for(const [id,x] of Object.entries(c.shops)){
  const name=chains[id][1],loss=Math.random()<(bad?.3:.075);
  const mode=modeOf(x);
  x.last=round(x.value*(mode===1?.008:((loss?-.16:Math.random()*.09-(bad?.053:.014))*(mode===2?1.7:1)+synergies()*.006)));
  bookIncome(x,x.last);
  pay(name+'经营',x.last);
  if(mode!==1)x.value=Math.min(Math.max(x.value,chains[id][2]*(mode===2?2:1)),Math.max(0,x.value+round(x.last*.6)));
  if(x.value<chains[id][2]*.45){
   closeBook(x,round(x.value*.5));pay(name+'清盘',round(x.value*.5));delete c.shops[id];
   warn('shop',name+'持续亏损，按剩余估值的一半清盘。原摊主重新出摊了。');stop=true
  }
 }
 if(s.home?.id>=3){
  stats(0,5);
  const h=s.home;
  h.overdue=s.cash<0?(h.overdue||0)+1:0;
  if(h.overdue){
   stop=true;
   if(h.overdue<3)warn('house','钱包连续 '+h.overdue+' 个月为负。连续三个月透支会按市价八折拍卖豪宅，先去银行变卖股权或主动卖房。');
   else{
    const n=round(value(h.id)*.8)-h.loan;
    pay('豪宅拍卖还贷后净额',n);s.home=null;s.city.room=0;
    const msg='交还了大门钥匙。还贷后结算 '+signed(n)+'，搬回了合租房。';
    milestone('house',msg);warn('house',msg);stats(0,-20)
   }
  }
 }
 const top=standings()[0],first=top.i===-1;
 if(first&&!c.first){
  const msg='第一次登上晴海财富榜榜首，净资产 '+money(net())+'。';
  if(!s.flags.richest){milestone('star',msg,'richest');warn('star',msg);stop=true}
  else log('star','你重回财富榜第一。','wealth')
 }else if(!first&&c.first)log('star',rankName(top.i)+'超过了你，登上财富榜第一。','wealth');
 c.first=first;
 return stop
}
function wealthPage(){
 const c=capital(),rank=standings();
 let html=duelPanel()+groupLink()+businessLink()+roundSummary()+box(row('钱包',money(s.cash))+row('我的净资产 · 第 '+(rank.findIndex(x=>x.i===-1)+1)+' 名',amount(net()))+
 note('每月底按净资产评选首富。计入房产、股票和生意，扣除房贷。')+mini('看房 · 海景豪宅',go('house')));
 html+='<h3>街坊与同行 · 身家</h3>'+box(rank.map(({i,n},j)=>row((j+1)+'　'+(i<0?'<b>你</b>':rankName(i)+' · '+(i>=9?(c.shops[i-9]?'已转店':chains[i-9][1]):roleNow(i))),amount(n))).join(''));
 html+='<h3 id="financeList" style="scroll-margin-top:72px">朋友的生意</h3>'+note('融资期可买 25% 股权。交情、帮忙记录、职业技能影响成交。经营顺利时每月分红，撤单时估值可能跌约三成。退出按股权现值的 95% 结算。');
 c.firms.map((f,i)=>({f,i})).sort((a,b)=>Number(!!b.f.round)-Number(!!a.f.round)).forEach(({f,i})=>{
  const deal=roundOffer(f,i),price=f.owned?stake(f):deal.price,name=sender(i);
  const lock=deal.lock;
  if(f.owned){const b=account(['firm',f,name,0]);html+=box(row(name+' · '+ownership(f)+'%','累计分红 '+money(b.paid))+mini('增持与改建',go('business')))}
  html+=f.owned?choice('转让 · '+name,'上月分红 '+money(f.last||0)+' · 到手 '+money(round(price*.95)),30,0,()=>{
   f.reopen=s.t+6;f.established=true;closeBook(f,round(price*.95));delete f.book;f.owned=false;f.percent=0;pay('股权转让',round(price*.95));memory(i,'你把手里的股份转给了新股东。');return '转让款已到账。'
  },underwriting().case?.id===i?'请先处理急事':''):choice('入股 · '+name,roleNow(i)+' · '+deal.text,60,price,()=>{
   acceptRound(f,i,price);f.owned=true;f.percent=25;f.purchase=s.t;f.savings+=price;f.last=0;
   const msg='你买下了'+name+'手里四分之一的股份。';
   memory(i,msg);milestone('shop',msg);send(i,'款收到了。月底有赚头，咱们一起分。','wealth');return msg
  },lock)
 });
 html+='<h3>收购同行</h3>'+note('持有期间原摊主退出街市。月盈亏直接进钱包，原班经营最差亏估值的 16%。估值跌破原价 45% 时半价清盘。');
 chains.forEach(([who,name,cost],id)=>{
  const x=c.shops[id],r=opponent(id),held=ventures().held?.[id],compete=!held&&offer().id%3===id&&r.cash>=cost;
  const bid=held?round(cost*1.18):compete?round(cost*1.08):cost;
  html+=x?choice('出售 · '+name,'上月盈亏 '+signed(x.last)+' · 到手 '+money(round(x.value*.95)),60,0,()=>{
   closeBook(x,round(x.value*.95));pay(name+'转让',round(x.value*.95));delete c.shops[id];return who+'重新回到街市。'
  }):choice('收购 · '+name,(held?r.name+'已抢下，溢价 18%，再等 '+(held.until-s.t)+' 个月到期。':compete?r.name+'竞买中，溢价 8%，月底可能被抢走。':'')+who+'退出摆摊，月底开始结算。',120,bid,()=>{
   if(held){r.cash+=bid;delete ventures().held[id]}
   if(compete){r.heat=Math.min(5,r.heat+1);capital().reserves??=[0,0,0];capital().reserves[id]+=bid-cost}c.shops[id]={value:cost,last:0};const msg=who+'把'+name+'的钥匙交到了你手上。';milestone('shop',msg);return msg
  })
 });
 return html
}
names.wealth='晴海财富榜';
panels.wealth=wealthPage;
