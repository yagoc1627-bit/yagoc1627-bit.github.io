
const $=i=>document.getElementById(i),MK='ficha-bruxo/v',d10=()=>1+Math.floor(Math.random()*10),esc=v=>String(v??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const novo=()=>({nome:'Novo monstro',pv:20,max:20,sp:0,def:10,armas:[]});let L=[],i=0,OBR,SDK,mira=null,confirma=0;
try{L=JSON.parse(localStorage.getItem('bestiario')||'[]')}catch(e){}if(!L.length)L=[novo()];
const save=()=>{try{localStorage.setItem('bestiario',JSON.stringify(L))}catch(e){msg('Sem espaço para salvar. Use imagens menores ou apague monstros.')}};
const msg=t=>{$('msg').hidden=false;$('msg').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('msg').hidden=true,6000)};
const campo=(k,v,t='text')=>`<input data-k="${k}" type="${t}" value="${esc(v)}" aria-label="${k}">`,caixa=(t,c)=>`<div class="b"><h3>${t}</h3>${c}</div>`;
function draw(){const m=L[i];$('lista').innerHTML=L.map((x,n)=>`<option value="${n}" ${n===i?'selected':''}>${esc(x.nome)}</option>`).join('');
const st=['INT','REF','DES','CORPO','VEL','EMP','CRI','VON','SORTE','ATORD','CORR','SALTO','EST','FARDO','REC','VIGOR'].map(k=>`<div class="s">${k}${campo(k,m[k]??'')}<button data-rola="${k}" aria-label="Rolar ${k}">🎲</button></div>`).join('');
const area=(k,t)=>caixa(t,`<textarea data-k="${k}" aria-label="${t}">${esc(m[k])}</textarea>`);
$('ficha').innerHTML=`<h1>${campo('nome',m.nome)}</h1><div id="pvb"><div style="width:${Math.max(0,Math.min(100,m.pv/m.max*100||0))}%"></div></div><p>${estado(m)}</p>
<div class="l"><input id="linha" placeholder="INT REF DES CORPO VEL EMP CRI VON SORTE" aria-label="Atributos em uma linha" style="flex:1"><button id="encher">Preencher</button></div>
<div class="l"><button id="ini">Iniciativa</button><button id="defe">Defender</button><button id="atord">Salvaguarda</button><select id="efs" aria-label="Efeito"><option value="">Efeito no token…</option>${Object.keys(EF).map(k=>`<option>${k}</option>`).join('')}</select></div>
<div class="l">${(m.efs||[]).map((e,n)=>`<button data-tira="${n}">${EF[e]} ${e} ✕</button>`).join('')}</div><div class="f"><div>${caixa('Ameaça',campo('ameaca',m.ameaca))}${caixa('Recompensa',campo('rec',m.rec))}${caixa('Armadura',campo('sp',m.sp,'number'))}${caixa('PV atual / máx.',campo('pv',m.pv,'number')+campo('max',m.max,'number'))}${caixa('Defesa base',campo('def',m.def,'number'))}${st}</div>
<div><label><img id="img" ${m.img?`src="${esc(m.img)}"`:''} alt="Toque para escolher a imagem"><input id="foto" type="file" accept="image/*" hidden></label>${area('info','Altura, peso, ambiente, inteligência, organização')}${area('vul','Vulnerabilidades')}${area('hab','Habilidades')}</div></div>
${area('per','Perícias')}${area('saque','Saque')}${area('notas','Descrição e anotações')}<div class="b"><h3>Armas e ataques</h3>${m.armas.map((a,n)=>`<div class="l"><span style="flex:1">${esc(a.n)}: ${esc(a.dano)}, ataque +${+a.b||0} ${esc(a.ef)}</span><button data-atk="${n}">Atacar</button><button data-del="${n}">✕</button></div>`).join('')}
<div class="l"><input id="an" placeholder="Nome (garra, mordida…)" style="flex:1"><input id="ad" placeholder="2d6+2" style="width:80px"><input id="ab" type="number" placeholder="Base" style="width:70px"><input id="ae" placeholder="Efeito" style="flex:1"><button id="add">Adicionar</button></div></div>`}
const EF={'Em chamas':'🔥','Envenenado':'☠️','Sangramento':'🩸','Atordoado':'💫','Congelado':'❄️','Derrubado':'⬇️','Cego':'🙈','Amedrontado':'😱','Imobilizado':'⛓️','Cambaleando':'🌀'};
const estado=m=>+m.pv<=0?'💀 Estado de morte':+m.pv<Math.floor((+m.CORPO+ +m.VON)/2)?'🩸 Ferido: REF, DES, INT e VON pela metade':'Em condições de lutar';
const val=(m,k)=>{let v=+m[k]||0,b=Math.floor((+m.CORPO+ +m.VON)/2);if(+m.pv<=0)return Math.floor(v/3);return +m.pv<b&&['REF','DES','INT','VON'].includes(k)?Math.floor(v/2):v};
function d10x(){let r=d10(),t=r,x;if(r===10)do{x=d10();t+=x}while(x===10);if(r===1)t-=d10();return t}
document.addEventListener('click',async e=>{const m=L[i],b=e.target.id,d=e.target.dataset;
if(d.rola){const v=val(m,d.rola),r=d10x();msg(`${d.rola}: ${r+v} (dado ${r} + ${v})`)}
if(b==='ini'){const r=d10();msg(`Iniciativa: ${r+val(m,'REF')}`)}
if(b==='defe')msg(`Defesa: ${d10x()+ +m.def}`);
if(b==='atord'){const r=d10(),a=Math.min(10,Math.floor((+m.CORPO+ +m.VON)/2));msg(`Salvaguarda: ${r} contra ${a}, ${r<a?'passou':'falhou'}`)}
if(b==='encher'){const n=$('linha').value.match(/\d+/g);if(!n||n.length<9){msg('Digite os 9 atributos, separados por espaço.');return}
['INT','REF','DES','CORPO','VEL','EMP','CRI','VON','SORTE'].forEach((k,j)=>m[k]=+n[j]);const q=Math.floor((m.CORPO+m.VON)/2);
Object.assign(m,{ATORD:Math.min(10,q),CORR:m.VEL*3,SALTO:Math.floor(m.VEL*3/5),EST:q*5,FARDO:m.CORPO*10,REC:q,max:q*5,pv:q*5});save();draw();await publica(m)}
if(d.tira){m.efs.splice(+d.tira,1);save();draw();await publica(m)}});
document.addEventListener('change',async e=>{if(e.target.id!=='efs'||!e.target.value)return;const m=L[i];m.efs=[...(m.efs||[]),e.target.value].slice(0,8);save();draw();await publica(m)});
