'use strict';
// Sign locations and street coordinates are percentages of the illustrated map.
const places={
 home:['我的家','house',12,31,22,44],
 pier:['老码头','anchor',30,20,30,35],
 store:['便利店','shop',48,40,49,56],
 market:['港口夜市','lantern',70,27,71,45],
 sea:['海边步道','wave',88,18,86,25],
 station:['旧车站','rail',18,56,29,76],
 books:['青禾书店','learn',69,63,62,83],
 bar:['回声酒馆','music',90,62,86,90]
};
Object.assign(strokes,{
 anchor:'M12 7v14M7 10h10M2 15q10 13 20 0m-20 0v4m20-4v4M15 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 lantern:'M5 4h14M12 1v3M5 10q0-6 7-6t7 6v2q0 6-7 6t-7-6zM7 18h10M12 18v4M9 5v11m6-11v11',
 wave:'M2 8q2 3 5 0t5 0 5 0 5 0M2 13q2 3 5 0t5 0 5 0 5 0M2 18q2 3 5 0t5 0 5 0 5 0',
 rail:'M5 5q0-3 7-3t7 3v10q0 3-3 3H8q-3 0-3-3zM5 11h14M8 14h1m6 0h1M8 18l-3 4m11-4 3 4M12 3v8',
 music:'M9 17V5l12-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l12-3',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
 rain:'M5 15a4 4 0 0 1 1-8 6 6 0 0 1 12 1 4 4 0 0 1 1 7M9 14l-2 5m6-5-3 8m7-8-2 5',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 chat:'M3 5q0-2 3-2h12q3 0 3 3v9q0 2-3 2H9l-6 4zM8 10h.1m4 0h.1m4 0h.1'
});

