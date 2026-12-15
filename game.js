'use strict';
const $=id=>document.getElementById(id);
const popup=$('popup'),toast=$('toast');
const slot='sunnytown.life.v1';
let sound=true,ctx,timer,saved=true;
function load(suffix=''){
  try{
    const v=JSON.parse(localStorage.getItem(slot+suffix));
    if(v?.ver===1&&Array.isArray(v.log)){
      const oldLimit=v.apMax||4;
      v.ap=Math.max(0,Math.min(MAX_AP,Math.floor((v.ap??oldLimit)*MAX_AP/oldLimit)));
      v.apMax=MAX_AP;
      restoreMarket(v);
      return v;
    }
  }catch{}
}
function save(suffix=''){
  try{localStorage.setItem(slot+suffix,JSON.stringify(s));return true}
  catch{return false}
}
s=load()||freeLife();
try{sound=localStorage.getItem(slot+'.audio')!=='0'}catch{}
function chime(higher=false){
  if(!sound)return;
  try{
    ctx ||= new AudioContext();
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
    o.type='triangle';o.frequency.setValueAtTime(higher?660:490,t);o.frequency.setValueAtTime(higher?880:585,t+.05);
    g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(t+.17)
  }catch{}
}
function notify(msg){
  clearTimeout(timer);
  (popup.open?popup:document.body).appendChild(toast);
  toast.textContent=msg;toast.className='show';timer=setTimeout(()=>toast.className='',2700);
}
const escapeHTML=str=>String(str).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const names={work:'工作',learn:'学习',social:'社交',rest:'休息',stock:'股票',shop:'开店',house:'房产',family:'家庭',wallet:'我的钱包',town:'晴海镇',book:'人生手记',settings:'游戏设置',save:'存档管理',next:'时间快进',event:'生活插曲',end:'人生回顾',new:'重新开始'};
const actions=Object.keys(names).slice(0,8);
const callbacks=new Map();
let counter=0;
function btn(text,fn,cls='',disabled=false,title=''){
  const id=++counter;
  callbacks.set(id,fn);
  return '<button class="'+cls+'" data-click="'+id+'" '+(disabled?'disabled':'')+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+text+'</button>';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&!b.disabled){chime();callbacks.get(+b.dataset.click)?.()}
});
const go=id=>()=>openPanel(id);
const arrow='<span class="arrow">›</span>';
const color=n=>n<0?'red':'green';
const amount=n=>'<b class="num '+color(n)+'">'+signed(n)+'</b>';
const row=(label,right)=>'<div class="row"><span>'+label+'</span><span>'+right+'</span></div>';
const box=html=>'<div class="box">'+html+'</div>';
const note=text=>'<p>'+text+'</p>';
const mini=(text,fn,disabled=false)=>btn(text,fn,'mini',disabled);
const mainBtn=(text,fn,disabled=false)=>btn(text,fn,'primary',disabled);
const opt=(title,desc,cost,fn,disabled=false)=>btn('<span>'+title+'<small>'+desc+'</small></span><span class="cost">'+cost+'</span>',fn,'option',disabled);
const reason=(ap,cost)=>s.ap<ap?'需 '+ap+' 点，剩 '+s.ap+' 点':cost>0&&s.cash<cost?'余额不足':'';
function choice(title,desc,ap,cost,fn,lock=''){
  const err=lock||reason(ap,cost);
  const price=[cost?money(cost):'',ap?ap+' 点行动':''].filter(Boolean).join(' · ');
  return opt(title,desc,err||price||'选择',()=>{
    if(!spend(ap,cost))return;
    if(cost)pay(title,-cost);
    const msg=fn();
    finish(msg);
  },!!err)
}
function finish(msg){
  checkEnd();closePanel();render();
  resume(msg);
}
function doAction(i,msg,hp,mood,skill){
  stats(hp,mood,skill);log(i,msg,i);return msg;
}
function journalLine(entry){
 const content=icon(entry.i)+'<span class="lineText">'+entry.msg+'</span>';
 return entry.go?btn(content+arrow,go(entry.go),'journalLine'):'<div class="journalLine">'+content+'</div>';
}
let baseId=0;
function closePanel(){
  popup.close();toast.className='';document.body.appendChild(toast);
}
let mandatory=false;
popup.addEventListener('cancel',e=>{if(mandatory)e.preventDefault()});
popup.addEventListener('click',e=>{
  if(e.target!==popup||mandatory)return;
  const b=popup.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()
});
function openPanel(id){
  mandatory=id==='news'||id==='event'||id==='end';
  counter=baseId;
  const heading=names[id]||'';
  const art={event:'star',end:'book',new:'sprout',town:'pin'}[id]||id;
  toast.className='';document.body.appendChild(toast);
  popup.innerHTML='<div class="dialogHead"><h2 id="heading">'+icon(art,'big')+heading+'</h2>'+(mandatory?'':btn('×',closePanel,'close',false,'关闭'))+'</div><div class="content">'+panels[id]()+'</div>';
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
  if(id==='stall')previewStall();
}
popup.addEventListener('input',previewStall);
const panels={};
// 每月从两组各取一项，已完成的活动在存档中按月份标记。
const shifts=[
  [['清晨送报',1,420,-4,1,0],['夜市收摊',1,560,-6,-2,0],['花店包花',1,350,-1,4,0],['帮渔铺卸冰',2,1240,-11,-2,0]],
  [['民宿修图',1,680,-1,-3,12],['周末家教',2,1480,-3,-4,25],['婚礼跟拍',2,1300,-7,2,15],['书摊整理旧书',1,380,-2,3,0]]
];
const outings=[
  [['参加公园晨练',0,17,3],['跟街坊打八段锦',0,15,5],['沿河骑单车',35,18,8],['社区义诊',0,20,0]],
  [['去露天影院',20,2,21],['参加海滩音乐会',80,4,25],['在防波堤看日落',0,1,18],['旧书店听故事',15,3,19]]
];
function thisMonth(groups,build){
  return groups.map(group=>{
    const item=group[s.t%group.length],name=item[0];
    const done=s.activities?.[name]===s.t;
    return build(item,done?'本月已完成':'',()=>{(s.activities??={})[name]=s.t});
  }).join('');
}
function effects(hp,mood){
  return '健康 '+deltaText(hp)+' · 心情 '+deltaText(mood);
}
function shiftBoard(){
  return '<h3>本月招工 · 每单限接一次</h3>'+thisMonth(shifts,([name,ap,wage,hp,mood,req],done,mark)=>{
    const lock=done||(s.skill<req?'需能力 '+req:s.hp<=-hp?'先休息':'');
    return choice(name+' · '+money(wage),effects(hp,mood),ap,0,()=>{
      mark();pay(name,wage);s.totalEarned+=wage;
      return doAction('work',name+'，领到 '+money(wage)+'。',hp,mood);
    },lock);
  });
}
panels.work=()=>{
  const job=s.job,age=date().age;
  let html=job<0?note(age>=60?'退休后可以接零工或自己经营店铺。':'入职当月就能领到工资。每月自动上班，健康和心情太差更容易被解雇。'):box(row('<b>'+jobs[job][0]+'</b>',money(salary())+' / 月')+note('已任职 '+s.months+' 个月，每满一年有机会加薪。'));
  html+=choice('接一周零工','立即到账 '+money(850+s.skill*5)+' · 健康 −5 · 心情 −3',2,0,()=>{
    const n=850+s.skill*5;pay('零工报酬',n);s.totalEarned+=n;
    return doAction('work',pick(['替小店理货','帮忙打包快递','在市集摆摊'])+'，赚了 '+money(n)+'。',-5,-3);
  },s.hp<6?'先休息':'');
  if(job>=0)html+=choice('主动加班','奖金 '+money(round(salary()*.25))+' · 能力 +1 · 健康 −7 · 心情 −5',2,0,()=>{
    const n=round(salary()*.25);pay('加班奖金',n);s.totalEarned+=n;
    return doAction('work','加班到深夜，拿到 '+money(n)+' 奖金。',-7,-5,1)
  },s.hp<8?'先休息':'');
  html+=shiftBoard();
  if(age<60){
    html+='<h3>'+(job<0?'找份正式工作':'换份工作')+'</h3>';
    jobs.forEach(([name,wage,req],i)=>{
      if(i===job)return;
      const chance=i===0&&s.market!==2?100:clamp(78+(s.skill-req)*2+(s.market===2?-30:s.market===1?10:0),20,98);
      html+=choice('应聘'+name,'月薪 '+money(wage)+' · 录用率 '+chance+'%',1,0,()=>{
        if(Math.random()*100>=chance)return doAction('work','没通过'+name+'面试，心情 −4。',0,-4);
        s.job=i;s.months=s.raise=0;
        const msg='入职成为'+name+'，月薪 '+money(wage)+'。';
        milestone('work',msg,'job'+i);return doAction('work',msg,0,6);
      },s.skill<req?'需能力 '+req:'');
    });
  }
  if(job>=0)html+=opt('主动辞职','将失去本月工资，也没有补偿。','辞职',()=>{s.job=-1;s.raise=s.months=0;finish(doAction('work','辞去了工作，给自己放个假。',0,6))});
  return html;
};
panels.learn=()=>note('能力影响求职门槛、零工收入和经营效率。当前能力 '+s.skill+' / 100。')+
  [['图书馆自习',0,3,-1],['参加技能课',480,6,0],['一对一实训',1500,10,2]].map(([title,cost,n,mood])=>
    choice(title,'能力 +'+n+(mood?' · 心情 '+(mood>0?'+':'')+mood:''),1,cost,()=>doAction('learn',title+'，学会了新技能。',0,mood,n),s.skill>=100?'能力已满':'')).join('');
