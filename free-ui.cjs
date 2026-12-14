const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(4000);
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sunnytown.life.v1')));
 const click=n=>page.getByRole('button',{name:n,exact:typeof n==='string'}).first().click();
 const shot=n=>page.screenshot({path:'output/playwright/'+n+'.png'});
 await page.goto(pathToFileURL('dist/index.html').href);
 await click(/^夜市摆摊/);await shot('stall');
 await page.locator('#batch').fill('100');assert(await page.locator('.primary:visible').last().isDisabled());
 await page.locator('#batch').fill('30');await page.locator('#price').fill('9');
 await click(/^出摊 ·/);assert.equal((await state()).cash,275);
 await click('回到小镇');await click(/^逛逛小镇/);await click(/^海边步道/);await click(/^沿海边走走/);
 assert.equal((await state()).contacts.length,1);assert.equal((await state()).ap,6);
 await click(/^逛逛小镇/);await click(/^街头摆摊/);
 await page.locator('#helper').selectOption({index:1});await click(/^出摊 ·/);
 assert((await state()).lastStall.share>0);await click('回到小镇');
 await click(/^雨夜的两份邀请/);await click('放弃这次机会');assert.equal((await state()).plot.started,true);
 await page.reload();await shot('town');
 assert.equal((await state()).ap,5);assert.equal(await page.locator('.pips i.on').count(),5);
 await click('工作');await click(/^接一周零工/);assert.equal((await state()).ap,3);
 await click(/^逛逛小镇/);await click(/^老码头/);await click(/^搬货/);assert.equal((await state()).ap,1);
 await click('工作');assert(await page.getByRole('button',{name:/^接一周零工/}).isDisabled());await click('关闭');
 await click('休息');await click(/^海边散步/);assert.equal((await state()).ap,0);
 assert.deepEqual(errors,[]);
 console.log('OK browser store, capital, custom prices, partners, walking, decline and reload');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
