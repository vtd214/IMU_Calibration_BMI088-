'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/math.js');
const near = (actual, expected, tol=1e-8) => assert.ok(Math.abs(actual-expected)<tol,actual+' != '+expected);

test('SI input keeps device timestamp and 6 raw channels', () => {
  const r=M.parse('20,0.01,-0.02,9.81,0.1,0,-0.1');
  assert.equal(r.t,20);assert.equal(r.device,true);
  assert.deepEqual(r.v,[0.01,-0.02,9.81,0.1,0,-0.1]);assert.deepEqual(r.v,r.raw);
});
test('6 columns use arrival timestamp, not a device timestamp', () => {
  const r=M.parse('0,0,9.81,0,0,0','si',3,2000,40);
  assert.equal(r.device,false);assert.equal(r.t,40);
});
test('gyro degrees/s input converts to rad/s',()=>{
  near(M.parse('0,0,0,9.81,180,0,-180','deg').v[3],Math.PI);
});
test('BMI088 nominal full-scale raw counts convert correctly',()=>{
  const r=M.parse('0,0,0,10923,16384,-16384,0','raw',3,2000);
  near(r.v[2],M.g,0.001);near(r.v[3],1000*Math.PI/180);near(r.v[4],-1000*Math.PI/180);
});
test('malformed and out-of-range frames are rejected',()=>{
  for(const line of ['0,1,2','0,0,0,0,0,,0','0,0,0,0,0,NaN,0','-1,0,0,0,0,0,0']) assert.equal(M.parse(line),null);
  assert.equal(M.parse('0,0,0,32768,0,0,0','raw'),null);
});
test('Welford mean and sample standard deviation',()=>{
  const s=M.stats([{v:[0,0,0,1,2,3]},{v:[0,0,0,3,4,5]},{v:[0,0,0,5,6,7]}],3);
  assert.deepEqual(s.mean,[3,4,5]);assert.deepEqual(s.sd,[2,2,2]);assert.equal(s.n,3);
});
test('six-position calibration recovers synthetic biases and scale factors',()=>{
  const bias=[0.1,-0.2,0.3], invScale=[1.02,0.99,1.005];
  const faces=Array.from({length:6},(_,i)=>({mean:bias.map((b,j)=>b+(j===Math.floor(i/2)?(i%2?-1:1)*M.g*invScale[j]:0))}));
  const r=M.accel(faces);
  for(let i=0;i<3;i++){near(r.bias[i],bias[i]);near(r.scale[i],1/invScale[i]);}
  const wrong=faces.slice();wrong[0]=faces[1];assert.throws(()=>M.accel(wrong));
});
const staticData=(n,tick)=>Array.from({length:n},(_,i)=>({t:i*tick,device:true,v:[0,0,9.81,2,2,2]}));
test('constant-rate signal has zero overlapping Allan deviation',()=>{
  const a=M.allan(staticData(1000,10),3);
  near(a.dt,0.01);assert.equal(a.n,1000);assert.ok(a.points.every(p=>p.v.every(x=>x===0)));
});
test('first Allan point agrees with direct adjacent differences',()=>{
  const rows=staticData(1000,10);rows.forEach((r,i)=>{r.v[3]=i%2});
  const a=M.allan(rows,3);
  near(a.points[0].tau,0.01);near(a.points[0].v[0],Math.sqrt(0.5));
});
test('Allan analysis rejects short, non-device, irregular or reset timestamps',()=>{
  assert.throws(()=>M.allan(staticData(50,10),3));
  const rows=staticData(100,10);rows[9].device=false;assert.throws(()=>M.allan(rows,3));
  rows[9].device=true;rows[50].t+=5;assert.throws(()=>M.allan(rows,3));
  rows[50].t=0;assert.throws(()=>M.allan(rows,3));
});
