const IMUMath = (()=> {
 const g=9.80665;
 function parse(line,format='si',ar=3,gr=2000,arrival=0){
  const p=line.trim().split(',').map(x=>x.trim());
  if(![6,7].includes(p.length)||p.some(x=>x===''||!Number.isFinite(Number(x))))return null;
  const v=p.map(Number), device=v.length===7, t=device?v.shift():arrival, raw=v.slice();
  if(t<0)return null;
  if(format==='raw'){if(v.some(x=>!Number.isInteger(x)||x< -32768||x>32767))return null;for(let i=0;i<3;i++){v[i]*=ar*g/32768;v[i+3]*=gr*Math.PI/180/32768;}}
  else if(format==='deg')for(let i=3;i<6;i++)v[i]*=Math.PI/180;
  return {t,device,v,raw};
 }
 function stats(rows,start){let mean=[0,0,0],m2=[0,0,0],n=0;for(const row of rows){n++;for(let i=0;i<3;i++){const d=row.v[start+i]-mean[i];mean[i]+=d/n;m2[i]+=d*(row.v[start+i]-mean[i]);}}return {n,mean,sd:m2.map(x=>Math.sqrt(x/Math.max(1,n-1)))}}
 function accel(faces){const bias=[],scale=[];for(let i=0;i<3;i++){let p=faces[i*2].mean[i],m=faces[i*2+1].mean[i];if(p<g*.5||m> -g*.5||p-m<g)throw Error('Sai hướng hoặc đơn vị ở trục '+['X','Y','Z'][i]+'.');bias.push((p+m)/2);scale.push(2*g/(p-m));}return {bias,scale}}
 function allan(rows,start){
  const n=rows.length;if(n<100)throw Error('Cần ít nhất 100 mẫu đã ghi.');
  if(rows.some(r=>!r.device))throw Error('Allan deviation yêu cầu timestamp MCU.');
  const dt=(rows[n-1].t-rows[0].t)/(n-1);if(!(dt>0))throw Error('Timestamp không hợp lệ.');
  let maxGap=0;for(let i=1;i<n;i++){let d=rows[i].t-rows[i-1].t;if(d<=0)throw Error('Timestamp phải tăng liên tục.');maxGap=Math.max(maxGap,Math.abs(d-dt));}
  if(maxGap>Math.max(dt*.1,1))throw Error('Khoảng lấy mẫu không đều hoặc mất mẫu. Thu lại dữ liệu (jitter tối đa 10% hoặc 1 ms).');
  let prefix=Array.from({length:3},()=>new Float64Array(n+1));
  for(let i=0;i<n;i++)for(let a=0;a<3;a++)prefix[a][i+1]=prefix[a][i]+rows[i].v[start+a];
  const max=Math.floor(n/10),ms=[...new Set(Array.from({length:32},(_,i)=>Math.max(1,Math.round(Math.exp(Math.log(max)*i/31)))))];
  return {dt:dt/1000,n,points:ms.map(m=>({tau:m*dt/1000,v:prefix.map(p=>{let ss=0,count=n-2*m+1;for(let j=0;j<count;j++){const d=(p[j+2*m]-2*p[j+m]+p[j])/m;ss+=d*d;}return Math.sqrt(ss/(2*count));})}))};
 }
 return {parse,stats,accel,allan,g};
})();
if(typeof module!=='undefined')module.exports=IMUMath;
