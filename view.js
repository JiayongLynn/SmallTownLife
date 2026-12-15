function tileArt(index,cls=''){
  return '<span class="atlas '+cls+'" style="--x:'+(index%4*100/3)+'%;--y:'+(Math.floor(index/4)*100/3)+'%"></span>';
}
function portrait(id){return tileArt(8+id,'portrait')}
function friendCard(p){
  return '<div class="friend">'+portrait(p.id)+'<div><strong>'+locals[p.id][0]+'</strong> · '+(p.id===s.partner?s.married?'伴侣':'恋人':'朋友')+
  '<small>'+locals[p.id][1]+'</small></div><span class="affinity">'+icon('heart')+' '+p.love+'</span></div>'
}
function actionTiles(list,cls='tiles'){
  return '<div class="'+cls+'">'+list.map(i=>btn(tileArt(actions.indexOf(i))+'<span class="tileTitle">'+icon(i)+(i==='shop'&&s.shop?'店铺':names[i])+'</span>',go(i),'tile')).join('')+'</div>';
}
function toolsBar(){
  return '<div class="toolbox">'+
    btn(icon('phone'),go('phone'),'square hasPhone',false,'我的手机')+
    btn(icon(sound?'sound':'mute'),()=>{sound=!sound;try{localStorage.setItem(slot+'.audio',sound?'1':'0')}catch{}render();chime();notify(sound?'音效已开启':'已静音')},'square',false,sound?'关闭音效':'开启音效')+
    btn(icon('save'),go('save'),'square',false,'存档管理')+btn(icon('settings'),go('settings'),'square',false,'游戏设置')+'</div>';
}
function profile(age){
  const job=s.job>=0?jobs[s.job][0]:age>=60?'已退休':s.shop?'个体店主':'待业中';
  const stat=(label,i,n,fill)=>'<div class="stats" style="--fill:'+fill+'">'+icon(i)+label+'<span class="bar"><i style="width:'+n+'%"></i></span><b class="num">'+n+'</b></div>';
  const friends=[...s.contacts].sort((a,b)=>(b.id===s.partner)-(a.id===s.partner)||b.seen-a.seen);
  return '<div class="profile"><div class="identity"><strong>'+escapeHTML(s.name)+'</strong><small>'+age+' 岁</small></div>'+
    btn(icon('work')+job+arrow,go('work'),'job')+
    '<div class="statGroup">'+stat('健康','heart',s.hp,'#f78072')+stat('心情','mood',s.mood,'#ffbf5a')+stat('能力','skill',s.skill,'#62c4ca')+'</div>'+
    btn(icon('wallet')+'钱包<strong class="num '+(s.cash<0?'red':'')+'">'+money(s.cash)+'</strong>'+arrow,go('wallet'),'cash',false,'钱包 '+money(s.cash))+
    btn('生活预算 · '+money(lifestyle().cost)+'/月'+arrow,go('budget'),'budgetLink')+
    (friends.length?btn(friends.slice(0,4).map(p=>portrait(p.id)).join('')+'<small>'+(bond()?locals[s.partner][0]+' · '+(s.married?'伴侣':'恋人'):friends.length+' 位朋友')+'</small>'+arrow,go('social'),'friends'):'')+'</div>';
}
function storyLink(){
  const n=currentStory();
  if(!n)return '';
  const title=storyPage(n)[0];
  return btn((n.id!=null?portrait(n.id):icon('story'))+'<span>'+title+'</span>'+arrow,go('story'),'storyLink')
}
function livingScene(){
  const attic=canRent()&&s.roomPlan===1, bread=s.mealPlan===1;
  // 人物近景只在青年期出现，其他年龄保留原有年龄插画和无人外景。
  const young=stage()<2;
  if(attic){
    if(bread&&young&&s.t%2===0)return ['attic','漏雨的阁楼'];
    if(young||s.t%2===0)return ['shack','老街旧屋'];
  }
  if(bread&&young)return ['bread','港边长椅'];
  if((s.home||s.roomPlan===3&&canRent())&&!bread&&s.mealPlan!==2)return ['sunny','向阳餐桌'];
}
function render(){
  counter=0;callbacks.clear();
  storyState();
  saved=save();
  if(inOpening())return renderOpening();
  if(s.arrival)return renderArrival();
  $('game').classList.remove('opening');
  const {year,month,season,age}=date(),level=stage(),scene=livingScene();
  const header='<header><h1>'+icon('logo')+'小城人生</h1><div class="calendar">'+icon('calendar')+'<span>'+year+' 年 '+month+' 月</span><span class="season">'+seasons[season]+'季</span></div>'+toolsBar()+'</header>';
  const loc='<div class="location">'+btn(icon('pin')+'晴海镇 · '+(scene?.[1]||scenes[level]),go('town'),'badge')+
    (s.cat!==s.t?btn(icon('cat'),()=>{s.cat=s.t;stats(0,2);render();notify('在街角遇见小橘猫，心情 +2')},'cat',false,'摸摸小猫'):'')+'</div>';
  const agenda='<div class="agenda">'+icon('bolt')+'行动点<div class="pips">'+Array.from({length:MAX_AP},(_,i)=>'<i class="'+(i<s.ap?'on':'')+'"></i>').join('')+'</div><b class="num">'+s.ap+' / '+MAX_AP+'</b></div>';
  const menu='<section class="menu"><div class="sectionHead"><h2>本月行动</h2>'+agenda+'<div class="rule"></div>'+btn(icon('story')+'人生选择'+arrow,go('paths'),'paths')+'</div>'+actionTiles(actions)+'</section>';
  const journal='<section class="journal"><div class="glass"><div class="sectionHead"><h2>'+icon('book')+'人生手记</h2>'+btn('全部记录 '+arrow,go('book'),'link')+'</div><div class="entries">'+s.log.slice(-3).map(journalLine).join('')+'</div>'+btn(icon('pin')+'逛逛小镇 · 摆摊 / 接活 / 交友',go('roam'),'challengeBtn')+storyLink()+'</div><div class="advance">'+mainBtn('进入下月 '+icon('next'),()=>advance(1))+btn(icon('fast'),go('next'),'mini',false,'时间快进')+'</div></section>';
  $('game').innerHTML='<div class="backdrop stage'+level+(scene?' living '+scene[0]:'')+'"><div class="landscape"></div></div>'+header+'<div class="hero">'+profile(age)+loc+journal+'</div>'+menu;
  baseId=counter;
  if(!saved)notify('浏览器不允许保存，关闭页面将丢失进度');
}
function resume(msg){
  if(inOpening()){if(msg)notify(msg);return}
  if(s.ended)openPanel('end');
  else if(s.news?.length)openPanel('news');
  else if(s.pending===null&&currentStory()&&s.t>=1&&s.plot.shown!==currentStory().key){s.plot.shown=currentStory().key;save();openPanel('story')}
  else if(s.pending!==null)openPanel('event');
  else if(msg)notify(msg)
}
function advance(months){
  const start=s.t,prev=s.cash;
  for(let i=0;i<months;i++){
    const stop=nextMonth();
    const story=tickStory();
    if(stop||story)break;
  }
  finish('过去了 '+(s.t-start)+' 个月，钱包 '+signed(s.cash-prev));
}
function registerPanels(){
  Object.assign(names,{story:'人生选择',paths:'人生选择',phone:'我的手机'});
  panels.story=()=>{
    const node=currentStory();
    if(!node)return panels.paths();
    const [title,desc,opts]=storyPage(node);
    return '<div class="storyIntro">'+(node.id!=null?portrait(node.id):'')+'<h3>'+title+'</h3></div>'+desc+
      note(stamp(s.t)+' · 余额 '+money(s.cash)+' · 健康 '+s.hp+' · 能力 '+s.skill)+
      opts.map((a,i)=>opt(a.title,a.detail,a.lock||'选择',()=>finish(chooseStory(i)),!!a.lock)).join('')+mini('放弃这次机会',()=>{declineStory();finish('这次按自己的计划走。')});
  };
  panels.paths=()=>{
    const p=storyState();
    return storyLink()+p.queue.filter(a=>a.due>s.t).map(a=>box('<b>'+stamp(a.due)+'</b>'+note('后续 · '+storyPage(a)[0]))).join('')+
      (p.choices.length?'<h3>走过的路</h3>'+p.choices.slice().reverse().map(a=>box('<small>'+stamp(a.t)+' · '+a.title+'</small><b>'+a.choice+'</b>'+note(a.msg))).join(''):note('每次重要选择和它的后续都会记在这里。'));
  };
  panels.phone=()=>{
    const apps=['wallet','work','stock','social','house','shop','family','town','paths'];
    return '<div class="phoneHead">'+stamp(s.t)+' · '+seasons[date().season]+'季</div>'+storyLink()+
      '<div class="apps">'+apps.map(i=>btn(icon({town:'pin',paths:'story'}[i]||i)+names[i],go(i),'mini')).join('')+'</div>'+
      '<h3>通讯录</h3>'+(s.contacts.length?s.contacts.map(p=>btn(friendCard(p),go('social'),'option')).join(''):opt('认识新朋友','去看看附近的街坊聚会。',arrow,go('social')));
  };
}
