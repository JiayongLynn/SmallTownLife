const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const source=['engine','story','free','rent','world'].map(f=>fs.readFileSync('dist/'+f+'.js','utf8')).join('\n');
function check(){

 Math.random=()=>.55;
 s=newCity('林一',0);initCity();
 assert.equal(now(),1110);assert.equal(s.city.deals.length,2);assert.equal(forecast(),-1800);
 const [flowers,shift]=s.city.deals;respond(flowers,true);respond(shift,true);
 s.city.place='store';resolveDeal(shift,0);elapse(240);assert.equal(s.cash,360);assert.equal(s.city.people[0].trust,-14);
 assert.equal(s.city.deals.length,0);assert.equal(s.city.staff,true);
 elapse(360);assert.equal(s.city.day,2);
 s.city.room=1;assert.equal(forecast(),-2350);
 s=newCity('小林',1);initCity();respond(s.city.deals[0],true);s.city.place='market';resolveDeal(s.city.deals[0],1);elapse(90);nap();
 assert.equal(dayNo(),1);assert(s.city.deals.some(d=>d.key==='lens'));assert.equal(s.cash,76);
 elapse(32*1440,true);assert.equal(s.t,1);assert.equal(s.city.day,1);assert.equal(s.cash,-1724);
 assert(s.city.posts.length);assert(s.city.people.some(p=>p.step>0));
 s=newLife();s.ap=4;initCity();assert.equal(s.city.day,16);assert.equal(s.cash,5000);
 s.t=744;s.kids=[240,312];s.ended=true;assert(nextGeneration('晓晓'));assert.equal(s.cash,2620);assert.equal(s.city.generation,2);assert.equal(date().age,18);assert.equal(date().year,2088);
 for(let i=0;i<2000&&!s.ended;i++){
  if(s.pending!==null)resolveEvent(false);
  if(currentStory())declineStory();
  s.job=date().age<60?1:-1;stats(18,20);elapse(360*1440,true);s.news=[];
  assert(s.city.day<=monthDays());assert(s.city.messages.length<=100);assert(s.city.posts.length<=45);
 }
 assert(s.ended);assert.equal(date().age,80);
 console.log('OK promises, delayed photo story, housing, rollover, migration, inheritance, full lifetime');
}
vm.runInNewContext(source+';('+check.toString()+')()',{assert,console,places:{market:['港口夜市'],store:['便利店']}})
