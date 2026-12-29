
const $=i=>document.getElementById(i),MK='ficha-bruxo/v',d10=()=>1+Math.floor(Math.random()*10),esc=v=>String(v??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const novo=()=>({nome:'Novo monstro',pv:20,max:20,sp:0,def:10,armas:[]});let L=[],i=0,OBR,SDK,mira=null,confirma=0;
try{L=JSON.parse(localStorage.getItem('bestiario')||'[]')}catch(e){}if(!L.length)L=[novo()];
const save=()=>{try{localStorage.setItem('bestiario',JSON.stringify(L))}catch(e){msg('Sem espaço para salvar. Use imagens menores ou apague monstros.')}};
const msg=t=>{$('msg').hidden=false;$('msg').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('msg').hidden=true,6000)};
const campo=(k,v,t='text')=>`<input data-k="${k}" type="${t}" value="${esc(v)}" aria-label="${k}">`,caixa=(t,c)=>`<div class="b"><h3>${t}</h3>${c}</div>`;
function draw(){const m=L[i];$('lista').innerHTML=L.map((x,n)=>`<option value="${n}" ${n===i?'selected':''}>${esc(x.nome)}</option>`).join('');
const sts=ks=>ks.map(k=>`<div class="s">${k}${campo(k,m[k]??'')}<button data-rola="${k}" aria-label="Rolar ${k}">🎲</button></div>`).join('');
const area=(k,t)=>caixa(t,`<textarea data-k="${k}" aria-label="${t}">${esc(m[k])}</textarea>`);
$('ficha').innerHTML=`<h1>${campo('nome',m.nome)}</h1><div id="pvb"><div style="width:${Math.max(0,Math.min(100,m.pv/m.max*100||0))}%"></div></div><p>${estado(m)}</p>
<div class="l"><input id="linha" placeholder="INT REF DES CORPO VEL EMP CRI VON SORTE" aria-label="Atributos em uma linha" style="flex:1"><button id="encher">Preencher</button><button id="ini">⚡ Iniciativa</button><button id="defe">🛡️ Defender</button><button id="atord">💫 Salvaguarda</button><select id="efs" aria-label="Efeito"><option value="">Efeito no token…</option>${Object.keys(EF).map(k=>`<option>${k}</option>`).join('')}</select></div>
<div class="l">${(m.efs||[]).map((e,n)=>`<button data-tira="${n}">${EF[e]} ${e} ✕</button>`).join('')}</div>
<div class="f"><div>${caixa('⚔️ Ameaça',campo('ameaca',m.ameaca))}${caixa('💰 Recompensa',campo('rec',m.rec))}${caixa('🛡️ Armadura',campo('sp',m.sp,'number'))}${caixa('❤️ PV atual / máx.',campo('pv',m.pv,'number')+campo('max',m.max,'number'))}${caixa('🤺 Defesa base (REF + Esquivar)',campo('def',m.def,'number')+`<label><input type="checkbox" id="fixa" ${m.fixa?'checked':''} style="width:auto">Fixa, sem dado</label>`)}${caixa('📊 Atributos',sts(['INT','REF','DES','CORPO','VEL','EMP','CRI','VON','SORTE']))}${caixa('⚙️ Derivados',sts(['ATORD','CORR','SALTO','EST','FARDO','REC','VIGOR']))}</div>
<div>${area('notas','📜 Descrição e anotações')}${area('per','🎯 Perícias')}${caixa('🗡️ Armas e ataques',m.armas.map((a,n)=>`<div class="l"><span style="flex:1">${(FX.find(x=>x[0]===a.fx)||[0,'⚔️'])[1]} <b>${esc(a.n)}</b> ${esc(a.dano)}, ataque +${+a.b||0} ${esc(a.ef)}</span><button data-ver="${esc(a.fx)}">▶</button><button data-atk="${n}">Atacar</button><button data-del="${n}">✕</button></div>`).join('')+`<div class="l"><input id="an" placeholder="Nome do ataque" style="flex:1"><input id="ad" placeholder="2d6+2" style="width:90px"><input id="ab" type="number" placeholder="Base" style="width:70px"></div><div class="l"><input id="ae" placeholder="Efeito" style="flex:1"><select id="ax" aria-label="Animação">${FX.map(x=>`<option value="${x[0]}">${x[1]} ${x[0]}</option>`).join('')}</select><button id="previa">▶ Ver</button><button id="add">Adicionar</button></div>`)}${area('saque','💰 Saque')}</div>
<div><label><img id="img" ${m.img?`src="${esc(m.img)}"`:''} alt="Toque para escolher a imagem"><input id="foto" type="file" accept="image/*" hidden></label><br>${area('info','🌲 Altura, peso, ambiente, inteligência, organização')}${area('vul','☠️ Vulnerabilidades')}${area('hab','✨ Habilidades')}</div></div>`}
const FX='Corte:⚔️:i,Corte duplo:⚔️:b,Estocada:🗡️:p,Machadada:🪓:i,Martelada:🔨:r,Garra:🐾:i,Fúria de garras:🐾:b,Mordida:🦷:i,Chifrada:🦏:p,Cauda:🦎:o,Investida:🐗:p,Soco:👊:p,Pisão:🦶:r,Agarrão:🖐️:o,Tentáculos:🐙:u,Flecha:🏹:p,Chuva de flechas:🏹:r,Virote:➶:p,Pedrada:🪨:p,Lança:🔱:p,Bola de fogo:🔥:p,Explosão:💥:b,Chamas:🔥:u,Chuva de fogo:☄️:r,Gelo:❄️:p,Nevasca:❄️:r,Raio:⚡:r,Descarga:⚡:b,Veneno:☠️:p,Nuvem tóxica:🟢:o,Ácido:🧪:p,Sangue:🩸:b,Teia:🕸️:p,Vinhas:🌿:u,Terra:🪨:u,Vento:🌪️:o,Onda:🌊:p,Grito:📢:b,Canto:🎵:o,Olhar:👁️:i,Maldição:💀:o,Sombra:🌑:u,Fantasma:👻:p,Morcegos:🦇:o,Corvos:🐦‍⬛:r,Enxame:🐝:o,Sono:💤:u,Ilusão:🌀:o,Cura:💚:u,Luz sagrada:🌟:r'.split(',').map(x=>x.split(':'));
const acha=f=>FX.find(x=>x[0]===f)||FX[0];
function previa(f){const p=$('palco');p.hidden=false;p.innerHTML='<canvas width="420" height="260"></canvas>';animaFx(p.firstChild,f,{x:80,y:150},{x:300,y:150},85,0,()=>setTimeout(()=>p.hidden=true,200))}
document.addEventListener('click',e=>{if(e.target.id==='previa')previa($('ax').value);if(e.target.dataset.ver!==undefined)previa(e.target.dataset.ver)});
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
