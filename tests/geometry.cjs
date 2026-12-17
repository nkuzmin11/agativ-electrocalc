const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const sandbox = vm.createContext({});
vm.runInContext(source.match(/function geometry[\s\S]*?(?=function calc)/)[0], sandbox);
const {geometry} = sandbox;
function near(a,b) { assert.ok(Math.abs(a-b) < 1e-8, a+' ≠ '+b); }
let cases=0;
for(const B of [30,60,100,300]) for(const H of [10,100,250,1000])
for(const A of [1,15,30,45,75,89]) for(const P of [0,.5,1]) {
 const r=A*Math.PI/180;
 const L=H/Math.tan(r)+B*Math.tan(r/2)+973;
 const g=geometry(100,H,L,A,P,B);
 const {q,t,d,u,z,k,gap}=g;
 near(Math.hypot(H,q),d);
 near(Math.atan2(H,q),r);
 near((H*t+q*B)/d,B);
 near(u+q+z,L);
 near(u-t+q+z+t,L);
 near(u+d+z,u-t+d+z+t);
 near(2*Math.atan2(k/2,B),r);
 near(gap,H-B);
 assert.ok(Math.min(u-t,z)>-1e-9);
 const blank=u+d+z+k, m1=u, m2=u+t+d;
 near(m2-m1-t,d);
 near(blank-(m2+t),z);
 near(blank-m2,z+t);
 near(m1-t,u-t);
 assert.ok(m1-t>=-1e-8 && m2+t<=blank+1e-8);
 // Rotate the cut-edge point (t, B) by the bend angle: it meets (-t, B).
 near(t*Math.cos(r)-B*Math.sin(r),-t);
 near(t*Math.sin(r)+B*Math.cos(r),B);
 cases++;
}
const sample=geometry(100,250,1000,45,.5,100);
near(sample.d,353.5533905932738); near(sample.u,395.71067811865476);
near(sample.z,354.28932188134524); assert.equal(sample.gap,150);
const boundary=geometry(100,100,100+100*(Math.sqrt(2)-1),45,.5,100);
near(boundary.u-boundary.t,0); near(boundary.z,0);
assert.equal(geometry(100,250,250,45,.5,100).u,undefined);
assert.equal(geometry(100,250,1000,0,.5,100),null);
assert.equal(geometry(100,250,1000,90,.5,100),null);
console.log(cases+' geometry cases and boundary checks passed');
