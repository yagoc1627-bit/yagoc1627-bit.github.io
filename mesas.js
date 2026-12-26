Object.keys(T).forEach(k=>g.am.add(new Option(k)));
function ai(){const [a,t]=T[g.am.value];for(const [i,sel] of [g.ac1,g.ac2].entries()){const v=sel.value;sel.length=0;a.forEach(x=>sel.add(new Option(x)));sel.value=a.includes(v)?v:a[i]}$('#ai').textContent='Intento único: '+t;$('#kill').hidden=g.tipo.value==='NPC'}
g.am.onchange=g.tipo.onchange=ai;ai();
$('#mod').onchange=e=>{const m=M[e.target.value];if(!m)return;g.tipo.value='Assassino';g.nome.value=e.target.value;g.am.value=m[0];ai();['am2','dados','ph','sustos','ac1','ac2','apav'].forEach((k,i)=>g[k].value=m[i+1])};
async function abrirMesa(id){const s=await db.doc('mesas/'+id).get();if(!s.exists){msg('Mesa não encontrada.');return}
subs.forEach(u=>u());subs=[];mesa=id;const {nome,dono}=s.data();await me.collection('mesas').doc(id).set({nome});
$('#tm').textContent=nome;$('#link').textContent='Link de convite:\n'+location.origin+location.pathname+'?mesa='+id;$('#na').textContent=$('#le').textContent='';limpar();show('mesa');
campanha(id,dono===uid);
if(dono!==uid)return;
subs.push(db.collection(`mesas/${id}/fichas`).onSnapshot(q=>{$('#na').textContent='';q.forEach(jogador);$('#njog').textContent=new Set(q.docs.map(x=>x.data().uid)).size;if(!q.docs.length)card($('#na'),'Ninguém enviou ficha. Compartilhe o link de convite.')},fail),
me.collection('elenco').where('mesa','==',id).onSnapshot(q=>{$('#le').textContent='';q.forEach(d=>{const x=d.data(),c=card($('#le'),x.tipo==='NPC'?`${x.nome} (NPC)\n${x.txt}`:`${x.nome}: ${x.am||''} ${x.am2||''}\nDados ${x.dados??'-'}, PH ${x.ph??'-'}, sustos ${x.sustos??'-'}\nAções: ${x.ac1||''}, ${x.ac2||''}\nApavoro: ${x.apav||''}\n${x.txt}`);foto(c,x.foto);
btn(c,'Editar',()=>{limpar();g.eid.value=d.id;g.tipo.value=x.tipo;if(x.am)g.am.value=x.am;ai();for(const k of ['nome','am2','ac1','ac2','apav','dados','ph','sustos','txt','foto'])if(x[k]!=null)g[k].value=x[k];ver('gp',x.foto);g.scrollIntoView()});
btn(c,'Excluir',e=>{const b=e.target;b.textContent==='Excluir'?b.textContent='Confirmar':d.ref.delete()})})},fail))}
$('#criar').onclick=async()=>{const nome=$('#nm').value.trim();if(!nome)return;const r=db.collection('mesas').doc();await r.set({nome,dono:uid});$('#nm').value='';abrirMesa(r.id)};
$('#ir').onclick=()=>{const id=$('#lk').value.trim().split('mesa=').pop();if(/^\w+$/.test(id))abrirMesa(id);else msg('Link inválido.')};
g.onsubmit=async e=>{e.preventDefault();const {eid,...d}={...Object.fromEntries(new FormData(g)),mesa};await (eid?me.collection('elenco').doc(eid):me.collection('elenco').doc()).set(d);limpar();msg('Guardado.')};
function limpar(){g.reset();g.eid.value=g.foto.value='';ver('gp');ai()}
