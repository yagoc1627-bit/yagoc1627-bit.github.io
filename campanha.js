// Mural, sessões, jogadores e segredos de cada mesa
let banidos=[];
function aba(n){document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==n);document.querySelectorAll('[data-aba]').forEach(b=>b.setAttribute('aria-current',b.dataset.aba===n))}
document.querySelectorAll('[data-aba]').forEach(b=>b.onclick=()=>aba(b.dataset.aba));
$('#copiar').onclick=()=>navigator.clipboard.writeText($('#link').textContent.split('\n')[1]).then(()=>msg('Link copiado.'),()=>msg('Copie o link manualmente.'));
const confirmar=(p,t,fn)=>btn(p,t,e=>{const b=e.target;b.textContent===t?b.textContent='Confirmar':fn()});
const barra=(v,m)=>'●'.repeat(Math.max(0,Math.min(+v||0,m)))+'○'.repeat(Math.max(0,m-(+v||0)));
function jogador(doc){const d=doc.data(),c=card($('#na'),`${d.nome} (${d.arq})\nDados ${barra(d.dados,6)}\nTensão ${barra(d.pt,10)}\nFuga ${barra(d.fuga,6)}\nItem: ${d.item}\nRelação: ${d.relacao}\nDesejo: ${d.desejo}\n${d.notas}${JSON.parse(d.extras||'[]').map(e=>`\n${e.n}: ${e.v}`).join('')}`);foto(c,d.foto);
confirmar(c,'Remover jogador',async()=>{const m=mesa;await db.doc('mesas/'+m).update({banidos:[...new Set([...banidos,d.uid])]});await db.doc(`mesas/${m}/fichas/${doc.id}`).delete();msg('Jogador removido.')})}
function campanha(id,dono){const m=db.doc('mesas/'+id);banidos=[];
document.querySelectorAll('.so').forEach(e=>e.hidden=!dono);aba('geral');lista();$('#pub').value='';$('#nses').textContent='0';$('#njog').textContent='0';$('#capa').style.backgroundImage=$('#desc').textContent='';$('#fs').reset();
subs.push(m.onSnapshot(s=>{const d=s.data();banidos=d.banidos||[];$('#tm').textContent=d.nome;$('#desc').textContent=d.desc||'';$('#capa').style.backgroundImage=d.banner?.startsWith('data:image/')?`url("${d.banner}")`:'';
if(dono&&!$('#editar-mesa').open){const g_=$('#fm');g_.nome.value=d.nome;g_.desc.value=d.desc||'';g_.foto.value=d.banner||'';ver('mp',d.banner)}$('#mural').textContent=banidos.includes(uid)?'A direção removeu você desta mesa.':d.publico||'Nenhum aviso ainda.';if(dono&&document.activeElement!==$('#pub'))$('#pub').value=d.publico||'';
$('#ban').textContent='';if(dono&&banidos.length){const c=card($('#ban'),`Removidos: ${banidos.length}`);confirmar(c,'Readmitir todos',()=>m.update({banidos:[]}))}},fail));
subs.push(db.collection(`mesas/${id}/sessoes`).onSnapshot(q=>{const p=$('#ls');$('#nses').textContent=q.docs.length;p.textContent='';q.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>(b.data+b.criada).localeCompare(a.data+a.criada)).forEach(x=>{const c=card(p,`${x.titulo}  ${x.data.split('-').reverse().join('/')}\n${x.resumo}`);if(dono)confirmar(c,'Excluir',()=>db.doc(`mesas/${id}/sessoes/${x.id}`).delete())});if(!q.docs.length)card(p,'Nenhuma sessão registrada.')},fail));
$('#spub').onclick=()=>m.update({publico:$('#pub').value}).then(()=>msg('Aviso publicado.'),fail);
$('#fs').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));await db.collection(`mesas/${id}/sessoes`).doc().set({...d,criada:String(Date.now())});e.target.reset();msg('Sessão registrada.')};
$('#editar-mesa').open=false;if(dono)caderno(id);
$('#fm').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));await m.update({nome:d.nome,desc:d.desc,banner:d.foto});await me.collection('mesas').doc(id).set({nome:d.nome});$('#editar-mesa').open=false;msg('Mesa atualizada.')}}
