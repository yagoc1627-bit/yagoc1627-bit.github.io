// Conta e perfil público
const fperf=$('#fperf');let meuPerfil=null,perfis=[],vendoPerfis=false;
function preencher(d){fperf.reset();for(const k of ['nome','desc','estilo','papel','foto'])if(d[k])fperf[k].value=d[k];fperf.querySelectorAll('[name=dias]').forEach(c=>c.checked=d.dias?.includes(c.value));ver('pf-img',d.foto)}
async function checarPerfil(){try{const s=await db.doc('perfis/'+uid).get();if(s.exists){meuPerfil=s.data();preencher(meuPerfil)}else{show('perfil');msg('Crie sua conta para continuar.')}}catch(e){fail(e)}}
const bibBase=iniciarBib;iniciarBib=()=>{bibBase();checarPerfil()};
fperf.onsubmit=async e=>{e.preventDefault();const fd=new FormData(fperf),d={...Object.fromEntries(fd),dias:fd.getAll('dias'),atualizado:Date.now()};
try{await db.doc('perfis/'+uid).set(d);const novo=!meuPerfil;meuPerfil=d;if(novo)show('home');msg('Conta salva.')}catch(x){fail(x)}};
$('#sair-conta').onclick=()=>firebase.auth().signOut().then(()=>location.reload(),fail);
function listarPerfis(){const p=$('#perfis'),t=$('#busca-p').value.toLowerCase();p.textContent='';
const l=perfis.filter(x=>[x.nome,x.desc,x.estilo,x.papel,...(x.dias||[])].join(' ').toLowerCase().includes(t));
l.forEach(x=>{const c=card(p,`${x.nome}\n${x.papel}\nEstilo: ${x.estilo||'-'}\nDias: ${x.dias?.join(', ')||'-'}\n${x.desc||''}`);foto(c,x.foto||SEM_FOTO)});if(!l.length)card(p,'Nenhum perfil encontrado.')}
$('#busca-p').oninput=listarPerfis;
document.querySelectorAll('[data-v=comu]').forEach(b=>b.addEventListener('click',()=>{if(meuPerfil&&!$('#fc').apelido.value)$('#fc').apelido.value=meuPerfil.nome.slice(0,30);if(vendoPerfis)return;vendoPerfis=true;db.collection('perfis').onSnapshot(q=>{perfis=q.docs.map(d=>d.data());listarPerfis()},fail)}));
