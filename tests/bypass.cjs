const assert=require('node:assert/strict');
const calc=require('../bypass.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
let count=0;
for(const w of [30,100,200,600])for(const offset of [.01,10,110,400,2000])for(const run of [.01,5,170,700,4000])for(const side of [-1,1]){
 const g=calc(w,offset,run,side),{A,B,cuts,c,blank,total,points}=g;
 assert.ok(!g.error);
 assert.deepEqual(cuts.map(x=>x.side),side===1?['B','A','A','B']:['A','B','B','A']);
 const face=side===1?A:B;
 near(distance(face[2],face[3]),run);
 near(Math.abs(face[2][1]-face[0][1]),offset);
 near(points[0][1],points[5][1]);near(points[5][0],total);
 near(Math.min(distance(A[0],A[1]),distance(B[0],B[1])),50);
 near(Math.min(distance(A[4],A[5]),distance(B[4],B[5])),50);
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
for(const tuple of [[200,0,170,1],[0,185,170,1],[200,185,-1,1],[200,185,0,1],[200,185,170,0]])assert.equal(calc(...tuple).error,'inputs');
console.log(count+' obstacle bypass cases and boundary checks passed');
