panels.wallet=()=>{
  const list=bills();
  let html=box(row('钱包余额','<b class="num largeNum">'+money(s.cash)+'</b>')+row('股票市值',money(holdings()))+row('房产净值',money(equity()))+row('店铺转让价',money(salvage()))+row('<b>净资产</b>','<b>'+money(net())+'</b>'));
  html+='<h3>本月底固定收支</h3>'+box(list.map(([k,n])=>row(k,amount(n))).join('')+row('<b>预计结余</b>',amount(forecast())))+note('店铺盈亏和突发开支另计。可用余额为负时，下月收取 1% 欠款利息，健康和心情也会下降。');
  return html+'<h3>最近流水</h3>'+box(s.ledger.slice(-60).reverse().map(({t,label,n})=>row('<small>'+stamp(t)+' · '+label+'</small>',amount(n))).join(''));
};
function spark(x){
  if(x.history.length===1)return note('月底首次更新价格，之后显示近 24 个月走势。');
  const l=Math.min(...x.history),h=Math.max(...x.history);
  const points=x.history.map((p,i)=>i*300/(x.history.length-1)+','+(l===h?25:45-40*(p-l)/(h-l))).join(' ');
  return '<svg class="chart" viewBox="0 0 300 50" preserveAspectRatio="none"><polyline fill="none" stroke="'+(change(x)>=0?'#6edcc3':'#ff8c89')+'" stroke-width="2.5" points="'+points+'"/></svg>'
}
panels.stock=()=>{
  let html=note('钱包 '+money(s.cash)+' · 持仓 '+money(holdings())+' · 每月更新，交易不占行动点。');
  for(const [i,x] of s.shares.entries()){
    const max=Math.max(0,Math.floor(s.cash/x.price));
    const execute=side=>{
      const n=Number($('qty'+i).value);
      if(n<=0||!trade(i,side*n)){notify('请检查股数、余额与持仓');return}
      const top=popup.scrollTop;
      render();openPanel('stock');popup.scrollTop=top;notify(s.log.at(-1).msg)
    };
    html+=box(row('<b>'+stocks[i][0]+'</b> · '+['低','中','高'][i]+'波动',money(x.price)+' <b class="'+color(change(x))+'">'+direction(change(x))+'</b>')+
      spark(x)+row('持有 '+x.qty+' 股','浮盈亏 '+amount(x.price*x.qty-x.cost))+
      '<small>最多可买 '+max+' 股</small><div class="flex"><input aria-label="'+stocks[i][0]+'股数" type="number" min="1" step="1" id="qty'+i+'" value="'+Math.min(10,max||x.qty||1)+'">'+
      mini('买入',()=>execute(1),!max)+mini('卖出',()=>execute(-1),!x.qty)+mini('清仓',()=>{$('qty'+i).value=x.qty;execute(-1)},!x.qty)+'</div>');
  }
  return html;
};
panels.shop=()=>mini('小本摆摊 · 自选地点和售价',go('stall'))+shopPage();
function shopPage(){
  const shop=s.shop;
  if(!shop)return note('可兼顾本职工作，同时经营一家店。每月自动扣除进货、人工和租金，客流不足或设备故障时可能亏损。钱包 '+money(s.cash)+'。')+
    shops.map(([name,cost,base],id)=>choice('开一家'+name,'平稳期起步月利润约 '+money(round(base*.34))+'，客流会波动。',2,cost,()=>{
      s.shop={id,rep:0,profit:0,total:0};
      const msg='第一天营业，'+name+'开张了！';
      milestone('shop',msg);return doAction('shop',msg,-3,10)
    })).join('');
  return box(row('<b>'+shops[shop.id][0]+'</b>','口碑 '+shop.rep+' / 100')+row('上月盈亏',amount(shop.profit))+row('累计经营收益',amount(shop.total)))+
    note('每月底口碑下降 4 点。经营收益不含开店和推广投入，镇上经济'+weatherNames[s.market]+'。')+
    choice('亲自招呼客人','口碑 +'+(10+Math.floor(s.skill/5))+' · 健康 −4',1,0,()=>{
      shop.rep=clamp(shop.rep+10+Math.floor(s.skill/5));return doAction('shop','记住了几位老顾客的名字，口碑升至 '+shop.rep+'。',-4,2)
    },s.hp<=4?'先休息':shop.rep>=100?'口碑已满':'')+
    choice('做街头推广','口碑 +25',1,600,()=>{
      shop.rep=clamp(shop.rep+25);return doAction('shop','做了一场促销，口碑升至 '+shop.rep+'。')
    },shop.rep>=100?'口碑已满':'')+opt('转让店铺','收回开店成本的 35%。',money(salvage()),go('sellShop'));
};
names.sellShop='转让店铺';
panels.sellShop=()=>note('转让后停止营业，设备和装修一并转让。')+mainBtn('确认转让 · '+money(salvage()),()=>{
  pay('转让店铺',salvage());s.shop=null;finish(doAction('shop','与店铺告别，收回部分投入。'))
})+mini('继续经营',go('shop'));
panels.house=()=>{
  const intro=note('本月房价 '+direction(s.houseChange)+' · 钱包 '+money(s.cash)+'。房价随经济波动，贷款余额不会随房价下调。');
  if(!s.home)return intro+note('买房后免租金，物业费每月 ¥240。首付 20%，贷款 20 年，月息 0.3%，等额本金。')+
    homes.map(([name],id)=>{
      const price=value(id),down=round(price*.2),loan=price-down;
      function buy(full){
        const cost=full?price:down;
        if(!spend(1,cost))return;
        pay(name+(full?'全款':'首付'),-cost);s.home={id,loan:full?0:loan,left:full?0:240};
        const msg='买下了'+name+'，终于有了自己的家。';
        milestone('house',msg);finish(doAction('house',msg,0,18));
      }
      return box(row('<b>'+name+'</b>',money(price))+note('首月还款 '+money(Math.ceil(loan/240)+round(loan*.003))+' · 购房消耗 1 点行动')+
        '<div class="flex">'+mini('首付 '+money(down),()=>buy(false),!!reason(1,down))+mini('全款 '+money(price),()=>buy(true),!!reason(1,price))+'</div>')
    }).join('');
  const {id,loan,left}=s.home;
  return intro+box(row('<b>'+homes[id][0]+'</b>',money(value(id)))+row('剩余贷款 · '+left+' 个月',money(loan))+row('本月还款',money(principal()+round(loan*.003)))+row('房产净值',amount(equity())))+
    (loan?choice('提前还清','结清全部剩余本金。',0,loan,()=>{
      s.home.loan=s.home.left=0;milestone('house','提前还清了房贷。');return doAction('house','提前还清房贷，从此无债一身轻。',0,10)
    }):'')+opt('出售房屋','扣除 2% 交易费和剩余贷款后重新租房。','查看报价',go('sellHome'));
};
names.sellHome='出售房屋';
panels.sellHome=()=>{
  const n=round(value(s.home.id)*.98)-s.home.loan;
  return note('卖房后恢复每月 ¥900 房租。'+(n<0?'卖房款不足以偿还贷款，差额会成为欠款。':''))+mainBtn('确认出售 · '+signed(n),()=>{
    pay('出售房产净额',n);s.home=null;finish(doAction('house','出售房屋，钱包 '+signed(n)+'。'))
  })+mini('再考虑一下',go('house'))
};
panels.town=()=>box(row('小镇经济',weatherNames[s.market])+row('本月房价',direction(s.houseChange))+stocks.map(([name],i)=>row(name,direction(change(s.shares[i])))).join(''))+
  note(['街上的生意还算稳定。公司正常招聘，但仍可能发生裁员。','新店开张，顾客增多，找工作更容易了。','订单减少，店铺客流走低，公司裁员和资产暴跌的概率上升。'][s.market])+
  '<div class="flex">'+mini('看股票',go('stock'))+mini('看房产',go('house'))+mini('查账单',go('wallet'))+'</div>';
