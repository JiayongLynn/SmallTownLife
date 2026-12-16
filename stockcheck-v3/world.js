'use strict';
const escapeHTML=str=>String(str).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Simulation time is in game minutes. Month-end still uses the financial engine.
const origins=[
 ['小镇来信','你从县城来投奔表姐，她临时去了外地，只留下一把旧房钥匙。',120,5],
 ['修车铺长大','家里供不起第二年学费。你带着一套工具来港口找师傅。',76,10],
 ['离家那晚','你把奖学金装进书包。离开前，你爸说三个月内别回来。',420,3]
];
const people=[
 ['花店','把夜市的空摊位租下来，哪怕只卖一晚。','我得回家帮我妈照看花圃了。','花摊终于有了第一笔团购。','攒够钱盘下了街角那间花店。'],
 ['照相馆','把最后一卷胶片留给这座城。','接了趟外地跟拍，暂时不回来了。','港口那组照片上了晚报。','在车站旁开了个人影展。'],
 ['印刷厂','画一本没有字的晴海镇。','要去省城学版画了。','第一批明信片卖光了。','绘本在书店上架了。'],
 ['排档','试试我外公留下的鱼汤配方。','店里停业，先去外地帮厨。','鱼汤被街坊评为老街第一。','总算当上了主厨。'],
 ['设计院','把旧站台改成露天剧场。','工地调去了外地。','改造方案入选了。','旧站台剧场开幕了。'],
 ['书店','开一个深夜读书会。','书店盘出去了，去外地进修一阵。','来了七个陌生人读诗。','书店决定通宵营业。'],
 ['咖啡馆','试一杯加海盐的冰咖啡。','家里有事，得离开一阵。','海盐配方被列进菜单了。','拿到了自己的咖啡师执照。'],
 ['乐队','录一首没有伴奏的歌。','我要跟乐队去巡演了。','有人在车站哼起了我的歌。','今晚第一次开个人专场。']
];
const spots=['market','sea','books','market','station','books','store','bar'];
const personName=i=>locals[i][0];
const pad=n=>String(n).padStart(2,'0');
const clockText=m=>pad(Math.floor(m%1440/60))+':'+pad(m%60);
const spanText=m=>m>=1440?m/1440+' 天':m>=60&&!(m%60)?m/60+' 小时':m+' 分钟';
function monthDays(){let d=date();return new Date(d.year,d.month,0).getDate()}
const now=()=>s.city.time;
const dayNo=()=>Math.floor(now()/1440);
const hour=()=>Math.floor(now()%1440/60);
function newCity(name='林一',origin=Math.floor(Math.random()*origins.length)){
 const v=freeLife(name);v.origin=origin;v.arrival=false;
 v.cash=v.low=v.peak=v.ledger[0].n=origins[origin][2];v.skill=origins[origin][3];
 v.log=[{i:'book',t:0,msg:origins[origin][1]},{t:0,i:'wallet',msg:'抵达晴海镇，口袋里有 '+money(v.cash)+'。月底房租和生活费共 ¥1,800。',go:'wallet'}];
 return v;
}
function initCity(){
 if(s.city||inOpening())return;
 const first=s.origin!=null||s.arrival;
 const day=first?1:s.rent&&s.t===0?4:1+Math.floor((1-s.ap/MAX_AP)*(monthDays()-1));
 s.arrival=false;
 s.city={day,time:18*60+30,place:'station',energy:86,bike:false,desk:false,radio:false,room:0,generation:1,
  messages:[],posts:[],deals:[],items:[],seed:Math.floor(Math.random()*100),nextInvite:2,
  people:locals.map((_,i)=>({step:0,away:0,met:-1,trust:0,voice:-1,earn:0,history:[],next:3+i*3+Math.floor(Math.random()*3)}))};
 s.ap=MAX_AP;
 invite(0,'flowers',21*60+30);
 invite(3,'shift',20*60+30);
 if(!first)return;
 send(-1,'到了吗？钥匙压在窗台上。别为了省钱又睡在车站。','home');
}
function sky(){return ['小雨','晴朗','海风','多云','阵雨','放晴'][dayNo()===0?0:(s.city.seed+dayNo()*5+Math.floor(dayNo()/3))%6]}
function send(id,body,link='',mine=false){
 const c=s.city;
 c.messages.unshift({id,body,link,mine,read:mine,time:now(),stamp:date().month+'月'+c.day+'日 '+clockText(now())});
 if(c.messages.length>100)c.messages.length=100;
}
function post(id,msg){
 const c=s.city;c.posts.unshift({id,msg,stamp:stamp(s.t)+c.day+'日',time:now()});c.posts.length=Math.min(45,c.posts.length)
}
const gigs={
 flowers:['market','我在夜市被雨困住了。能来帮我卖完这最后一桶花吗？','卖掉最后一桶花',90],
 shift:['store','收银员没来。今晚能替我顶班吗？四小时，240 块现结。','顶一晚收银',240],
 lens:['sea','上次送花的照片洗出来了。来堤坝看看吗？','看看那张照片',60],
 set:['bar','驻唱临时跑了。上来帮我唱个和声？','上台合唱',90],
 meal:['market','我有个新菜，来夜市帮忙试试味？','尝一碗鱼汤',60],
 read:['books','今晚有场交换旧书的聚会，给你留了位。','交换一本旧书',90],
 ride:['station','我要走了。车开之前能见你最后一面吗？','去站台道别',45],
 ferry:['pier','船上少一个人，你肯来我就替你留个位置。','替班上船',180],
 walk:['sea','今天风不大，去堤坝吹会儿风？','听听海浪',60]
};
function invite(id,key,due){
 const d={id,key,due,status:'open',at:now()};
 s.city.deals.push(d);send(id,gigs[key][1],'offer');return d
}
function remember(id,line,delta){
 const p=s.city.people[id];p.trust+=delta;p.history.unshift(line);p.history=p.history.slice(0,5);
 if(delta>0||friendById(id))connect(id,delta);
}
function respond(d,yes){
 if(!s.city.deals.includes(d)||d.status!=='open')return;
 d.status=yes?'promised':'no';
 send(d.id,yes?'好，我过去。':'今天不行，别等我了。','',true);
 send(d.id,yes?'那就说好了。我在'+places[gigs[d.key][0]][0]+'等你。':'好，那我另想办法。');
 if(!yes)s.city.deals=s.city.deals.filter(a=>a!==d);
 if(!yes&&d.key==='flowers')post(0,'最后一桶花送给了环卫工。收摊了。');
}
function resolveDeal(d,mode){
 if(d.status!=='promised'||now()>d.due||s.city.place!==gigs[d.key][0])return;
 const c=s.city, id=d.id, p=c.people[id];
 d.status='done';let msg='',cash=0;
 switch(d.key){
 case 'flowers':
   if(mode===0){cash=100;msg='你吆喝到嗓子沙哑，分到了第一笔卖花钱。';c.flowerTrade=true}
   else{msg='你们把花送给了晚班护士。一个摄影师拍下了她们的笑脸。';c.lensDay=dayNo()+1;connect(1,16)}
   break;
 case 'shift':cash=240;c.staff=true;msg='你替陈树顶到打烊。他把后厨的备用钥匙交给了你。';break;
 case 'lens':c.camera=true;msg='照片背后写着你的名字。沈屿借你一部相机，约你一起接单。';break;
 case 'ride':p.away=dayNo()+14;msg='车门合上前，你们交换了地址。两周后还会再见。';break;
 case 'set':cash=150;c.band=true;msg='唱跑了两个调，台下却有人跟着合唱。周雨给你留了驻唱的位置。';break;
 case 'read':case 'walk':case 'meal':msg=personName(id)+'低声说：“'+people[id][1]+'”';p.next=Math.min(p.next,dayNo()+1);break;
 case 'ferry':cash=320;msg='雾里忙了三个小时，船长记住了你。';c.sail=true;break;
 }
 if(cash){pay(gigs[d.key][2],cash);s.totalEarned+=cash}
 remember(id,msg,mode===1?32:22);p.met=dayNo();stats(0,9,2);
 post(id,({flowers:mode===0?'今晚有个好帮手，一桶花卖光了！':'第一次发现，送花给晚班护士比卖花还开心。',shift:'总算有人帮我顶了一班。后厨钥匙就交给你了。',lens:'照片洗出来了，旧相机也找到了新主人。',ride:'有人来送站，真好。',set:'今晚的和声真好听。',ferry:'大雾，平安靠岸。'})[d.key]||'今天有人愿意听我的梦想。');log('social',msg,'feed');send(id,'今天谢谢你。'+(cash?'你的那份 '+money(cash)+' 已转。':'回去路上小心。'));
 return msg
}
function expire(){
 const c=s.city;
 for(const d of c.deals){
  if(d.due>=now())continue;
  const original=c.messages.find(m=>m.link==='offer'&&m.time===d.at&&m.id===d.id);if(original)original.read=true;
  if(d.status==='promised'){
   d.status='missed';const msg='你答应了要来。等了这么久，还是没见你。';
   remember(d.id,'失约 · '+gigs[d.key][2],-14);send(d.id,msg);log('social',personName(d.id)+'等了你一晚。','phone');stats(0,-4);
  }else if(d.status==='open'){
   d.status='gone';post(d.id,d.key==='flowers'?'雨没停。余下的花送给了末班车的乘客。':d.key==='shift'?'自己顶了个通宵，明天不接活了。':'临时改了计划，一个人也挺好。')
  }
 }
 c.deals=c.deals.filter(d=>['open','promised'].includes(d.status));
}
function residentAt(id){
 const p=s.city.people[id];if(p.away>dayNo())return null;
 if(hour()<6)return id===7?'bar':null;
 if(hour()<10)return ['sea','pier','station'][(id+dayNo())%3];
 if(hour()<18)return spots[id];
 return ['market','sea','books','store','pier','station','bar','bar'][(id+dayNo())%8]
}
function daily(){
 const c=s.city,day=dayNo();
 if(c.lensDay===day)invite(1,'lens',day*1440+21*60);
 c.people.forEach((p,i)=>{
  if(p.away===day){post(i,'回到晴海了。还是这儿的海风好闻。');if(friendById(i))send(i,'下车了，什么时候见一面？')}
  if(day<p.next||p.away>day)return;
  p.next=day+14+Math.floor(Math.random()*29);
  if(Math.random()<.24&&s.partner!==i&&!c.deals.some(d=>d.id===i)){
   post(i,people[i][2]);if(friendById(i))invite(i,'ride',day*1440+20*60);p.away=day+28;
  }else{
   const ok=s.market!==2||Math.random()<.4||p.trust>=25;
   p.earn+=ok?500:-200;p.step=clamp(p.step+(ok?1:-1),0,3);
   post(i,!ok?'最近生意不好。又得重新找活了。':p.step===1?people[i][1]:p.step===2?people[i][3]:p.step===3&&p.earn>=2000?'给自己放一天假，明天继续。':people[i][4])
  }
 });
 if(day>=c.nextInvite&&c.deals.length<2){
  c.nextInvite=day+2+Math.floor(Math.random()*4);
  let ids=locals.map((_,i)=>i).filter(i=>c.people[i].away<=day&&c.people[i].trust>=0&&!c.deals.some(d=>d.id===i));
  if(ids.length){
   const id=pick(ids),key=['walk','ferry','read','meal','ferry','read','walk','set'][id];
   invite(id,key,day*1440+(19+id%4)*60)
  }
 }
}
function elapse(minutes,rest=false){
 const c=s.city;
 if(!minutes||s.ended)return;
 if(!rest){
  const drain=Math.ceil(minutes/22);
  if(drain>c.energy)stats(-Math.ceil((drain-c.energy)/3),-3);
  c.energy=clamp(c.energy-drain);
 }
 checkEnd();
 while(minutes>0&&!s.ended){
  const n=Math.min(minutes,1440-now()%1440);
  c.time+=n;minutes-=n;expire();
  if(now()%1440===0){
   if(c.day===monthDays()){
    const stop=nextMonth();c.day=1;c.energy=90;
    const story=tickStory();
    if(!s.ended)daily();
    if(stop||story||s.ended||s.pending!==null)break;
   }else{c.day++;daily()}
   if(c.lensDay===dayNo()&&minutes>=20*60)break;
  }
 }
}
function nap(minutes=480){
 const c=s.city;c.place='home';c.energy=clamp(c.energy+Math.floor(minutes/6)+(c.room?10:0));
 stats(8+c.room*2,4+c.room*2);elapse(minutes,true);log('rest','在家睡了一觉。','home');
}
function nextGeneration(name){
 const adults=s.kids.filter(t=>childAge(t)>=18);
 if(!s.ended||!adults.length)return false;
 const gift=Math.floor(Math.max(0,net())/s.kids.length),gen=s.city.generation+1;
 const year=date().year,prev=s.name;
 s=newCity(name,0);s.era=year-2026;s.cash=s.peak=s.low=gift+120;s.ledger[0].n=s.cash;
 s.log=[{t:0,i:'family',msg:'成年那年，接过'+escapeHTML(prev)+'留下的 '+money(gift)+'。'}];initCity();s.city.generation=gen;return true
}
