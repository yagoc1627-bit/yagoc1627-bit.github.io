
let FILA=[],OBR=null,T3=null,anim=0;
function dado(n){const v=1+Math.floor(Math.random()*n);FILA.push([n,v]);return v}
function faces(n){const V=(x,y,z)=>new THREE.Vector3(x,y,z);
if(n===6)return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(a=>{const c=V(...a),u=V(a[1],a[2],a[0]),w=c.clone().cross(u);return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>c.clone().addScaledVector(u,i).addScaledVector(w,j).multiplyScalar(.75))});
const H=1.25,z=H*(1-Math.cos(Math.PI/5))/(1+Math.cos(Math.PI/5)),R=k=>V(Math.cos(k*Math.PI/5),Math.sin(k*Math.PI/5),k%2?-z:z),F=[];
for(let k=0;k<10;k++)F.push([V(0,0,k%2?-H:H),R(k-1),R(k),R(k+1)]);return F}
function malha(n,val){const g=new THREE.Group(),F=faces(n);let fim;F.forEach((f,i)=>{const c=f.reduce((a,v)=>a.add(v),new THREE.Vector3()).divideScalar(f.length);
const nor=f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).normalize();if(nor.dot(c)<0){nor.negate();f.reverse()}
const up=(n===6?f[0].clone().add(f[1]).multiplyScalar(.5):f.reduce((a,v)=>Math.abs(v.z)>Math.abs(a.z)?v:a)).clone().sub(c);up.addScaledVector(nor,-up.dot(nor)).normalize();const dir=up.clone().cross(nor);
const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#7a2426';x.fillRect(0,0,128,128);x.fillStyle='#ffe3ae';x.font='bold 46px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1+(i===5||i===8?'.':''),64,64);
const pos=[],uv=[];for(let t=1;t<f.length-1;t++)for(const v of [f[0],f[t],f[t+1]]){pos.push(v.x,v.y,v.z);const d=v.clone().sub(c);uv.push(.5+d.dot(dir)/1.6,.5+d.dot(up)/1.6)}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide})));
g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(f),new THREE.LineBasicMaterial({color:0xee9b3a})));
if(i+1===val)fim=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir,up,nor)).invert()});return [g,fim]}
function rolar3d(lista){if(!window.THREE)return;const l=lista.filter(d=>d[0]===6||d[0]===10).slice(0,8);if(!l.length)return;
const cv=document.getElementById('c3d'),W=innerWidth,H=Math.min(innerHeight,420);cv.style.display='block';cv.style.top=(innerHeight-H)/2+'px';
T3=T3||new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});T3.setSize(W,H);const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-W/2,W/2,H/2,-H/2,-500,500);
const col=Math.min(l.length,4),tam=Math.min(48,W/(col*3)),ds=l.map(([n,v],i)=>{const [g,q]=malha(n,v);g.scale.setScalar(tam);const x=(i%col-(col-1)/2)*tam*2.7,y=l.length>4?(i<4?1:-1)*tam*1.4:0;sc.add(g);return {g,q,x,y,e:new THREE.Vector3(Math.random(),Math.random(),Math.random()).normalize(),s:i%2?1:-1}});
const t0=performance.now(),id=++anim;(function f(t){if(id!==anim)return;const k=Math.min(1,(t-t0)/1300),r=1-Math.pow(1-k,3);
for(const d of ds){d.g.quaternion.setFromAxisAngle(d.e,(1-r)*14).multiply(d.q);d.g.position.set(d.x+(1-r)*W*.6*d.s,d.y+Math.abs(Math.sin(k*Math.PI*3))*(1-k)*90,0)}
T3.render(sc,cam);if(k<1)requestAnimationFrame(f);else setTimeout(()=>{if(id===anim)cv.style.display='none'},1500)})(t0)}
let SDK=null,filaB=Promise.resolve();
const idsB=t=>['vf','vv','vt','sf','sv','st'].map(x=>'bruxo-'+t+'-'+x);
function barras(){if(!OBR||!s.token)return;const t=s.token,{hp,v}=calc(),st=hp-s.cans;
filaB=filaB.then(async()=>{if(!await OBR.scene.isReady())return;const[tk]=await OBR.scene.items.getItems([t]);if(!tk)return;
const b=await OBR.scene.items.getItemBounds([t]),w=b.width,a=Math.max(12,w*.13),x=b.min.x,ids=idsB(t),itens=[];
const base=(i,id,y)=>i.id(id).position({x,y}).attachedTo(t).layer('ATTACHMENT').locked(true).disableHit(true).disableAttachmentBehavior(['ROTATION','SCALE']).visible(tk.visible);
const ret=(id,y,lg,cor)=>base(SDK.buildShape().shapeType('RECTANGLE').width(lg).height(a).fillColor(cor).fillOpacity(1).strokeWidth(0),id,y).build();
[[v,'#b3262a','Vida',0],[st,'#2f8f4e','Stamina',3]].forEach(([val,cor,nome,i],n)=>{const y=b.max.y+n*(a+2);
itens.push(ret(ids[i],y,w,'#111111'),ret(ids[i+1],y,Math.max(1,w*(hp?Math.max(0,val)/hp:0)),cor),
base(SDK.buildText().textType('PLAIN').plainText(`${nome} ${val}/${hp}`).width(w).height(a).padding(0).fontSize(a*.8).lineHeight(1).textAlign('CENTER').textAlignVertical('MIDDLE').fillColor('#ffffff'),ids[i+2],y).build())});
await OBR.scene.items.deleteItems(ids);await OBR.scene.items.addItems(itens)}).catch(()=>show('Não consegui desenhar as barras. Peça ao mestre permissão para criar anexos.'))}
document.addEventListener('click',async e=>{const id=e.target.id;if(id!=='ligar'&&id!=='soltar')return;
if(!OBR){show('Funciona só dentro do Owlbear.');return}if(!await OBR.scene.isReady()){show('Abra uma cena primeiro.');return}
const velho=s.token;if(id==='ligar'){const sel=await OBR.player.getSelection();if(!sel?.length){show('Selecione um token no mapa e toque de novo.');return}s.token=sel[0]}else delete s.token;
if(velho&&velho!==s.token)filaB=filaB.then(()=>OBR.scene.items.deleteItems(idsB(velho))).catch(()=>{});draw();show(s.token?'Token ligado.':'Token desligado.')});
function aposRolar(m){const l=FILA;FILA=[];if(!l.length)return;try{rolar3d(l)}catch(e){}
if(OBR){const nome=document.getElementById('nome').value||'Jogador';OBR.broadcast.sendMessage('ficha-bruxo/rolagem',{nome,m,l}).catch(()=>{})}}
if(new URLSearchParams(location.search).has('obrref'))import('https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm').then(x=>{SDK=x;const O=x.default;O.onReady(()=>{OBR=O;draw();O.scene.onReadyChange(r=>{if(r)draw()});O.broadcast.onMessage('ficha-bruxo/rolagem',ev=>{const d=ev.data;try{rolar3d(d.l)}catch(e){}const r=document.getElementById('res');r.hidden=false;r.textContent=d.nome+', '+d.m})})});
