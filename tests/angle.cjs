const assert=require('node:assert/strict'), bend=require('../angle.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7);
let cases=0;
for(const side of [-1,1]){
 const sample=bend(100,500,450,60,side);
 assert.equal(Math.round(sample.X),365*side);
 assert.equal(Math.round(sample.Y),682);
 assert.deepEqual(sample.inner.map(Math.round),[442,392]);
 assert.equal(sample.cut.side,side===1?'B':'A');
 for(const w of [50,100,200,300,400,500,600])for(const angle of [1,15,30,45,60,90,120,179]){
  const r=angle*Math.PI/180,d=w*Math.tan(r/2);
  for(const [a,b] of [[d,d],[d+0.25,d+200.32],[d+400,d]]){
   const g=bend(w,a,b,angle,side);
   near(g.X*side,b*Math.sin(r)+w*(Math.cos(r)-1)/2);
   near(g.Y,a+b*Math.cos(r)-w*Math.sin(r)/2);
   near(g.inner[0],g.cut.left);near(g.inner[1],g.blank-g.cut.right);
   near(g.cut.right-g.cut.left,2*d);cases++;
  }
  assert(bend(w,d-.001,d,angle,side).min);
 }
}
for(const n of [0,-1,Infinity,NaN,180,200])assert.equal(bend(100,500,450,n,1),null);
for(const n of [0,-1,Infinity,NaN,1e100])assert.equal(bend(n,500,450,60,1),null);
console.log(cases,'valid turns + invalid inputs passed');
