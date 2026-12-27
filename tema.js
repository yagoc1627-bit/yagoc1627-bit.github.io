// Fotos por link, capas das mesas, medidores, cor e música
const valida=u=>/^(data:image\/|https:\/\/)/.test(u||'');
const no=(t,cl,txt)=>{const e=document.createElement(t);if(cl)e.className=cl;if(txt)e.textContent=txt;return e};
document.querySelectorAll('input[data-p]').forEach(inp=>{const u=no('input');u.type='url';u.placeholder='ou cole o link da imagem (https)';u.setAttribute('aria-label','Link da imagem');
u.onchange=e=>{e.stopPropagation();const v=u.value.trim();if(v&&!valida(v)){msg('Use um link que comece com https://');return}inp.form.foto.value=v;ver(inp.dataset.p,v);if(inp.form===f)salvar()};inp.closest('label').after(u)});
// medidores ilustrados
const DES={dado:'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM8 7a1.5 1.5 0 100 3 1.5 1.5 0 100-3zM16 14a1.5 1.5 0 100 3 1.5 1.5 0 100-3z',gota:'M12 2C8 9 5 12 5 16a7 7 0 0014 0c0-4-3-7-7-14z',porta:'M6 2h12v20H6zM14 11v3h2v-3z',caveira:'M12 2a9 8 0 00-5 14v5h10v-5a9 8 0 00-5-14zM8.500 9a2 2 0 110 4 2 2 0 010-4zM15.500 9a2 2 0 110 4 2 2 0 010-4z',olho:'M1 12C6 3 18 3 23 12 18 21 6 21 1 12zM12 8a4 4 0 100 8 4 4 0 100-8z'};
function medidores(lista_){const p=no('div','medidores');for(const [nome,d,v,max] of lista_){const n=+v||0,l=no('div','med');l.append(no('b','',`${nome} ${n}${max?'/'+max:''}`));const s=no('div');for(let i=0;i<(max||Math.min(n,12));i++){const g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('viewBox','0 0 24 24');g.setAttribute('class',i<n?'cheio':'');const c=document.createElementNS(g.namespaceURI,'path');c.setAttribute('d',d);c.setAttribute('fill-rule','evenodd');g.append(c);s.append(g)}l.append(s);p.append(l)}return p}
const doJogador=x=>medidores([['Pilha de dados',DES.dado,x.dados,6],['Pontos de Tensão',DES.gota,x.pt,10],['Pilha de fuga',DES.porta,x.fuga,6]]);
const doAssassino=x=>medidores([['Pilha de dados',DES.dado,x.dados],['Pontos de Horror',DES.caveira,x.ph],['Testes de Susto',DES.olho,x.sustos]]);
medir=()=>{$('#medidor').textContent='';$('#medidor').append(doJogador({dados:f.dados.value,pt:f.pt.value,fuga:f.fuga.value}))};
const medA=()=>{$('#medA').textContent='';$('#medA').append(doAssassino({dados:g.dados.value,ph:g.ph.value,sustos:g.sustos.value}))};
g.addEventListener('change',medA);g.addEventListener('click',()=>setTimeout(medA));medA();
const jogadorBase=jogador;jogador=d=>{jogadorBase(d);const c=$('#na').lastElementChild;c.insertBefore(doJogador(d.data()),c.querySelector('button'))};
// capas das mesas
function capaMesa(o){const b=no('button','capa-mesa');b.append(no('span','',o.nome));b.onclick=()=>abrirMesa(o.id);
db.doc('mesas/'+o.id).get().then(s=>{if(!s.exists)return;const d=s.data();b.firstChild.textContent=d.nome;if(valida(d.banner))b.style.backgroundImage=`url("${encodeURI(decodeURI(d.banner))}")`;if(d.cor)b.style.borderColor=d.cor},()=>{});return b}
function listarMesas(){for(const id of ['#lm','#rm']){const p=$(id);p.textContent=minhasMesas.length?'':'Você ainda não tem mesas.';minhasMesas.forEach(o=>p.append(capaMesa(o)))}}
const inicioBase=inicio;inicio=()=>{inicioBase();listarMesas()};
// música
const audio=new Audio();audio.loop=true;let tocando='',mesaSom='',parado=true;
function parar(){audio.pause();$('#yt').textContent='';parado=true;$('#tocar').textContent='▶ Música tema'}
async function tocar(){parar();const u=tocando,id=mesaSom;if(!u)return;const yt=u.match(/(?:youtu\.be\/|[?&]v=|shorts\/)([\w-]{11})/);
if(yt){const i=no('iframe');i.src=`https://www.youtube.com/embed/${yt[1]}?autoplay=1&loop=1&playlist=${yt[1]}`;i.allow='autoplay';i.title='Música tema';$('#yt').append(i)}
else{if(u.startsWith('arquivo:')){if(audio.dataset.u!==u){let t='';for(let i=0;i<+u.split(':')[1];i++)t+=(await db.doc(`mesas/${id}/musica/${i}`).get()).data().t;if(u!==tocando)return;audio.src=t;audio.dataset.u=u}}else if(audio.dataset.u!==u){audio.src=u;audio.dataset.u=u}
try{await audio.play()}catch{msg('Toque em ▶ para ouvir a música.');return}}
parado=false;$('#tocar').textContent='⏸ Pausar música'}
$('#tocar').onclick=()=>parado?tocar():parar();
$('#arq-som').onchange=async e=>{const a=e.target.files[0];if(!a)return;if(a.size>3e6){msg('Áudio grande demais: o máximo é 3 MB.');return}const id=mesa;msg('Enviando áudio…');
const t=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(a)}),n=Math.ceil(t.length/7e5);
try{for(let i=0;i<n;i++)await db.doc(`mesas/${id}/musica/${i}`).set({t:t.slice(i*7e5,(i+1)*7e5)});$('#fm').musica.value=`arquivo:${n}:${Date.now()}`;msg('Áudio enviado. Toque em Salvar mesa.')}catch(x){fail(x)}};
// cor e música de cada mesa
function tirarTema(){parar();tocando='';$('#som').hidden=true}
const campanhaBase=campanha;campanha=(id,dono)=>{tirarTema();mesaSom=id;$('#mesa').style.setProperty('--tema','#b3173a');campanhaBase(id,dono);
subs.push(db.doc('mesas/'+id).onSnapshot(s=>{const d=s.data();$('#mesa').style.setProperty('--tema',d.cor||'#b3173a');const m=(d.musica||'').trim();
if(dono&&!$('#editar-mesa').open){$('#fm').cor.value=d.cor||'#b3173a';$('#fm').musica.value=m}
$('#som').hidden=!m;if(m!==tocando){tocando=/^(https:\/\/|arquivo:)/.test(m)?m:'';tocando?tocar():parar()}},fail))};
const showBase=show;show=v=>{showBase(v);if(v!=='mesa')tirarTema()};
