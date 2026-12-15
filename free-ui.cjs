const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:820},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 page.setDefaultTimeout(4500);
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sunnytown.life.v1')));
 const click=n=>page.getByRole('button',{name:n,exact:typeof n==='string'}).first().click();
 const shot=n=>page.screenshot({path:'output/playwright/'+n+'.png'});
 await page.goto(pathToFileURL('dist/index.html').href);
 await shot('street');await page.setViewportSize({width:390,height:844});await shot('mobile');
 await click(/^林小满/);await shot('chat');await click('答应赴约');await click('前往港口夜市');await shot('market');
 await click(/^送给刚下班/);assert.equal((await state()).city.lensDay,1);await click('回家');await click(/^睡到早上/);
 await page.reload();assert((await state()).city.deals.some(d=>d.key==='lens'));await shot('day');
 await click('手机');await page.locator('.message').filter({hasText:'沈屿'}).click();await click('答应赴约');await click('前往海边步道');await click(/^看看那张照片/);
 assert((await state()).city.camera);
 await page.setViewportSize({width:1280,height:760});await shot('daywide');
 await click('海边步道');await click(/^用相机拍海鸥/);await shot('capture');await click('按下快门');await click('翻开相册');assert.equal((await state()).city.photos.length,1);await click('关闭');
 await click('游戏设置');await click('重新开始');await click('确认重新开始');
 await click(/^林小满/);await click('答应赴约');await click('关闭');
 await click('手机');await page.locator('.message').filter({hasText:'陈树'}).click();await click('答应赴约');await click('前往便利店');await click(/^顶一晚收银/);
 await page.reload();let c=(await state()).city;assert(c.staff);assert(c.people[0].trust<0);assert(!c.deals.length);
 await click('港口夜市');await click(/^支个小摊/);await page.locator('#batch').fill('10');await click(/^出摊/);
 assert((await state()).lastStall);await click('回到小镇');await click('街坊');await click('朋友圈');await shot('feed');
 assert.deepEqual(errors,[]);console.log('OK map, reply, walk, photo chain, missed commitment, overnight, reload, market, feed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
