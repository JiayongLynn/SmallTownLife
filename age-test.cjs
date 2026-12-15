const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:830},reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const shot=name=>page.screenshot({path:'output/playwright/'+name+'.png'});
  const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sunnytown.life.v1')));
  const change=async update=>{
    await page.evaluate(update=>{
      const k='sunnytown.life.v1';
      localStorage.setItem(k,JSON.stringify({...JSON.parse(localStorage.getItem(k)),...update}))
    },update);await page.reload();
  };
  await page.goto(pathToFileURL('小城人生·像素版.html').href);
  await click('工作');await click(/^应聘便利店/);
  const old=await state();assert.equal(old.job,0);
  await page.goto(pathToFileURL('小城人生.html').href);
  await change({...old,apMax:null,city:null,origin:null});assert.equal((await state()).job,0);
  assert.equal((await state()).city.day,8);await page.reload();assert.equal((await state()).city.day,8);
  await click('手记');await click(/^雨夜的两份邀请/);await shot('branch');await click(/^沿着海堤/);
  await click('手机');await shot('phonePanel');await click('关闭');
  await page.reload();assert.equal((await state()).contacts[0].id,0);
  await click('手记');await click('人生选择');await click('关闭');
  await change({t:3,cash:8900});
  await shot('invitation');await click(/^和她合伙/);
  await change({t:48,plot:{queue:[],started:true,choices:[]},partner:0,married:true,contacts:[{id:0,love:98,seen:48},{id:1,love:30,seen:42}]});
  for(const [index,a] of [18,24,35,50,65].entries()){
   await change({t:(a-18)*12,job:a>=60?-1:0});
   await page.locator('.age'+index).waitFor();
   await click('我的人生');await shot('age'+a);await click('关闭');
  }
  await page.setViewportSize({width:390,height:844});await shot('elder');
  await click('街坊');await shot('contacts');
  assert.deepEqual(errors,[]);
  console.log('OK migrated original save, story choice, contacts and five age stages');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

