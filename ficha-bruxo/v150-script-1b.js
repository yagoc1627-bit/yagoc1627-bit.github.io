const CAT={ef:EFS,wp:[['Adaga','1d6+2','smallblades'],['Espada longa de ferro','2d6+4','swordsmanship'],['Espada longa de aço','4d6+2','swordsmanship'],['Machado de batalha','5d6','melee'],['Lança','3d6+3','staffspear'],['Arco longo','4d6','archery'],['Besta','4d6+2','crossbow']],mg:[['Aard','',5,'Onda de força que empurra e pode derrubar.'],['Igni','5d6',5,'Jato de fogo; pode incendiar.'],['Yrden','',5,'Armadilha mágica no chão.'],['Quen','',5,'Escudo protetor.'],['Axii','',5,'Acalma ou atordoa a mente.']]};
const catalogo=k=>`<select class="cat" data-cat="${k}" aria-label="Adicionar da lista"><option value="">Adicionar da lista…</option>`+CAT[k].map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')+'</select>';
let mira=null;
document.addEventListener('change',e=>{const k=e.target.dataset.cat;if(!k||e.target.value==='')return;const x=CAT[k][+e.target.value];s[k]=s[k]||[];s[k].push(k==='wp'?{n:x[0],dano:x[1],sk:x[2],ef:''}:{n:x[0],dano:x[1],sta:x[2],ef:x[3]});draw()});
async function fim(msg){mira=null;$('mira').hidden=true;try{await OBR.action.setHeight(640)}catch(e){}if(msg)show(msg)}
document.addEventListener('click',async e=>{if(e.target.id==='cancelar'){fim();return}const u=e.target.dataset.usar;if(!u)return;
if(!OBR||!await OBR.scene.isReady()){show('Funciona no Owlbear, com uma cena aberta.');return}
const[k,i]=u.split(':');mira={k,o:s[k][+i]};$('mira').hidden=false;$('alvo').textContent=mira.o.n+': toque no alvo no mapa.';await OBR.action.setHeight(230)});
async function atacar(id){const{k,o}=mira;mira=null;const[tk]=await OBR.scene.items.getItems([id]);if(!tk){fim('Alvo não encontrado.');return}
const{c,stm}=calc(),custo=k==='mg'?+o.sta||0:0;if(custo>stm-s.cans){fim('Stamina insuficiente.');return}
const sk=k==='mg'?SK.find(x=>/Lançar Feit/i.test(x[1])):SK.find(x=>x[2]===o.sk),r=o.dano?dmg(o.dano):null;
if(!r){s.cans+=custo;draw();fim(`${o.n} usado em ${tk.name}. ${o.ef||''}`);return}
const m=tk.metadata[MK]||{hp:+$('mv').value||30,max:+$('mv').value||30,st:0,stm:0,sp:Object.fromEntries(LOC.map(l=>[l[0],+$('mp').value||0])),def:+$('md').value||0,marcas:[]};
const ba=c[sk[0]]+(+s.sk[sk[2]]||0),da=d10(),dd=d10();let atq=ba+da,x;if(da===10)do{x=d10();atq+=x}while(x===10);if(da===1)atq-=d10();const def=m.def+dd,dif=atq-def;s.cans+=custo;
if(dif<=0){draw();fim(`${o.n}: errou. Ataque ${atq} contra defesa ${def}.`);return}
const l=hit(),sp=m.sp[l[0]]||0;let bruto=r.t;if(k==='wp'&&['swordsmanship','smallblades','melee','staffspear'].includes(o.sk))bruto+=Math.ceil((c.BODY-6)/2)*2;
const crit=dif>15?10:dif>13?8:dif>10?5:dif>7?3:0,f=Math.floor(Math.max(0,bruto-sp)*l[2])+crit;
if(bruto>sp&&sp>0)m.sp[l[0]]=sp-1;m.hp=m.hp-f;m.rev=Date.now();
try{await OBR.scene.items.updateItems([id],it=>{it[0].metadata[MK]=m});await desenhar(id,tk,m.max,m.hp,m.stm,m.st,m.marcas||[],f);
draw();fim(`${o.n} acertou ${tk.name} (${atq} contra ${def}): ${f} de dano em ${l[1]}${crit?', crítico':''}.`)}catch(err){draw();fim('Acertou, mas não pude alterar o alvo. O mestre precisa liberar a edição de personagens.')}}
const big=(k,l)=>`<label style="grid-column:1/-1;display:block;margin:6px 0">${l}<textarea data-k="${k}" style="height:64px;display:block">${esc(s.k[k])}</textarea></label>`;
function arvore(){if(!s.arv){s.arv=s.k.arv?[{n:'Anotações antigas',desc:s.k.arv}]:[]}return '<h2>Árvore de habilidades</h2>'+form('arv','<input name="n" placeholder="Nome da habilidade" required><textarea name="desc" placeholder="Descrição"></textarea>')+s.arv.map((o,i)=>`<div class="carta"><b>${esc(o.n)}</b><small>${esc(o.desc)}</small><button data-del="arv" data-i="${i}">Remover</button></div>`).join('')}
addEventListener('storage',e=>{if(e.key===key()&&e.newValue){s=JSON.parse(e.newValue);fill();draw()}});
document.addEventListener('click',e=>{if(e.target.id!=='cheia')return;if(!OBR){show('Funciona só dentro do Owlbear.');return}
if(location.search.includes('cheia'))OBR.modal.close('ficha-bruxo/cheia');else{save();OBR.modal.open({id:'ficha-bruxo/cheia',url:location.pathname+'?cheia=1&slot='+slot,fullScreen:true})}});
if(location.search.includes('cheia')){$('cheia').textContent='Fechar tela cheia';const n=new URLSearchParams(location.search).get('slot')||'0';$('slot').value=n;setTimeout(()=>$('slot').onchange({target:{value:n}}),0)}
document.addEventListener('click',async e=>{const id=e.target.id;if(id!=='ligar'&&id!=='soltar')return;
if(!OBR){show('Funciona só dentro do Owlbear.');return}if(!await OBR.scene.isReady()){show('Abra uma cena primeiro.');return}
const velho=s.token;if(id==='ligar'){const sel=await OBR.player.getSelection();if(!sel?.length){show('Selecione um token no mapa e toque de novo.');return}s.token=sel[0]}else delete s.token;
if(velho&&velho!==s.token)filaB=filaB.then(()=>OBR.scene.items.deleteItems(idsB(velho))).catch(()=>{});draw();show(s.token?'Token ligado.':'Token desligado.')});
function aposRolar(m){const l=FILA;FILA=[];if(!l.length)return;try{rolar3d(l)}catch(e){}
if(OBR){const nome=document.getElementById('nome').value||'Jogador';OBR.broadcast.sendMessage('ficha-bruxo/rolagem',{nome,m,l}).catch(()=>{})}}
if(new URLSearchParams(location.search).has('obrref'))import('https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm').then(x=>{SDK=x;const O=x.default;O.onReady(()=>{OBR=O;draw();O.scene.onReadyChange(r=>{if(r)draw()});O.player.onChange(p=>{const id=p.selection?.[0];if(mira&&id&&id!==s.token)atacar(id)});O.scene.items.onChange(l=>{const t=l.find(i=>i.id===s.token);if(t?.metadata['ficha-bruxo/v']?.rev>(s.rev||0))barras()});O.broadcast.onMessage('ficha-bruxo/rolagem',ev=>{const d=ev.data;try{rolar3d(d.l)}catch(e){}const r=document.getElementById('res');r.hidden=false;r.textContent=d.nome+', '+d.m})})});