panels.rest=()=>'<h3>本月活动 · 每项限去一次</h3>'+
  thisMonth(outings,([name,cost,hp,mood],done,mark)=>
    choice(name,effects(hp,mood),1,cost,()=>{
      mark();return doAction('rest',name+'，'+effects(hp,mood)+'。',hp,mood);
    },done))+
  '<h3>随时可去</h3>'+[['在家睡个懒觉',0,12,6],['海边散步',0,6,14],['泡温泉',260,22,22],['去医院调养',1200,48,5]].map(([title,cost,hp,mood])=>
  choice(title,'健康 +'+hp+' · 心情 +'+mood,1,cost,()=>doAction('rest',title+'，状态好多了。',hp,mood))).join('')+
  note('健康归零会结束人生。月底剩 2 点可恢复少量健康，剩 4 点还可恢复心情。');
panels.social=()=>{
  let html=choice('去街坊聚会','认识一位新朋友，心情 +5。',1,60,()=>{befriend();stats(0,5);return s.log.at(-1).msg},s.contacts.length>=locals.length?'都认识了':'');
  html+=note('好感达到 60 可以表白。好友有时会介绍零工。长期不联系会疏远，伴侣好感降到 15 或以下会分开。');
  for(const p of [...s.contacts].sort((a,b)=>(b.id===s.partner)-(a.id===s.partner)||b.love-a.love)){
    const id=p.id,[name,career]=locals[id],partner=s.partner===id;
    const meet=(cost,n,mood)=>{
      if(!spend(1,cost))return;
      pay('与'+name+'出游',-cost);
      p.love=clamp(p.love+n);p.seen=s.t;
      finish(doAction('social','和'+name+(cost?'一起去看海。':'聊了很久。')+'好感 '+p.love+'。',0,mood));
    };
    let group=friendCard(p)+note('每次互动消耗 1 点行动')+
      '<div class="flex">'+mini('聊天 +9',()=>meet(0,9,4),!s.ap)+mini((partner?'约会':'出游')+' +22 · ¥180',()=>meet(180,22,10),!s.ap||s.cash<180)+'</div>';
    if(s.partner<0)group+=mini(p.love<60?'表白需 60 好感':'表白 · 成功率 '+Math.min(100,p.love+5)+'%',()=>{
      if(!spend(1))return;
      p.seen=s.t;
      if(Math.random()*100>=p.love+5){p.love-=8;finish(doAction('heart',name+'说想再了解彼此，先做朋友。',0,-7));return}
      s.partner=id;milestone('heart','和'+name+'开始交往。');
      finish(doAction('social','和'+name+'在一起了！',0,18));
    },!s.ap||p.love<60);
    if(partner)group+=mini('家庭与关系',go('family'));
    html+=box(group);
  }
  return html;
};
panels.family=()=>{
  const p=bond(),age=date().age;
  let html=s.kids.length?box('<b>孩子们</b>'+s.kids.map((t,i)=>row('第 '+(i+1)+' 个孩子',childAge(t)+' 岁 · '+(childAge(t)<18?'每月 ¥1,300':'已独立'))).join('')):'';
  if(s.due)html+=box('距离宝宝出生还有 '+(s.due-s.t)+' 个月。');
  if(s.kids.length)html+=choice('全家去野餐','健康 +4 · 心情 +15',1,130,()=>{if(p){p.love=clamp(p.love+12);p.seen=s.t}return doAction('family','和孩子在草地上放风筝。',4,15)});
  if(!p)return html+note('你目前单身。认识朋友、培养好感，表白成功后可以在这里规划未来。')+mainBtn('去认识朋友',go('social'));
  const name=locals[p.id][0];
  html=box(friendCard(p)+mini('一起约会',go('social')))+html;
  if(!s.married)html+=choice('办一场小婚礼','年满 22 岁、好感达到 85 可结婚。婚后伴侣每月分担 ¥1,200 家用。',1,6800,()=>{
    s.married=true;p.love=100;p.seen=s.t;milestone('family','和'+name+'结婚。');
    return doAction('family','和'+name+'许下了相守的承诺。',0,20)
  },age<22?'需 22 岁':p.love<85?'需好感 85':'');
  else if(!s.due)html+=choice('准备迎接孩子','预付出生费用，9 个月后出生。每月抚养费 ¥1,300，持续到 18 岁。',1,4500,()=>{
    s.due=s.t+9;return doAction('family','开始准备婴儿房，期待新成员。',0,10)
  },age>=50?'已过育儿计划年龄':s.kids.length>=3?'已有三个孩子':p.love<70?'需好感 70':'');
  return html+mini(s.married?'商量离婚':'提出分手',go('split'));
};
names.split='结束关系';
panels.split=()=>note('分开后好感降到 10，已有的育儿费用仍由你承担。')+mainBtn('继续在一起',go('family'))+mini('确认分开',()=>{leavePartner('和你决定分开生活。');stats(0,-10);finish('你们分开了。')});




