const assert=require('node:assert/strict');
const calc=require('../bypass.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
function toSegment([x,y],[a,b],[c,d]){
 const u=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));
 return Math.hypot(x-(a+(c-a)*u),y-(b+(d-b)*u));
}
let count=0;
for(const w of [30,100,200,600])for(const d of [10,110,400])for(const gap of [0,30,125])
for(const angle of [1,15,30,45,75,89])for(const side of [-1,1])for(const push of [-.999,-.45,0,.45,.999]){
 const y=(w/2+d/2+gap)*push, lead=w+1, g=calc(w,d,gap,angle,side,y,lead);
 assert.ok(!g.error); const {A,B,cuts,c,blank,radius,protectedR,total,points,pipeX,pipeY}=g;
 assert.deepEqual(cuts.map(x=>x.side),side===1?['B','A','A','B']:['A','B','B','A']);
 const railGap=[...A.slice(1).map((b,i)=>toSegment([pipeX,pipeY],A[i],b)),...B.slice(1).map((b,i)=>toSegment([pipeX,pipeY],B[i],b))];
 near(Math.min(...railGap),protectedR);
 near(protectedR-radius,gap);
 near(points[0][1],points[5][1]);near(points[5][0],total);
 for(let i=0;i<5;i++){
  const [x,y]=points[i], [u,v]=points[i+1], theta=Math.atan2(v-y,u-x);
  const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
  near(((A[i][0]-B[i][0])*-Math.sin(theta)+(A[i][1]-B[i][1])*Math.cos(theta)),-w);
  near(distance(mid(A[i],B[i]),points[i]),0);
  for(const [name,rail] of [['A',A],['B',B]]){
   const prev=cuts[i-1],next=cuts[i];
   const start=prev?(prev.side===name?prev.right:prev.h):0;
   const end=next?(next.side===name?next.left:next.h):blank;
   assert.ok(end>=start-1e-8);
   near(end-start,distance(rail[i],rail[i+1]));
  }
 }
 for(const v of cuts){near(v.right-v.left,4*c);near(2*Math.atan2((v.right-v.left)/2,w),angle*Math.PI/180);}
 count++;
}
const sample=calc(200,110,30,45,1,0,100);
near(sample.offset,185);near(sample.q,185);near(sample.plateau,252.842712474619);
near(sample.total,822.842712474619);near(sample.blank,1307.472581581476);
assert.equal(calc(200,110,30,45,1,185,100).error,'clear');
assert.equal(calc(200,110,30,45,1,0,30).error,'lead');
assert.equal(calc(200,110,-1,45,1,0,100).error,'inputs');
assert.equal(calc(200,110,0,90,1,0,100).error,'inputs');
console.log(count+' pipe bypass cases and boundary checks passed');
