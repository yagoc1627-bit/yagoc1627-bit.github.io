Object.keys(A).forEach(k=>f.arq.add(new Option(k)));Object.keys(M).forEach(k=>$('#mod').add(new Option(k)));
const info=()=>{const a=A[f.arq.value];$('#info').textContent=`Estilos: ${a[0]}\n${a[1]}\nIniciativa: ${a[2]}º`;vant()};
function vant(){const p=$('#vant'),e=A[f.arq.value][0];p.textContent='';for(const [n,c,d,ok] of [['Choque de Realidade',6,1,true],['Tomar Jeito',3,0,true],['Planejar Fuga',3,0,e.includes('Ligeiro')],['Resistir à Dor',2,1,e.includes('Firme')],['Surpreender',3,0,e.includes('Potente')]]){if(!ok)continue;const b=document.createElement('button');b.type='button';b.textContent=`${n} (${c} PT)`;b.onclick=()=>{if(+f.pt.value<c){msg('PT insuficientes.');return}f.pt.value-=c;f.dados.value=Math.min(6,+f.dados.value+d);msg(n+' usada.');salvar()};p.append(b,' ')}}f.arq.onchange=info;
const resumo=d=>`${d.nome} (${d.arq})\nDados ${d.dados}, PT ${d.pt}, fuga ${d.fuga}\nItem: ${d.item}\nRelação: ${d.relacao}\nDesejo: ${d.desejo}\n${d.notas}`;
const copia=(m,id,d)=>db.doc(`mesas/${m}/fichas/${uid}_${id}`).set({...d,uid});
function abrirFicha(x){atual=x;f.reset();f.foto.value=f.extras.value='';for(const k in x.d)if(f[k])f[k].value=x.d[k];info();medir();campos();$('#dados3d').textContent='';ver('fp',x.d.foto);$('#res').textContent='';show('editar')}
function lista(){const p=$('#lf'),q=$('#passar');p.textContent=q.textContent='';
fichas.forEach(x=>{const c=card(p,`${x.d.nome} (${x.d.arq})`);foto(c,x.d.foto||SEM_FOTO);
btn(c,'Virar modelo',()=>acervo.length>=LIMITES.acervo?barrar(`Limite de ${LIMITES.acervo} itens no acervo.`):me.collection('biblioteca').doc().set({cat:'Modelo de ficha',nome:x.d.nome,txt:x.d.arq,foto:x.d.foto||'',ficha:{...x.d,mesas:[]}}).then(()=>msg('Modelo salvo na biblioteca.')));btn(c,'Abrir',()=>abrirFicha(x));
btn(c,'Duplicar',()=>fichas.length>=LIMITES.fichas?barrar(`Limite de ${LIMITES.fichas} fichas.`):me.collection('fichas').doc().set({...x.d,nome:x.d.nome+' (cópia)',mesas:[]}));
btn(c,'Excluir',e=>{const b=e.target;if(b.textContent==='Excluir'){b.textContent='Confirmar';return}(x.d.mesas||[]).forEach(m=>db.doc(`mesas/${m}/fichas/${uid}_${x.id}`).delete());me.collection('fichas').doc(x.id).delete()});
const s=card(q,x.d.nome);btn(s,'Passar ficha para a mesa',async()=>{const m=mesa,mesas=[...new Set([...(x.d.mesas||[]),m])];await copia(m,x.id,x.d);await me.collection('fichas').doc(x.id).update({mesas});msg('Ficha enviada.')});if((x.d.mesas||[]).includes(mesa))btn(s,'Retirar da mesa',async()=>{await db.doc(`mesas/${mesa}/fichas/${uid}_${x.id}`).delete();await me.collection('fichas').doc(x.id).update({mesas:x.d.mesas.filter(m=>m!==mesa)});msg('Ficha retirada.')})});
if(!fichas.length){card(p,'Nenhuma ficha ainda.');card(q,'Crie uma ficha em Suas fichas.')}inicio();}
$('#nova').onclick=()=>abrirFicha({id:me.collection('fichas').doc().id,d:{}});
f.onsubmit=async e=>{e.preventDefault();const d={...Object.fromEntries(new FormData(f)),mesas:atual.d.mesas||[]};atual={id:atual.id,d:fichas.find(x=>x.id===atual.id)?.d||d};d.mesas=atual.d.mesas||[];atual.d=d;await me.collection('fichas').doc(atual.id).set(d);const r=await Promise.allSettled(d.mesas.map(m=>copia(m,atual.id,d)));msg(r.some(x=>x.status==='rejected')?'Ficha salva, mas uma mesa não aceitou a atualização.':'Ficha salva.')};
$('#rolar').onclick=()=>{const tem=+f.dados.value,n=Math.min(+$('#qt').value,tem),min=$('#estilo').checked?3:4;if(!n){$('#res').textContent='Sem dados.';return}
const r=Array.from({length:n},()=>1+Math.floor(Math.random()*6)),ok=r.filter(v=>v>=min).length;f.dados.value=tem-n+ok;
if(f.arq.value==='Esbelta')f.pt.value=Math.min(10,+f.pt.value+r.filter(v=>v===6).length);
lancar(r,min);$('#res').textContent=`${r.join(', ')}\nSucessos: ${ok}. Perdidos: ${n-ok}. `;hist.unshift(`${f.nome.value||'Sem nome'}: ${r.join(', ')} (${ok} sucesso)`);$('#hist').textContent=hist.slice(0,10).join('\n');salvar()};
const hist=[];
function salvar(){medir();if(f.nome.value.trim())f.requestSubmit()}
function medir(){const b=(n,v,m)=>`${n}  ${'●'.repeat(Math.max(0,Math.min(v,m)))}${'○'.repeat(Math.max(0,m-v))}`;$('#medidor').textContent=[b('Dados',+f.dados.value,6),b('Tensão',+f.pt.value,10),b('Fuga',+f.fuga.value,6)].join('\n')}
f.onchange=salvar;
