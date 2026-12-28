// Meus arquivos: limites por pessoa e exclusão
const LIMITES={fichas:10,mesas:3,acervo:50,mb:100};
const meusDocs=async c=>(await me.collection(c).get()).docs.map(d=>({id:d.id,...d.data()}));
const barrar=t=>{msg(t+' Apague algo em Meus arquivos.');alert(t+' Apague algo em Meus arquivos.')};
async function mesasMinhas(){const l=await meusDocs('mesas'),s=await Promise.all(l.map(m=>db.doc('mesas/'+m.id).get()));return l.map((m,i)=>({...m,dona:s[i].exists&&s[i].data().dono===uid}))}
const abrirBase=abrirFicha;abrirFicha=x=>{if(!fichas.some(y=>y.id===x.id)&&fichas.length>=LIMITES.fichas)return barrar(`Limite de ${LIMITES.fichas} fichas.`);abrirBase(x)};
const criarBase=$('#criar').onclick;$('#criar').onclick=async e=>{if((await mesasMinhas()).filter(m=>m.dona).length>=LIMITES.mesas)return barrar(`Limite de ${LIMITES.mesas} mesas.`);criarBase(e)};
const acervoBase=fb.onsubmit;fb.onsubmit=e=>{if(!fb.eid.value&&acervo.length>=LIMITES.acervo){e.preventDefault();return barrar(`Limite de ${LIMITES.acervo} itens no acervo.`)}return acervoBase(e)};
const enviarBase=enviarArq;enviarArq=async file=>{const usado=(await meusDocs('arquivos')).reduce((s,a)=>s+a.tam,0);if(usado+file.size>LIMITES.mb*1048576)throw new Error(`Limite de ${LIMITES.mb} MB em arquivos. Apague algo em Meus arquivos.`);
const m=mesa,u=await enviarBase(file),[,id,n]=u.split(':');await me.collection('arquivos').doc(id).set({nome:file.name,tam:file.size,n:+n,mesa:m});return u};
async function limpar_(caminho){const q=await db.collection(caminho).get();await Promise.all(q.docs.map(d=>db.doc(caminho+'/'+d.id).delete().catch(()=>{})))}
async function apagarArquivo(a){for(let i=0;i<a.n;i++)await db.doc(`mesas/${a.mesa}/arq/${a.id}_${i}`).delete();await me.collection('arquivos').doc(a.id).delete()}
async function apagarFicha(x){for(const m of x.d.mesas||[])await db.doc(`mesas/${m}/fichas/${uid}_${x.id}`).delete().catch(()=>{});await me.collection('fichas').doc(x.id).delete()}
async function apagarMesa(m){if(m.dona){for(const a of (await meusDocs('arquivos')).filter(a=>a.mesa===m.id))await apagarArquivo(a);
const base='mesas/'+m.id;for(const c of (await db.collection(base+'/cenas').get()).docs){await limpar_(`${base}/cenas/${c.id}/tokens`);await limpar_(`${base}/cenas/${c.id}/portas`);await db.doc(`${base}/cenas/${c.id}`).delete()}
for(const s of ['sessoes','fichas','pings','vtt','musica','arq'])await limpar_(`${base}/${s}`);
for(const p of (await meusDocs('paginas')).filter(p=>p.mesa===m.id))await me.collection('paginas').doc(p.id).delete();
await db.doc(base).delete()}else for(const x of fichas.filter(x=>x.d.mesas?.includes(m.id))){await db.doc(`mesas/${m.id}/fichas/${uid}_${x.id}`).delete().catch(()=>{});await me.collection('fichas').doc(x.id).update({mesas:x.d.mesas.filter(i=>i!==m.id)})}
await me.collection('mesas').doc(m.id).delete()}
async function painelMeus(){const p=$('#meus-lista');p.textContent='Carregando…';try{const [ms,ar]=await Promise.all([mesasMinhas(),meusDocs('arquivos')]);p.textContent='';
const grupo=(titulo,usado,max,un,itens)=>{const d=document.createElement('details');d.className='box';const s=document.createElement('summary');s.textContent=`${titulo}: ${usado} de ${max}${un}`;const m=document.createElement('progress');m.max=max;m.value=usado;d.append(s,m);
itens.forEach(([nome,rotulo,fn])=>{const l=document.createElement('div');l.className='linha';const n=document.createElement('span');n.textContent=nome;l.append(n);confirmar(l,rotulo,async()=>{msg('Apagando…');try{await fn();await painelMeus();msg('Apagado.')}catch(e){fail(e)}});d.append(l)});p.append(d)};
grupo('🔪 Fichas',fichas.length,LIMITES.fichas,'',fichas.map(x=>[x.d.nome,'Apagar',()=>apagarFicha(x)]));
grupo('🕯️ Mesas que criei',ms.filter(m=>m.dona).length,LIMITES.mesas,'',ms.map(m=>[m.nome+(m.dona?'':' (participo)'),m.dona?'Apagar':'Sair',()=>apagarMesa(m)]));
grupo('📚 Acervo',acervo.length,LIMITES.acervo,'',acervo.map(x=>[`${x.nome} (${x.cat})`,'Apagar',()=>me.collection('biblioteca').doc(x.id).delete()]));
grupo('🎬 Arquivos enviados',+(ar.reduce((s,a)=>s+a.tam,0)/1048576).toFixed(1),LIMITES.mb,' MB',ar.map(a=>[`${a.nome} · ${(a.tam/1048576).toFixed(1)} MB`,'Apagar',()=>apagarArquivo(a)]))}catch(e){p.textContent='';fail(e)}}
document.querySelectorAll('[data-v=meus]').forEach(b=>b.addEventListener('click',painelMeus));
