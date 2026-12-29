function rola(f){const r=String(f).replace(/\s/g,'').match(/^(\d{1,2})d(\d{1,2})([+-]\d+)?$/i);if(!r)return null;let t=+(r[3]||0);for(let n=0;n<+r[1];n++)t+=1+Math.floor(Math.random()*+r[2]);return Math.max(0,t)}
const id=(t,s)=>`bruxo-${t}-${s}`;
const item=(b,t,nome,x,y,camada='ATTACHMENT')=>b.id(nome).position({x,y}).attachedTo(t).layer(camada).locked(true).disableHit(true).disableAttachmentBehavior(['ROTATION','SCALE']).build();
const texto=(txt,w,s)=>SDK.buildText().textType('PLAIN').plainText(txt).width(w).height(s*1.3).fontSize(s).padding(0).textAlign('CENTER').fillColor('#ffffff').strokeColor('#000000').strokeWidth(s*.1);
async function barra(t,hp,max){const b=await OBR.scene.items.getItemBounds([t]),w=b.width,a=Math.max(8,w*.09),ids=[id(t,'vf'),id(t,'vv'),id(t,'vt'),id(t,'vb')];
const r=(n,lg,cor,op)=>item(SDK.buildShape().shapeType('RECTANGLE').width(lg).height(a).fillColor(cor).fillOpacity(op).strokeColor('#d9b36c').strokeWidth(n==='vf'?2:0),t,id(t,n),b.min.x,b.max.y);
await OBR.scene.items.deleteItems(ids);const p=Math.max(0,Math.min(1,hp/max||0));await OBR.scene.items.addItems([r('vf',w,'#120d10',.95),r('vv',Math.max(1,w*p),'#c4202b',p?1:0)])}
async function icones(m){const t=m.token,b=await OBR.scene.items.getItemBounds([t]),d=b.width*.26,ids=[];for(let n=0;n<8;n++)ids.push(id(t,'c'+n),id(t,'e'+n));await OBR.scene.items.deleteItems(ids);
const l=(m.efs||[]).map((x,n)=>item(texto(EF[x],d,d*.7),t,id(t,'e'+n),b.min.x+(n%4)*d*.9,b.min.y-d/2+Math.floor(n/4)*d,'TEXT'));if(l.length)await OBR.scene.items.addItems(l)}
async function efeito(de,para,fx,dano){const z=await OBR.scene.items.getItemBounds([para]),o=await OBR.scene.items.getItemBounds([de||para]);await OBR.broadcast.sendMessage('bruxo/fx',{fx,dano,a:o.center,z:z.center,u:z.width},{destination:'ALL'})}
async function publica(m){if(!OBR||!m.token||!await OBR.scene.isReady())return;m.rev=Date.now();await OBR.scene.items.updateItems([m.token],l=>{l[0].metadata[MK]={hp:+m.pv,max:+m.max,st:0,stm:0,sp:Object.fromEntries(['cabeca','torso','bd','be','pd','pe'].map(k=>[k,m.spl?.[k]??+m.sp])),def:+m.def,fixa:!!m.fixa,marcas:(m.efs||[]).map(x=>EF[x]),rev:m.rev}});await barra(m.token,+m.pv,+m.max);await icones(m)}
async function puxa(){if(!OBR||!await OBR.scene.isReady())return;const l=await OBR.scene.items.getItems();let mud=false;for(const m of L){const v=l.find(t=>t.id===m.token)?.metadata[MK];if(v&&v.rev>(m.rev||0)){m.pv=v.hp;m.spl=v.sp;m.rev=v.rev;mud=true;await barra(m.token,m.pv,m.max)}}if(mud){save();draw()}}
async function atacar(alvo){const{m,a}=mira;mira=null;await OBR.action.setHeight(800);const[t]=await OBR.scene.items.getItems([alvo]),v=t?.metadata[MK];
if(!v){msg('Esse alvo não tem ficha ligada.');return}const dd=d10();let r=d10(),atq=(+a.b||0)+r,x;if(r===10)do{x=d10();atq+=x}while(x===10);if(r===1)atq-=d10();const def=v.def+dd,dif=atq-def;
if(dif<=0){msg(`${a.n}: errou (${atq} contra ${def}).`);return}const bruto=rola(a.dano);if(bruto===null){msg('Escreva o dano como 2d6+2.');return}
const s=d10(),[k,nome,mult]=s===1?['cabeca','cabeça',3]:s<5?['torso','torso',1]:s===5?['bd','braço direito',.5]:s===6?['be','braço esquerdo',.5]:s<9?['pd','perna direita',.5]:['pe','perna esquerda',.5];
const sp=v.sp[k]||0,f=Math.floor(Math.max(0,bruto-sp)*mult)+(dif>15?10:dif>13?8:dif>10?5:dif>7?3:0);if(bruto>sp&&sp>0)v.sp[k]=sp-1;v.hp-=f;v.rev=Date.now();
try{await OBR.scene.items.updateItems([alvo],l=>{l[0].metadata[MK]=v});await barra(alvo,v.hp,v.max);await efeito(m.token,alvo,a.fx||a.n,f);msg(`${a.n} acertou: ${f} de dano, ${nome}. ${a.ef||''}`)}catch(e){msg('Não consegui alterar o alvo.')}}
document.addEventListener('change',async e=>{if(e.target.id==='fixa'){L[i].fixa=e.target.checked;save();await publica(L[i])}});
