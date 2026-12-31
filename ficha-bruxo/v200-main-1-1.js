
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
const idsB=t=>['vf','vv','vt','sf','sv','st','vb','sb','if','it',...[0,1,2,3,4,5,6,7].flatMap(i=>['c'+i,'e'+i])].map(x=>'bruxo-'+t+'-'+x);
const EFS=[['Em chamas','🔥'],['Envenenado','☠️'],['Sangramento','🩸'],['Atordoado','💫'],['Congelado','❄️'],['Derrubado','⬇️'],['Cego','🙈'],['Surdo','🔇'],['Amedrontado','😱'],['Náusea','🤢'],['Intoxicado','🍺'],['Sufocando','😮‍💨'],['Desarmado','✋'],['Agarrado','🤼'],['Imobilizado','⛓️'],['Cambaleando','🌀'],['Alucinando','👁️'],['Escudo Quen','🛡️'],['Abençoado','🌟'],['Amaldiçoado','💀'],['Dormindo','💤'],['Invisível','👻']],icone=n=>(EFS.find(x=>x[0].toLowerCase()===String(n).toLowerCase())||[0,'✨'])[1];
const MK='ficha-bruxo/v';
function barras(perda){if(!OBR||!s.token)return;filaB=filaB.then(async()=>{if(!await OBR.scene.isReady())return;const t=s.token,[tk]=await OBR.scene.items.getItems([t]);if(!tk)return;const m=tk.metadata[MK];
if(m&&m.rev>(s.rev||0)){s.rev=m.rev;if(m.gasto){const a=s.wp?.[s.arma||0];if(a)a.conf=Math.max(0,(+a.conf||0)-m.gasto)}for(const[l,t]of m.fer||[])s.k['fe_'+l]=t;s.dano=calc().hp-m.hp;for(const k in m.sp)s.k['sp_'+k]=m.sp[k];s.ult=m.hp;fill();draw();return}
const{hp,v,c,stm}=calc(),dodge=SK.find(x=>/Esquiv/i.test(x[1])),marcas=[...LOC.filter(l=>s.k['fe_'+l[0]]).map(()=>'🩹'),...s.ef.map(o=>icone(o.n))].slice(0,8);
const sp=Object.fromEntries(LOC.map(l=>[l[0],Math.max(+s.k['sp_'+l[0]]||0,RACA[s.k.rc]?.pp||0)]));
await OBR.scene.items.updateItems([t],i=>{i[0].metadata[MK]={hp:v,max:hp,st:stm-s.cans,stm,sp,def:defesa(c),dp:s.k.defp||'esq',marcas,rev:s.rev||0}});
await desenhar(t,tk,hp,v,stm,stm-s.cans,marcas,perda)}).catch(()=>show('Não consegui atualizar o token. Verifique as permissões da sala.'))}
async function desenhar(t,tk,hp,v,stm,st,marcas,perda){const bb=await OBR.scene.items.getItemBounds([t]),w=bb.width,a=Math.max(14,w*.13),x=bb.min.x,itens=[];
const base=(i,id,px,py,camada='NOTE')=>i.disableAutoZIndex(true).zIndex(Date.now()+(camada==='TEXT'?9:0)).id('bruxo-'+t+'-'+id).position({x:px,y:py}).attachedTo(t).layer(camada).locked(true).disableHit(true).disableAttachmentBehavior(['ROTATION','SCALE']).visible(tk.visible);
const ret=(id,py,lg,alt,cor,op,borda)=>base(SDK.buildShape().shapeType('RECTANGLE').width(lg).height(alt).fillColor(cor).fillOpacity(op).strokeColor('#d9b36c').strokeWidth(borda),id,x,py).build();
const texto=(id,txt,px,py,lg,tam,cor,camada)=>base(SDK.buildText().textType('PLAIN').plainText(txt).width(lg).height(tam*1.2).padding(0).fontSize(tam).lineHeight(1).textAlign('CENTER').fillColor(cor).strokeColor('#000000').strokeWidth(tam*.12),id,px,py,camada).build();
[[v/hp,'#c4202b','v',`❤ ${v}/${hp}`],[st/stm,'#1fa55a','s',`⚡ ${st}/${stm}`]].slice(0,stm?2:1).forEach(([r,cor,id,rot],n)=>{itens.push(texto(id+'t',rot,x,bb.max.y+n*(a+4),w,a*.8,'#ffffff','TEXT'));const py=bb.max.y+n*(a+4),lg=w*Math.max(0,Math.min(1,r||0));
itens.push(ret(id+'f',py,w,a,'#120d10',.95,2),ret(id+'v',py,Math.max(1,lg),a,cor,lg?1:0,0),ret(id+'b',py+a*.12,Math.max(1,lg),a*.28,'#ffffff',lg?.3:0,0))});
if(t===s.token){const py=bb.max.y+2*(a+4),arma=(s.wp||[]).find(o=>o.conf!==undefined&&o.conf!=='');itens.push(ret('if',py,w,a,'#1b141c',.95,2),texto('it',`🛡 ${+s.k.sp_torso||0}  ⚔ ${arma?arma.conf:'–'}  ✦ ${+s.k.vig||0}`,x,py,w,a*.75,'#f6e7c4','TEXT'))}
const d=w*.26;marcas.forEach((m,i)=>{const px=x+d/2+(i%4)*d*.85,py=bb.min.y+Math.floor(i/4)*d*.9;itens.push(base(SDK.buildShape().shapeType('CIRCLE').width(d).height(d).fillColor('#1b141c').fillOpacity(.9).strokeColor('#d9b36c').strokeWidth(2),'c'+i,px,py).build(),texto('e'+i,m,px-d/2,py-d*.36,d,d*.6,'#ffffff','TEXT'))});
await OBR.scene.items.deleteItems(idsB(t));await OBR.scene.items.addItems(itens);
if(perda){const n=Date.now(),hit=[texto('h'+n,'💥',x,bb.center.y-w*.4,w,w*.55,'#ff3b30','TEXT'),texto('n'+n,'−'+perda,x,bb.center.y-w*.15,w,w*.34,'#ffffff','TEXT')];
await OBR.scene.items.addItems(hit);setTimeout(()=>OBR.scene.items.deleteItems(hit.map(i=>i.id)),1500)}}
