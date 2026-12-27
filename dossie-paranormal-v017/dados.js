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
const unit=a=>{const L=Math.hypot(...a)||1;return a.map(x=>x/L)};
function gira(p,k,a){const c=Math.cos(a),s=Math.sin(a),x=vet(k,p),d=dot(k,p)*(1-c);return p.map((v,i)=>v*c+x[i]*s+k[i]*d)}
function toque(ctx,t,forca){const o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";o.frequency.value=180+Math.random()*420;g.gain.setValueAtTime(.12*forca,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.08)}
function som(){try{const a=new AudioContext();[0,.34,.66,.95,1.2,1.42,1.6].forEach((t,i)=>toque(a,a.currentTime+t+.05,1-i*.12));setTimeout(()=>a.close(),3000)}catch{}}
function prepara(o,i,col,R,total){
 const v=V[o.f],raio=Math.hypot(...v[0]),fs=faces(v).map(ids=>{const p=ids.map(k=>v[k]),c=[0,1,2].map(j=>p.reduce((s,q)=>s+q[j],0)/p.length);let n=unit(vet(sub(p[1],p[0]),sub(p[2],p[0])));if(dot(n,c)<0)n=n.map(x=>-x);
  const topo=unit(sub(p[0],c));const u=unit(sub(topo,n.map(x=>x*dot(topo,n))));return{ids,c,n,u,r:vet(u,n)}});
 const alvo=(o.n-1)%fs.length,f=fs[alvo],base=p=>gira(gira([dot(f.r,p),dot(f.u,p),dot(f.n,p)],[1,0,0],-.22),[0,1,0],.18);
 const linhas=Math.ceil(total/col),lin=Math.floor(i/col),naLinha=Math.min(col,total-lin*col);
 return{...o,v,fs,alvo,base,esc:R/raio,R,cx:innerWidth/2+(i%col-(naLinha-1)/2)*R*2.7,cy:innerHeight*.52+(lin-(linhas-1)/2)*R*2.7,
  eixo:unit([Math.random()-.5,Math.random()-.5,Math.random()-.5]),voltas:12+Math.random()*9,lado:Math.random()<.5?-1:1}}
function desenha(x,o,p){
 const e=1-(1-p)**3,ang=(1-e)*o.voltas,quique=Math.abs(Math.sin(p*Math.PI*3.5))*(1-p)**1.6;
 const px=o.cx+o.lado*(1-e)*innerWidth*.55,py=o.cy-quique*innerHeight*.33;
 x.fillStyle=`rgba(0,0,0,${.45-quique*.3})`;x.beginPath();x.ellipse(px+10,o.cy+o.R*.95,o.R*(1-quique*.4),o.R*.28,0,0,7);x.fill();
 const rot=q=>gira(o.base(q),o.eixo,ang),proj=q=>{const k=7/(7-q[2]*o.esc/o.R);return[px+q[0]*o.esc*k,py-q[1]*o.esc*k]};
 const P=o.v.map(q=>proj(rot(q)));
 o.fs.map((f,i)=>({f,i,n:rot(f.n)})).filter(a=>a.n[2]>0).sort((a,b)=>a.n[2]-b.n[2]).forEach(({f,i,n})=>{
  const luz=Math.max(0,dot(n,unit([-.4,.6,.7]))),brilho=luz**14;
  x.beginPath();f.ids.forEach(k=>x.lineTo(...P[k]));x.closePath();x.lineJoin="round";
  x.fillStyle=`hsl(352 ${70-brilho*30}% ${11+luz*27+brilho*30}%)`;x.fill();x.strokeStyle=`rgba(255,214,190,${.35+luz*.4})`;x.lineWidth=2;x.stroke();
  // número pintado no plano da face
  const h=Math.hypot(...sub(o.v[f.ids[0]],f.c))*.012,c=proj(rot(f.c)),d=proj(rot(f.c.map((v,j)=>v+f.r[j]*h))),b=proj(rot(f.c.map((v,j)=>v-f.u[j]*h)));
  const num=(i-o.alvo+o.n-1+o.f*3)%o.f+1,dpr=devicePixelRatio;
  x.save();x.setTransform((d[0]-c[0])*dpr,(d[1]-c[1])*dpr,(b[0]-c[0])*dpr,(b[1]-c[1])*dpr,c[0]*dpr,c[1]*dpr);
  x.font=`bold ${o.f==20?40:o.f==6?70:48}px Georgia`;x.textAlign="center";x.textBaseline="middle";x.fillStyle=p==1&&i==o.alvo?"#ffe27a":"#f5ead6";x.fillText(num+(num==6||num==9?".":""),0,0);x.restore()});
}
export function lancar(msg,fim){
 const c=document.createElement("canvas"),dpr=devicePixelRatio;c.width=innerWidth*dpr;c.height=innerHeight*dpr;
 c.style.cssText="position:fixed;inset:0;width:100%;height:100%;z-index:99;pointer-events:none";document.body.append(c);
 const x=c.getContext("2d"),lista=msg.dados.slice(0,20),col=Math.min(lista.length,5),R=Math.max(34,Math.min(innerWidth/13,innerHeight/10,72));
 const d=lista.map((o,i)=>prepara(o,i,col,R,lista.length));let t0;som();
 function q(t){t0??=t;const p=Math.min((t-t0)/2200,1);x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,innerWidth,innerHeight);
  d.forEach(o=>desenha(x,o,p));
  if(p<1)return requestAnimationFrame(q);
  const txt=`${msg.quem}: ${msg.titulo} = ${msg.total}`;x.font="bold 22px system-ui";x.textAlign="center";x.textBaseline="middle";
  const w=Math.min(x.measureText(txt).width+48,innerWidth-16),y=Math.min(innerHeight-70,Math.max(...d.map(o=>o.cy))+R*1.6);
  x.fillStyle="#17151ff2";x.strokeStyle="#c02e3a";x.lineWidth=2;x.beginPath();x.roundRect((innerWidth-w)/2,y,w,52,14);x.fill();x.stroke();x.fillStyle="#fff";x.fillText(txt,innerWidth/2,y+26,w-20);
  setTimeout(()=>{c.remove();fim?.()},3000)}
 requestAnimationFrame(q);
}
