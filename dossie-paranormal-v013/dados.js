// dados 3D próprios, sem biblioteca externa
const F=1.618,I=1/F,S=[-1,1];
const ciclo=(a,b)=>S.flatMap(i=>S.flatMap(j=>[[0,i*a,j*b],[i*a,j*b,0],[j*b,0,i*a]]));
const cubo=S.flatMap(x=>S.flatMap(y=>S.map(z=>[x,y,z])));
const V={4:[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]],6:cubo,8:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
10:[[0,1.2,0],[0,-1.2,0],...[0,1,2,3,4].map(i=>[Math.cos(i*1.2566),0,Math.sin(i*1.2566)])],12:[...cubo,...ciclo(I,F)],20:ciclo(1,F)};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vet=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function faces(v){
 const r=new Map();
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)for(let k=j+1;k<v.length;k++){
  let n=vet(sub(v[j],v[i]),sub(v[k],v[i]));const L=Math.hypot(...n);if(L<1e-6)continue;n=n.map(x=>x/L);
  if(dot(n,v[i])<0)n=n.map(x=>-x);const d=dot(n,v[i]);if(v.some(p=>dot(n,p)>d+.01))continue;
  const ids=v.map((p,a)=>a).filter(a=>Math.abs(dot(n,v[a])-d)<.01),key=ids.join();if(r.has(key))continue;
  const c=[0,1,2].map(a=>ids.reduce((s,x)=>s+v[x][a],0)/ids.length),u=sub(v[ids[0]],c),w=vet(n,u);
  ids.sort((a,b)=>Math.atan2(dot(sub(v[a],c),w),dot(sub(v[a],c),u))-Math.atan2(dot(sub(v[b],c),w),dot(sub(v[b],c),u)));
  r.set(key,ids)}
 return[...r.values()];
}
export function lancar(msg,fim){
 const c=document.createElement("canvas");c.width=innerWidth;c.height=innerHeight;
 c.style.cssText="position:fixed;inset:0;z-index:99;pointer-events:none";document.body.append(c);
 const x=c.getContext("2d"),lista=msg.dados.slice(0,20),col=Math.min(lista.length,5),R=Math.min(innerWidth/13,55);
 const d=lista.map((o,i)=>({...o,v:V[o.f],fs:faces(V[o.f]),cx:innerWidth/2+(i%col-(col-1)/2)*R*2.6,cy:innerHeight*.4+Math.floor(i/col)*R*2.5,a:5+Math.random()*7,b:5+Math.random()*7}));
 let t0;
 function q(t){t0??=t;const p=Math.min((t-t0)/1700,1),e=1-(1-p)**3;x.clearRect(0,0,c.width,c.height);
  for(const o of d){const ax=(1-e)*o.a+.5,ay=(1-e)*o.b+.6,tam=R/Math.hypot(...o.v[0]);
   const P=o.v.map(([X,Y,Z])=>{const y=Y*Math.cos(ax)-Z*Math.sin(ax),z=Y*Math.sin(ax)+Z*Math.cos(ax);return[X*Math.cos(ay)+z*Math.sin(ay),y,z*Math.cos(ay)-X*Math.sin(ay)]});
   const px=o.cx-(1-e)*innerWidth*.6,py=o.cy-Math.abs(Math.sin(p*9.42))*(1-p)*180;
   for(const f of o.fs.map(f=>({f,z:f.reduce((s,i)=>s+P[i][2],0)/f.length})).sort((a,b)=>a.z-b.z)){
    x.beginPath();f.f.forEach(i=>x.lineTo(px+P[i][0]*tam,py+P[i][1]*tam));x.closePath();
    x.fillStyle=`hsl(354 65% ${22+Math.max(0,f.z)*18}%)`;x.strokeStyle="#f0e6d0";x.lineWidth=1.5;x.fill();x.stroke()}
   if(p==1){x.font=`bold ${R*.8}px system-ui`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=5;x.strokeStyle="#000";x.strokeText(o.n,px,py);x.fillStyle="#fff";x.fillText(o.n,px,py)}}
  if(p<1)return requestAnimationFrame(q);
  const txt=`${msg.quem}: ${msg.titulo} = ${msg.total}`;x.font="bold 22px system-ui";const w=x.measureText(txt).width+40;
  x.fillStyle="#17151f";x.fillRect((c.width-w)/2,c.height*.78,w,48);x.fillStyle="#fff";x.fillText(txt,c.width/2,c.height*.78+24);
  setTimeout(()=>{c.remove();fim?.()},2800)}
 requestAnimationFrame(q);
}
