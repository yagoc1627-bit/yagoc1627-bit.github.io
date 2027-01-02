const FX='Corte:⚔️:i,Corte duplo:⚔️:b,Estocada:🗡️:p,Machadada:🪓:i,Martelada:🔨:r,Garra:🐾:i,Fúria de garras:🐾:b,Mordida:🦷:i,Chifrada:🦏:p,Cauda:🦎:o,Investida:🐗:p,Soco:👊:p,Pisão:🦶:r,Agarrão:🖐️:o,Tentáculos:🐙:u,Flecha:🏹:p,Chuva de flechas:🏹:r,Virote:➶:p,Pedrada:🪨:p,Lança:🔱:p,Bola de fogo:🔥:p,Explosão:💥:b,Chamas:🔥:u,Chuva de fogo:☄️:r,Gelo:❄️:p,Nevasca:❄️:r,Raio:⚡:r,Descarga:⚡:b,Veneno:☠️:p,Nuvem tóxica:🟢:o,Ácido:🧪:p,Sangue:🩸:b,Teia:🕸️:p,Vinhas:🌿:u,Terra:🪨:u,Vento:🌪️:o,Onda:🌊:p,Grito:📢:b,Canto:🎵:o,Olhar:👁️:i,Maldição:💀:o,Sombra:🌑:u,Fantasma:👻:p,Morcegos:🦇:o,Corvos:🐦‍⬛:r,Enxame:🐝:o,Sono:💤:u,Ilusão:🌀:o,Cura:💚:u,Luz sagrada:🌟:r'.split(',').map(x=>x.split(':'));
const acha=f=>FX.find(x=>x[0]===f)||FX[0];
function previa(f){const p=$('palco');p.hidden=false;p.innerHTML='<canvas width="420" height="260"></canvas>';animaFx(p.firstChild,f,{x:80,y:150},{x:300,y:150},85,0,()=>setTimeout(()=>p.hidden=true,200))}
document.addEventListener('click',e=>{if(e.target.id==='previa')previa($('ax').value);if(e.target.dataset.ver!==undefined)previa(e.target.dataset.ver)});
const EF={'Em chamas':'🔥','Envenenado':'☠️','Sangramento':'🩸','Atordoado':'💫','Congelado':'❄️','Derrubado':'⬇️','Cego':'🙈','Amedrontado':'😱','Imobilizado':'⛓️','Cambaleando':'🌀'};
const estado=m=>+m.pv<=0?'💀 Estado de morte':+m.pv<Math.floor((+m.CORPO+ +m.VON)/2)?'🩸 Ferido: REF, DES, INT e VON pela metade':'Em condições de lutar';
const SOC={Igual:[],Tolerado:[[/Sedu|Carisma|Persuas|Lideran/,-1]],Odiado:[[/Sedu|Carisma|Persuas|Lideran/,-2]],Temido:[[/Intimida/,1],[/Carisma/,-1]]};
const EFM={'Cego':{REF:-3,DEX:-3},'Derrubado':{REF:-2,DEX:-2},'Cambaleando':{REF:-2,DEX:-2},'Congelado':{SPD:-3,REF:-1},'Intoxicado':{REF:-2,DEX:-2,INT:-2}},TURNO={'Em chamas':5,'Envenenado':3,'Sangramento':2,'Sufocando':3};
const efv=(m,k)=>(m.efs||[]).reduce((a,x)=>a+(EFM[x]?.[k]||0),0),pen=m=>efv(m,'REF');
const val=(m,k)=>{let v=Math.max(0,(+m[k]||0)+efv(m,k==='DES'?'DEX':k==='VEL'?'SPD':k)),b=Math.floor((+m.CORPO+ +m.VON)/2);if(+m.pv<=0)return Math.floor(v/3);return +m.pv<b&&['REF','DES','INT','VON'].includes(k)?Math.floor(v/2):v};
function d10x(){let r=d10(),t=r,x;if(r===10)do{x=d10();t+=x}while(x===10);if(r===1){t=0;do{x=d10();t-=x}while(x===10)}return t}
document.addEventListener('click',async e=>{const m=L[i],b=e.target.id,d=e.target.dataset;
if(d.rola){const v=val(m,d.rola),r=d10x();msg(`${d.rola}: ${r+v} (dado ${r} + ${v})`)}
if(b==='ini'){const r=d10();msg(`Iniciativa: ${r+val(m,'REF')}`)}
if(b==='defe')msg(`Defesa: ${d10x()+ +m.def+pen(m)}${pen(m)?' (efeitos '+pen(m)+')':''}`);
if(b==='atord'){const r=d10(),a=Math.min(10,Math.floor((+m.CORPO+ +m.VON)/2));msg(`Salvaguarda: ${r} contra ${a}, ${r<a?'passou':'falhou'}`)}
if(b==='encher'){const n=$('linha').value.match(/\d+/g);if(!n||n.length<9){msg('Digite os 9 atributos, separados por espaço.');return}
['INT','REF','DES','CORPO','VEL','EMP','CRI','VON','SORTE'].forEach((k,j)=>m[k]=+n[j]);const q=Math.floor((m.CORPO+m.VON)/2);
Object.assign(m,{ATORD:Math.min(10,q),CORR:m.VEL*3,SALTO:Math.floor(m.VEL*3/5),EST:q*5,FARDO:m.CORPO*10,REC:q,max:q*5,pv:q*5});save();draw();await publica(m)}
if(d.tira){m.efs.splice(+d.tira,1);save();draw();await publica(m)}});
document.addEventListener('change',async e=>{if(e.target.id!=='efs'||!e.target.value)return;const m=L[i];m.efs=[...(m.efs||[]),e.target.value].slice(0,8);save();draw();await publica(m)});
const CATS=['Sem categoria','Humanoides','Necrófagos','Espectros','Feras','Amaldiçoados','Híbridos','Insectoides','Elementais','Relíquias','Ogroides','Dracônidos','Vampiros'];
function estante(){$('galeria').innerHTML=CATS.map(c=>{const l=L.map((m,n)=>[m,n]).filter(([m])=>(m.cat||'Sem categoria')===c);return l.length?`<div class="b"><h3>${c} (${l.length})</h3><div class="l" style="padding:6px">`+l.map(([m,n])=>`<button data-abre="${n}" style="width:150px">${m.img?`<img src="${esc(m.img)}" alt="" style="width:100%;height:120px;object-fit:cover">`:'<span style="font-size:60px;display:block">🐺</span>'}${esc(m.nome)}</button>`).join('')+'</div></div>':''}).join('')}
const ver=g=>{$('galeria').hidden=!g;$('ficha').hidden=g;if(g)estante()};
document.addEventListener('click',e=>{if(e.target.id==='estante')ver($('galeria').hidden);if(e.target.id==='novo')ver(false);const b=e.target.closest?.('[data-abre]');if(b){i=+b.dataset.abre;ver(false);draw()}});
document.addEventListener('change',e=>{if(e.target.id==='cat'){L[i].cat=e.target.value;save()}if(e.target.id==='lista')ver(false)});
document.addEventListener('change',e=>{const n=e.target.dataset.soc;if(!n)return;const m=L[i];m.soc=(m.soc||[]).filter(x=>x!==n);if(e.target.checked)m.soc.push(n);save();draw()});
document.addEventListener('click',async e=>{if(e.target.id!=='turno')return;const m=L[i],d=(m.efs||[]).reduce((a,x)=>a+(TURNO[x]||0),0);if(!d){msg('Nenhum efeito causa dano por turno.');return}m.pv=+m.pv-d;save();draw();await publica(m);msg(`Fim do turno: ${d} de dano.`)});