function history(items){
  let t=-1;
  return '<div>'+items.slice().reverse().map(item=>{
    const d=t===item.t?'':'<h3 class="historyDate">'+stamp(item.t)+'</h3>';
    t=item.t;return d+journalLine(item);
  }).join('')+'</div>';
}
names.record='人生大事';
panels.book=()=>mini('查看人生大事',go('record'))+mini('人生选择',go('paths'))+history(s.log);
panels.record=()=>mini('返回全部手记',go('book'))+(s.record.length?history(s.record):note('第一份工作、初次交友等经历会出现在这里。'));
panels.next=()=>box(row('每月固定收支',amount(forecast()))+note('不含买卖、经营盈亏和意外开支。未用完的行动点不会累积。'))+
  note('遇到需要选择的事件、重大变故或状态过低时会暂停快进。')+
  [1,3,12].map(n=>mainBtn('度过 '+n+' 个月',()=>advance(n))).join('')+mini('查看钱包',go('wallet'));
function deltas(arr){
  return arr.map((n,i)=>n?['健康','心情','能力'][i]+(n>0?' +':' ')+n:'').filter(Boolean).join(' · ');
}
names.news='本月变故';
panels.news=()=>'<h3>'+stamp(s.t)+' · '+weatherNames[s.market]+'期</h3>'+
  s.news.map(({i,msg})=>box('<div class="journalLine">'+icon(i,'big')+'<span>'+msg+'</span></div>')).join('')+
  box(row('钱包余额',money(s.cash))+row('下次固定收支',amount(forecast())))+
  mainBtn(s.pending!==null?'处理生活插曲':'重新安排这个月',()=>{s.news=[];finish()});
