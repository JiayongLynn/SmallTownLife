const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const source=['engine','rent','story','free'].map(f=>fs.readFileSync('dist/'+f+'.js','utf8')).join('\n');
function tests(){
  s=freeLife();s.arrival=false;
  assert.equal(forecast(),-1800);assert.equal(s.cash,120);
  assert.equal(sellBatch(1,0,200,10,-1),undefined);
  assert.equal(sellBatch(0,0,10,-1,-1),undefined);
  assert.equal(s.ap,8);assert.equal(s.cash,120);
  const a=sellBatch(0,0,30,10,-1,1);
  assert.equal(a.sold,30);assert.equal(a.profit,185);assert.equal(s.cash,305);
  assert(spend(1));stroll();const f=s.contacts[0];assert(f);assert.equal(s.ap,6);
  const b=sellBatch(0,0,30,10,f.id,1);
  assert.equal(b.share,45);assert.equal(b.profit,140);assert.equal(f.love,28);
  const bad=sellBatch(2,2,200,80,-1,.48);
  assert(bad.profit<0);assert.equal(s.ap,4);
  for(let i=0;i<4;i++){assert(spend(1));assert(stroll())}assert.equal(s.ap,0);assert(!sellBatch(2,2,1,2,-1,1));
  assert.equal(s.cash,s.ledger.reduce((sum,e)=>sum+e.n,0));declineStory();assert(!currentStory());
  console.log('OK free life, costs, sales, profit, partners, overstock, action point limit, optional story');
}
vm.runInNewContext(source+';('+tests.toString()+')()',{assert,console});
