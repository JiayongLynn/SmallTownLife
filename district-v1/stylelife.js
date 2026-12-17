'use strict';
const clothes=[
 ['橘色连帽衫',0,'休闲',0xe38835,0x243247],
 ['海盐白衬衫',99,'简约',0xf6f2df,0x465975],
 ['松柏工装夹克',189,'实用',0x4a6956,0x3a3534],
 ['晴海校队服',239,'运动',0x275795,0x142840],
 ['珊瑚针织衫',269,'文艺',0xc76261,0xf0d9ad],
 ['街舞棒球服',328,'潮流',0x7b243a,0x272732],
 ['雾蓝牛仔装',399,'休闲',0x547fa4,0x283a5c],
 ['码头防风衣',480,'实用',0xd9a13a,0x242f39],
 ['薄荷跑步服',580,'运动',0x259985,0x1e3248],
 ['烟灰马甲',680,'简约',0x616570,0x30303a],
 ['咖色长风衣',980,'文艺',0xa2714b,0x342c2b],
 ['机车皮夹克',1280,'潮流',0x262331,0x121925],
 ['海军蓝西装',1680,'正式',0x253657,0x202d47],
 ['象牙白礼服',2980,'正式',0xf5e6cd,0x363139],
 ['墨绿羊毛大衣',3800,'文艺',0x174c45,0x202731],
 ['黑金晚宴装',5800,'正式',0x191a24,0x171824],
 ['浅沙旅行套装',850,'休闲',0xe0be91,0x715443],
 ['紫夜演出服',2200,'潮流',0x704598,0x271f37]
];
const vehicles=[
 ['步行',0,15,'散步',0],['二手单车',360,35,'骑行',0x469993],['城市通勤车',980,39,'骑行',0xf7b14e],['公路单车',3200,44,'骑行',0xe44a48],
 ['小电驴',2600,49,'电动',0x81d7c1],['长续航电摩',6200,55,'电动',0x3455a8],
 ['二手小轿车',18800,63,'汽车',0xb5c4d6],['海湾电动轿车',69800,78,'汽车',0x266487],['家庭旅行车',128000,82,'汽车',0xe8dfcb],['烈焰跑车',328000,99,'汽车',0xc92731]
];
const tastes=[
 ['文艺','骑行',4,0x452828],['简约','散步',11,0x201f2a],['潮流','骑行',17,0x67363b],
 ['实用','电动',2,0x222027],['正式','汽车',12,0x36221b],['文艺','散步',10,0x221e29],
 ['休闲','电动',16,0x6a4027],['潮流','汽车',5,0x3c244d],['运动','汽车',9,0x181725]
];
function closet(){
 const c=s.city;
 return c.look??={owned:[[0],c.bike?[0,1]:[0]],wear:0,ride:c.bike?1:0};
}
function impression(i){
 const l=closet(),[a,b]=tastes[i];
 return (biography(i).feeling||0)+(clothes[l.wear][2]===a?6:0)+(vehicles[l.ride][3]===b?4:0);
}
let fitting=0,showCar=false;
function browse(car=false){
 showCar=car;fitting=closet()[car?'ride':'wear'];openPanel('attire');
}
function figure(i=-1,outfit=closet().wear,ride=0){
 return '<div class="lookStage" data-person="'+i+'" data-wear="'+outfit+'" data-ride="'+ride+'"><small>左右拖动旋转</small></div>';
}
function lookLinks(){
 return '<div class="flex">'+mini('服装店 · 衣柜',()=>browse())+mini('车行 · 车库',()=>browse(true))+'</div>';
}
function outfitInfo(i){
 const [a,b]=tastes[i];
 const l=closet(),comment=clothes[l.wear][2]===a?'“这身'+clothes[l.wear][0]+'很衬你。”':vehicles[l.ride][3]===b?(b==='散步'?'“一起走走吧，不赶时间。”':'“你也喜欢'+vehicles[l.ride][0]+'啊！”'):'';
 return figure(i,tastes[i][2])+box(row('见面印象',deltaTextDate(impression(i))+' · 相处 '+deltaTextDate(biography(i).feeling||0))+note(comment)+note('喜欢'+a+'穿搭和'+b+'。印象能提升初次见面、约会、合作与表白的机会。'));
}
function registerLooks(){
 names.attire='晴海百货';
 panels.attire=()=>{
  const l=closet(),list=showCar?vehicles:clothes,key=showCar?'ride':'wear';
  const [name,price]=list[fitting],owned=l.owned[+showCar],have=owned.includes(fitting),active=l[key]===fitting;
  const fans=locals.filter((_,j)=>tastes[j][+showCar]===list[fitting][showCar?3:2]).map(x=>x[0]);
  return lookLinks()+figure(-1,showCar?l.wear:fitting,showCar?fitting:0)+
   row('<b>'+name+'</b>','钱包 '+money(s.cash))+
   note((showCar?list[fitting][3]+' · 移动速度约为步行的 '+(list[fitting][2]/15).toFixed(1)+' 倍，路程按 5 分钟取整。':list[fitting][2]+'风格。')+'偏爱这一类的街坊 · '+(fans.join('、')||'各有所好'))+
   mainBtn(active?'使用中':have?'换上':(s.cash<price?'还差 '+money(price-s.cash):'购买并换上 · '+money(price)),()=>{
    if(!have){
     if(s.cash<price)return;
     pay('购入'+name,-price);owned.push(fitting);
    }
    l[key]=fitting;if(showCar&&fitting===1)s.city.bike=true;
    log('wallet','换上了'+name+'。','bio');render();openPanel('attire');
   },active||(!have&&s.cash<price))+
   '<div class="lookList">'+list.map(([title,cost],j)=>btn('<i style="background:#'+(list[j][showCar?4:3]||0x887766).toString(16).padStart(6,'0')+'"></i><span>'+title+'<small>'+(j===l[key]?'使用中':owned.includes(j)?'已拥有':money(cost))+'</small></span>',()=>{fitting=j;openPanel('attire')},'mini'+(j===fitting?' tryOn':''))).join('')+'</div>';
 };
}
const simpleDates=[
 ['把残花做成书签','那晚没卖完的花，终于能多留一阵了。','书签干了。给你留的那片像一颗心。',2],
 ['一起看照片','照片拍糊也别删。你按下去的那一秒，跟别人看到的不一样。','你拍的那只海鸥，我裁掉一半天空，突然就有意思了。',3],
 ['互画一张速写','我把你画得太严肃了，来，再笑一下。','昨晚那张速写，我偷偷画进绘本里了。',3],
 ['交换家里的菜谱','外公的秘诀其实是关火以后再等两分钟。','照着你说的做了，今天客人连汤都喝光了。',0],
 ['画理想中的小屋','窗台留宽一点吧，能坐两个人。','图纸改过了。窗台下面多了个藏书的小柜子。',1],
 ['交换一本旧书','翻到哪一页，就把那一页的第一句话念出来。','你夹在书里的车票，是第一次来晴海那天的吗？',5],
 ['试调海盐咖啡','太咸了吧？你怎么还一口喝完了。','今天只放了一半盐。下次来喝不收钱。',0],
 ['给新歌填一句词','你说的那句「等潮退了再走」，我想拿来当副歌。','昨晚唱到那句，有人跟着哼了。',5],
 ['一起看批发价目表','你看，便宜的这箱，算上运费反而贵了。','今早我没接那箱货。还好昨天和你算了一遍。',2]
];
function sharedTime(i){
 const p=s.city.people[i],b=biography(i),[title,line,reply,skill]=simpleDates[i],bonus=Math.floor(impression(i)/2);
 const camera=i===1&&s.city.photos?.length;
 return activity(camera?'请沈屿点评刚拍的照片':title,'不用花钱 · 好感 +'+(9+bonus)+' · '+tracks[skill][1]+'经验 +1',60,0,()=>{
  p.outing=dayNo();remember(i,title,9+bonus);gainField(skill);
  const words=camera&&s.city.photos[0].rank!=='错过焦点'?'光线抓得好。下回咱俩一起去等日出。':line;
  b.reply={day:dayNo()+1,text:i===1&&!camera?'下次带上你的照片，咱们一起挑一张。':reply};
  memory(i,title+' · '+words);send(i,words);return doAction('heart',personName(i)+'说：“'+words+'”',0,7);
 },p.outing===dayNo()?'今天一起玩过了':'');
}
const datesOut=[
 ['街边分吃一碗面',12,'热闹','摊主多给了一颗蛋，你们一人一半。','这里太挤了，你说什么我都听不清。'],
 ['堤坝骑车吹风',18,'户外','租来的两辆车一路叮当响，谁也没急着回家。','风太大了，回去还得洗一遍头。'],
 ['书店喝手冲',32,'安静','聊到店主来收杯子，才发现咖啡早就凉了。','坐得我快睡着了，下次出去走走吧。'],
 ['老影院看双人场',58,'电影','散场后你们还在争论最后那个镜头。','一坐两小时，连句话也没说上。']
];
const dateTypes=[[1,3],[3,0],[2,1],[0,2],[3,0],[2,0],[1,2],[0,3],[0,1]];
const dateLines=[
 ['下次在车筐里放一束花吧。一路骑，一路掉花瓣。','散场都这么晚了，明早四点我还得去挑花。'],
 ['你留意到没？最后一幕跟开头用的是同一个机位。','这里太挤了，连你刚才说了什么都听不清。'],
 ['窗边的人影真好看。别动，我给你画一张。','风把我的速写纸吹进沟里了，下次还是找个室内的地方吧。'],
 ['这汤底我尝出来了，放了晒干的小虾。','这杯喝完了还得回去站一晚上，我倒想先吃点东西。'],
 ['那座桥我小时候走过，电影里竟然还没拆。','我刚从工地出来，能不能找个耳朵清净的地方？'],
 ['你翻书，我看你翻书。一个下午怎么这么快。','邻桌一直在放短视频，我一行字都没读进去。'],
 ['骑到坡顶那阵风，闻起来有点像晒过的咖啡豆。','我今天已经做了八十杯手冲了……'],
 ['老板敲锅的节拍真好听，我录了几秒。','这片子我巡演路上看过三遍。其实我更想听你说说话。'],
 ['发现没有？这家摊用的是我送来的那批面粉。','今天在码头搬了一天货，腿真蹬不动了。']
];
function dateOptions(i){
 const b=biography(i),[like,dislike]=dateTypes[i];
 return '<h3>一起出去 · '+sky()+'</h3>'+note('偏爱'+datesOut[like][2]+'。天气不合适、踩到雷点或短期重复安排都可能扣分。')+
 datesOut.map(([title,cost,tag,yes],k)=>{
  const repeat=b.lastDate===k&&dayNo()-b.dateDay<7;
  const wet=k===1&&sky().includes('雨');
  const known=(b.dislikes||[]).includes(k);
  return activity(title,tag+' · '+(known?'上次说不喜欢':repeat?'最近去过':wet?'正在下雨':like===k?'对方喜欢':'试试新地方'),k===3?120:60,cost,()=>{
   const bad=repeat||wet||dislike===k;
   const delta=bad?-6:like===k?12:5;
   const words=repeat?'这周又来这儿？你是不是根本没想过我想去哪？':wet?'下这么大雨，还得骑车回去……':dislike===k?dateLines[i][1]:like===k?dateLines[i][0]:yes;
   if(dislike===k&&!known)(b.dislikes??=[]).push(k);
   b.lastDate=k;b.dateDay=dayNo();
   const prior=b.feeling||0;
   b.feeling=clamp(prior+(bad?-4:like===k?3:1),-10,10);
   const msg=words+' 好感 '+deltaTextDate(delta)+'，印象 '+deltaTextDate(b.feeling-prior)+'。';
   remember(i,title+' · '+words,delta);memory(i,msg);send(i,words);
   return doAction('heart',msg,0,bad?-3:5);
  },b.dateDay===dayNo()?'今天已约过':'');
 }).join('');
}
function deltaTextDate(n){return (n>0?'+':'')+n}
