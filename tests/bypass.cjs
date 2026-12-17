const assert=require('node:assert/strict');
const calc=require('../bypass.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
let count=0;
for(const w of [30,100,200,600])for(const offset of [.01,10,110,400,2000])for(const run of [.01,5,170,700,4000])for(const side of [-1,1])for(const pos of [0,.17,.5,.75,1]){
 const cIdeal=w/2*Math.tan(Math.PI/8), min=2*offset+run+4*cIdeal, extra=475;
 const g=calc(w,offset,run,side,min+extra,pos),{A,B,cuts,c,blank,total,points}=g;
 assert.ok(!g.error);
 assert.deepEqual(cuts.map(x=>x.side),side===1?['B','A','A','B']:['A','B','B','A']);
 const face=side===1?A:B;
 near(distance(face[2],face[3]),run);
 near(Math.abs(face[2][1]-face[0][1]),offset);
 near(points[0][1],points[5][1]);near(points[5][0],total);
 near(Math.min(distance(A[0],A[1]),distance(B[0],B[1])),extra*pos);
 near(Math.min(distance(A[4],A[5]),distance(B[4],B[5])),extra*(1-pos));
 for(let i=0;i<5;i++){
  for(const [name,rail] of [['A',A],['B',B]]){
   const prev=cuts[i-1],next=cuts[i];
   const start=prev?(prev.side===name?prev.right:prev.h):0;
   const end=next?(next.side===name?next.left:next.h):blank;
   assert.ok(end>=start-1e-8);
   near(end-start,distance(rail[i],rail[i+1]));
  }
 }
 for(const v of cuts){near(v.right-v.left,4*c);near(2*Math.atan2((v.right-v.left)/2,w),Math.PI/4);}
 count++;
}
const min=2*185+170+400*Math.tan(Math.PI/8);
assert.equal(calc(200,185,170,1,min-0.01,.5).error,'short');
near(calc(200,185,170,1,min,.5).leadStart,200/2*Math.tan(Math.PI/8));
for(const tuple of [[200,0,170,1,1000,.5],[200,185,170,1,1000,1.1],[200,185,0,1,1000,.5],[200,185,170,0,1000,.5]])assert.equal(calc(...tuple).error,'inputs');
console.log(count+' obstacle bypass cases and boundary checks passed');
