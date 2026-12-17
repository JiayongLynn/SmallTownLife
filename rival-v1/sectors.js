'use strict';
// 原有十二个下标、消息编号和行业保留，旧档可直接扩容。
const industries=[
 ['能源','青石储能 日升光伏','制造','汽车','电网储能招标','电池厂追加排产','并网验收延期'],
 ['消费','邻里超市 北街商贸','餐饮','航运','商圈试行免税周','商场加开夜场','购物补贴取消'],
 ['科技','远山算力 霁光半导体','制造','智能','晶圆厂申请扩产','新产线交付','设备迟迟未到'],
 ['航运','江临物流 快帆冷链','能源','制造','新码头即将开港','周转速度翻倍','航道淤积'],
 ['文旅','山泉酒店 向海旅行','餐饮','传媒','跨城高铁计划加班','游客包下整栋酒店','线路检修'],
 ['医药','安泰器械 星泉制药','保险','制造','医疗设备集中采购','医院更新设备','预算冻结'],
 ['地产','锦城置业 万里开发 江湾公寓 青松物业','银行','制造','旧城改造征集方案','住宅开工回暖','土地连续流拍'],
 ['银行','晴海银行 云岚商行 东岸信贷 恒丰金控','地产','消费','小微企业贷款放宽','信贷需求回升','坏账攀升'],
 ['保险','仁和人寿 远帆财险 瑞安养老 恒信再保','银行','医药','长期护理险试点','企业集中投保','赔付超预期'],
 ['汽车','驰星汽车 越岭电驱 极昼出行 南浦汽配','能源','科技','车展预售启动','新车订单爆满','召回通知发布'],
 ['智能','灵犀模型 星图视觉 百川机器人 云舟智驾','科技','汽车','无人仓测试','连锁商超签约','识别事故频发'],
 ['餐饮','小满面馆 围炉火锅 春风茶饮 鲜食厨房','农业','消费','夜宵街计划扩容','翻台率上升','摊租大涨'],
 ['传媒','银幕影业 蓝鲸直播 星火游戏 松林出版','文旅','智能','暑期新作送审','预售破纪录','档期推迟'],
 ['农业','谷雨种业 丰田园艺 海洲渔业 沃野牧场','餐饮','航运','新季作物试收','优质粮丰收','暴雨导致减产'],
 ['制造','精工机床 山海建材 蓝桥电器 华辰重工','航运','能源','工业园更新设备','工厂签下长单','订单转移海外']
];
for(const [sector,names,,,tip,up,down] of industries){
 names.split(' ').forEach((name,k)=>stocks.push([name,[21,43,17,62][k],[.08,.12,.16,.2][k],sector]));
 bulletins.push([sector,tip,up,down,1],[sector,tip+'或遇阻',down,up,-1])
}
const foundingNames=stocks.map(a=>a[0]);
function initSectors(){
 const c=s.city;
 if(!c)return;
 c.marketMap??={heat:Object.fromEntries(industries.map(([n])=>[n,pick([-1,0,1])])),feed:[],serial:0};
 s.shares.forEach((x,i)=>{
  stocks[i][0]=x.brand||foundingNames[i];
  x.edge??=pick([-1,0,0,1]);
  x.scale??=0;
  x.distress??=0
 })
}
function industryMonth(){
 const m=s.city.marketMap,h=m.heat;
 if(s.t%3)return;
 const [name,,b,d,,good,bad]=Math.abs(s.houseChange)>.075?industries[6]:pick(industries);
 const dir=Math.abs(s.houseChange)>.075?Math.sign(s.houseChange):pick([-1,1,s.market===2?-1:1]);
 for(const key in h)h[key]=clamp(h[key]+pick([-1,0,1])-Math.sign(h[key]),-2,2);
 h[name]=dir*2;
 for(const link of [b,d])h[link]=clamp(h[link]+dir,-2,2);
 m.story=name+' · '+(dir>0?good:bad)+'，'+b+'、'+d+(dir>0?'接到更多业务':'订单承压');
 log('stock',m.story,'stock')
}
function climate(i){return s.city?.marketMap?.heat[stocks[i][3]]||0}
function shopClimate(){return ((s.city?.marketMap?.heat.消费||0)+(s.city?.marketMap?.heat.餐饮||0))*3}
function seasonResult(i,profit){
 const x=s.shares[i],l=listing(i);
 if(s.t%12===0&&Math.random()<.55)x.edge=pick([-1,0,0,1]);
 x.scale=clamp(x.scale+Math.sign(profit),-4,6);
 x.distress=profit<0&&l.reserve===0?x.distress+1:0;
 if(x.qty&&x.distress)warn('stock',stocks[i][0]+'储备耗尽，连续亏损 '+x.distress+' 季。第 3 季仍亏且无储备将退市，持股归零。')
}
function rotateCompanies(){
 const m=s.city.marketMap;
 s.shares.forEach((x,i)=>{
  if(x.distress<3)return;
  const [name,,,sector]=stocks[i],brand=pick(['澄海','青岚','新港','宏远','海棠'])+sector+(++m.serial)+'号';
  const msg=name+'破产退市，'+brand+'上市。'+(x.qty?'持仓清零，损失成本 '+money(x.cost)+'。':'');
  if(x.qty){
   s.city.stockTotal=(s.city.stockTotal??s.exchange.realized)-x.cost;
   s.exchange.realized-=x.cost;warn('stock',msg)
  }
  m.feed.unshift(stamp(s.t)+' '+msg);m.feed.length=Math.min(m.feed.length,8);
  log('stock',msg,'stock');
  s.shares[i]={...newShare(stocks[i]),brand,edge:pick([-1,0,1]),scale:0,distress:0};
  stocks[i][0]=brand
 })
}
function companyStatus(i){
 const x=s.shares[i];
 return x.distress?'退市风险 '+x.distress+'/3':industryLeader(i)?'行业龙头':x.scale>=2?'成长中':x.scale<=-2?'收缩中':x.brand?'新上市':'经营平稳'
}
function marketFilters(){
 const m=s.city.marketMap;
 return box(note(m.story||'行业景气每季变化，影响订单与股价。')+note('本地门店营收影响 '+shopClimate()+'% · 连续三季亏损且储备耗尽会退市。')+
 '<div style="display:flex;flex-wrap:wrap;gap:4px">'+['全部','持仓','风险','龙头',...industries.map(a=>a[0])].map(n=>mini(n+(m.heat[n]>0?' ↑':m.heat[n]<0?' ↓':''),()=>{m.filter=n;refreshStock()},n===(m.filter||'全部'))).join('')+'</div>'+
 (m.feed.length?'<details><summary>上市与退市</summary>'+m.feed.map(msg=>note(msg)).join('')+'</details>':''))
}
function visibleStock(i){
 const f=s.city.marketMap.filter,x=s.shares[i];
 return !f||f==='全部'||f===stocks[i][3]||(f==='持仓'&&x.qty)||(f==='风险'&&x.distress)||(f==='龙头'&&industryLeader(i))
}
function industryLeader(i){
 const x=s.shares[i];
 if(x.scale<4||x.distress)return false;
 const score=j=>s.shares[j].scale*100000+s.shares[j].price;
 return !stocks.some((a,j)=>a[3]===stocks[i][3]&&(score(j)>score(i)||score(j)===score(i)&&j<i))
}
// 敌意收购只动用对手自己的现金，股份从公众流通盘购买。
function takeoverRound(i){
 const l=listing(i),x=s.shares[i],r=opponent(i);
 if(x.qty<l.size*.05||l.other>l.size/2||!available(i)){delete l.raid;return}
 if(!l.raid){
  if(r.cash>x.price*l.size*.08&&Math.random()<(industryLeader(i)?.4:.15)){
   l.raid=s.t+1;
   warn('stock',r.name+'计划下月溢价收购'+stocks[i][0]+'，可提前增持减少流通股份。')
  }
  return
 }
 if(l.raid>s.t)return;
 delete l.raid;
 const price=Math.ceil(x.price*1.12);
 const n=Math.min(available(i),Math.floor(r.cash/price),Math.ceil(l.size*.51)-l.other);
 if(n<=0)return;
 r.cash-=n*price;l.other+=n;
 l.bidResult=r.name+'以 '+money(price)+' 收购 '+n+' 股，'+(l.other>l.size/2?'夺得绝对控股。':'未取得多数。');
 log('stock',stocks[i][0]+l.bidResult,'stock')
}
function alliancePanel(i){
 const l=listing(i),f=outlook(i),r=opponent(i);
 const price=round(l.size*s.shares[i].price*.002);
 let html=l.raid?note(r.name+'下月将以溢价 12% 向公众要约收购，目标 51%。'):l.bidResult?note(l.bidResult):'';
 if(f.allied)return html+note('机构已承诺支持'+resolutions[f.delegate]+'，若季末陷入退市风险，机构撤回承诺。');
 if(!f.seen||!available(i))return html;
 return html+mini('召开说明会 · '+money(price),()=>{
  if(s.cash<price||f.allied)return;
  pay('股东说明会',-price);f.allied=true;refreshStock()
 },s.cash<price)+note('争取机构支持其偏好的议案，公众支持比例从 78% 提高到 95%，退市风险期失效。')
}
