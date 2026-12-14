const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const logic=['engine.js','story.js'].map(x=>fs.readFileSync('dist/'+x,'utf8')).join('\n');
const checks=()=>{
  Math.random=()=>.5;
  const starting=JSON.stringify(newLife());
  const skip=n=>{
    for(let i=0;i<n;i++){
      const stop=nextMonth();
      if(tickStory())return;
      if(stop&&s.pending!==null)resolveEvent(false);
      s.news=[];
    }
  };
  for(const [i,key] of ['stall','studio','flowers'].entries()){
    s=JSON.parse(starting);
    assert.equal(currentStory().key,'crossing');
    chooseStory(i);
    if(i===0)assert.equal(s.cash,6200);
    if(i===1)assert.equal(s.skill,11);
    if(i===2)assert.equal(s.contacts[0].id,0);
    s.job=0;
    skip(2);
    assert.equal(currentStory(),undefined);
    s=JSON.parse(JSON.stringify(s));
    skip(12);
    assert.equal(s.t,3);assert.equal(currentStory().key,key);
    chooseStory(0);
    if(i===0){
      assert.equal(s.shop.id,0);skip(12);assert.equal(currentStory().key,'supplier');
      chooseStory(0);skip(12);assert.equal(currentStory().key,'rebate');
      s.market=2;const prev=s.cash;chooseStory(0);assert.equal(s.cash,prev);
    }
    if(i===1){skip(12);assert.equal(currentStory().key,'offer');chooseStory(0);assert.equal(salary(),5000)}
    if(i===2){
      skip(12);assert.equal(currentStory().key,'flowerSale');
      const prev=s.cash;s.market=2;chooseStory(0);assert.equal(s.cash-prev,320);
      skip(12);assert.equal(currentStory().key,'loan');chooseStory(0);skip(12);
      assert.equal(currentStory().key,'repay');s.market=2;const before=s.cash;chooseStory(0);assert.equal(s.cash-before,600);
    }
    assert.equal(s.cash,s.ledger.reduce((sum,e)=>sum+e.n,0));
    console.log(key,s.plot.choices.map(c=>c.title).join(' -> '));
  }
  const ends=new Set();
  for(const obj of [{},{hp:0},{contacts:[{love:80,id:1}],partner:1,married:true},{cash:2e6},{kids:[50]},{shop:{total:1200,id:0}},{cash:-500},{plot:{photographer:true}},{contacts:[{love:80},{love:88},{love:70}]}]){
    s=Object.assign(newLife(),obj);ends.add(ending()[0]);
  }
  assert.equal(ends.size,9);
  console.log('OK all '+ends.size+' endings');
};
vm.runInNewContext(logic+';'+fs.readFileSync('dist/rent.js','utf8')+';('+checks.toString()+')()',{assert,console});

