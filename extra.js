// Envio de arquivos, aviso de som, cutscenes e paredes
const vok=u=>valida(u)||/^db:/.test(u||''),baixados={};
async function enviarArq(file){if(file.size>30*1048576)throw new Error('O limite é 30 MB.');const b=new Uint8Array(await file.arrayBuffer()),P=9e5,n=Math.ceil(b.length/P),id='a'+Date.now(),m=mesa;
for(let i=0;i<n;i++){msg(`Enviando ${i+1} de ${n}…`);await db.doc(`mesas/${m}/arq/${id}_${i}`).set({b:firebase.firestore.Blob.fromUint8Array(b.slice(i*P,(i+1)*P))})}msg('Arquivo enviado.');return`db:${id}:${n}:${/\.glb$/i.test(file.name)?'model/gltf-binary':file.type}`}
function urlDe(u){if(!u.startsWith('db:'))return Promise.resolve(u);const m=mesa;return baixados[u]||(baixados[u]=(async()=>{const[,id,n,tipo]=u.split(':'),partes=[];for(let i=0;i<+n;i++)partes.push((await db.doc(`mesas/${m}/arq/${id}_${i}`).get()).data().b.toUint8Array());return URL.createObjectURL(new Blob(partes,{type:tipo}))})().catch(e=>{delete baixados[u];throw e}))}
document.querySelectorAll('[data-alvo]').forEach(i=>i.onchange=async()=>{const a=i.files[0],t=$('#'+i.dataset.alvo);if(!a)return;try{const u=await enviarArq(a);t.value=t.tagName==='TEXTAREA'&&t.value?t.value+'\n'+u:u}catch(e){fail(e)}i.value=''});
function perguntar(sim){const p=$('#ask');p.hidden=false;$('#ask-sim').onclick=()=>{p.hidden=true;sim()};$('#ask-nao').onclick=()=>p.hidden=true}
let cutVista=0;
function fecharCut(){const c=$('#cut');c.hidden=true;$('#cut-v').pause();$('#cut-v').removeAttribute('src')}
async function cutscene(k){if(!k){fecharCut();return}if(k.t===cutVista||Date.now()-k.t>6e5)return;cutVista=k.t;const c=$('#cut'),v=$('#cut-v'),av=$('#cut-aviso'),tx=$('#cut-som');c.hidden=false;tx.hidden=true;av.textContent='Carregando cena…';
try{v.src=await urlDe(k.u)}catch{av.textContent='Não consegui carregar a cena.';return}if(c.hidden||k.t!==cutVista)return;av.textContent='';v.muted=false;
try{await v.play()}catch{v.muted=true;v.play().catch(()=>{});tx.hidden=false}tx.onclick=()=>{v.muted=false;v.play();tx.hidden=true}}
$('#cut-v').onerror=()=>{if(!$('#cut').hidden)$('#cut-aviso').textContent='Esse vídeo não abre neste aparelho.'};
// área visível de uma luz, parando nas paredes
function visao(y,cx,cy,r,segs){y.beginPath();for(let i=0;i<=240;i++){const a=i/240*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);let d=r;for(const[x1,y1,x2,y2]of segs){const sx=x2-x1,sy=y2-y1,den=dx*sy-dy*sx;if(!den)continue;const t=((x1-cx)*sy-(y1-cy)*sx)/den,s=((x1-cx)*dy-(y1-cy)*dx)/den;if(t>0&&t<d&&s>=0&&s<=1)d=t}y.lineTo(cx+dx*d,cy+dy*d)}y.fill()}
