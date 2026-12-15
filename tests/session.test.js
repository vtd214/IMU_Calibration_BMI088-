'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
function runtime(){
  const els=new Map();
  const document={getElementById(id){
    if(!els.has(id))els.set(id,{id,style:{},classList:{toggle(){}},textContent:'',innerHTML:'',value:id.includes('Seconds')?'2':id==='format'?'si':'115200',clientWidth:0,checkValidity:()=>true,reportValidity(){}});
    return els.get(id);
  },querySelectorAll(){return []}};
  const ctx=vm.createContext({document,window:{addEventListener(){}},navigator:{},console,performance:{now:()=>0},setInterval(){},setTimeout,confirm:()=>true,Math,Date});
  vm.runInContext(fs.readFileSync(path.join(root,'src/math.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'src/app.js'),'utf8'),ctx);
  return ctx;
}
test('demo gyro and all six face captures work, firmware export remains locked',()=>{
  const ctx=runtime();
  vm.runInContext('capture("gyro"); for(let i=0;i<105;i++)demo(); for(let f=0;f<6;f++){capture("face",f);for(let i=0;i<105;i++)demo();} state.accel=IMUMath.accel(state.faces);renderResults();',ctx);
  assert.ok(vm.runInContext('!!state.gyro && state.faces.every(Boolean) && !!state.accel',ctx));
  assert.equal(vm.runInContext('$("exportH").disabled && $("exportJson").disabled && $("copyH").disabled',ctx),true);
});
test('switching source clears measurements and prevents cross-session export',async()=>{
  const ctx=runtime();
  vm.runInContext('state.recorded=[{t:0}];state.gyro={mean:[0,0,0],sd:[0,0,0]};',ctx);
  await vm.runInContext('mode("serial")',ctx);
  assert.equal(vm.runInContext('state.mode==="serial" && state.recorded.length===0 && state.gyro===null && state.accel===null && $("exportH").disabled',ctx),true);
});
