'use strict';
// 销售、工程和街坊支持分别结算，出资不能直接买下项目。
const renewalSites=[
 {title:'旧车站去留',address:'旧车站',venue:1,stake:16000,
  intro:'候车厅门上贴了拆迁通知。梁婶把最后一碗面递给你：“这里改成商场，早班车的人上哪儿吃饭？”',
  public:'站前老街',private:'站前商场',lost:'远洲广场',
  scenes:['老站长找到了建站时的图纸，愿意把行李房借给大家。','施工队发现屋架漏雨，必须补一笔修缮费。','最后一班车下客，十几家老铺在等你表态。','听证会上，梁婶把那张旧租约放到了桌上。'],
  endings:['旧钟又响了，梁婶在第一班车到站前点亮了灯。','商场开业很热闹。原来的面摊搬到了两条街外。','远洲围起蓝铁皮，站前只剩连锁快餐店。']},
 {title:'港口夜市争夺战',address:'港口夜市',venue:0,stake:38000,
  intro:'远洲想把夜市围起来收门票。摊主推着空车来问你，要不要一起办一场不收门票的灯会。',
  public:'百摊灯市',private:'港口食街',lost:'远洲不夜城',
  scenes:['渔民肯给首批摊主供货，条件是给散客留位置。','冷库断电，鱼摊老板守着最后几箱冰。','直播团队到了码头，却坚持要清走流动摊。','灯船就要靠岸，摊主们等着最后一份租金表。'],
  endings:['灯船旁挤满了小摊。有人把你第一晚卖货的摊位留了出来。','食街有了空调和招牌，散摊却拿不到新铺位。','检票口立起来了。老客在栏杆外看了看就走了。']},
 {title:'海岸最后一块地',address:'海边步道',venue:2,stake:76000,
  intro:'远洲拿出了海景酒店的效果图。照片里，那条谁都能去看日出的步道消失了。',
  public:'日出公园',private:'海景酒店',lost:'远洲度假村',
  scenes:['测绘员在沙滩上插下了第一根界桩。','台风冲坏栈桥，志愿者们连夜搬沙袋。','酒店方愿意预付十场婚礼的场地费。','开标前一小时，一群孩子举着画好的海岸线站在门口。'],
  endings:['木栈道重新开放，孩子们可以一路跑到灯塔。','酒店第一场婚礼就在海边举行，步道改为预约开放。','海滩被围起来了。保安说，只有住客能进。']}
];
const guilds=[
 ['婚庆联盟',[0,1,3],'花艺、摄影和宴席联营，开局订单 +2。'],
 ['港口供应链',[3,6,8],'厨房、咖啡和仓储共用车队，开局施工 +2。'],
 ['街区文化社',[2,5,7],'插画、书店和演出联动，开局支持 +2。']
];
const assignments=[
 ['花市义卖',2,0,1],['拍口述史',2,0,1],['设计招牌',1,1,1],['办试吃会',1,0,2],
 ['加固地基',0,3,0],['发起联署',3,0,0],['预售礼券',0,1,2],['办街头演出',2,0,1],['调车供货',0,2,1]
];
function groupState(){return s.city.consortium??={squad:[],results:[],trust:0,capital:3000000,archive:[]}}
function controlled(){
 return capital().firms.flatMap((f,i)=>ownership(f)>50?[i]:[])
}
function groupLink(){
 const g=s.city?.consortium;
 if(!g&&(!s.city||controlled().length<2))return '';
 return mainBtn('集团总部 · '+(g?.run?'继续 · ':'')+(renewalSites[g?.results.length||0]?.title||'晴海改造纪事'),go('group'))
}
function districtOutcome(i){return s.city?.consortium?.results[i]}
function districtTitle(i){
 const result=districtOutcome(i);
 return result?renewalSites[i][result.route]:''
}
function localMultiplier(i,store){
 const r=districtOutcome(i);
 if(!r)return 1;
 if(r.route==='lost')return .8;
 return r.route==='public'?(store?1.06:1.35):(store?1.32:.85)
}
function guildBonus(ids){return guilds.findIndex(([,group])=>group.every(id=>ids.includes(id)))}
function groupAdvance(){
 const g=groupState();
 if(g.run&&s.t>=g.run.end)closeDistrict(true);
 let income=0;
 g.results.forEach((r,i)=>{
  if(r.remaining>0){
   const n=round(renewalSites[i].stake*(r.route==='private'?.125:.065));
   pay(districtTitle(i)+'租金',n);r.receipts+=n;r.remaining--;income+=n
  }
 });
 if(income)log('shop','本月街区租金 '+money(income)+'。','group')
}
function startDistrict(){
 const g=groupState(),k=g.results.length,site=renewalSites[k];
 const score=[Math.max(0,g.trust),0,0],bonus=guildBonus(g.squad);
 if(bonus>=0)score[[2,1,0][bonus]]+=2;
 if(s.shop?.team?.sites[k])score[2]++;
 if((s.city.bazaar?.regulars?.[site.venue]||0)>=15)score[0]++;
 const deck=[0,1,2,Math.floor(Math.random()*3)];
 const threats=[];while(deck.length)threats.push(deck.splice(Math.floor(Math.random()*deck.length),1)[0]);
 g.run={score,used:[],threats,end:s.t+2,turn:0,spent:site.stake,log:[]};
 return '竞标开始。四轮行动，月底前留意期限。'
}
function requirements(k){return [4+k,4+k,4+k]}
function resolvePlan(score,k){
 const [a,b,c]=requirements(k);
 if(score[1]<b)return 'lost';
 if(score[0]>=a&&score[2]>=c)return 'choice';
 return score[0]>=a?'public':score[2]>=c?'private':'lost'
}
function closeDistrict(timeout=false,route){
 const g=groupState(),q=g.run,k=g.results.length,site=renewalSites[k];
 if(timeout)route='lost';
 const msg=site[route]+' · '+site.endings[['public','private','lost'].indexOf(route)];
 g.results.push({route,spent:q.spent,remaining:route==='lost'?0:12,receipts:0,log:q.log.slice()});
 g.trust=clamp(g.trust+(route==='public'?1:-1),-2,2);
 g.archive.unshift(msg);g.run=null;
 milestone('pin',msg);log('pin',msg,'group');
 for(const i of g.squad){memory(i,msg);if(friendById(i))connect(i,route==='public'?5:route==='lost'?-4:1)}
 post(g.squad[0],msg);
 if(timeout)warn('pin','错过了听证会。'+msg);
 if(g.results.length===3)milestone('star',groupLegacy());
 return msg
}
function groupLegacy(){
 const r=groupState().results;
 return r.filter(x=>x.route==='public').length>=2?'街坊替你留了一盏灯':r.filter(x=>x.route==='private').length>=2?'晴海的新地标':r.filter(x=>x.route==='lost').length>=2?'远洲的海岸线':'一座城，两种生活'
}
function groupMove(key,label,delta,cost,id){
 const g=groupState(),q=g.run,t=q.threats[q.turn],k=g.results.length;
 if(id!=null){
  const f=capital().firms[id];f.deployUntil=Math.max(s.t,f.deployUntil||0)+1;
  if(friendById(id)?.love>=60)delta[0]++;
 }
 const focus=[[1,4,5],[3,6,8],[0,2,7]][k];
 if(id!=null&&focus.includes(id))delta[1]++;
 const defense=delta[t]>=2;
 const damage=defense?0:1;
 q.used.push(key);q.spent+=cost;
 g.capital=Math.max(0,g.capital-(defense?18000:7000)*(k+1));
 q.score=q.score.map((n,i)=>Math.max(0,n+delta[i]-(i===t?damage:0)));
 const msg=label+'。'+(defense?'挡住了远洲。':'远洲抢先一步，'+['支持','施工','订单'][t]+' −1。');
 q.log.push(msg);q.turn++;
 if(q.turn===4){
  const r=resolvePlan(q.score,k);if(r!=='choice')return closeDistrict(false,r)
 }
 return msg
}
function groupPage(){
 const g=groupState(),q=g.run,k=g.results.length,site=renewalSites[k],ids=controlled();
 if(!q)g.squad=g.squad.filter(i=>ids.includes(i));
 let html=box(row('远洲财团 · 可用资金',money(g.capital))+row('你的钱包',money(s.cash))+row('控股 '+ids.length+' 家','街坊口碑 '+signed(g.trust).replace('¥','')));
 if(!site)html+=box('<b>'+groupLegacy()+'</b>'+note('你在晴海留下了什么？回到地图看看三个街区。'));
 else if(!q){
  const bonus=guildBonus(g.squad);
  html+=box('<b>第 '+(k+1)+' 章 · '+site.title+'</b>'+note(site.intro)+note('四轮内施工达到 '+(4+k)+'，并让街坊支持或商业订单达到 '+(4+k)+'。两条都达标可自己选。失败由远洲接管，结果永久改变本代地图。'))+
  note('选 2～3 家控股公司。每家公司每章可出动一次，每次出动停分红一期，连续出动累加。交情达 60 额外获得 1 支持。')+
  '<div class="flex">'+ids.map(i=>mini((g.squad.includes(i)?'✓ ':'')+sender(i),()=>{g.squad=g.squad.includes(i)?g.squad.filter(x=>x!==i):[...g.squad,i];render();openPanel('group')},!g.squad.includes(i)&&g.squad.length>=3)).join('')+'</div>'+
  g.squad.map(i=>note(sender(i)+' · '+assignments[i][0]+' · '+scoreText(assignments[i].slice(1)))).join('')+
  guilds.map(([name,list,desc],j)=>mini((bonus===j?'✓ ':'')+name+' · '+desc,()=>{g.squad=list.slice();render();openPanel('group')},!list.every(i=>ids.includes(i)))).join('')+
  note('分店在本地可获 1 订单，熟客满 15 可获 1 支持。出资不退，签约后须在 '+stamp(s.t+1)+' 底前完成。')+
  choice('签约参战','每轮耗时 1～4 小时。',60,site.stake,startDistrict,g.squad.length<2?'先选两家':'')
 }else{
  const stage=q.turn,t=q.threats[stage];
  html+=box(row(site.title,'截止 '+stamp(q.end-1)+' 底')+row('街坊支持 / 施工 / 订单',q.score.join(' / '))+note('施工及任一其他项各需 '+(4+k)+'。已投入 '+money(q.spent))+
  (stage<4?note('第 '+(stage+1)+' 轮 · '+site.scenes[stage])+note('远洲准备'+['挖走联署人','截走工程队','发起价格战'][t]+'。这轮增加至少 2 点'+['支持','施工','订单'][t]+'可防住，否则该项 −1。'):'')+
  (q.log.length?note(q.log.at(-1)):''));
  if(stage===4)html+=mainBtn('留给街坊 · '+site.public,()=>finishGroup('public'))+mainBtn('商业开发 · '+site.private,()=>finishGroup('private'));
  else{
   const action=(key,label,delta,cost,duration,id)=>{
    if(q.used.includes(key))return '';
    const extra=id!=null&&friendById(id)?.love>=60;
    const local=id!=null&&[[1,4,5],[3,6,8],[0,2,7]][k].includes(id);
    return choice(label,scoreText(delta)+(local?' · 专长施工 +1':'')+(extra?' · 交情 +1 支持':''),duration,cost,()=>groupMove(key,label,delta.slice(),cost,id),id!=null&&!ids.includes(id)?'失去控股权':'')
   };
   for(const i of g.squad)html+=action('f'+i,sender(i)+' · '+assignments[i][0],assignments[i].slice(1),0,120,i);
   html+=action('public','挨家敲门',[3,0,0],0,240)+action('work','带队抢修',[0,3,0],0,240)+action('order','谈预租合同',[0,0,3],0,180)+
    action('fund','雇本地施工队',[1,3,0],round(site.stake*.35),60)+action('sponsor','引进冠名商',[-1,1,4],round(site.stake*.5),60)
  }
 }
 return html+mini('城际列车',go('rail'))+note('保留街区：当地摆摊客流 +35%，分店 +6%，每月收回签约款的 6.5%。商业开发：摆摊 −15%，分店 +32%，月收 12.5%。均收租 12 个月。远洲接管：无租金，两种客流 −20%。')+
 g.results.map((r,i)=>box(row(districtTitle(i),amount(r.receipts-r.spent))+note(g.archive[g.results.length-1-i])+
 note('累计收租 '+money(r.receipts)+' · 剩 '+r.remaining+' 期'))).join('')+mini('经营账本',go('business'))
}
function scoreText(delta){return delta.map((x,i)=>x?['支持','施工','订单'][i]+(x>0?'+':'')+x:'').filter(Boolean).join(' · ')}
function finishGroup(route){
 const msg=closeDistrict(false,route);render();openPanel('group');notify(msg)
}
names.group='集团总部';panels.group=groupPage;
