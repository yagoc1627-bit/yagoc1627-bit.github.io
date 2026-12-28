// Comunidade (só aparece quem quiser) e apagar campanha
let pulso=null,dadosCom=null,pessoas=[],ouvindo=false;
const eu_=()=>db.doc('comunidade/'+uid),fc=$('#fc');
function listarPessoas(){const p=$('#online');p.textContent='';const agora=pessoas.filter(x=>Date.now()-x.visto<18e4);
agora.forEach(x=>card(p,`🟢 ${x.apelido}\n${x.papel==='mestre'?'Mestra(e) procurando jogadores':'Jogador(a) procurando mesa'}\n${x.recado||''}`));if(!agora.length)card(p,'Ninguém on-line agora.')}
function bater(){if(dadosCom&&!document.hidden)eu_().set({...dadosCom,visto:Date.now()}).catch(fail)}
function ficarOnline(d){dadosCom=d;clearInterval(pulso);pulso=setInterval(bater,6e4);bater()}
document.querySelectorAll('[data-v=comu]').forEach(b=>b.addEventListener('click',async()=>{if(!ouvindo){ouvindo=true;db.collection('comunidade').onSnapshot(q=>{pessoas=q.docs.map(d=>d.data());listarPessoas()},fail);setInterval(listarPessoas,3e4);
const s=await eu_().get();if(s.exists){const d=s.data();for(const k of ['apelido','papel','recado'])fc[k].value=d[k]||''}}listarPessoas()}));
fc.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(fc));ficarOnline(d);msg('Você está visível na comunidade.')};
$('#sair-com').onclick=()=>{dadosCom=null;clearInterval(pulso);eu_().delete().then(()=>msg('Você saiu da lista.'),fail)};
document.addEventListener('visibilitychange',bater);
// apagar ou sair da campanha
confirmar($('#zona'),'🗑️ Apagar / sair da campanha',async()=>{const id=mesa;try{const s=await db.doc('mesas/'+id).get(),dona=s.data().dono===uid;msg('Apagando…');subs.forEach(u=>u());subs=[];await apagarMesa({id,dona});show('mesas');msg(dona?'Campanha apagada.':'Você saiu da campanha.')}catch(e){fail(e)}});
