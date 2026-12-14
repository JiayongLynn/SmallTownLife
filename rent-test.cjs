const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['engine','story','rent'].map(f=>fs.readFileSync('dist/'+f+'.js','utf8')).join('\n');
function test(){
 Math.random=()=>.5;
 const fresh=()=>{s=rentLife();assert.equal(s.cash,120);assert.equal(nextMonth(),true);assert.equal(s.t,0)};
 fresh();
 takeShift('clerk');takeShift('clerk');takeShift('clerk');
 assert.equal(s.cash,920);assert.equal(s.rent.stage,'deadline');
 settleRent();settleRent();
 assert.equal(s.cash,20);assert.equal(forecast(),-900);
 s.job=0;nextMonth();assert.equal(s.cash,2320);assert.equal(forecast(),1400);
 fresh();takeShift('stall',.92);assert.equal(s.cash,20);takeShift('stall',.02);assert.equal(s.cash,20);
 takeShift('dock');takeShift('dock');assert.equal(s.cash,380);
 takeShift('clerk');settleRent();assert.equal(s.rent.paid,false);assert.equal(forecast(),-2250);
 s.t=3;assert.equal(forecast(),-1800);
 fresh();takeShift('dock');takeShift('stall',0);settleRent();assert.equal(s.cash,0);assert.equal(s.rent.paid,true);
 s=newLife();assert(!inOpening());assert.equal(forecast(),-1800);
 let win=0,fail=0;
 function walk(){
   if(s.rent.stage==='deadline'){
     settleRent();
     assert.equal(s.ledger.reduce((sum,i)=>sum+i.n,0),s.cash);
     if(s.rent.paid)win++;else fail++;
     return;
   }
   const snapshot=JSON.stringify(s);
   for(const o of rentOffers().filter(x=>!x.lock)){
     for(const dice of (o.chance?[0,.99]:[0])){
       s=JSON.parse(snapshot);takeShift(o.id,dice);walk();
     }
   }
 }
 fresh();walk();assert(win&&fail);console.log('OK three-night routes',win,'paid',fail,'hostel, early payment, legacy rent');
}
vm.runInNewContext(source+';('+test.toString()+')()',{assert,console});
