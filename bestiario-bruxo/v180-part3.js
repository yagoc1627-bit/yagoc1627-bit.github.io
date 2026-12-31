document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){L[i][k]=e.target.value;if(k==='sp')delete L[i].spl;save()}});
document.addEventListener('change',async e=>{if(e.target.id==='lista'){i=+e.target.value;draw()}else if(['pv','max','sp','def'].includes(e.target.dataset.k))await publica(L[i]);else if(e.target.dataset.k==='nome')draw();
if(e.target.id==='foto'&&e.target.files[0]){const g=new Image();g.onload=()=>{const c=document.createElement('canvas'),q=Math.min(1,600/Math.max(g.width,g.height));c.width=g.width*q;c.height=g.height*q;c.getContext('2d').drawImage(g,0,0,c.width,c.height);L[i].img=c.toDataURL('image/jpeg',.8);save();draw()};g.src=URL.createObjectURL(e.target.files[0])}});
document.addEventListener('click',async e=>{const b=e.target.id,d=e.target.dataset,m=L[i];
if(b==='novo'){L.push(novo());i=L.length-1}if(b==='copiar'){const c={...m,nome:m.nome+' (cópia)',armas:[...m.armas]};delete c.token;L.push(c);i=L.length-1}
if(b==='apagar'){if(Date.now()-confirma>4000){confirma=Date.now();msg('Toque em Apagar de novo para confirmar.');return}L.splice(i,1);if(!L.length)L=[novo()];i=0}
if(b==='add'&&$('an').value){m.armas.push({n:$('an').value,dano:$('ad').value,b:$('ab').value,ef:$('ae').value,fx:$('ax').value})}if(d.del)m.armas.splice(+d.del,1);
if(b==='dano'||b==='curar'){m.pv=Math.min(+m.max,+m.pv+(b==='dano'?-1:1)*(+$('q').value||1));save();draw();await publica(m);return}
if(b==='ligar'){const s=OBR&&await OBR.player.getSelection();if(!s?.length){msg('Selecione o token do monstro no mapa do Owlbear.');return}m.token=s[0];save();await publica(m);msg('Token ligado.');return}
if(d.atk){if(!OBR){msg('Funciona só dentro do Owlbear.');return}mira={m,a:m.armas[+d.atk]};await OBR.action.setHeight(140);msg('Toque no alvo no mapa.');return}
if(b==='exp'){$('bk').value=JSON.stringify(L);$('bk').select();try{document.execCommand('copy')}catch(x){}msg('Backup gerado. Guarde fora do app.');return}
if(b==='imp'){try{const n=JSON.parse($('bk').value);if(!n[0].armas)throw 0;L=n;i=0}catch(x){msg('Backup inválido.');return}}
if(['novo','copiar','apagar','add','imp'].includes(b)||d.del){save();draw()}});
draw();
const aviso=t=>{$('st').textContent=t;$('st').hidden=!t};
if(new URLSearchParams(location.search).has('obrref')){aviso('Conectando ao Owlbear…');const espera=setTimeout(()=>aviso('O Owlbear não respondeu. Feche e abra a extensão. A ficha funciona, mas sem token e ataques.'),8000);
import('https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm').then(x=>{SDK=x;const O=x.default;O.onReady(async()=>{try{clearTimeout(espera);const papel=await O.player.getRole();if(papel!=='GM'){$('app').hidden=true;aviso('Só o mestre pode usar. O Owlbear informa seu papel como: '+papel);return}
OBR=O;aviso('');O.scene.items.onChange(()=>puxa().catch(()=>{}));O.player.onChange(p=>{const s=p.selection?.[0];if(mira&&s&&s!==mira.m.token)atacar(s)});await puxa()}catch(e){aviso('Erro ao conectar: '+(e?.message||JSON.stringify(e)))}})}).catch(e=>aviso('Não consegui carregar o Owlbear: '+e.message))}
