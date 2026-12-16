'use strict';
// 既有岗位编号 0 至 4 保留，新增岗位只追加。
const tracks=[
 ['餐饮','厨艺',3,['洗碗工','后厨学徒','厨师','主厨','餐厅合伙人'],[3000,4100,5800,8800,13200],['食材保鲜','火候与调味','菜单成本'],'排档备餐','婚宴临时加桌','生熟食怎么处理？','刀板分开','共用一块刀板'],
 ['技术','维修',4,['维修学徒','机修工','设备技师','工程师','技术总监'],[3400,4700,6800,10200,15100],['工具识别','故障诊断','设备验收'],'车铺检修','渡轮售票机集体故障','检修电器前先做什么？','断电确认','直接拆机'],
 ['商业','经营',0,[0,'值班店长','采购主管',3,'连锁店合伙人'],[3200,4600,6600,9200,14500],['进销存','毛利核算','供应链'],'花店盘货','夜市摊主想联合进货','进价 8 元，售价 12 元，单件毛利？','4 元','12 元'],
 ['艺术','摄影',1,['影棚场务',1,2,'摄影总监',4],[3100,4500,6500,9800,13800],['构图','曝光','肖像授权'],'暗房冲印','剧组急缺一张海报','刊登顾客肖像前应当？','先取得授权','直接投稿'],
 ['金融','财务',5,['大堂助理','银行柜员','财务分析师','投资经理','投研总监'],[3300,4900,7200,11000,16200],['记账','现金流','风险管理'],'书店对账','书店想扩建却缺现金','有利润就一定能付清本月租金吗？','还要看现金流','一定可以'],
 ['自由职业','创作',7,['接单新人','签约写手','独立制作人','工作室主理人','品牌创始人'],[2800,4200,6300,9500,14000],['需求访谈','合同报价','作品发行'],'乐队剪片','乐队想连夜发布新歌','开工前先确认什么？','交付范围和报酬','先交付再报价']
];
const stagesNeeded=[[0,0],[10,2],[25,5],[50,12],[80,24]];
const pathsByJob=[];
tracks.forEach(([,,mentor,roles,pay],i)=>roles.forEach((role,j)=>{
 if(typeof role==='string')roles[j]=jobs.push([role,pay[j],0])-1;
 pathsByJob[roles[j]]=[i,j];
}));
function school(){
 const c=s.school??={focus:pathsByJob[s.job]?.[0]??0,records:[]};
 const [i,j]=pathsByJob[s.job]||[];
 if(i!=null){
  const r=recordFor(i);
  r.high=Math.max(r.high,j);
  r.skill=Math.max(r.skill,stagesNeeded[j][0]);
  r.xp=Math.max(r.xp,stagesNeeded[j][1],s.months||0);
  if(j>=2){r.cert=true;r.lessons=3;r.practice=Math.max(2,r.practice)}
 }
 return c;
}
function recordFor(i){
 return s.school.records[i]??={skill:0,xp:0,lessons:0,practice:0,high:-1,cert:false,flip:Math.random()<.5};
}
function gainField(i,n=1){
 school();const r=recordFor(i);
 r.xp+=n;r.skill=clamp(r.skill+n);
}
function registerSchool(){
 names.work='职业与学业';names.campus='晴海职校';names.sideJobs='零工与在职事务';
 const general=panels.learn;
 const select=i=>{school().focus=i;save();openPanel('campus')};
 panels.learn=()=>mainBtn('晴海职校 · 选专业与上课',go('work'))+'<h3>通用能力</h3>'+general();
 panels.work=()=>{
  const c=school();
  return box(row(s.job<0?'暂无全职工作':jobs[s.job][0],money(salary())+' / 月')+note('入门岗免学历。可在职上学，转行保留各专业进度。签约收入按月结算。'))+
   mini('零工、加班与辞职',go('sideJobs'))+
   tracks.map(([name,skill,,roles],i)=>{
    const r=recordFor(i);
    return opt(name+(i===c.focus?' · 当前方向':''),jobs[roles[0]][0]+' → '+jobs[roles[4]][0]+' · '+skill+' '+r.skill+(r.cert?' · 已持证':''),i===0&&!r.xp?'推荐':'查看',()=>select(i))
   }).join('');
 };
 panels.campus=()=>{
  const i=school().focus,r=recordFor(i);
  const [name,skill,mentor,roles,,lessons,practice,incident,question,correct,wrong]=tracks[i];
  const current=roles.indexOf(s.job),next=current<0?Math.max(0,r.high):current+1;
  const today=dayNo(),person=locals[mentor][0];
  const action=(title,desc,time,cost,run,lock='')=>choice(title,desc,time,cost,()=>{
   const msg=run();log('learn',msg,'campus');return msg;
  },lock);
  let html=mini('‹ 全部专业',go('work'))+box(row('<b>'+name+'系 · '+person+'带教</b>',r.cert?'已毕业':'课程 '+r.lessons+'/3')+
    row(skill+' '+r.skill+'/100','实习 '+r.practice+' 次 · 经验 '+r.xp)+
    note(['卖饭团、热饮和小吃能积累经验，厨艺提高餐食销量。','实习检修设备，跟师傅学手艺。','每次摆摊成交都有经营经验。','可通过摄影夜校的工作室邀请入行。','每月首次卖出股票增加经验。','签约收入按月结算，也能接独立项目。'][i]));
  if(next<5&&date().age<60){
   const [need,xp]=stagesNeeded[next],id=roles[next],role=jobs[id][0],wage=jobs[id][1];
   const unmet=[need>r.skill?skill+'差 '+(need-r.skill):'',xp>r.xp?'经验差 '+(xp-r.xp):'',next>=2&&!r.cert?'需毕业证':''].filter(Boolean);
   html+=action((s.job<0?'入职':current<0?'转行至':'晋升为')+role,'月薪 '+money(salary())+' → '+money(wage)+'，替换当前岗位和加薪。'+unmet.join('，'),90,0,()=>{
    s.job=id;s.raise=s.months=0;r.high=next;
    milestone('work','成为'+role+'，月薪 '+money(wage)+'。');return '已入职'+role;
   },unmet.length?'未达标':'');
  }else html+=note(date().age>=60?'退休后仍能上课和参与项目。':'已达到这条路线的最高岗位。');
  const tired=s.hp<=5?'先休息':'';
  if(r.lessons<3)html+=action('上课 · '+lessons[r.lessons],skill+' +8 · 每天一课，白天或晚课均可',s.city.desk?90:150,0,()=>{
    r.study=today;r.lessons++;r.skill=clamp(r.skill+8);stats(0,2,2);return lessons[r.lessons-1]+'结课，'+skill+' +8';
  },r.study===today?'明天再来':'');
  html+=action('实习 · '+practice,'日结 ¥120 · 经验 +2 · '+skill+' +3 · 健康 −5',240,0,()=>{
    r.day=today;r.practice++;gainField(i,2);r.skill=clamp(r.skill+1);connect(mentor,4);pay(practice,120);s.totalEarned+=120;stats(-5,1,1);
    return person+'签了实习单，收到 ¥120。';
  },r.day===today?'今天已实习':tired);
  if(!r.cert){
   html+=note('毕业条件 · 修完三课，实习两次，经验达到 5，再通过考试。');
   if(r.lessons===3&&r.practice>=2&&r.xp>=5){
    html+='<h3>毕业考试 · '+question+'</h3>';
    for(const answer of r.flip?[wrong,correct]:[correct,wrong])html+=action(answer,'答错可明天补考',60,0,()=>{
     r.exam=today;r.cert=answer===correct;
     if(r.cert)milestone('learn','取得晴海职校'+name+'毕业证。');
     return r.cert?'考试通过！获得'+name+'毕业证。':'未通过，明天可以补考。';
    },r.exam===today?'明日补考':'');
   }
  }
  if(r.cert&&r.project!==s.t){
   const chance=clamp(35+Math.floor(r.skill/2)+Math.floor((friendById(mentor)?.love||0)/4),35,95);
   html+='<h3>'+person+'来电 · '+incident+'</h3>'+note('每月一次。上次的口碑会影响这次的胜算。');
   for(const solo of [false,true])html+=action(solo?'独立接单':'和师傅合作',solo?'成功率 '+chance+'%，成功赚 ¥1,600，失败赔 ¥300、好感 −8':'稳收 ¥500，好感 +8，经验 +3',300,0,()=>{
    const win=!solo||Math.random()*100<chance,n=solo?(win?1600:-300):500;
    pay(incident,n);s.totalEarned+=Math.max(0,n);r.project=s.t;connect(mentor,solo?(win?3:-8):8);gainField(i,solo?(win?5:1):3);stats(-5,win?6:-6);
    return incident+'，'+(win?'按时交付':'没赶上交期')+'，'+signed(n);
   },tired);
  }
  return html+'<h3>晋升路线</h3>'+box(roles.map((id,j)=>row((j===current?'● ':'')+jobs[id][0]+' · '+money(jobs[id][1]),j?skill+stagesNeeded[j][0]+' / 经验'+stagesNeeded[j][1]+(j>=2?' / 证':''):'免门槛')).join(''))+note('每月在岗增加 3 点经验和专业技能。');
 };
}