panels.event=()=>{
  const [title,text,a,cost,d,b,f]=events[s.pending];
  function resolve(expensive){
    resolveEvent(expensive);finish(s.log.at(-1).msg);
  }
  return box('<h3>'+title+'</h3>'+text)+note(stamp(s.t)+' · 钱包 '+money(s.cash)+' · 健康 '+s.hp+' · 心情 '+s.mood)+
    opt(a,deltas(d),s.cash<cost?'余额不足 '+money(cost):money(cost),()=>resolve(true),s.cash<cost)+opt(b,deltas(f),'免费',()=>resolve(false));
};
panels.save=()=>{
  const backup=load('.backup');
  return note(saved?'每次操作后自动保存在当前浏览器。另存一份进度，可以随时回到那个时间点。':'浏览器存储不可用。本次游戏只能在页面内保留。')+
    box(row('当前人生',escapeHTML(s.name)+' · '+stamp(s.t))+row('钱包',money(s.cash)))+
    (backup?box(row('手动存档',escapeHTML(backup.name)+' · '+stamp(backup.t))+row('钱包',money(backup.cash))+mini('读取这份存档',go('restore'))):note('还没有手动存档。'))+
    (s.rent&&load('.beforeRent')?mini('返回挑战前的存档',go('returnLife')):'')+mainBtn(backup?'覆盖手动存档':'保存当前进度',()=>{if(save('.backup')){openPanel('save');notify('已手动存档')}else notify('保存失败，请检查浏览器存储权限')});
};
names.restore='读取存档';
panels.restore=()=>note('读取存档将替换当前的自动进度。')+mainBtn('确认读取',()=>{s=load('.backup')||s;finish('已读取存档')})+mini('取消',go('save'));
panels.settings=()=>'<h3>角色名字</h3><div class="flex"><input aria-label="角色名字" id="rename" maxlength="5" value="'+escapeHTML(s.name)+'">'+mini('修改名字',()=>{
  const name=$('rename').value.trim();
  if(!name)return notify('请输入名字');
  s.name=name;finish('你好，'+s.name)
})+'</div><h3>怎么玩</h3>'+
note('默认自由生活。可以逛小镇、自己摆摊、接临工或结交朋友，月末结算生活开销。三天房租挑战可以单独体验。')+note('18 岁来到晴海镇。每月有 '+MAX_AP+' 点行动。接一周零工、加班或跟船花 2 点，摆摊、散步、见朋友花 1 点。点钱包查收支，点晴海镇看行情。')+
note('进入下月会结算工资和生活费，市场和人际关系随时间变化。留意健康和心情，失业、店铺亏损和房贷都可能打乱计划。')+
note('60 岁退休，80 岁回顾人生。健康归零会提前结束。没有唯一的获胜条件。')+
(s.rent?'':mini('可选 · 三天房租挑战',go('challenge')))+mini('存档管理',go('save'))+mini('重新开始',go('new'));
function restart(){s=freeLife(s.name);finish('新的生活开始了！')}
panels.new=()=>note('重新开始会替换当前自动进度，保留手动存档。')+mainBtn('继续当前人生',closePanel)+mini('确认重新开始',restart);
panels.end=()=>box('<h3>'+ending()[0]+'</h3>'+note(ending()[1]))+'<h3>'+escapeHTML(s.name)+' · '+date().age+' 岁</h3>'+note(s.hp<=0?'健康耗尽，故事停在了这里。':'八十岁这年，你翻开了那本旧手记。')+
  box(row('净资产',money(net()))+row('最高净资产',money(s.peak))+row('最低钱包余额',money(s.low))+row('累计劳动收入',money(s.totalEarned))+row('被解雇',s.laidOff+' 次')+row('朋友与孩子',s.contacts.length+' 位相识，'+s.kids.length+' 个孩子'))+
  mainBtn('再过一次人生',restart)+(load('.backup')?mini('读取手动存档',()=>{s=load('.backup');finish('已读取') }):'')+history(s.record);
registerPanels();registerChallenge();registerFree();render();resume();


