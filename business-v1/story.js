// Only store keys, dates and choices in saved games. Rebuild available choices from current conditions.
const ages=[18,24,35,50,65];
const stage=()=>ages.filter(a=>date().age>=a).length-1;
const scenes=['港口老街','夜市街口','旧车站','沿河步道','灯塔湾'];
function storyState(){
  if(!s.plot)s.plot={queue:[],choices:[],started:s.t>1};
  return s.plot;
}
function schedule(key,wait=0,id=null){
  const q=storyState().queue;
  q.push({key,due:s.t+wait,id});
  q.sort((a,b)=>a.due-b.due)
}
function currentStory(){
  const p=storyState();
  const urgent=p.queue.find(n=>n.due<=s.t&&['envelope','ferry','delivery'].includes(n.key));
  if(urgent)return urgent;
  if(!p.started)return {key:'crossing',due:0};
  if(p.queue[0]?.due<=s.t)return p.queue[0];
}
function declineStory(){
  const p=storyState(),node=currentStory();
  if(!node)return;
  if(node.key==='crossing')p.started=true;else p.queue.splice(p.queue.indexOf(node),1);
  const title=storyPage(node)[0];
  p.choices.push({t:s.t,key:node.key,title,choice:'放弃',msg:'没有参与这件事。'});
  log('story','放弃了「'+title+'」。','paths');
}
function tickStory(){
  const p=storyState();
  if(p.promised&&p.storm===undefined)p.storm=Math.random()<.4;
  if(!p.loan&&s.contacts.some(x=>x.love>=42&&x.id!==s.partner)){
    const friend=s.contacts.find(x=>x.love>=42&&x.id!==s.partner);
    p.loan=true;schedule('loan',2,friend.id)
  }
  if(s.laidOff&&!p.layoff&&s.job===-1&&date().age<59){p.layoff=true;schedule('laidOff')}
  if(!p.family&&s.kids.length){p.family=true;schedule('homeTime',2)}
  if(s.t%12===0&&ages.includes(date().age))milestone('book',date().age+' 岁，又走到了'+scenes[stage()]+'。');
  if(currentStory()&&currentStory().key!==p.shown){
    if(s.t===1)s.pending=null;
    return true;
  }
  return false;
}
const fork=(title,detail,run,lock='')=>({title,detail,run,lock});
function friendById(id){return s.contacts.find(x=>x.id===id)}
function connect(id,n){
  let f=friendById(id);
  if(!f){
    f={id,love:0,seen:s.t};s.contacts.push(f);
    milestone('social','认识了'+locals[id][0]+'。');
  }
  f.love=clamp(f.love+n);
  if(n>0)f.seen=s.t;
}
function storyPage(node){
  const {key,id}=node,person=locals[id]?.[0],p=storyState();
  const insufficient=n=>s.cash<n?'余额不足':'';
  const low=s.market===2;
  const shopOffer=(cost)=>fork('接下早餐档口','投入 '+money(cost)+'，已有一批熟客。以后每月自负盈亏。',()=>{
    pay('接手早餐档口',-cost);
    s.shop={id:0,rep:34,profit:0,total:0};
    p.tookShop=true;schedule('supplier',3);
    return '接过早餐档口的钥匙。卷帘门拉起来，有人喊了声老板。'
  },s.shop?'已有店铺':insufficient(cost));
  switch(key){
    case 'envelope':return ['末班船的信封','一张纸条从钞票里滑出来。「苏禾，周五之前把钱交给船长。再欠一次，他就不肯送孩子们上学了。」纸条背面还印着咖啡馆的号码。',[
      fork('按号码找到苏禾','把钱原样归还，认识苏禾。',()=>{
        connect(6,25);p.returned=true;schedule('ferry',1,6);
        return '苏禾数了两遍钱，松开攥着的围裙。「下个月，来码头吃顿早饭吧。」'
      }),
      fork('先拿去周转','拿到 ¥2,400。下个月失主会来找你。',()=>{
        pay('暂用船费',2400);p.ferryDebt=2400;p.borrowedAt=s.t;stats(0,-5);schedule('ferry',1,6);
        return '我把信封藏进围裙。收摊时，旁边的小贩问我要不要看看刚装好的监控。'
      })
    ]];
    case 'ferry':if(!p.returned&&!p.ferryDebt)return ['归还的欠条','三笔还款到账了。苏禾把欠条寄了回来，船上的早餐已经由别人承包。',[fork('收好欠条','心情 +3',()=>{stats(0,3);return '总算还清了。'})]];
    return ['码头的早餐',p.returned?'苏禾给你留了个靠窗的座位。「孩子们每天六点上船。你愿意给他们做早餐吗？下个月试送一次，准备二十份饭团。」':
      '苏禾把一张监控截图推过来。「船费是我垫的。我只想知道，你打算什么时候还？」',p.returned?[
      fork('答应送早餐','下月交 20 份饭团。提前囤在货仓，别全卖了。',()=>{
        p.promised=true;schedule('delivery',1,6);return '答应了苏禾。下月要留出 20 份饭团。'
      }),
      fork('帮她找别的摊主','放弃供货机会，获得一次介绍费 ¥300。',()=>{
        pay('介绍费',300);connect(6,5);return '隔壁的阿姨接了这份活，往后她的摊子每天五点亮灯。'
      })
    ]:[
      fork('当面还清，帮她跑一趟','还清剩余 '+money(p.ferryDebt)+'，下月送 20 份饭团弥补。',()=>{
        pay('归还船费',-p.ferryDebt);p.ferryDebt=0;p.promised=true;connect(6,8);schedule('delivery',1,6);
        return '她收了钱，没说原谅。「下个月，别让二十个孩子饿着。」'
      },insufficient(p.ferryDebt)),
      fork('分期还钱','每月自动还 ¥800，失去供货机会。',()=>{
        connect(6,0);stats(0,-8);return '她收下欠条，把送餐的活交给了别人。'
      })
    ]];
    case 'delivery':{
      const need=p.storm?30:20;
      return ['开船前十分钟', (p.storm?'山路塌方，临时多来十个孩子。船长喊：「还有谁能再匀十份？」':'二十个孩子排在舷梯旁，苏禾已经把牛奶分好了。')+' 货仓有 '+stockLeft(1)+' 份饭团。可以先关闭窗口，去摆摊里只进货。',[
        fork('把早餐送到船上','交出 '+need+' 份，获得 '+money(need*12)+'，解锁长期送餐。',()=>{
          useCrates(1,need);pay('码头试送',need*12);connect(6,18);p.route=true;
          return '船开了。苏禾发来一份长期订单，以后每月可在摆摊面板交 20 份饭团。'
        },stockLeft(1)<need?'货不够':''),
        fork('临时找餐馆补救','自付 ¥180，保住交情，订单转给餐馆。',()=>{
          pay('临时订餐',-180);connect(6,5);return '孩子们吃上了热饭，船长记下了餐馆的号码。'
        },insufficient(180)),
        fork('空手离开','苏禾好感 −20，心情 −10，失去订单。',()=>{
          connect(6,-20);stats(0,-10);return '汽笛响了。苏禾把自己的早餐掰成几块，没再看我。'
        })
      ]];
    }

    case 'crossing':return ['雨夜的两份邀请','便利店老板发来消息，今晚急缺人手。偏偏这时候，街对面的摄影夜校也空出了最后一个名额。',[
      fork('去便利店顶夜班','拿到 ¥1,200，健康 −8。老板会记住这次人情。',()=>{
        pay('夜班报酬',1200);s.totalEarned+=1200;stats(-8,-3);schedule('stall',3);
        return '守了一夜收银台，挣到 ¥1,200。天亮时，老板留了我的电话。'
      },s.hp<=8?'健康不足':''),
      fork('报名摄影夜校','花费 ¥600，能力 +6。三个月后要交作品。',()=>{
        pay('摄影夜校',-600);stats(0,4,6);schedule('studio',3);
        return '报名摄影课，花了 ¥600。老师说，三个月后想看到一组街拍。'
      },insufficient(600)),
      fork('沿着海堤走回去','留住积蓄，恢复健康。街角有个人在躲雨。',()=>{
        stats(6,5);connect(0,28);schedule('flowers',3,0);
        return '把伞分给了花店的林小满。她说，等天晴了一起去看海。'
      })
    ]];
    case 'stall':return ['一把旧钥匙','当初托你顶夜班的老板要回老家，问你愿不愿意接下店门口的早餐摊。老顾客还在，旁边却新开了一家连锁店。',[
      shopOffer(5200),
      fork('帮他清点库存','拿一笔 ¥850 的工钱，放弃这次转让。',()=>{
        pay('清点库存',850);s.totalEarned+=850;return '最后一次帮老板盘货，收了 ¥850。摊位转给了别人。'
      })]];
    case 'supplier':return ['早餐摊的老账',s.shop?.id===0?'老供应商要求预付三个月的费用。信得过他吗？':'你已经转让了摊位，老供应商想请你帮忙联系新店主。',s.shop?.id===0?[
      fork('预付货款','花费 ¥1,800，口碑 +20。两个月后能否返利要看行情。',()=>{
        pay('预付货款',-1800);s.shop.rep=clamp(s.shop.rep+20);schedule('rebate',2);
        return '账本上多了一笔预付货款。两个月后再看。'
      },insufficient(1800)),
      fork('换一家供货商','保留现金，更换食材会损失 10 点口碑。',()=>{
        s.shop.rep=clamp(s.shop.rep-10);return '留住了现金，老顾客却说味道变了。'
      })]:[fork('帮忙联系','心情 +3',()=>{stats(0,3);return '帮老熟人牵了线。'}),fork('婉拒','保留自己的时间，健康 +3。',()=>{stats(3);return '放下了旧店的事。'})]];
    case 'rebate':return ['迟来的对账单',low?'仓库关了门，预付款要不回来了。':'供应商按约结清了账，连本带利退回 ¥3,000。',[
      fork('核对账目',low?'损失了原先的预付款，能力 +3。':'收回 ¥3,000，心情 +5。',()=>{
        if(!low)pay('供货返利',3000);stats(0,low?-7:5,low?3:0);
        return low?'供应商倒闭，预付款打了水漂。':'供货商结清了 ¥3,000。'
      })]];
    case 'studio':{
      const odds=clamp(40+s.skill*2+(low?-25:0),15,94);
      return ['最后一卷胶片','夜校结业。沈屿所在的工作室正在招摄影助理，只有一个名额。你也可以把作品卖给本地杂志。',[
        fork('带着作品去面试','能力越高越有利。录用率 '+odds+'%，录用后可选择是否换工作。',()=>{
          connect(1,25);
          if(Math.random()*100<odds){schedule('offer',1,1);return '沈屿收下了作品集，约好下个月谈待遇。'}
          stats(0,-6,3);return '落选了。沈屿在每张照片背后写了修改建议，能力 +3。'
        }),
        fork('卖给本地杂志','赚取 ¥1,600，保留目前的工作。',()=>{
          pay('街拍稿费',1600);s.totalEarned+=1600;stats(0,5);return '照片登上了杂志的封底，收到稿费 ¥1,600。'
        })]];
    }
    case 'offer':return ['工作室的来电','沈屿说，工作室愿意多给你每月 500 元。接受的话，需要离开现在的岗位。',[
      fork('去工作室报到','摄影助理，税后月薪 ¥5,000。',()=>{
        s.job=1;s.months=0;s.raise=500;p.photographer=true;connect(1,15);
        return '接过工作室的相机，成为摄影助理，月薪 ¥5,000。'
      }),fork('留下来做自由摄影','接一单 ¥900 的拍摄，健康 −3。',()=>{
        pay('拍摄酬劳',900);s.totalEarned+=900;stats(-3,4);return '没有换工作，周末接了一单拍摄。'
      },s.hp<=3?'健康不足':'')]];
    case 'flowers':return ['海边的约定','林小满发来一张海边的照片。她想摆一个周末花摊，问你要不要一起。',[
      fork('和她合伙摆摊','投入 ¥800，好感 +24。一个月后分账，可能亏本。',()=>{
        connect(0,24);pay('花摊进货',-800);schedule('flowerSale',1,0);return '和林小满合伙进了一批花，约好月底分账。'
      },insufficient(800)),
      fork('只陪她走一走','不花钱，好感 +12，心情 +8。',()=>{
        connect(0,12);stats(0,8);return '两个人沿着海岸走到天黑。'
      })]];
    case 'flowerSale':{
      const n=low?320:s.market===1?1850:1180;
      return ['周末花市',low?'连着几天没人来买花，花瓣先落了。':'最后一束花被晚归的客人买走了。',[
        fork('按约定分账','收回 '+money(n)+'，含本金。',()=>{pay('花市分账',n);return '花摊分账，实际盈亏 '+signed(n-800)+'。'}),
        fork('把这笔钱留给她','不收分成，好感 +22。',()=>{connect(0,22);return '把花摊的钱都留给了林小满。'})]];
    }
    case 'loan':return [person+'的消息','“房东要收下季度的租金，能借我 1,500 吗？三个月后还你。”',[
      fork('借出 ¥1,500','好感 +15，经济低迷时可能无法按时还清。',()=>{
        pay('借给'+person,-1500);connect(id,15);schedule('repay',3,id);return '借给'+person+' ¥1,500，约好三个月后还。'
      },insufficient(1500)),
      fork('帮忙搬家找合租','健康 −6，好感 +8。',()=>{stats(-6);connect(id,8);return '陪'+person+'找到了更便宜的住处。'},s.hp<=6?'健康不足':''),
      fork('拒绝借钱','好感 −8，留住自己的应急金。',()=>{connect(id,-8);return '没有借钱给'+person+'。聊天框里安静了很久。'})]];
    case 'repay':{
      const n=low?600:1500;
      return ['三个月前的借条',person+(low?'只凑到了 ¥600。':'准时带来了 ¥1,500。'),[
        fork('收下这笔钱',low?'收回 ¥600，免去余款。':'收回全部借款。',()=>{pay('收回借款',n);return person+'还了 '+money(n)+'，借条作废。'}),
        fork('让对方先留着','免去整笔借款，好感 +20。',()=>{connect(id,20);return '撕掉了借条。'+person+'说会记得你这份情。'})]];
    }
    case 'laidOff':return ['工牌交回去以后','中介有一份临时搬运工的活。就业中心也提供免费培训，但两边时间冲突。',[
      fork('接下搬运工作','立刻收到 ¥1,800，健康 −12。',()=>{pay('搬运工作',1800);s.totalEarned+=1800;stats(-12,-4);return '靠体力换来了 ¥1,800 的周转钱。'},s.hp<=12?'健康不足':''),
      fork('参加转岗培训','没有现金补贴，能力 +10。',()=>{stats(0,1,10);return '重新坐进教室，转岗培训让能力提升了 10 点。'})]];
    case 'homeTime':return ['凌晨三点','宝宝又醒了，手机上还有一条催交稿件的消息。',[
      fork('请人照看，赶完稿件','扣除照看费用后收入 ¥650，健康 −6。',()=>{pay('赶稿净收入',650);s.totalEarned+=650;stats(-6);return '熬到天亮交了稿，净赚 ¥650。'},s.hp<=6?'健康不足':''),
      fork('陪孩子到天亮','心情 +8，和伴侣的好感 +15。',()=>{stats(0,8);if(bond())connect(s.partner,15);return '第一次看着孩子在怀里睡着。'})]];
  }
}
function chooseStory(index){
  const node=currentStory();
  if(!node)return;
  const [title,,options]=storyPage(node),item=options[index];
  if(!item||item.lock)return;
  const p=storyState();
  if(node.key==='crossing')p.started=true;
  else p.queue.splice(p.queue.indexOf(node),1);
  const msg=item.run();
  p.choices.push({t:s.t,key:node.key,title,choice:item.title,msg});
  milestone('story',msg);log('story',msg,'paths');
  checkEnd();
  return msg;
}
function ending(){
  if(s.hp&&s.city&&net()>=10000000&&standings()[0].i===-1)return ['晴海首富','当年算着零钱交房租的人，如今成了晴海最富有的人。'];
  if(!s.hp)return ['没等到的天亮','身体先一步撑不住了。手记最后一页，还写着下个月的打算。'];
  if(s.married&&bond()?.love>=60)return ['两个人的灯塔','风浪过去了，还有人愿意跟你聊起第一场雨。'];
  if(s.shop&&s.shop.total>0)return ['街角的招牌','当年在街边看人做生意，如今你的店也成了熟客认路的地标。'];
  if(s.contacts.filter(p=>p.love>=50).length>=3)return ['一桌老友','天一黑，老朋友们就陆陆续续坐到了桌边。'];
  if(net()>=1000000)return ['攒下的自由','如今你能慢慢地走，错过末班车也不用再心疼车费。'];
  if(s.kids.length)return ['下一班车','孩子们长大了。他们也有各自的城市和远方。'];
  if(s.plot?.photographer)return ['一生的底片','翻到街拍的第一张照片，那家便利店还亮着灯。'];
  if(net()<0)return ['未结清的账单','账本上还有红字。这座城也留下了钱买不来的片刻。'];
  return ['潮落晴海','你在灯塔下停了很久。六十二年前来的那班车，又从眼前驶过。'];
}

