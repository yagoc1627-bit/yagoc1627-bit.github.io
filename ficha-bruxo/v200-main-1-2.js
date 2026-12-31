const CAT={ef:EFS,wp:[['Adaga','1d6+2','smallblades'],['Espada longa de ferro','2d6+4','swordsmanship'],['Espada longa de aço','4d6+2','swordsmanship'],['Machado de batalha','5d6','melee'],['Lança','3d6+3','staffspear'],['Arco longo','4d6','archery'],['Besta','4d6+2','crossbow']],mg:[['Aard','',5,'Onda de força que empurra e pode derrubar.'],['Igni','5d6',5,'Jato de fogo; pode incendiar.'],['Yrden','',5,'Armadilha mágica no chão.'],['Quen','',5,'Escudo protetor.'],['Axii','',5,'Acalma ou atordoa a mente.']]};
const catalogo=k=>`<select class="cat" data-cat="${k}" aria-label="Adicionar da lista"><option value="">Adicionar da lista…</option>`+CAT[k].map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')+'</select>';
let mira=null;
document.addEventListener('change',e=>{const k=e.target.dataset.cat;if(!k||e.target.value==='')return;const x=CAT[k][+e.target.value];s[k]=s[k]||[];s[k].push(k==='wp'?{n:x[0],dano:x[1],sk:x[2],ef:''}:{n:x[0],dano:x[1],sta:x[2],ef:x[3]});draw()});
async function fim(msg){mira=null;$('mira').hidden=true;try{await tam(640)}catch(e){}if(msg)show(msg)}
document.addEventListener('click',async e=>{if(e.target.id==='cancelar'){fim();return}const u=e.target.dataset.usar;if(!u)return;
if(!OBR||!await OBR.scene.isReady()){show('Funciona no Owlbear, com uma cena aberta.');return}
const[k,i]=u.split(':');mira={k,o:s[k][+i]};$('mira').hidden=false;$('alvo').textContent=mira.o.n+': toque no alvo no mapa.';await tam(230)});
async function atacar(id){const{k,o,est:mira_est}=mira;mira=null;const[tk]=await OBR.scene.items.getItems([id]);if(!tk){fim('Alvo não encontrado.');return}
const{c,stm}=calc(),custo=k==='mg'?+o.sta||0:0;if(custo>stm-s.cans){fim('Stamina insuficiente.');return}
const sk=k==='mg'?SK.find(x=>/Lançar Feit/i.test(x[1])):SK.find(x=>x[2]===o.sk),r=o.dano?dmg(o.dano):null;
if(!r){s.cans+=custo;draw();await anima(o.fx,id,0);fim(`${o.n} usado em ${tk.name}. ${o.ef||''}`);return}
const temFicha=!!tk.metadata[MK],m=tk.metadata[MK]||{hp:+$('mv').value||30,max:+$('mv').value||30,st:0,stm:0,sp:Object.fromEntries(LOC.map(l=>[l[0],+$('mp').value||0])),def:+$('md').value||0,marcas:[]};
const est=k==='wp'?mira_est||s.k.est||'normal':'normal',extra=s.k.extra?1:0;
if(extra&&custo+3>stm-s.cans){fim('Sem stamina para a ação extra.');return}s.cans+=custo+extra*3;
const ba=c[sk[0]]+(+s.sk[sk[2]]||0)+mods(sk[1]).t-(est==='forte'?3:0)-extra*3,res=[];let total=0;
for(let n=0;n<(est==='rapido'?2:1)&&m.hp>0;n++){const da=d10(),dd=m.fixa?0:d10();let atq=ba+da,x;if(da===10)do{x=d10();atq+=x}while(x===10);if(da===1)atq-=d10();const def=m.def+dd,dif=atq-def;
if(dif<=0){if(m.dp==='bloq'||m.dp==='aparar')m.gasto=(m.gasto||0)+1;res.push(`errou (${atq} contra ${def})`);continue}
const l=hit(),sp=m.sp[l[0]]||0;let bruto=(n?dmg(o.dano):r).t;if(k==='wp'&&['swordsmanship','smallblades','melee','staffspear','brawling'].includes(o.sk))bruto+=Math.ceil((c.BODY-6)/2)*2;if(est==='forte')bruto*=2;
const cr=dif>15?['mortal',10]:dif>13?['difícil',8]:dif>10?['complexo',5]:dif>7?['simples',3]:null,f=Math.floor(Math.max(0,bruto-sp)*l[2])+(cr?cr[1]:0);
if(bruto>sp&&sp>0)m.sp[l[0]]=sp-1;if(cr)(m.fer=m.fer||[]).push([l[0],'Crítico '+cr[0]]);m.hp-=f;total+=f;res.push(`${f} em ${l[1]} (${atq} contra ${def})${cr?', crítico '+cr[0]:''}`)}
m.rev=Date.now();await anima(o.fx,id,total);
try{await OBR.scene.items.updateItems([id],it=>{it[0].metadata[MK]=m});await desenhar(id,tk,m.max,m.hp,m.stm,m.st,m.marcas||[],total,{pp:m.sp.torso,cf:m.cf,vig:m.vig,num:m.num});
draw();fim(`${o.n} em ${tk.name}: ${res.join('; ')}. ${temFicha?'':'Alvo sem ficha ligada.'}`)}catch(err){draw();fim('Não pude alterar o alvo. O mestre precisa liberar a edição de personagens.')}}
document.addEventListener('click',e=>{const n=e.target.dataset.gasta;if(n===undefined)return;const o=s.wp[+n];o.conf=Math.max(0,(+o.conf||0)-1);draw()});
document.addEventListener('change',e=>{if(/^(vig|sp_torso)$/.test(e.target.dataset.k||''))barras()});
const SOC={Igual:[],Tolerado:[[/Sedu|Carisma|Persuas|Lideran/,-1]],Odiado:[[/Sedu|Carisma|Persuas|Lideran/,-2]],Temido:[[/Intimida/,1],[/Carisma/,-1]]};
const EFM={'Cego':{REF:-3,DEX:-3},'Derrubado':{REF:-2,DEX:-2},'Cambaleando':{REF:-2,DEX:-2},'Congelado':{SPD:-3,REF:-1},'Intoxicado':{REF:-2,DEX:-2,INT:-2}},TURNO={'Em chamas':5,'Envenenado':3,'Sangramento':2,'Sufocando':3};
const RACA={'Humano':{sk:[[/Dedu/,1]],nota:'+1 em Dedução.'},'Elfo':{sk:[[/Belas Artes/,1],[/Arco/,2]],nota:'+1 Belas Artes, +2 Arco.'},'Anão':{sk:[[/Negóc/,1]],pp:2,carga:25,nota:'+1 Negócios, PP natural 2, +25 kg de carga.'},'Bruxo':{sk:[[/Consci/,1]],st:{REF:1,DEX:1,EMP:-4},nota:'REF +1, DEX +1, EMP −4, +1 Consciência.'}};
const mods=nm=>{let t=0,q=[];const r=RACA[s.k.rc];(r?.sk||[]).forEach(([re,v])=>{if(re.test(nm)){t+=v;q.push(s.k.rc+' '+(v>0?'+':'')+v)}});(s.soc||[]).forEach(x=>SOC[x].forEach(([re,v])=>{if(re.test(nm)){t+=v;q.push(x+' '+(v>0?'+':'')+v)}}));return{t,q:q.length?' ['+q.join(', ')+']':''}};
function social(){return '<h2 style="grid-column:1/-1">Raça e posição social</h2><div style="grid-column:1/-1"><label>Raça <select id="raca"><option value="">Sem automação</option>'+Object.keys(RACA).map(n=>`<option ${s.k.rc===n?'selected':''}>${n}</option>`).join('')+'</select></label><small>'+(RACA[s.k.rc]?.nota||'')+'</small><div class="l">'+Object.keys(SOC).map(n=>`<label><input type="checkbox" data-soc="${n}" ${(s.soc||[]).includes(n)?'checked':''}> ${n}</label>`).join('')+'</div></div>'}
document.addEventListener('change',e=>{if(e.target.id==='raca'){s.k.rc=e.target.value;draw()}const n=e.target.dataset.soc;if(n){s.soc=(s.soc||[]).filter(x=>x!==n);if(e.target.checked)s.soc.push(n);draw()}});
document.addEventListener('click',e=>{if(e.target.id!=='turno')return;const d=s.ef.reduce((a,o)=>a+(TURNO[o.n]||0),0);if(!d){show('Nenhum efeito ativo causa dano por turno.');return}s.dano+=d;draw();show(`Fim do turno: ${d} de dano dos efeitos.`)});
const selfx=(v,alvo)=>`<select name="fx" aria-label="Animação" ${alvo?`data-fxi="${alvo}"`:''} style="max-width:150px"><option value="">Sem animação</option>`+Object.keys(FXD).map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')+'</select>';
const opt=(k,l,ops)=>`<label class="l"><span>${l}</span><select data-op="${k}">`+ops.map(([v,t])=>`<option value="${v}" ${s.k[k]===v?'selected':''}>${t}</option>`).join('')+'</select></label>';
function defesa(c){const t=s.k.defp||'esq',b=id=>+s.sk[id]||0,d=SK.find(x=>/Esquiv/i.test(x[1])),arma=s.wp?.[s.arma||0]?.sk||'swordsmanship';return t==='repo'?c.DEX+b('athletics'):t==='bloq'?c.REF+b(arma):t==='aparar'?c.REF+b(arma)-3:c.REF+b(d?.[2])}
function opcoes(){return '<h2>Opções de combate</h2>'+opt('est','Golpe',[['normal','Normal'],['rapido','Rápido (2 ataques)'],['forte','Forte (−3, dano dobrado)']])+opt('defp','Minha defesa',[['esq','Esquivar'],['repo','Reposicionar'],['bloq','Bloquear'],['aparar','Aparar (−3)']])+`<label class="l"><input type="checkbox" id="extra" ${s.k.extra?'checked':''}> Ação extra (3 STA, −3)</label><button id="inic">Rolar iniciativa</button>`}
