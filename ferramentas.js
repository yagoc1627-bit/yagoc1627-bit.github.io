// Painel inicial, campos personalizados e ferramentas
function inicio(){for(const [id,lista_,abrir,vazio] of [['#rf',fichas.map(x=>({nome:x.d.nome,foto:x.d.foto,x})),o=>abrirFicha(o.x),'Crie seu primeiro personagem.'],['#rm',minhasMesas,o=>abrirMesa(o.id),'Você ainda não tem mesas.']]){const p=$(id);p.textContent=lista_.length?'':vazio;
lista_.forEach(o=>{const b=document.createElement('button');b.className='capa';const i=new Image();i.src=o.foto?.startsWith('data:image/')?o.foto:SEM_FOTO;i.alt='';const t=document.createElement('span');t.textContent=o.nome;b.append(i,t);b.onclick=()=>abrir(o);p.append(b)})}}
$('#atalho-novo').onclick=()=>$('#nova').click();
// campos personalizados
function extras(){try{return JSON.parse(f.extras.value||'[]')}catch{return[]}}
function campos(){const p=$('#cx');p.textContent='';extras().forEach((e,i)=>{const l=document.createElement('label');l.textContent=e.n;const v=document.createElement('input');v.value=e.v;v.onchange=ev=>{ev.stopPropagation();const a=extras();a[i].v=v.value;f.extras.value=JSON.stringify(a);salvar()};l.append(v);p.append(l);confirmar(p,'Remover '+e.n,()=>{f.extras.value=JSON.stringify(extras().filter((_,j)=>j!==i));campos();salvar()})})}
$('#addc').onclick=()=>{const n=$('#nc').value.trim();if(!n)return;f.extras.value=JSON.stringify([...extras(),{n,v:''}]);$('#nc').value='';campos();salvar()};
// ferramentas
const d=n=>1+Math.floor(Math.random()*n);
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const q=Math.max(1,Math.min(12,+$('#tq').value||1)),n=+b.dataset.d,r=Array.from({length:q},()=>d(n));if(n===6)lancar(r,4,$('#dados-t'));else $('#dados-t').textContent='';$('#tr').textContent=`${q}d${n}: ${r.join(', ')}\nTotal: ${r.reduce((a,c)=>a+c)}`});
$('#susto').onclick=()=>{const q=Math.max(1,Math.min(12,+$('#jog').value||1));$('#sr').textContent=Array.from({length:q},(_,i)=>{const v=d(6);return`Jogador ${i+1}: ${v} ${v>=4?'passou':'falhou, descarta o dado'}`}).join('\n')};
$('#ferir').onclick=()=>{const v=d(6);$('#sr').textContent=v===6?'6: morte instantânea (ou Mutilar).':`${v}: Ferida com marcador ${v}, mais 1 Sequela.`};
Object.keys(A).slice(0,8).forEach(k=>{const l=document.createElement('label');l.className='chip';const c=document.createElement('input');c.type='checkbox';c.value=k;l.append(c,' '+k);$('#ini').append(l)});
$('#ini').onchange=()=>{const s=[...document.querySelectorAll('#ini :checked')].map(c=>c.value).sort((a,b)=>A[a][2]-A[b][2]);$('#or').textContent=[...s,'Assassino'].map((n,i)=>`${i+1}. ${n}`).join('\n')};
let ph=+(localStorage.getItem('ph')||0);
function horror(v){ph=Math.max(0,ph+v);try{localStorage.setItem('ph',ph)}catch{}$('#ph').textContent=ph+' PH'}
[['Beijo',1],['Morte no Encontro',1],['Saiu ferida',1],['Choque de Realidade',1],['Falhou no Susto',1],['Armadilha',2],['Todos tentam fugir no 1º turno',4],['Gastar 1',-1],['Gastar 4',-4]].forEach(([n,v])=>btn($('#intentos'),`${n} ${v>0?'+'+v:v}`,()=>horror(v)));horror(0);
