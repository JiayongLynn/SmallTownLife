'use strict';
const districts=[
 ['station','旧车站',18000,1250,4800,0],
 ['market','港口夜市',36000,2500,7400,1],
 ['sea','海边步道',62000,4200,10900,2]
];
const applicants=['黎晓','季晨','向南','贺星','秦可','杜青','韩越','白露','罗宁','宋禾','米乐','齐舟'];
function townLife(){
 return s.city.townLife??={pairs:[],reports:[],events:[],ex:[],weekly:false}
}
function team(){
 return s.shop.team??={staff:[],sites:{},auto:false,serial:0,area:districts.map(()=>({flow:100})),last:[]}
}
function resaleSites(){
 return Object.keys(s.shop?.team?.sites||{}).reduce((n,i)=>n+round(districts[i][2]*.45),0)
}
function bulletin(msg){
 const a=townLife().events;a.unshift(stamp(s.t)+' · '+msg);a.length=Math.min(16,a.length);
 log('shop',msg,'team')
}
function recruitList(){
 const t=team();
 if(t.month!==s.t){
  const pool=applicants.filter(name=>!t.staff.some(e=>e.name===name)&&!townLife().ex.some(e=>e.name===name));
  t.candidates=[];
  for(let i=0;i<3&&pool.length;i++){
   const skill=38+Math.floor(Math.random()*48);
   t.candidates.push({name:pool.splice(Math.floor(Math.random()*pool.length),1)[0],skill,wage:700+skill*15,
    loyalty:40+Math.floor(Math.random()*31),drive:20+Math.floor(Math.random()*75),trait:pick(['重情','好胜','爱冒险']),site:-1,tenure:0,share:0,id:++t.serial})
  }
  t.month=s.t;save()
 }
 return t.candidates
}
function manager(t){return t.staff.find(e=>e.id===t.boss)}
function employeeSite(e){return e.site<0?'总店':districts[e.site][1]}
function refreshTeam(){const top=popup.scrollTop;render();openPanel('team');popup.scrollTop=top}
function releaseEmployee(e,refused){
 const t=team(),i=e.site;
 if(e===manager(t)){t.boss=null;t.auto=false}
 t.staff=t.staff.filter(p=>p!==e);
 const hostile=refused&&(e.trait==='爱冒险'||e.loyalty<55||e.drive>75);
 const msg=e.name+(hostile?'带走熟客，在'+employeeSite(e)+'对面开起了同行店。半年内会分走客流。':refused?'接了'+opponent(Math.max(0,i)).name+'的聘书，跳槽了。':'办完交接，离开了店里。');
 if(hostile){
  s.shop.rep=clamp(s.shop.rep-15);
  townLife().ex.push({name:e.name,site:i,until:s.t+6})
 }
 bulletin(msg);milestone('shop',msg);return msg
}
function decisionPage(){
 const t=team(),e=t.staff.find(x=>x.id===t.issue);
 const act=(title,desc,fn)=>opt(title,desc,'决定',()=>{
  delete t.issue;e.cool=s.t+8;const msg=fn();finish(msg)
 });
 return box(row(e.name+' · '+employeeSite(e),e===manager(t)?'店长':'店员')+
 note(opponent(Math.max(0,e.site)).name+'递来了聘书。“我在这儿干了 '+e.tenure+' 个月。想让我留下，给我两成门店利润，或者谈谈工资。”')+
 note('忠诚 '+e.loyalty+' · 野心 '+e.drive+' · '+e.trait))+
 act('涨薪留人','固定月薪增加 ¥800，忠诚 +30。',()=>{e.wage+=800;e.loyalty=clamp(e.loyalty+30);bulletin(e.name+'接受加薪，留下了。');return '新工资下月结算。'})+
 act('签利润分成','在职期间分走所在门店正收益的 20%，忠诚 +40。',()=>{e.share=.2;e.loyalty=clamp(e.loyalty+40);bulletin(e.name+'成为分红合伙人。');return '签下了分红协议。'})+
 (!manager(t)&&e.skill>=60?act('提拔为店长','月薪加 ¥400，忠诚 +20，开启托管。',()=>{promote(e);return '店里的钥匙交给了'+e.name+'。'}):'')+
 act('拒绝，接受离职','可能带走老客户，分店无人值班仍需付租金。',()=>releaseEmployee(e,true))
}
function promote(e){
 const t=team();t.boss=e.id;t.auto=true;e.wage+=400;e.loyalty=clamp(e.loyalty+20);bulletin(e.name+'升任店长，接管日常排班。')
}
function staffing(t,i){return t.staff.filter(e=>e.site===i)}
function branchTick(baseProfit){
 const t=team(),boss=manager(t),shop=s.shop,life=townLife();
 t.last=[];
 life.ex=life.ex.filter(x=>x.until>=s.t);
 if(!t.staff.length&&!Object.keys(t.sites).length&&!life.ex.length)return baseProfit;
 if(boss&&t.auto){
  for(const k of Object.keys(t.sites)){
   if(!staffing(t,+k).length){
    const e=staffing(t,-1).sort((a,b)=>b.skill-a.skill)[0];if(e)e.site=+k
   }
  }
  shop.rep=clamp(shop.rep+Math.floor(boss.skill/12))
 }
 for(const e of t.staff){
  e.tenure++;
  e.loyalty=clamp(e.loyalty+(e.trait==='重情'?2:0)+(boss&&t.auto?1:0)-Math.floor(e.drive/32)-(s.cash<0?5:0));
  if(boss&&t.auto&&e!==boss)e.skill=clamp(e.skill+2);
  if(!t.issue&&!e.share&&e.tenure>=4&&s.t>=(e.cool||0)&&(e.loyalty<=25||Math.random()<(e.drive-e.loyalty+25)/260)){
   t.issue=e.id;bulletin(e.name+'拿到了同行的聘书，想和你谈谈。')
  }
 }
 const rush=rushResult(t);
 let total=0;
 for(const i of [-1,...Object.keys(t.sites).map(Number)]){
  const staff=staffing(t,i),wages=staff.reduce((n,e)=>n+e.wage,0);
  const skill=staff.reduce((n,e)=>n+e.skill,0);
  const ex=life.ex.find(e=>e.site===i);
  let gross=baseProfit+skill*33,rent=0,reason='总店';
  if(i>=0){
   const [,name,,lease,base,match]=districts[i],area=t.area[i],site=t.sites[i];
   rent=lease;reason=name;
   const competitive=opponent(i).cash>50000&&Math.random()<.32;
   area.flow=clamp(area.flow+pick([-18,-9,0,10,22])+[0,6,-6][s.market],55,155);
   if(competitive)reason+=' · '+opponent(i).name+'降价';
   const tactic=site.tactic||0;
   if(tactic===1)reason+=' · 会员价';
   if(tactic===2)reason+=' · 精品定位';
   gross=staff.length?round(localMultiplier(i,true)*base*area.flow/100*(.44+skill/150+shop.rep/300+(match===shop.id?.16:0))*(tactic===1?.89:tactic===2?(area.flow>=105&&skill>=65?1.24:.78):1)*(competitive&&tactic!==1?.73:1)):0;
   if(!staff.length)reason+=' · 停业';
   site.flow=area.flow
  }
  if(gross>0&&shopClimate()){gross=round(gross*(1+shopClimate()/100));reason+=' · 商圈 '+shopClimate()+'%'}
  if(ex){gross-=round(Math.max(0,gross)*(t.sites[i]?.tactic===1?.12:.32));reason+=' · '+ex.name+'抢客'}
  if(rush?.i===i)gross+=rush.gain;
  const cut=round(Math.max(0,gross-wages-rent)*staff.reduce((n,e)=>n+e.share,0));
  const net=gross-wages-rent-cut;
  if(i>=0){t.sites[i].last=net;t.sites[i].total+=net}
  t.last.push({reason,gross,wages,rent,cut,net});total+=net
 }
 return total
}
function teamPage(){
 if(!s.shop)return note('先开一家自己的店，再招人和开分店。')+mainBtn('去选店铺',go('shop'));
 const t=team(),boss=manager(t),book=account(operationRows()[0]);
 let html=box(row(shops[s.shop.id][0]+' · '+(Object.keys(t.sites).length+1)+' 店',money(s.cash))+row('全员月薪',money(t.staff.reduce((n,e)=>n+e.wage,0)))+
 note('店长托管会在月底从总店调人补空缺、培养员工并维护口碑。工资、店租和分成已计入经营净收益。')+
 (boss?mini((t.auto?'暂停':'开启')+'店长托管',()=>{t.auto=!t.auto;refreshTeam()}):note('能力达 60 可提拔店长。'))+mini('查看月报',go('digest')));
 if(teamTab==='staff'){html+='<h3>我的团队</h3>';
 for(const e of t.staff){
  html+=box(row(e.name+(e===boss?' · 店长':''),employeeSite(e)+' · '+money(e.wage))+
   note('能力 '+e.skill+' · 忠诚 '+e.loyalty+' · 野心 '+e.drive+' · '+(e.tenure>=2?e.trait:'性格待观察')+(e.share?' · 20% 分成':''))+
   choice('带教半天','能力 +9，忠诚 +6。每人每月一次。',240,600,()=>{e.skill=clamp(e.skill+9);e.loyalty=clamp(e.loyalty+6);e.trained=s.t;book.fees+=600;return e.name+'学会了独立处理客诉。'},e.trained===s.t?'本月已学':'')+
   (!boss?choice('升任店长','月薪 +400，开启托管。',60,0,()=>{promote(e);return '店长上任。'},e.skill<60?'需能力 60':''):'')+
   '<div class="flex">'+[-1,...Object.keys(t.sites).map(Number)].filter(i=>i!==e.site).map(i=>mini('调去'+(i<0?'总店':districts[i][1]),()=>{e.site=i;refreshTeam()})).join('')+'</div>'+
   choice('协商离职','支付一个月工资补偿。',60,e.wage,()=>{book.fees+=e.wage;return releaseEmployee(e,false)}))
 }
 html+='<h3>本月应聘者</h3>'+note('最多聘用 5 人。能力决定创收，野心高的人更容易被挖走。');
 for(const e of recruitList()){
  html+=choice('聘用 '+e.name,'能力 '+e.skill+' · 忠诚 '+e.loyalty+' · 野心 '+e.drive+' · 月薪 '+money(e.wage),60,0,()=>{
   t.staff.push(e);t.candidates=t.candidates.filter(x=>x!==e);bulletin(e.name+'到总店报到。');return '本月起支付工资。'
  },t.staff.length>=5?'团队已满':'')
 }
 return html}
 html+='<h3>商圈选址</h3>'+note('分店至少需要一人值班。客流指数每月变化，同行促销时营收减少 27%。转让分店收回开店费的 45%。');
 districts.forEach(([place,name,cost,rent,base,match],i)=>{
  const site=t.sites[i],staff=staffing(t,i);
  if(teamTab==='expand'&&site||teamTab==='store'&&i!==branchIndex)return;
  if(site)html+=box(row(name,'人员调度')+t.staff.map(e=>mini(e.name+(e.site===i?' · 调回总店':' · 从'+employeeSite(e)+'调入'),()=>{e.site=e.site===i?-1:i;refreshTeam()})).join(''));
  html+=box(row(name,'月租 '+money(rent))+note('客流 '+t.area[i].flow+' · 基础营收 '+money(base)+' · '+shops[match][0]+'有额外客流 · 对手 '+opponent(i).name)+
   (site?row(staff.map(e=>e.name).join('、')||'无人值班',amount(site.last))+row('累计净收益',amount(site.total))+
    note('会员价让利 11%，抵消同行促销，离职抢客损失从 32% 降至 12%。精品店客流达 105 且能力合计达 65 时营收 +24%，否则 −22%。')+
    '<div class="flex">'+['常规','会员价','精品'].map((label,k)=>mini(((site.tactic||0)===k?'✓ ':'')+label,()=>{site.tactic=k;refreshTeam()},(site.tactic||0)===k)).join('')+'</div>'+
    choice('转让'+name+'分店','收回 '+money(round(cost*.45))+'，人员调回总店。',60,0,()=>{
     staff.forEach(e=>e.site=-1);delete t.sites[i];pay('分店转让',round(cost*.45));book.fees-=round(cost*.45);return '分店已经交接。'
    }):choice('开设'+name+'分店','自动调一位总店员工驻店。',180,cost,()=>{
     const e=staffing(t,-1)[0];e.site=i;t.sites[i]={last:0,total:0};book.fees+=cost;
     const msg=name+'分店开张，'+e.name+'驻店。';milestone('shop',msg);bulletin(msg);return msg
    },staffing(t,-1).length?'':'需总店员工')))
 });
 return html+townLife().events.map(note).join('')
}
const bondStages=['刚认识','好友','恋人','已婚','反目'];
function otherEnd(pair,i){return pair.a===i?pair.b:pair.a}
function linksOf(i){return townLife().pairs.filter(p=>p.a===i||p.b===i)}
function committed(i){return s.partner===i||linksOf(i).some(p=>p.stage===2||p.stage===3)}
function tellPair(p,line){
 const msg=sender(p.a)+'和'+sender(p.b)+line;
 post(p.a,msg);memory(p.a,msg);memory(p.b,msg);log('social',msg,'circles');
 return msg
}
function circleTick(){
 const life=townLife(),changes=[];
 const present=s.city.people.map((_,i)=>i).filter(i=>s.city.people[i].away<=dayNo());
 const free=present.filter(i=>linksOf(i).length<2);
 const choices=free.flatMap(a=>free.filter(b=>b>a&&!linksOf(a).some(p=>otherEnd(p,a)===b)).map(b=>[a,b]));
 if(choices.length&&(life.pairs.length<3||Math.random()<.45)){
  const [a,b]=pick(choices),p={a,b,stage:1,since:s.t};
  life.pairs.push(p);changes.push(tellPair(p,pick(['搭伙去夜市卖了三晚，成了朋友。','因为一把忘带的伞，成了常约饭的朋友。','在码头帮忙搬货，越聊越投缘。'])))
 }
 for(const p of [...life.pairs]){
  const age=s.t-p.since;
  if(!age||changes.length>=3)continue;
  const roll=Math.random(),{a,b}=p;
  let line='';
  if(p.stage===4){
   if(age>=6){life.pairs.splice(life.pairs.indexOf(p),1);continue}
   if(roll<.09){p.stage=1;line='把旧账摊开算清，又坐回了同一桌。'}
  }else if(roll<(p.stage===3?.024:p.stage===2?.075:.09)){
   line=p.stage===3?'签了离婚协议，谁也不愿再提那套房。':p.stage===2?'为要不要离开晴海大吵一架，分手了。':'因为一笔货款翻了脸。';
   p.stage=4;p.tried=false
  }else if(p.stage===1&&roll<.39&&!committed(a)&&!committed(b)&&present.includes(a)&&present.includes(b)){
   p.stage=2;line='牵着手从海边回来，公开了恋情。';
   for(const i of [a,b])if(friendById(i)?.love>=50)send(i,'想亲口告诉你，我和'+sender(otherEnd(p,i))+'在一起了。','circles')
  }else if(p.stage===2&&age>=4&&roll<.38){
   p.stage=3;line='在旧车站拍了婚纱照，领证了。';
   if(friendById(a)||friendById(b)){
    p.invite=s.t;send(friendById(a)?a:b,'周末来喝喜酒吧，给你留了位置。','circles')
   }
  }
  if(line){p.since=s.t;changes.push(tellPair(p,line))}
 }
 if(bond()&&s.shop&&s.t-bond().seen>=2&&!manager(team())){
  const f=bond();f.love=clamp(f.love-4);
  changes.push(sender(f.id)+'说：“你这两个月都睡在店里吗？” 好感 −4。');
  if(s.t-f.seen===2)send(f.id,'最近总等不到你回来。这周能留个晚上给我吗？')
 }
 return changes
}
function circlePage(){
 const a=townLife().pairs;
 return note('街坊会主动交友、相恋、结婚，也会分手或反目。点姓名可查看近况。')+(a.length?a.map(p=>{
  const {a,b}=p;
  let html=row(sender(a)+' × '+sender(b),bondStages[p.stage])+note('从 '+stamp(p.since)+' 起')+mini(sender(a),engage(a))+mini(sender(b),engage(b));
  if(p.invite===s.t&&p.stage===3)html+=choice('去喝喜酒','随礼，和两人的交情各 +10。',180,288,()=>{
   delete p.invite;for(const i of [a,b])remember(i,'来参加了我的婚礼。',10);milestone('heart','参加了'+sender(a)+'和'+sender(b)+'的婚礼。');return '散席前，三个人在门口拍了合影。'
  });
  if(p.stage===4&&!p.tried&&(friendById(a)||friendById(b)))html+=choice('约出来和解','双方都信任你时更有把握。失败会让两边都尴尬。',120,68,()=>{
   p.tried=true;
   if(Math.random()<.25+Math.min(friendById(a)?.love||0,friendById(b)?.love||0)/120){
    p.stage=1;p.since=s.t;return tellPair(p,'听了你的劝，终于握手言和。')
   }
   for(const i of [a,b])if(friendById(i))remember(i,'勉强调解，闹得不愉快。',-4);
   return '饭没吃完，两个人就各自走了。'
  });
  return box(html)
 }).join(''):note('小镇里还没有新的交情，下个月再来看看。'))+mini('朋友圈',go('feed'))
}
function reportMonth(start,changes){
 const life=townLife(),t=s.shop?.team;
 if(life.errand){changes.push('已代办 · '+life.errand);delete life.errand}
 life.reports.unshift({t:s.t-1,delta:s.cash-start,balance:s.cash,profit:s.shop?.profit,sites:t?.last||[],changes,
  dividends:capital().firms.reduce((v,f)=>v+(f.owned?f.last||0:0),0),events:life.events.filter(line=>line.startsWith(stamp(s.t)+' · '))});
 life.reports.length=Math.min(12,life.reports.length)
}
function digestPage(){
 const life=townLife();
 return mini('团队与分店',go('team'))+mini('街坊关系',go('circles'))+mini('经营账本',go('business'))+
 note('最近十二个月。钱包变动只统计月末结算，店铺净收益已经扣除工资、房租和分成。')+
 (life.reports.map(r=>box(row('<b>'+stamp(r.t)+'</b>',amount(r.delta))+row('结算后钱包',money(r.balance))+row('朋友分红',money(r.dividends))+
 (r.profit!=null?row('连锁净收益',amount(r.profit)):'')+
 r.sites.map(x=>row(x.reason,amount(x.net))+note('营收贡献 '+money(x.gross)+' · 工资 '+money(x.wages)+' · 租金 '+money(x.rent)+' · 分成 '+money(x.cut))).join('')+
 [...r.changes,...r.events].map(note).join(''))).join('')||note('下次月底会收到第一份月报。'))
}
function routine(){
 const life=townLife();
 if(!life.weekly||s.city.energy<6||dayNo()%7||s.ended||displaced())return;
 const f=bond();
 if(f){connect(f.id,3);log('heart','本周留了一晚和'+sender(f.id)+'散步，好感 +3。','family')}
 else stats(0,3);
 s.city.energy=clamp(s.city.energy-6)
}
function routineButtons(){
 const life=townLife();
 return mini('月报与人情',go('digest'))+mini((life.errands?'关闭':'开启')+'小额代办',()=>{life.errands=!life.errands;render();openPanel('next')})+
 note('代办仅处理末班车、碎屏或邻里木料费，选付费方案。单笔不超过 ¥500，至少留 ¥3,000 现金。')+mini((life.weekly?'取消':'安排')+'每周散步',()=>{life.weekly=!life.weekly;render();openPanel('next')})+
 note('每周散步消耗 6 精力。陪伴侣时好感 +3，单身时心情 +3。露宿或精力不足暂停。店长托管在「团队与分店」设置。')
}
Object.assign(names,{team:'团队与分店',decision:'去留谈判',circles:'街坊关系',digest:'每月简报'});
Object.assign(panels,{team:storePage,decision:decisionPage,circles:circlePage,digest:digestPage});
function smallErrand(){
 if(!s.city||!townLife().errands||![0,1,7].includes(s.pending))return false;
 const [title,,action,cost]=events[s.pending];
 if(cost>500||s.cash-cost<3000||displaced())return false;
 resolveEvent(true);townLife().errand=title+' · '+action+' '+money(cost);return true
}
