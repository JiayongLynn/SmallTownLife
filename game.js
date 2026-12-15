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
s=load()||newCity();
if(!s.city&&!inOpening()&&load()&&!load('.beforeCity'))save('.beforeCity');
let pendingTime=0;
function queueMinutes(m){pendingTime+=m}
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
  if(b&&!b.disabled&&!travelling){chime();callbacks.get(+b.dataset.click)?.()}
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
const reason=(m,cost)=>cost>0&&s.cash<cost?'余额不足':'';
function choice(title,desc,ap,cost,fn,lock=''){
  const err=lock||reason(ap,cost);
  const price=[cost?money(cost):'',ap?spanText(ap):''].filter(Boolean).join(' · ');
  return opt(title,desc,err||price||'选择',()=>{
    if(!spend(ap,cost))return;
    if(cost)pay(title,-cost);
    const msg=fn();
    finish(msg);
  },!!err)
}
function finish(msg){
  const elapsed=pendingTime;pendingTime=0;if(elapsed)elapse(elapsed);checkEnd();closePanel();render();
  resume(msg);
}
function doAction(i,msg,hp,mood,skill){
  stats(hp,mood,skill);log(i,msg,i);return msg;
}
function journalLine(entry){
 const content=icon(entry.i)+'<span class="lineText">'+entry.msg+'</span>';
 return entry.go&&panels[entry.go]?btn(content+arrow,go(entry.go),'journalLine'):'<div class="journalLine">'+content+'</div>';
}
let baseId=0;
function closePanel(){
  stopQuotes();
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
  if(id!=='stock')stopQuotes();
  popup.dataset.page=id;
  mandatory=id==='news'||id==='event'||id==='end';
  counter=baseId;
  const heading=id==='chat'||id==='person'?sender(talking):names[id]||'';
  const art={event:'star',end:'book',new:'sprout',town:'pin'}[id]||id;
  toast.className='';document.body.appendChild(toast);
  popup.innerHTML='<div class="dialogHead"><h2 id="heading">'+icon(art,'big')+heading+'</h2>'+(mandatory?'':btn('×',closePanel,'close',false,'关闭'))+'</div><div class="content">'+panels[id]()+'</div>';
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;const thread=popup.querySelector('.chatLog');if(thread)thread.scrollTop=thread.scrollHeight;
  if(id==='stall')previewStall();
}
popup.addEventListener('input',previewStall);
const panels={};
panels.work=()=>{
  const job=s.job,age=date().age;
  let html=job<0?note(age>=60?'退休后可以接零工或自己经营店铺。':'入职当月就能领到工资。每月自动上班，健康和心情太差更容易被解雇。'):box(row('<b>'+jobs[job][0]+'</b>',money(salary())+' / 月')+note('已任职 '+s.months+' 个月，每满一年有机会加薪。'));
  html+=choice('接一班零工','立即到账 '+money(165+s.skill*2)+' · 健康 −5 · 心情 −3',360,0,()=>{
    const n=165+s.skill*2;pay('零工报酬',n);s.totalEarned+=n;
    return doAction('work',pick(['替小店理货','帮忙打包快递','在市集摆摊'])+'，赚了 '+money(n)+'。',-5,-3);
  },s.hp<6?'先休息':'');
  if(job>=0)html+=choice('主动加班','奖金 '+money(round(salary()*.045))+' · 能力 +1 · 健康 −7 · 心情 −5',180,0,()=>{
    const n=round(salary()*.045);pay('加班奖金',n);s.totalEarned+=n;
    return doAction('work','加班到深夜，拿到 '+money(n)+' 奖金。',-7,-5,1)
  },s.hp<8?'先休息':'');
  if(age<60){
    html+='<h3>'+(job<0?'找份正式工作':'换份工作')+'</h3>';
    jobs.forEach(([name,wage,req],i)=>{
      if(i===job)return;
      const chance=i===0&&s.market!==2?100:clamp(78+(s.skill-req)*2+(s.market===2?-30:s.market===1?10:0),20,98);
      html+=choice('应聘'+name,'月薪 '+money(wage)+' · 录用率 '+chance+'%',90,0,()=>{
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
    choice(title,'能力 +'+n+(mood?' · 心情 '+(mood>0?'+':'')+mood:''),s.city.desk?90:150,cost,()=>doAction('learn',title+'，学会了新技能。',0,mood,n),s.skill>=100?'能力已满':'')).join('');
panels.rest=()=>[['在家睡个懒觉',0,12,6],['海边散步',0,6,14],['泡温泉',260,22,22],['去医院调养',1200,48,5]].map(([title,cost,hp,mood])=>
  choice(title,'健康 +'+hp+' · 心情 +'+mood,90,cost,()=>doAction('rest',title+'，状态好多了。',hp,mood))).join('')+
  note('健康归零会结束人生。回家睡觉恢复精力，透支精力会损伤健康。');
panels.family=()=>{
  const p=bond(),age=date().age;
  let html=s.kids.length?box('<b>孩子们</b>'+s.kids.map((t,i)=>row('第 '+(i+1)+' 个孩子',childAge(t)+' 岁 · '+(childAge(t)<18?'每月 ¥1,300':'已独立'))).join('')):'';
  if(s.due)html+=box('距离宝宝出生还有 '+(s.due-s.t)+' 个月。');
  if(s.kids.length)html+=choice('全家去野餐','健康 +4 · 心情 +15',180,130,()=>{if(p){p.love=clamp(p.love+12);p.seen=s.t}return doAction('family','和孩子在草地上放风筝。',4,15)});
  if(!p)return html+note('你目前单身。认识朋友、培养好感，表白成功后可以在这里规划未来。')+mainBtn('去认识朋友',go('social'));
  const name=locals[p.id][0];
  html=box(friendCard(p)+mini('一起约会',go('social')))+html;
  if(!s.married)html+=choice('办一场小婚礼','年满 22 岁、好感达到 85 可结婚。婚后伴侣每月分担 ¥1,200 家用。',300,6800,()=>{
    s.married=true;p.love=100;p.seen=s.t;milestone('family','和'+name+'结婚。');
    return doAction('family','和'+name+'许下了相守的承诺。',0,20)
  },age<22?'需 22 岁':p.love<85?'需好感 85':'');
  else if(!s.due)html+=choice('准备迎接孩子','预付出生费用，9 个月后出生。每月抚养费 ¥1,300，持续到 18 岁。',60,4500,()=>{
    s.due=s.t+9;return doAction('family','开始准备婴儿房，期待新成员。',0,10)
  },age>=50?'已过育儿计划年龄':s.kids.length>=3?'已有三个孩子':p.love<70?'需好感 70':'');
  return html+mini(s.married?'商量离婚':'提出分手',go('split'));
};
names.split='结束关系';
panels.split=()=>note('分开后好感降到 10，已有的育儿费用仍由你承担。')+mainBtn('继续在一起',go('family'))+mini('确认分开',()=>{leavePartner('和你决定分开生活。');stats(0,-10);finish('你们分开了。')});




