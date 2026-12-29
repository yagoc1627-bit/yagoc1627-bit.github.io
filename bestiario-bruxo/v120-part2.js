function rola(f){const r=String(f).replace(/\s/g,'').match(/^(\d{1,2})d(\d{1,2})([+-]\d+)?$/i);if(!r)return null;let t=+(r[3]||0);for(let n=0;n<+r[1];n++)t+=1+Math.floor(Math.random()*+r[2]);return Math.max(0,t)}
const id=(t,s)=>`bruxo-${t}-${s}`;
const item=(b,t,nome,x,y,camada='ATTACHMENT')=>b.id(nome).position({x,y}).attachedTo(t).layer(camada).locked(true).disableHit(true).disableAttachmentBehavior(['ROTATION','SCALE']).build();
const texto=(txt,w,s)=>SDK.buildText().textType('PLAIN').plainText(txt).width(w).height(s*1.3).fontSize(s).padding(0).textAlign('CENTER').fillColor('#ffffff').strokeColor('#000000').strokeWidth(s*.1);
async function barra(t,hp,max){const b=await OBR.scene.items.getItemBounds([t]),w=b.width,a=Math.max(8,w*.09),ids=[id(t,'vf'),id(t,'vv'),id(t,'vt'),id(t,'vb')];
const r=(n,lg,cor,op)=>item(SDK.buildShape().shapeType('RECTANGLE').width(lg).height(a).fillColor(cor).fillOpacity(op).strokeColor('#d9b36c').strokeWidth(n==='vf'?2:0),t,id(t,n),b.min.x,b.max.y);
await OBR.scene.items.deleteItems(ids);const p=Math.max(0,Math.min(1,hp/max||0));await OBR.scene.items.addItems([r('vf',w,'#120d10',.95),r('vv',Math.max(1,w*p),'#c4202b',p?1:0)])}
async function icones(m){const t=m.token,b=await OBR.scene.items.getItemBounds([t]),d=b.width*.26,ids=[];for(let n=0;n<8;n++)ids.push(id(t,'c'+n),id(t,'e'+n));await OBR.scene.items.deleteItems(ids);
const l=(m.efs||[]).map((x,n)=>item(texto(EF[x],d,d*.7),t,id(t,'e'+n),b.min.x+(n%4)*d*.9,b.min.y-d/2+Math.floor(n/4)*d,'TEXT'));if(l.length)await OBR.scene.items.addItems(l)}
async function efeito(de,para,nome,dano){const emoji=/garra/i.test(nome)?'🐾':/mord|presa/i.test(nome)?'🦷':/flecha|arco|besta/i.test(nome)?'🏹':/fogo|chama/i.test(nome)?'🔥':/veneno/i.test(nome)?'☠️':'⚔️';
const a=(await OBR.scene.items.getItemBounds([de||para])).center,z=await OBR.scene.items.getItemBounds([para]),w=z.width,n='fx-'+Date.now();
const f=texto(emoji,w,w*.5).id(n).position({x:a.x-w/2,y:a.y-w/3}).layer('TEXT').disableHit(true).build();await OBR.scene.items.addItems([f]);
for(let k=1;k<=6;k++){await OBR.scene.items.updateItems([n],l=>{l[0].position={x:a.x+(z.center.x-a.x)*k/6-w/2,y:a.y+(z.center.y-a.y)*k/6-w/3}});await new Promise(r=>setTimeout(r,70))}
await OBR.scene.items.updateItems([n],l=>{l[0].text.plainText='💥 −'+dano});setTimeout(()=>OBR.scene.items.deleteItems([n]),1500)}
async function publica(m){if(!OBR||!m.token||!await OBR.scene.isReady())return;m.rev=Date.now();await OBR.scene.items.updateItems([m.token],l=>{l[0].metadata[MK]={hp:+m.pv,max:+m.max,st:0,stm:0,sp:Object.fromEntries(['cabeca','torso','bd','be','pd','pe'].map(k=>[k,m.spl?.[k]??+m.sp])),def:+m.def,marcas:(m.efs||[]).map(x=>EF[x]),rev:m.rev}});await barra(m.token,+m.pv,+m.max);await icones(m)}
async function puxa(){if(!OBR||!await OBR.scene.isReady())return;const l=await OBR.scene.items.getItems();let mud=false;for(const m of L){const v=l.find(t=>t.id===m.token)?.metadata[MK];if(v&&v.rev>(m.rev||0)){m.pv=v.hp;m.spl=v.sp;m.rev=v.rev;mud=true;await barra(m.token,m.pv,m.max)}}if(mud){save();draw()}}
async function atacar(alvo){const{m,a}=mira;mira=null;await OBR.action.setHeight(640);const[t]=await OBR.scene.items.getItems([alvo]),v=t?.metadata[MK];
if(!v){msg('Esse alvo não tem ficha ligada.');return}const dd=d10();let r=d10(),atq=(+a.b||0)+r,x;if(r===10)do{x=d10();atq+=x}while(x===10);if(r===1)atq-=d10();const def=v.def+dd,dif=atq-def;
if(dif<=0){msg(`${a.n}: errou (${atq} contra ${def}).`);return}const bruto=rola(a.dano);if(bruto===null){msg('Escreva o dano como 2d6+2.');return}
const s=d10(),[k,nome,mult]=s===1?['cabeca','cabeça',3]:s<5?['torso','torso',1]:s===5?['bd','braço direito',.5]:s===6?['be','braço esquerdo',.5]:s<9?['pd','perna direita',.5]:['pe','perna esquerda',.5];
const sp=v.sp[k]||0,f=Math.floor(Math.max(0,bruto-sp)*mult)+(dif>15?10:dif>13?8:dif>10?5:dif>7?3:0);if(bruto>sp&&sp>0)v.sp[k]=sp-1;v.hp-=f;v.rev=Date.now();
try{await OBR.scene.items.updateItems([alvo],l=>{l[0].metadata[MK]=v});await barra(alvo,v.hp,v.max);await efeito(m.token,alvo,a.n,f);msg(`${a.n} acertou: ${f} de dano, ${nome}. ${a.ef||''}`)}catch(e){msg('Não consegui alterar o alvo.')}}
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){L[i][k]=e.target.value;if(k==='sp')delete L[i].spl;save()}});
document.addEventListener('change',async e=>{if(e.target.id==='lista'){i=+e.target.value;draw()}else if(['pv','max','sp','def'].includes(e.target.dataset.k))await publica(L[i]);else if(e.target.dataset.k==='nome')draw();
if(e.target.id==='foto'&&e.target.files[0]){const g=new Image();g.onload=()=>{const c=document.createElement('canvas'),q=Math.min(1,600/Math.max(g.width,g.height));c.width=g.width*q;c.height=g.height*q;c.getContext('2d').drawImage(g,0,0,c.width,c.height);L[i].img=c.toDataURL('image/jpeg',.8);save();draw()};g.src=URL.createObjectURL(e.target.files[0])}});
document.addEventListener('click',async e=>{const b=e.target.id,d=e.target.dataset,m=L[i];
if(b==='novo'){L.push(novo());i=L.length-1}if(b==='copiar'){const c={...m,nome:m.nome+' (cópia)',armas:[...m.armas]};delete c.token;L.push(c);i=L.length-1}
if(b==='apagar'){if(Date.now()-confirma>4000){confirma=Date.now();msg('Toque em Apagar de novo para confirmar.');return}L.splice(i,1);if(!L.length)L=[novo()];i=0}
if(b==='add'&&$('an').value){m.armas.push({n:$('an').value,dano:$('ad').value,b:$('ab').value,ef:$('ae').value})}if(d.del)m.armas.splice(+d.del,1);
if(b==='dano'||b==='curar'){m.pv=Math.min(+m.max,+m.pv+(b==='dano'?-1:1)*(+$('q').value||1));save();draw();await publica(m);return}
if(b==='ligar'){const s=OBR&&await OBR.player.getSelection();if(!s?.length){msg('Selecione o token do monstro no mapa do Owlbear.');return}m.token=s[0];save();await publica(m);msg('Token ligado.');return}
if(d.atk){if(!OBR){msg('Funciona só dentro do Owlbear.');return}mira={m,a:m.armas[+d.atk]};await OBR.action.setHeight(140);msg('Toque no alvo no mapa.');return}
if(b==='exp'){$('bk').value=JSON.stringify(L);$('bk').select();try{document.execCommand('copy')}catch(x){}msg('Backup gerado. Guarde fora do app.');return}
if(b==='imp'){try{const n=JSON.parse($('bk').value);if(!n[0].armas)throw 0;L=n;i=0}catch(x){msg('Backup inválido.');return}}
if(['novo','copiar','apagar','add','imp'].includes(b)||d.del){save();draw()}});
draw();
const aviso=t=>{$('st').textContent=t;$('st').hidden=!t};
if(new URLSearchParams(location.search).has('obrref')){aviso('Conectando ao Owlbear…');const espera=setTimeout(()=>aviso('O Owlbear não respondeu. Feche e abra a extensão. A ficha funciona, mas sem token e ataques.'),8000);
import('https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm').then(x=>{SDK=x;const O=x.default;O.onReady(async()=>{try{clearTimeout(espera);const papel=await O.player.getRole();if(papel!=='GM'){$('app').hidden=true;aviso('Só o mestre pode usar. O Owlbear informa seu papel como: '+papel);return}
OBR=O;aviso('');O.scene.items.onChange(()=>puxa().catch(()=>{}));O.player.onChange(p=>{const s=p.selection?.[0];if(mira&&s&&s!==mira.m.token)atacar(s)});await puxa()}catch(e){aviso('Erro ao conectar: '+(e?.message||JSON.stringify(e)))}})}).catch(e=>aviso('Não consegui carregar o Owlbear: '+e.message))}