const street=[[25,46],[34,54],[48,60],[61,55],[72,44],[49,72],[53,76],[62,83]];
const routeIndex={home:0,pier:0,store:2,market:3,sea:4,station:5,books:6,bar:7};
function route(a,b){
 let i=routeIndex[a],j=routeIndex[b],path=[places[a].slice(4)];
 const trunk=k=>k>4?[7,6,5].filter(x=>x<=k).concat(2):k>2?[4,3,2].filter(x=>x<=k):[0,1,2].filter(x=>x>=k);
 const x=trunk(i),y=trunk(j);while(x.length>1&&y.length>1&&x.at(-2)===y.at(-2)){x.pop();y.pop()}
 return path.concat(x.concat(y.reverse().slice(1)).map(k=>street[k]),[places[b].slice(4)])
}
function fare(id){
 if(id===s.city.place)return 0;
 const path=route(s.city.place,id);let dist=0;
 for(let i=1;i<path.length;i++)dist+=Math.hypot(path[i][0]-path[i-1][0],(path[i][1]-path[i-1][1])*.56);
 return 5*Math.ceil(dist/vehicles[closet().ride][2])
}
const sender=id=>id<0?'妈妈':personName(id);
const face=id=>id<0?'<span class="mum">家</span>':portrait(id);
const unread=()=>s.city.messages.filter(m=>!m.read);
const weatherIcon=()=>sky().includes('雨')?'rain':hour()>=6&&hour()<18?'sun':'rest';
const tinyDay=()=>date().month+' 月 '+s.city.day+' 日';
const goThread=id=>()=>{talking=id;s.city.messages.forEach(m=>{if(m.id===id)m.read=true});render();openPanel('chat')};
const statBadge=(id,n)=>'<span>'+icon(id)+'<b>'+n+'</b></span>';
function selfPortrait(){
 const k=stage();return '<span class="selfPic age'+k+'"></span>'
}
let talking=0,travelling=false,scrollCenter=null;
function render(){
 counter=0;callbacks.clear();storyState();initCity();initSectors();setupNeighbors();if(s.city)offer();school();streetMarket();resolveRent();if(s.city)s.shares.forEach((_,i)=>outlook(i));saved=save();
 if(inOpening())return renderOpening();
 const c=s.city,h=hour(),day=h>=6&&h<18,isRain=sky().includes('雨');
 if(c.rail?.away!=null){renderAway($('game'));return}
 places.home[0]=names.home=displaced()?(sheltered()?'借住处':'车站长椅'):'我的家';
 const dateInfo=date(),map=$('game'),messages=unread(),headline=messages.find(m=>m.id>=0)||messages[0];
 const m=c.messages.find(m=>m.id===0&&!m.read&&dayNo()===0&&m.link==='offer')||headline;
 const old=$('panorama');if(!old)scrollCenter=null;else scrollCenter=(old.scrollLeft+old.clientWidth/2)/old.scrollWidth;
 const markers=Object.entries(places).map(([id,[label,glyph,x,y]])=>{
  const deal=c.deals.find(d=>gigs[d.key][0]===id);
  const district=districts.findIndex(d=>d[0]===id);
  if(district>=0&&districtTitle(district))label=districtTitle(district);
  if(s.shop?.team?.sites[district])label+=' ▪ 分店';
  return '<div class="locationPin" style="left:'+x+'%;top:'+y+'%">'+btn(icon(glyph)+label+(deal?'<i class="pulse"></i>':''),()=>travel(id),'landmark'+(id===c.place?' here':'')+(deal?' alive':''),false,label)+'</div>'
 }).join('');
 const hand=(id,text,action,alert=0)=>btn(icon(id)+'<span>'+text+'</span>'+(alert?'<sup>'+alert+'</sup>':''),action,'navAct',false,text);
 const mapInfo=places[c.place],at=mapInfo.slice(4);
 const night=h>=22||h<5;
 const noteCard=m?btn(face(m.id)+'<span><b>'+sender(m.id)+'</b><small>'+m.stamp.split(' ').at(-1)+'</small><p>'+m.body+'</p></span>'+icon('chat'),goThread(m.id),'incoming'):
 btn(icon('pin')+'<span><b>'+mapInfo[0]+'</b><p>'+localLine(c.place)+'</p></span>',()=>travel(c.place),'incoming');
 map.className='city';map.style.setProperty('--jacket','#'+clothes[closet().wear][3].toString(16).padStart(6,'0'));
 map.innerHTML='<div id="panorama"><div id="canvas" class="'+(day?'day':'dusk')+(night?' late':'')+(isRain?' rainy':'')+'"><div class="artwork"></div>'+(isRain?'<div class="rain"></div>':'')+markers+
 '<div id="walker" style="left:'+at[0]+'%;top:'+at[1]+'%">'+btn('<i></i><span></span><em></em>',()=>travel(c.place),'walkerBody',false,'当前位置')+'</div></div></div><div class="edge"></div>'+
 '<div class="topHud">'+btn(selfPortrait()+'<span class="metrics"><strong>'+escapeHTML(s.name)+' <small>'+dateInfo.age+' 岁</small></strong><span class="vitals">'+statBadge('heart',s.hp)+statBadge('bolt',c.energy)+statBadge('mood',s.mood)+'</span></span>',go('bio'),'player',false,'我的人生')+
 btn('<span class="timeText">'+clockText(now())+'</span><span class="calInfo">'+tinyDay()+'<i></i>'+icon(weatherIcon())+sky()+'</span>',go('next'),'gameTime',false,'时间安排')+
 '<div class="bankHud">'+btn(icon('wallet')+'<b>'+money(s.cash)+'</b>',go('wallet'),'walletHud',false,'钱包 '+money(s.cash))+btn(icon('settings'),go('settings'),'gear',false,'游戏设置')+'</div></div>'+
 '<div class="townTag">'+icon('pin')+'晴海镇 <span>/</span> '+mapInfo[0]+'</div>'+
 '<div class="controls">'+noteCard+'<nav>'+hand('map','地点',go('roam'))+hand('phone','手机',go('phone'),messages.length)+hand('social','街坊',go('social'))+hand('book','手记',go('book'),currentStory()?1:0)+hand('house',trouble()?'自救':'回家',trouble()?go('rescue'):()=>travel('home'))+hand('clock','时间',go('next'))+'</nav></div>';
 const port=$('panorama');
 port.scrollLeft=(scrollCenter??Math.max(.20,at[0]/100))*port.scrollWidth-port.clientWidth/2;
 baseId=counter;if(!saved)notify('当前浏览器未允许保存进度。')
}
function travel(id){
 if(s.city?.rail?.away!=null)return openPanel('rail');
 if(travelling)return;
 const c=s.city,cost=fare(id),path=route(c.place,id);
 closePanel();
 const end=()=>{
  travelling=false;c.place=id;elapse(cost);render();
  if(s.ended||s.shop?.team?.issue||s.news?.length||s.pending!==null)resume();else openPanel(id);
 };
 if(!cost){end();return}
 travelling=true;
 const canvas=$('canvas'),port=$('panorama'),marker=$('walker');
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.min(950,180+cost*25);
 const x=places[id][2]/100*port.scrollWidth-port.clientWidth/2;
 port.scrollTo({left:x,behavior:duration?'smooth':'instant'});
 canvas.classList.add('walking');
 marker.animate(path.map(([a,b])=>({left:a+'%',top:b+'%'})),{duration,fill:'forwards',easing:'ease-in-out'}).finished.then(end,end)
}
function localLine(id){
 return {
  home:displaced()?'点自救找临工、借宿或重新租房。':s.home?homes[s.home.id][0]+'，窗外是港湾。':['合租房的窗缝还在漏风。','小单间里晒着刚洗的床单。','从阳台能看到天边的渔火。'][s.city.room],
  station:hour()>=22?'末班车走了，候车室还有人。':'站前广播里传来熟悉的方言。',
  market:hour()>=17?'铁板滋滋作响，空气里全是孜然味。':'夜市傍晚五点开张，摊主们还在备货。',
  pier:hour()<6?'天还没亮，第一艘渔船快回来了。':'起重机的响声里，有人喊着缺人。',
  sea:sky().includes('雨')?'雨点敲着伞面，海水漫上礁石。':'台阶上坐着几个等日落的人。',
  store:'冰柜嗡嗡响，收银台贴着一张招工纸。',
  books:'旧书页里夹着一张没寄出的车票。',
  bar:hour()>=18||hour()<2?'吉他手在试音，今晚的歌单还没定。':'卷帘门紧闭，傍晚六点开场。'
 }[id]
}
function activity(title,desc,m,cost,fn,lock=''){
 return choice(title,desc,m,cost,fn,lock)
}
function shift(title,mins,wage,hp,extra='',lock='',skill=1){
 return activity(title,'现结 '+money(wage)+' · 健康 −'+hp+(extra?' · '+extra:''),mins,0,()=>{
  pay(title,wage);s.totalEarned+=wage;return doAction('work',title+'，拿到 '+money(wage)+'。',-hp,-2,skill)
 },lock||(s.hp<=hp?'先休息':''))
}
function waitFor(h){
 const mins=(h*60-now()%1440+1440)%1440;
 return mini('等到 '+pad(h)+':00 · '+spanText(mins),()=>{elapse(mins,true);finish('时间到了 '+clockText(now()));if(!popup.open)openPanel(s.city.place)})
}
function engage(id){
 return ()=>{talking=id;openPanel('person')}
}
function encounter(id){
 const p=s.city.people[id];
 return btn(face(id)+'<span><b>'+personName(id)+'</b><small>'+locals[id][1]+' · '+(friendById(id)?'熟人':'打个招呼')+'</small></span> '+icon('chat'),engage(id),'option person')
}
function appointment(d){
 const [where,,label,mins]=gigs[d.key];
 if(d.status==='open')return opt(sender(d.id)+'的消息',gigs[d.key][1],'回复',goThread(d.id));
 const accept=mode=>()=>resolveDeal(d,mode);
 return box('<strong>'+sender(d.id)+'在等你</strong>'+note('今天 '+clockText(d.due)+' 前到场'))+
 (d.key==='flowers'?activity('帮忙叫卖','收摊后分 ¥100，以后可以一起卖花。',90,0,accept(0))+activity('送给刚下班的护士','没有收入。旁边有人举起了相机。',90,0,accept(1)):
 activity(label,gigs[d.key][1],mins,0,accept(0)))
}
function locationPage(id){
 const c=s.city,h=hour(),deals=c.deals.filter(d=>gigs[d.key][0]===id);
 const around=locals.map((_,i)=>i).filter(i=>residentAt(i)===id&&!deals.some(d=>d.id===i));
 let content='';
 if(id==='home'&&displaced())return rescuePage();
 if(id==='home'){
  content=mainBtn('睡一觉 · 8 小时',()=>{nap();finish('醒来时，窗外是'+sky()+'。')})+
   (c.radio?activity('听一首老歌','心情 +8',20,0,()=>doAction('music','旋律飘出了窗外。',0,8)):'')+mini('睡到早上 08:00',()=>{nap((1920-now()%1440)%1440||1440);finish('早安，晴海镇。')})+
   opt('屋里转转','添置物品、改善住处。','家居',go('furnish'))+
   '<div class="flex">'+mini('休息调养',go('rest'))+mini('家人',go('family'))+mini('看房',go('house'))+'</div>';
 }else if(id==='store'){
  content=activity('买份热饭','精力 +24，健康 +2。',15,18,()=>{c.energy=clamp(c.energy+24);return doAction('rest','饭盒捂热了冰凉的手。',2,2)})+
  shift('临时理货',180,c.staff?165:108,4,c.staff?'熟人价':'')+
  opt('看看招工纸','全职招聘、加班和日结零工。','工作',go('work'))+mini('买点东西',go('furnish'))
 }else if(id==='pier'){
  content=h>=5&&h<18?shift('码头搬货',300,c.sail?380:295,12)+shift('跟船学手艺',240,104,5,'能力 +3','',3):
   shift('守夜看货',360,235,7)+waitFor(5);
  content+=mini('问问最近的行情',go('town'))
 }else if(id==='market'){
  content=(h>=17||h<1?opt('支个小摊','自己进货、定价，还能拉朋友入伙。','去摆摊',go('stall'))+
    (c.flowerTrade?shift('和小满卖花',120,180,3):'')+shift('帮排档收桌',90,70,2):waitFor(17))+
    mini(s.shop?'照看店铺':'找铺面开店',go('shop'))
 }else if(id==='sea'){
  content=activity('沿着海堤走走','听听路人的故事，恢复健康和心情。',45,0,stroll)+
    opt(c.camera?'用相机拍海鸥':'用手机拍海鸥','抓拍掠过港口的海鸥，给晚报投稿。','取景',go('shoot'))+activity('翻翻退潮的礁石','水面下有什么在闪光。',30,0,()=>{
     const item=pick(['旧怀表','海玻璃','贝壳','瓶中信','空汽水罐']);c.items.push(item);return doAction('star','捡到'+item+'。可以在车站交换。',-1,4)
    },c.items.length>=12?'背包已满':'')
 }else if(id==='station'){
  content=activity('坐慢车去邻市','在城里待半天，看看能碰上什么。',480,48,()=>{
   const n=pick([-80,0,0,240,420]);pay('邻市偶遇',n);return doAction('rail',n<0?'错过末班车，花 ¥80 住了一晚。':n?'赶上展会招临工，赚了 '+money(n)+'。':'坐了整趟车看海，什么都没干。',-3,12,1)
  })+mini('站前旧物摊 · 背包 '+c.items.length+'/12',go('swap'))+mini('看看招聘栏',go('work'));
 }else if(id==='books'){
  content=panels.learn()+mini('翻阅手记',go('book'))
 }else if(id==='bar'){
  content=h>=18||h<2?activity('点一首老歌','把它送给今晚在场的人。',45,28,()=>{connect(7,12);return doAction('music','主唱周雨把副歌留给了你。',0,12)})+
    (c.band?shift('上台驻唱',120,260,4):'')+mini('加入街坊聚会',go('social')):waitFor(18)
 }
 return '<div class="vista" style="--x:'+places[id][2]+'%;--y:'+places[id][3]+'%"><b>'+clockText(now())+'　'+sky()+'</b><p>'+localLine(id)+'</p></div>'+
 (districtOutcome(districts.findIndex(d=>d[0]===id))?groupLink():'')+ (id==='station'?mainBtn('城际列车 · 江临市 / 云岚市',go('rail')):'')+deals.map(appointment).join('')+(s.shop?.team?.sites[districts.findIndex(d=>d[0]===id)]?mini('管理这里的分店',go('team')):'')+content+(around.length?'<h3>此刻在这里</h3>'+around.map(encounter).join(''):'')+mini('去别处',go('roam'))
}

