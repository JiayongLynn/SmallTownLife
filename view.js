function tileArt(index,cls=''){
  return '<span class="atlas '+cls+'" style="--x:'+(index%4*100/3)+'%;--y:'+(Math.floor(index/4)*100/3)+'%"></span>';
}
function portrait(id){
 if(id===8)return '<svg class="portrait" viewBox="0 0 60 60" aria-label="顾川"><rect width="60" height="60" fill="#cf7237"/><path fill="#152942" d="M0 60L6 48 21 41 41 41 56 48 60 60"/><path fill="#ffbd80" stroke="#151a26" stroke-width="2" d="M13 20Q30 5 47 20L44 37 34 46 26 46 16 37Z"/><path fill="#101b2c" d="M11 27Q5 4 30 4T48 28L40 19 16 21ZM17 25l11 2v3l-11-2Zm16 2 10-2v3l-10 2ZM22 37l15-1-7 5Z"/><path fill="#346879" d="M9 17Q10 1 35 5L48 16 58 21 9 20Z"/></svg>';
 return tileArt(8+id,'portrait')}
function friendCard(p){
  return '<div class="friend">'+portrait(p.id)+'<div><strong>'+locals[p.id][0]+'</strong> · '+(p.id===s.partner?s.married?'伴侣':'恋人':'朋友')+
  '<small>'+locals[p.id][1]+'</small></div><span class="affinity">'+icon('heart')+' '+p.love+'</span></div>'
}
function storyLink(){
  const n=currentStory();
  if(!n)return '';
  const title=storyPage(n)[0];
  return btn((n.id!=null?portrait(n.id):icon('story'))+'<span>'+title+'</span>'+arrow,go('story'),'storyLink')
}
function resume(msg){
  if(inOpening()){if(msg)notify(msg);return}
  if(s.ended)openPanel('end');
  else if(s.shop?.team?.issue)openPanel('decision');
  else if(s.news?.length)openPanel('news');
  else if(s.pending===null&&currentStory()&&s.t>=1&&s.plot.shown!==currentStory().key){s.plot.shown=currentStory().key;save();openPanel('story')}
  else if(s.pending!==null)openPanel('event');
  else if(msg)notify(msg)
}
function registerPanels(){
  Object.assign(names,{story:'人生选择',paths:'人生选择',phone:'我的手机'});
  panels.story=()=>{
    const node=currentStory();
    if(!node)return panels.paths();
    const [title,desc,opts]=storyPage(node);
    return '<div class="storyIntro">'+(node.id!=null?portrait(node.id):'')+'<h3>'+title+'</h3></div>'+desc+
      note(stamp(s.t)+' · 余额 '+money(s.cash)+' · 健康 '+s.hp+' · 能力 '+s.skill)+
      opts.map((a,i)=>opt(a.title,a.detail,a.lock||'选择',()=>{queueMinutes(node.key==='crossing'?[360,120,45][i]:30);finish(chooseStory(i))},!!a.lock)).join('')+(node.key==='delivery'?mini('去货仓备货',go('stall')):node.key==='ferry'&&!s.plot.returned?note('暂不处理也会自动分期扣款。'):mini('放弃这次机会',()=>{declineStory();finish('这次按自己的计划走。')}));
  };
  panels.paths=()=>{
    const p=storyState();
    return storyLink()+p.queue.filter(a=>a.due>s.t).map(a=>box('<b>'+stamp(a.due)+'</b>'+note('后续 · '+storyPage(a)[0]))).join('')+
      (p.choices.length?'<h3>走过的路</h3>'+p.choices.slice().reverse().map(a=>box('<small>'+stamp(a.t)+' · '+a.title+'</small><b>'+a.choice+'</b>'+note(a.msg))).join(''):note('每次重要选择和它的后续都会记在这里。'));
  };
}
