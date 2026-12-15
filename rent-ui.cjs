const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:830},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(4500);
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sunnytown.life.v1')));
 const click=n=>page.getByRole('button',{name:n,exact:typeof n==='string'}).first().click();
 const shot=n=>page.screenshot({path:'output/playwright/'+n+'.png',fullPage:true});
 await page.goto(pathToFileURL('小城人生.html').href);
 await shot('start');
 for(const width of [320,390,640,800,1024,1366]){
   await page.setViewportSize({width,height:844});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width===390)await shot('start-mobile');
 }
 await click('游戏设置');await click(/可选 · 三天房租挑战/);await click(/保留当前进度/);await click(/^便利店夜班/);await page.reload();
 await click(/^替店长顶班/);await click(/^独自看店/);await shot('settle');
 await click('交租，拿钥匙');
 assert.equal((await state()).cash,20);
 
 await click('手机');await click('招聘');await click(/^应聘便利/);
 assert.equal((await state()).job,0);
 await page.evaluate(()=>{const k='sunnytown.life.v1',v=JSON.parse(localStorage.getItem(k));delete v.rent;v.cash=7800;localStorage.setItem(k,JSON.stringify(v))});await page.reload();
 await click('游戏设置');await click(/可选 · 三天房租挑战/);await click(/保留当前进度/);
 await click(/^码头卸货/);
 assert(await page.getByRole('button',{name:/^码头卸货/}).isDisabled());
 await click('存档管理');await click('返回挑战前的存档');await click('确认返回挑战前');
 assert.equal((await state()).cash,7800);assert.equal((await state()).job,0);
 assert.deepEqual(errors,[]);
 console.log('OK actual UI, 6 widths, rent, save, reload, backup and return to original');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
