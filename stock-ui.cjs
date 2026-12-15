// Optional browser acceptance test (requires Playwright and Chrome/Chromium).
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
  const config=process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'};
  const browser=await chromium.launch({...config,headless:true});
  try{
    for (const width of [390,1366]){
      const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.argv[2]||pathToFileURL('小城人生.html').href);
      const button=(name)=>page.getByRole('button',{name,exact:true});
      const click=(name)=>button(name).click();
      const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sunnytown.life.v1')));
      await page.locator('#walker').waitFor();
      const before=await state();
      // Exercise walking first, then take a market round without advancing the town clock.
      await click('青禾书店');
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sunnytown.life.v1')).city.place==='books');
      await click('关闭');
      const walked=await state();
      assert(walked.city.time>before.city.time);
      const market=async()=>{await click('手机');await click('股票')};
      await market();
      assert.equal(await page.locator('.tickerGrid button').count(),12);
      await click('下一轮');
      assert.match(await page.locator('.wire').innerText(),/第 2 \/ 6 轮/);
      assert.equal((await state()).city.time,walked.city.time);
      assert.equal((await state()).city.place,'books');
      assert.equal((await state()).ap,walked.ap);
      assert(await page.locator('.order .chart').isVisible());
      assert(await page.locator('#popup').evaluate(x=>x.scrollWidth<=x.clientWidth+1));
      await page.reload();await market();
      assert.match(await page.locator('.wire').innerText(),/第 2 \/ 6 轮/);
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log('OK 390px and 1366px: town walk, 12 stocks, intramonth quote, refresh and no clock advancement');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
