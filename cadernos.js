// Caderno da direção: pastas, subpastas e páginas
function caderno(mesaId){const col=me.collection('paginas'),p=$('#cad');let itens=[],pasta='',aberta='';
const desenhar=()=>{const atual=itens.find(x=>x.id===pasta),pg=itens.find(x=>x.id===aberta);p.textContent='';
const trilha=[];for(let x=atual;x;x=itens.find(y=>y.id===x.pai))trilha.unshift(x);
const nav=document.createElement('div');nav.className='trilha';btn(nav,'📒 Caderno',()=>{pasta=aberta='';desenhar()});trilha.forEach(x=>btn(nav,'› '+x.nome,()=>{pasta=x.id;aberta='';desenhar()}));p.append(nav);
if(pg){const t=document.createElement('input'),a=document.createElement('textarea');t.value=pg.nome;a.value=pg.txt||'';a.rows=14;t.setAttribute('aria-label','Título da página');a.setAttribute('aria-label','Texto da página');
const gravar=()=>col.doc(pg.id).update({nome:t.value.trim()||'Sem título',txt:a.value}).then(()=>msg('Página salva.'),fail);
t.onchange=a.onchange=()=>{pg.nome=t.value;pg.txt=a.value;gravar()};p.append(t,a);btn(p,'Salvar página',gravar);confirmar(p,'Excluir página',()=>{aberta='';col.doc(pg.id).delete()});return}
const nome=document.createElement('input');nome.placeholder='Nome da pasta ou página';nome.setAttribute('aria-label',nome.placeholder);p.append(nome);
const criar=tipo=>{const n=nome.value.trim();if(!n){msg('Digite um nome.');return}const ref=col.doc();if(tipo==='pagina')aberta=ref.id;ref.set({mesa:mesaId,tipo,pai:pasta,nome:n,txt:''}).catch(fail)};
btn(p,'📁 Nova pasta',()=>criar('pasta'));btn(p,'📄 Nova página',()=>criar('pagina'));
const filhos=itens.filter(x=>(x.pai||'')===pasta).sort((a,b)=>b.tipo.localeCompare(a.tipo)||a.nome.localeCompare(b.nome));
filhos.forEach(x=>{const b=document.createElement('button');b.className='item';b.textContent=(x.tipo==='pasta'?'📁 ':'📄 ')+x.nome;b.onclick=()=>{if(x.tipo==='pasta')pasta=x.id;else aberta=x.id;desenhar()};p.append(b)});
if(!filhos.length)card(p,'Pasta vazia.');
if(atual&&!filhos.length)confirmar(p,'Excluir esta pasta',()=>{pasta=atual.pai||'';col.doc(atual.id).delete()})};
// não redesenha enquanto a pessoa digita numa página
subs.push(col.where('mesa','==',mesaId).onSnapshot(q=>{itens=q.docs.map(d=>({id:d.id,...d.data()}));const e=document.activeElement;if(!(p.querySelector('textarea')&&p.contains(e)&&e.matches('input,textarea')))desenhar()},fail));
// leva as anotações antigas para uma página
const antigo=me.collection('segredos').doc(mesaId);antigo.get().then(async s=>{const txt=s.exists&&s.data().txt;if(!txt)return;await col.doc('antigo-'+mesaId).set({mesa:mesaId,tipo:'pagina',pai:'',nome:'Anotações antigas',txt});await antigo.delete()}).catch(fail)}
