// Biblioteca pessoal: conteúdos reutilizáveis
const CATS=['NPC','Ameaça','Item','Arquétipo','Modelo de ficha','Aventura','Local'];
let acervo=[],minhasMesas=[];const fb=$('#fb');
CATS.forEach(c=>{fb.cat.add(new Option(c));$('#filtro').add(new Option(c))});
$('#filtro').onchange=$('#busca').oninput=()=>estante();
function iniciarBib(){me.collection('biblioteca').onSnapshot(q=>{acervo=q.docs.map(d=>({id:d.id,...d.data()}));
acervo.filter(x=>x.cat==='Arquétipo').forEach(x=>{if(!A[x.nome])f.arq.add(new Option(x.nome));A[x.nome]=[x.estilos||'sem estilos',x.txt,'-']});estante()},fail);
me.collection('mesas').onSnapshot(q=>{minhasMesas=q.docs.map(d=>({id:d.id,nome:d.data().nome}));estante()},fail)}
function escolher(c,rotulo,lista,fn){const s=document.createElement('select');s.add(new Option(rotulo,''));lista.forEach(o=>s.add(new Option(o.nome,o.id)));s.onchange=async()=>{if(!s.value)return;await fn(s.value);s.value='';msg('Feito.')};c.append(s)}
function estante(){inicio();const p=$('#lb'),cat=$('#filtro').value,t=$('#busca').value.toLowerCase();p.textContent='';
const ver_=acervo.filter(x=>(!cat||x.cat===cat)&&(x.nome+' '+x.txt).toLowerCase().includes(t));
ver_.forEach(x=>{const c=card(p,`${x.nome}\n${x.cat}${x.estilos?' · '+x.estilos:''}\n${x.txt||''}`);foto(c,x.foto);
if(x.cat==='NPC'||x.cat==='Ameaça')escolher(c,'Enviar ao elenco da mesa…',minhasMesas,async id=>{const m=await db.doc('mesas/'+id).get();if(m.data().dono!==uid){msg('Só a direção usa o elenco.');throw new Error('Escolha uma mesa sua.')}await me.collection('elenco').doc().set({tipo:'NPC',nome:x.nome,txt:x.txt||'',foto:x.foto||'',mesa:id})});
if(x.cat==='Aventura'||x.cat==='Local')escolher(c,'Publicar no mural de…',minhasMesas,id=>db.doc('mesas/'+id).update({publico:`${x.nome}\n${x.txt}`}));
if(x.cat==='Item')escolher(c,'Entregar à ficha…',fichas.map(y=>({id:y.id,nome:y.d.nome})),id=>{const y=fichas.find(z=>z.id===id).d;return me.collection('fichas').doc(id).update({notas:`${y.notas||''}\nItem: ${x.nome} — ${x.txt||''}`.trim()})});
if(x.cat==='Modelo de ficha')btn(c,'Criar ficha',()=>abrirFicha({id:me.collection('fichas').doc().id,d:{...x.ficha,nome:x.nome,mesas:[]}}));
btn(c,'Editar',()=>{fb.reset();fb.eid.value=x.id;for(const k of ['cat','nome','estilos','txt','foto'])fb[k].value=x[k]||'';ver('bp',x.foto);$('#nb').open=true;fb.scrollIntoView()});
confirmar(c,'Excluir',()=>me.collection('biblioteca').doc(x.id).delete())});
if(!ver_.length)card(p,'Nada por aqui. Toque em "Novo conteúdo".')}
fb.onsubmit=async e=>{e.preventDefault();const {eid,...d}=Object.fromEntries(new FormData(fb));const ref=me.collection('biblioteca').doc(eid||undefined),antigo=acervo.find(x=>x.id===eid);await ref.set({...antigo?.ficha&&{ficha:antigo.ficha},...d});fb.reset();fb.eid.value=fb.foto.value='';ver('bp');$('#nb').open=false;msg('Guardado na biblioteca.')};
const SEM_FOTO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#2a0c13"/><circle cx="72" cy="26" r="13" fill="#e8d5c4"/><path d="M22 100c0-26 10-34 24-34s24 8 24 34z" fill="#09070a"/><circle cx="46" cy="48" r="17" fill="#09070a"/><path d="M38 47h5M50 47h5" stroke="#ff4d67" stroke-width="3"/></svg>');