function chatList(){
 const c=s.city;
 return [...new Set(c.messages.map(m=>m.id))].map(id=>{
  const m=c.messages.find(x=>x.id===id),n=unread().filter(x=>x.id===id).length;
  const d=c.deals.find(x=>x.id===id);
  return btn(face(id)+'<span><b>'+sender(id)+'</b><small>'+(n?'● ':'')+(d?(d.status==='promised'?'已约好 ':'可赴约 ')+clockText(d.due):m.stamp)+'</small><p>'+m.body+'</p></span>',goThread(id),'message'+(n?' fresh':''))
 }).join('')
}
function conversation(){
 const c=s.city,id=talking,d=c.deals.find(x=>x.id===id);
 let body='<section class="chatLog">'+c.messages.filter(m=>m.id===id).slice(0,6).reverse().map(m=>'<div class="'+(m.mine?'mine':'theirs')+'">'+(m.mine?'':face(id))+'<div><small>'+m.stamp+'</small><p>'+m.body+'</p></div></div>').join('')+'</section>';
 if(d){
  const dest=gigs[d.key][0],travelTime=fare(dest),place=places[dest][0];
  body+=note(place+' · '+clockText(d.due)+' 前到 · 现在 '+clockText(now())+(travelTime?' · 路上 '+spanText(travelTime):' · 已到'));
  if(d.status==='open')body+='<div class="flex">'+mini('这次不了',()=>{respond(d,false);goThread(id)()})+
    mainBtn('答应赴约',()=>{respond(d,true);goThread(id)()},now()+travelTime>d.due)+'</div>';
  else body+=mainBtn('前往'+place,()=>travel(dest))+mini('取消约定',()=>{d.status='no';expire();remember(id,'临时取消了约定',-3);send(id,'我临时有事，抱歉。','',true);send(id,'没事，谢谢你提前说。');goThread(id)()})
 }else if(id<0)body+=activity('给妈妈打电话','听她讲讲老家最近的变化。',20,0,()=>{
    send(-1,'报个平安，我到晴海了。','',true);send(-1,pick(['天凉，多带一件外套。','隔壁的旧戏院拆了，我留了两张票根。','院子里的桂花开了。']));return doAction('family','听了会儿熟悉的乡音。',0,6)
  })+mini('回家',()=>travel('home'));
 else body+=mini('看看'+sender(id)+'的近况',engage(id));
 return body+(id>=0?repayFavor(id)+neighborChoice(id):'')+mini('所有消息',go('phone'))
}
function personPage(){
 const i=talking,c=s.city,p=c.people[i],f=friendById(i),where=residentAt(i),name=personName(i),met=where===c.place&&where;
 const line=p.away>dayNo()?'已离开晴海，预计 '+(p.away-dayNo())+' 天后回来':where?'现在在'+places[where][0]:'已经休息了';
 let html=outfitInfo(i)+linksOf(i).map(q=>row(sender(otherEnd(q,i)),bondStages[q.stage])).join('')+box(friendCard(f||{id:i,love:0})+note(line)+note('“'+people[i][p.step<2?1:p.step+1]+'”'));
 const bio=biography(i);
 html+=box(row(roleNow(i),p.trust>=20?'信得过你':p.trust<0?'心有芥蒂':'正在熟悉')+
 note('你 · '+(s.job>=0?jobs[s.job][0]:s.shop?'个体店主':'自由谋生')+' · 钱包 '+money(s.cash)))+repayFavor(i)+neighborChoice(i);
 if(c.messages.some(m=>m.id===i))html+=mini('打开对话',goThread(i));
 if(where&&!met)html+=mainBtn('去'+places[where][0]+'找对方 · '+spanText(fare(where)),()=>travel(where));
 if(met){
  html+=activity(f?'听听最近的事':'上前打个招呼',p.trust<0?'试着修补之前的失约。':'也许能聊出新的心事。',45,0,()=>{
   p.met=dayNo();const line=name+'说：“'+(p.trust<0?'下次记得提前告诉我。':people[i][1])+'”';
   remember(i,'在'+places[where][0]+'见面聊天。',f?12:22+impression(i));return doAction('social',line,0,7)
  },p.met===dayNo()?'今天聊过了':'');
 }
 if(f){
  html+=activity('发一条问候','不在同一个地方也能保持联系。',10,0,()=>{
   p.voice=dayNo();remember(i,'收到了你的问候。',5);send(i,'今天怎么样？','',true);send(i,p.trust<0?'下次再聊吧。':p.away>dayNo()?'等回来给你带点特产。':people[i][1]);return doAction('social','发出了一条消息。',0,3)
  },p.voice===dayNo()?'等明天再聊':'');
  if(met)html+=sharedTime(i)+dateOptions(i);
  if(met)html+=activity(i===s.partner?'一起约会':'请对方吃饭','聊到餐馆打烊。',120,128,()=>{p.dinner=dayNo();remember(i,'请我吃了顿热饭。',18+Math.floor(impression(i)/2));return doAction('heart','和'+name+'交换了一个秘密。',3,10)},p.dinner===dayNo()?'今天吃过了':'');
  if(s.partner<0)html+=activity('表白','想和'+name+'一起生活。',30,0,()=>{
   if(Math.random()*100>=f.love+5+impression(i)){remember(i,'暂时只想做朋友。',-8);return doAction('heart','“我们再了解一阵，好吗？”',0,-7)}
   s.partner=i;f.seen=s.t;milestone('heart','和'+name+'开始交往。');return doAction('heart','你们牵着手走了很久。',0,18)
  },committed(i)?'已有伴侣':f.love<60?'需 60 好感':!met?'当面说吧':'');
  if(s.partner===i)html+=mini('家庭与关系',go('family'));
 }
 return html+(bio.events.length?'<h3>一路走来</h3>'+bio.events.map(e=>box('<small>'+e.stamp+'</small>'+note(e.msg))).join(''):'')+(p.history.length?'<h3>对方记得的事</h3>'+p.history.map(note).join(''):'')+mini('街坊通讯录',go('social'))
}
function registerCity(){
 Object.assign(names,{roam:'晴海镇地图',bio:'我的人生',chat:'消息',feed:'朋友圈',person:'街坊',social:'街坊通讯录',swap:'站前旧物摊',furnish:'家居与出行',oldLife:'恢复改版前进度',next:'时间安排',heir:'下一代'});
 Object.assign(strokes,{...Object.fromEntries(Object.entries(places).map(([k,v])=>[k,strokes[v[1]]])),roam:strokes.map,feed:strokes.chat,person:strokes.social,next:strokes.clock});
 Object.entries(places).forEach(([id,[title]])=>{names[id]=title;panels[id]=()=>locationPage(id)});
 panels.shore=()=>locationPage('sea');
 setupPhoto();
 panels.roam=()=>note('点地名前往。移动会花时间，骑车更快。')+'<div class="places">'+Object.entries(places).map(([id,[label,g]])=>btn(icon(g)+'<span>'+label+'<small>'+(fare(id)?spanText(fare(id)):'你在这里')+'</small></span>',()=>travel(id),'mini')).join('')+'</div>';
 panels.bio=()=>{
  const c=s.city;
  return figure()+lookLinks()+'<div class="bio age'+stage()+'"><h3>'+escapeHTML(s.name)+' · '+date().age+' 岁</h3><p>第 '+c.generation+' 代　'+(s.job<0?s.shop?'个体店主':date().age>=60?'退休':'自由职业':jobs[s.job][0])+'</p></div>'+
   note(c.generation>1?'接过上一代留下的积蓄，开始自己的人生。':origins[s.origin]?.[1]||'从熟悉的小城，继续你的生活。')+
   box(row('精力',c.energy)+row('健康',s.hp)+row('心情',s.mood)+row('能力',s.skill)+row('家庭',s.married?'已婚':s.partner<0?'单身':'恋爱中')+row('月底固定收支',amount(forecast())))+
   note('睡觉可以恢复精力。精力用尽后仍能继续行动，但会透支健康。')+mini('家庭与关系',go('family'))+mini('存档管理',go('save'))
 };
 panels.chat=conversation;panels.person=personPage;
 panels.phone=()=>{
  const apps=['work','wallet','business','team','digest','wealth','feed','stock','shop','house','family','town','save'];
  return groupLink()+inboxBar()+mini('旧车站 · 城际列车',go('rail'))+rescueLink()+'<div class="phoneHead">'+clockText(now())+'　'+tinyDay()+' · '+sky()+'</div><div class="apps">'+apps.map(k=>btn(icon(k==='town'?'pin':k)+({work:'职业职校',wallet:'银行',town:'财经新闻',save:'存档'}[k]||names[k]),go(k),'mini')).join('')+'</div>'+mini('继续学习 · '+tracks[school().focus][0]+'系',go('campus'))+lookLinks()+mini('街头摆摊 · 我的货仓',go('stall'))+mini('晴海相册 · '+(s.city.photos?.length||0)+' 张',go('album'))+'<h3>消息</h3>'+chatList()+storyLink()
 };
 names.neighbors='街坊人生';panels.neighbors=neighborhood;
 panels.feed=()=>mini('街坊关系',go('circles'))+mainBtn('街坊人生 · 看看大家过得怎样',go('neighbors'))+(s.city.posts.map(p=>box('<div class="friend">'+face(p.id)+'<b>'+sender(p.id)+'</b><small>'+p.stamp+'</small></div><p>'+p.msg+'</p>'+
   mini(p.liked?'已点赞':'点赞',()=>{p.liked=true;connect(p.id,2);render();openPanel('feed')},p.liked))).join('')||note('还没有人发动态。'))+mini('回到手机',go('phone'));
 panels.social=()=>mainBtn('街坊关系 · 婚礼与和解',go('circles'))+mainBtn('街坊人生',go('neighbors'))+mini('朋友圈',go('feed'))+activity('去街坊聚会','结识一个新朋友。',90,60,()=>{befriend();stats(0,5);return s.log.at(-1).msg},s.contacts.length===locals.length?'都认识了':'')+
  s.contacts.map(p=>btn(friendCard(p),engage(p.id),'option')).join('')+'<h3>附近的人</h3>'+locals.map((_,i)=>i).filter(i=>!friendById(i)&&residentAt(i)).map(encounter).join('');
 panels.furnish=()=>{
  const c=s.city;
  return note('可用 '+money(s.cash))+[['bike','二手单车',360,'缩短穿行小镇的时间'],['desk','折叠书桌',240,'自习和上课节约一小时'],['radio','旧收音机',68,'在家听歌恢复心情']].map(([k,label,n,line])=>activity(label,line,30,n,()=>{
   c[k]=true;if(k==="bike"){const l=closet();if(!l.owned[1].includes(1))l.owned[1].push(1);l.ride=1}return doAction('house','添置了'+label+'。',0,5)
  },c[k]?'已拥有':'')).join('')+
   (!s.home&&c.room<2?activity(c.room?'搬到海景房':'租下独立单间','搬家费另计。以后月租 '+money(c.room?2300:1450)+'，睡眠恢复更好。',180,300,()=>{c.room++;return doAction('house','新住处有一扇向海的窗。',0,12)}):'')+
   (c.room&&!s.home?activity('搬回合租房','月租恢复 ¥900。',120,0,()=>{c.room=0;return doAction('house','收拾行李，搬回老街。',0,-3)}):'')
 };
 panels.swap=()=>s.city.items.length?s.city.items.map((item,i)=>{
  const price={'海玻璃':12,'旧怀表':65,'贝壳':4,'瓶中信':10,'空汽水罐':1}[item];
  return activity('卖掉'+item,'摊主出价 '+money(price),10,0,()=>{s.city.items.splice(i,1);pay('卖掉'+item,price);return doAction('wallet','换到 '+money(price)+'。',0,1)})
 }).join(''):note('背包是空的，海边退潮时常常能捡到小东西。')+mini('去海边',()=>travel('sea'));
 panels.next=()=>{
  const c=s.city,until=(monthDays()-c.day+1)*1440-now()%1440;
  const skip=(mins,label)=>mainBtn(label,()=>{const prev=s.cash;elapse(mins,true);finish(tinyDay()+' '+clockText(now())+' · 钱包 '+signed(s.cash-prev))});
  return routineButtons()+rescueLink()+box(row(stamp(s.t)+c.day+'日',clockText(now()))+row('月末固定收支',amount(forecast())))+
   c.deals.map(d=>opt((d.status==='open'?'还没答复 · ':'已答应 · ')+sender(d.id),gigs[d.key][2],clockText(d.due),goThread(d.id))).join('')+
   note('时间跳过后，约定可能会错过。月末自动结算工资、房租和生活费，遇到重大事件会暂停。')+
   '<div class="flex">'+skip(60,'等 1 小时')+skip(180,'等 3 小时')+'</div>'+skip((1920-now()%1440)%1440||1440,'等到早上 08:00')+skip(until,'进入下月')+
   '<div class="flex">'+[3,12].map(n=>{let end=until;for(let i=1;i<n;i++){const d=date(s.t+i);end+=new Date(d.year,d.month,0).getDate()*1440}return skip(end,'快进 '+n+' 个月')}).join('')+'</div>'
 };
 const savePage=panels.save;
 panels.save=()=>savePage()+(load('.parent')?mini('查看上一代回顾',()=>{if(save('.child')){s=load('.parent');finish()}}):'');
 const settings=panels.settings,book=panels.book,end=panels.end;
 panels.settings=()=>mini(sound?'关闭音效':'开启音效',()=>{sound=!sound;try{localStorage.setItem(slot+'.audio',sound?'1':'0')}catch{}openPanel('settings')})+settings();
 panels.oldLife=()=>note('将自动进度恢复到改版之前，继续使用街景地图。')+mainBtn('确认恢复',()=>{s=load('.beforeCity')||s;finish('已恢复')});
 panels.book=()=>mini('街头摆摊 · 我的货仓',go('stall'))+mini('晴海相册',go('album'))+storyLink()+book();
 panels.end=()=> (load('.child')?mini('回到子代进度',()=>{s=load('.child');finish()}):'')+(s.city&&s.kids.some(t=>childAge(t)>=18)?mainBtn('接续下一代',go('heir')):'')+end();
 panels.heir=()=>note('从孩子 18 岁时重新出发，平分正净资产作为起步金。原人生会单独存档。')+'<input id="kidName" maxlength="5" placeholder="孩子的名字" value="林夏">'+mainBtn('开始下一代',()=>{if(!save('.parent'))return notify('保存上一代失败');if(nextGeneration($('kidName').value.trim()||'林夏'))finish('新的人生开始了。')});
}


