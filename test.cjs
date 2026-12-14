const assert=require('node:assert/strict'), fs=require('fs'),vm=require('vm');
const logic=fs.readFileSync('dist/engine.js','utf8');
const checks=()=>{
  Math.random=()=>.5;
  assert.equal(date().age,18);assert.equal(date().month,3);
  assert.equal(forecast(),-1800);
  s.job=0;nextMonth();assert.equal(s.cash,6400);
  assert.notEqual(s.pending,null);
  nextMonth();assert.equal(s.t,1);
  resolveEvent(false);
  assert(!trade(0,-1));assert(!trade(0,5000));assert(trade(0,10));assert.equal(s.cash,6240);
  assert.equal(net(),6400);assert(trade(0,-5));assert.equal(s.shares[0].cost,80);
  s.home={id:0,loan:208000,left:240};s.shop={id:0,rep:1,total:0};s.market=2;
  Math.random=()=>0;
  nextMonth();
  assert.equal(s.job,-1);assert.equal(s.laidOff,1);assert.equal(s.news.length,4);assert(s.houseChange<=-.15);
  assert(s.home.loan===208000-867);assert(change(s.shares[0])<-.2);assert(s.shop.profit<0);
  assert.equal(s.cash,s.ledger.reduce((n,x)=>n+x.n,0));
  Math.random=()=>.5;
  s=newLife();s.t=48;s.cash=1e7;s.home={id:0,loan:208000,left:240};
  s.married=true;s.contacts.push({id:0,love:100,seen:s.t});s.partner=0;s.due=s.t+9;
  for(let i=1;i<=240;i++){
    bond().seen=s.t;
    nextMonth();
    assert.equal(s.kids.length,i<9?0:1);
    assert.equal(bills().some(([label])=>label==='抚养费用'),i>=9&&i<225);
  }
  assert.equal(s.home.loan,0);assert.equal(s.home.left,0);
  s.t=503;s.job=1;nextMonth();assert.equal(s.job,-1);assert.equal(date().age,60);
  assert(bills().some(([label])=>label==='退休金'));
  s.t=743;nextMonth();assert(s.ended);
  s=newLife();s.cash=-2000;s.hp=1;nextMonth();assert(s.ended);
  console.log('OK monthly accounting, trading, job loss, housing crash, market crash, shop loss, birth, child expenses, repayment, retirement and endings');
  let seed=326;
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  let count=0;
  for(let i=0;i<40;i++){
    s=newLife();s.cash=100000;s.job=2;s.shop={id:1,profit:0,total:0,rep:40};
    trade(1,500);trade(2,500);
    while(!s.ended){
      if(s.pending!==null)resolveEvent(false);
      if(s.ended)break;
      if(s.job<0&&date().age<60)s.job=1;
      stats(20,10);
      nextMonth();count++;
      assert(s.t<=744);assert(Number.isFinite(net()));assert.equal(s.ap,8);
    }
    assert.equal(date().age,80)
  }
  console.log('OK '+count+' months over 40 lifetimes');
};
vm.runInNewContext(logic+';'+fs.readFileSync('dist/rent.js','utf8')+';('+checks.toString()+')()',{assert,console});



