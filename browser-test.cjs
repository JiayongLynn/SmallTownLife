// Optional local acceptance script. Requires Playwright and Chrome.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 page.setDefaultTimeout(3500);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL('小城人生.html').href);
 const shot=name=>page.screenshot({path:'output/playwright/'+name+'.png'});
 const button=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first();
 const click=async n=>button(n).click();
 const close=()=>click('关闭');
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sunnytown.life.v1')));
 const setFixture=async props=>{
   await page.evaluate(props=>{
     const id='sunnytown.life.v1';
     const v=JSON.parse(localStorage.getItem(id));
     localStorage.setItem(id,JSON.stringify({...v,...props}))
   },props);await page.reload();
 };
 await page.setViewportSize({width:1366,height:830});await shot('desktop');
 assert(await page.evaluate(()=>['.artwork','.selfPic'].every(k=>getComputedStyle(document.querySelector(k)).backgroundImage.includes('url('))));
 await page.setViewportSize({width:390,height:844});await shot('phone');
 const app=async n=>{await click('手机');await click(n)};
 await setFixture({rent:null,cash:5000,skill:5});
 await app('招聘');await click(/^应聘便利/);
 assert.equal((await state()).job,0);assert.equal((await state()).city.time,1200);
 await app('股票');await click('买入');assert.equal((await state()).cash,4840);
 await click('清仓');assert.equal((await state()).cash,5000);await close();
 await app('存档');await click('保存当前进度');await close();
 await click('时间');await click('进入下月');assert.equal((await state()).t,1);assert.equal((await state()).ap,8);
 await setFixture({news:[],plot:{started:false,choices:[],queue:[]},pending:null});await click(/^去便利店顶夜班/);assert.equal((await state()).plot.choices[0].key,'crossing');await app('存档');await click('读取这份存档');await click('确认读取');
 assert.equal((await state()).t,0);
 await click('手记');await click(/^雨夜的两份邀请/);await click(/^报名摄影夜校/);await click('街坊');await click(/^去街坊/);
 const [contact]=(await state()).contacts;
 await setFixture({plot:{started:true,choices:[],queue:[]},cash:350000,t:48,ap:4,contacts:[{...contact,id:0,love:100,seen:48}]});
 await setFixture({city:{...(await state()).city,place:'market',time:1120}});await click('街坊');await click(/^林小满.*朋友/);await click(/^表白/);await app('家庭');await click(/^办一场/);
 await app('家庭');await click(/^准备迎接/);
 assert.equal((await state()).due,57);
 await app('房产');await click(/^首付/);assert.equal((await state()).home.loan,208000);
 await setFixture({ap:4});await app('开店');await click(/^开一家早餐摊/);
 await app('开店');await click(/^亲自招呼/);assert((await state()).shop.rep>0);
 await click('青禾书店');await click(/^图书馆/);assert.equal((await state()).skill,14);
 await click('时间');await click('快进 3 个月');
 if((await state()).news?.length)await click(/处理生活插曲|重新安排这个月/);
 if((await state()).pending!==null)await click(/免费/);
 assert((await state()).t>48);
 await page.setViewportSize({width:1280,height:720});
 await setFixture({news:[],pending:null,plot:{started:true,choices:[],queue:[]}});await click(/^钱包/);await close();
 await click('游戏设置');await click('重新开始');await click('确认重新开始');
 await setFixture({rent:null,arrival:false,news:[{i:'work',msg:'公司重组裁员，失去了便利店店员的工作。'}]});
 await click('重新安排这个月');
 assert.equal((await state()).news.length,0);
 await shot('laptop');
 await page.setViewportSize({width:1366,height:830});await shot('desktop2');
 for(const width of [320,375,412,600,768,1024,1366]){
   await page.setViewportSize({width,height:844});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 assert.deepEqual(errors,[]);
 console.log('OK offline file, mobile, salary, trade, save, refresh, event, marriage, child plan, mortgage, shop, study, skip, wallet, restart and seven viewport widths');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});