function setupPhoto(){
 Object.assign(names,{album:'晴海相册',shoot:'港口取景',print:'照片冲印'});
 strokes.shoot=strokes.print=strokes.album='M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0';
 const frame=f=>'<div class="photo '+(f.day?'light ':'')+(f.live?'live':'')+'" style="--focus:'+f.focus+'%;--bird:'+f.x+'%;--speed:'+f.speed+'s;--aim:'+f.aim+'%">'+
 '<svg class="gull" viewBox="0 0 74 32" aria-hidden="true"><path fill="#fff9eb" stroke="#17283c" stroke-width="1.1" d="M1 3Q25 4 38 19Q54 1 73 3L55 11L43 23L48 26L41 26L37 30L29 27L32 23L16 10Z"/><path d="M1 3L13 8L18 6ZM73 3L57 6L61 8Z" fill="#162432"/></svg>'+
 (f.live?'<i></i><b>+ </b>':'<span>'+f.stamp+'　'+f.weather+'</span>')+'</div>';
 const shot=f=>frame(f)+row(f.rank,amount(f.fee));
 panels.shoot=()=>{
  const c=s.city;
  const f={day:hour()>=6&&hour()<18,weather:sky(),live:true,focus:pick([16,38,62,85]),aim:pick([32,45,58,70]),speed:c.camera?3.4:2.45,x:5,stamp:stamp(s.t)+c.day+'日 '+clockText(now())};
  return frame(f)+note('等海鸥飞进金色方框，再按快门。越靠近中心，稿费越高。每次取景花费 30 分钟。')+
  mainBtn('按下快门',()=>{
   const a=popup.querySelector('.photo').getBoundingClientRect(),b=popup.querySelector('.gull').getBoundingClientRect();
   f.live=false;f.x=100*(b.left+b.width/2-a.left)/a.width;
   const diff=Math.abs(f.x-f.aim);
   f.rank=diff<=5?'头版照片':diff<=13?'晚报采用':'错过焦点';
   f.fee=diff<=13?(diff<=5?140:54)+(c.camera?60:0)+Math.floor(s.skill*.6):0;
   if(c.lastPhoto===dayNo()&&f.fee){f.rank='今日已投稿';f.fee=0}
   if(f.fee){pay('晚报稿费',f.fee);s.totalEarned+=f.fee;c.lastPhoto=dayNo()}
   (c.photos??=[]).unshift(f);c.photos.length=Math.min(18,c.photos.length);
   stats(0,f.fee?6:1,f.fee?1:0);log('book','在海边拍下海鸥。'+f.rank+'。','album');
   elapse(30);finish();if(!popup.open)openPanel('print')
  })+note((c.camera?'专业相机 · 追焦更稳，稿费增加。':'手机拍摄 · 每天可获一次稿费。')+(c.lastPhoto===dayNo()?'今天已领稿费，仍可拍摄。':''))
 };
 panels.print=()=>shot(s.city.photos[0])+mainBtn('再拍一张',go('shoot'))+mini('翻开相册',go('album'));
 panels.album=()=>note('最近 18 张照片 · 点击海边步道可以拍摄。')+mini('去海边',()=>travel('sea'))+(s.city.photos||[]).map(shot).join('')
}

