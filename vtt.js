// Mesa virtual
(()=>{let M,dono,E={},cenas=[],tokens=[],jog=[],subs=[],subT,cid,sel,modoPing=false,zoom=1,som=new Audio(),ligado=false,visto='',perguntado=0,modoParede=false,ponta=null,abertas={},subP=null,subPc=null;
som.loop=true;const q=s=>$('#vtt '+s),R=p=>db.doc('mesas/'+M+p),C=p=>db.collection('mesas/'+M+p);
const est=d=>R('/vtt/estado').set(d,{merge:true}).catch(fail),cena=()=>cenas.find(c=>c.id===E.cena),andar=()=>Math.min(E.andar||0,(cena()?.andares.length||1)-1);
function sair(){subP?.();subP=subPc=null;$('#portas').textContent='';fecharCut();$('#ask').hidden=true;perguntado=0;cutVista=0;subs.forEach(u=>u());subT?.();subs=[];subT=null;cid=null;som.pause();ligado=false;$('#hand').hidden=true}
const show0=show;show=v=>{if(v!=='vtt')sair();show0(v);document.body.classList.toggle('jogando',v==='vtt')};
$('#ir-vtt').onclick=async()=>{const id=mesa,s=await db.doc('mesas/'+id).get();sair();M=id;dono=s.data().dono===uid;E={};cenas=[];tokens=[];show('vtt');
document.querySelectorAll('.gm').forEach(e=>e.hidden=!dono);q('#v-som').textContent='🔈 Ativar som';
subs.push(R('/vtt/estado').onSnapshot(s=>{E=s.exists?s.data():{};tudo()},fail),C('/cenas').onSnapshot(s=>{cenas=s.docs.map(d=>({id:d.id,...d.data()}));tudo()},fail),
C('/pings').onSnapshot(s=>s.docs.forEach(d=>{const p=d.data();if(Date.now()-p.t<5000&&visto!==d.id+p.t){visto=d.id+p.t;pingar(p)}}),fail));
if(dono)subs.push(C('/fichas').onSnapshot(s=>{jog=s.docs.map(d=>({id:d.id,...d.data()}));opcoes()},fail))};
function opcoes(){const s=q('#tk-ficha');s.length=1;jog.forEach(j=>s.add(new Option(j.nome,j.id)))}
function midia(url){const v=/\.(mp4|webm)(\?|$)|:video\//i.test(url),e=document.createElement(v?'video':'img');if(v){e.muted=e.loop=e.autoplay=e.playsInline=true}else e.alt='';urlDe(url).then(u=>e.src=u,fail);return e}
function tudo(){const c=cena(),a=c?.andares[andar()],mapa=q('#mapa'),palco=q('#palco');
if(subT===null||cid!==E.cena){subT?.();cid=E.cena;tokens=[];subT=cid?C(`/cenas/${cid}/tokens`).onSnapshot(s=>{tokens=s.docs.map(d=>({id:d.id,...d.data()}));pecas()},fail):()=>{}}
if(subPc!==cid){subPc=cid;subP?.();abertas={};subP=cid?C(`/cenas/${cid}/portas`).onSnapshot(s=>{abertas=Object.fromEntries(s.docs.map(d=>[d.id,d.data().a]));pecas()},fail):null}
if(mapa.dataset.u!==(a?.url||'')){mapa.dataset.u=a?.url||'';mapa.textContent=a?'':'Nenhuma cena em exibição.';if(a&&vok(a.url)){const m=midia(a.url);m.onload=m.onloadedmetadata=pecas;mapa.append(m)}}
palco.className=(E.modo==='teatro'?'teatro ':'')+(E.filtro||'');q('#titulo').textContent=c?`${c.nome} · ${a.nome}`:'';
const ab=q('#andares');ab.textContent='';if(dono&&c?.andares.length>1)c.andares.forEach((x,i)=>btn(ab,x.nome,()=>est({andar:i})));
const l=q('#cenas');l.textContent='';[...new Set(cenas.map(x=>x.pasta||'Sem pasta'))].sort().forEach(p=>{const d=document.createElement('details');d.open=true;const s=document.createElement('summary');s.textContent='📁 '+p;d.append(s);
cenas.filter(x=>(x.pasta||'Sem pasta')===p).forEach(x=>{btn(d,x.nome,()=>est({cena:x.id,andar:0}));confirmar(d,'✕',()=>R('/cenas/'+x.id).delete())});l.append(d)});
const ini=q('#ini-barra');ini.textContent='';(E.ini||[]).forEach((n,i)=>{const s=document.createElement('span');s.textContent=n;if(i===E.turno)s.className='vez';ini.append(s)});
if(c){q('#g-tam').value=c.grid.tam;q('#g-x').value=c.grid.x;q('#g-y').value=c.grid.y}
q('#escuro').value=E.escuro||0;cutscene(E.cut);q('#dina').setAttribute('aria-pressed',!!E.dina);trilha();handout();pecas()}
function pecas(){const p=q('#pecas'),c=cena();p.textContent='';const cv=q('#luz'),W=cv.clientWidth,H=cv.clientHeight;cv.width=W;cv.height=H;if(!c||!W)return;const x=cv.getContext('2d'),g=c.grid,t=g.tam/100*W,aqui=tokens.filter(k=>k.andar===andar());
if(g.tam>0){x.strokeStyle='#ffffff55';x.beginPath();for(let i=g.x/100*W%t;i<W;i+=t){x.moveTo(i,0);x.lineTo(i,H)}for(let j=g.y/100*W%t;j<H;j+=t){x.moveTo(0,j);x.lineTo(W,j)}x.stroke()}
const segs=(c.paredes||[]).filter(s=>s.andar===andar()&&(!s.t||s.t==='parede'||((s.t==='porta'||s.t==='secreta')&&!abertas[s.id]))).map(s=>s.p);
portas(c,W,H);
if(E.dina||E.escuro){const s=document.createElement('canvas');s.width=W;s.height=H;const y=s.getContext('2d');y.fillStyle=`rgba(0,0,0,${E.dina?(dono?.55:1):(dono?E.escuro*.6:E.escuro)})`;y.fillRect(0,0,W,H);y.globalCompositeOperation='destination-out';
aqui.filter(k=>k.luz>0).forEach(k=>{const cx=k.x*W,cy=k.y*H,r=k.luz*(t||W/20),gr=y.createRadialGradient(cx,cy,r*.4,cx,cy,r);gr.addColorStop(0,'#000');gr.addColorStop(1,'#0000');y.fillStyle=gr;visao(y,cx,cy,r,segs.map(([a,b,d,e])=>[a*W,b*H,d*W,e*H]))});x.drawImage(s,0,0);if(E.dina&&!dono)escondidos=new Set(aqui.filter(k=>k.uid!==uid&&y.getImageData(Math.min(W-1,k.x*W),Math.min(H-1,k.y*H),1,1).data[3]>200).map(k=>k.id))}
if(dono&&modoParede){x.strokeStyle='#ffd166';x.lineWidth=3;segs.forEach(([a,b,d,e])=>{x.beginPath();x.moveTo(a*W,b*H);x.lineTo(d*W,e*H);x.stroke()});if(ponta)x.fillRect(ponta[0]*W-4,ponta[1]*H-4,8,8)}
aqui.filter(k=>!(E.dina&&!dono&&escondidos.has(k.id))).forEach(k=>{const b=document.createElement('button');b.className='token'+(sel===k.id?' sel':'');b.style.cssText=`left:${k.x*100}%;top:${k.y*100}%;width:${g.tam||6}%`;if(vok(k.url))b.append(midia(k.url));const n=document.createElement('small');n.textContent=k.nome;b.append(n);
b.onclick=ev=>{ev.stopPropagation();sel=sel===k.id?null:k.id;const j=jog.find(j=>j.id===k.ficha),i=q('#info-tk');i.textContent='';if(sel){i.textContent=j?`${j.nome} (${j.arq}) · Dados ${j.dados} · Tensão ${j.pt} · Fuga ${j.fuga}\n${j.notas||''}`:k.nome+': toque no mapa para mover.';if(dono){i.append(document.createElement('br'));btn(i,'Luz +',()=>mudar(k,{luz:(k.luz||0)+2}));btn(i,'Sem luz',()=>mudar(k,{luz:0}));confirmar(i,'Remover',()=>R(`/cenas/${cid}/tokens/${k.id}`).delete())}}pecas()};p.append(b)})}
const mudar=(k,d)=>R(`/cenas/${cid}/tokens/${k.id}`).update(d).catch(fail);
q('#area').onclick=ev=>{const r=q('#area').getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
if(modoParede&&dono){const c=cena();if(!c)return;if(!ponta)ponta=[x,y];else{c.paredes=[...(c.paredes||[]),{id:'p'+Date.now(),t:q('#tipo-par').value,andar:andar(),p:[...ponta,x,y]}];ponta=null;R('/cenas/'+c.id).update({paredes:c.paredes}).catch(fail)}pecas();return}
if(modoPing){C('/pings').doc(uid).set({x,y,t:Date.now()}).catch(fail);return}const k=tokens.find(k=>k.id===sel);if(k&&(dono||k.uid===uid)){sel=null;q('#info-tk').textContent='';if(dono||passa(k,x,y))mudar(k,{x,y})}};
let escondidos=new Set();
// portas, janelas, secretas e cercas
const cruza=(a,b,c,d,[e,f,g,h])=>{const o=(x1,y1,x2,y2,x,y)=>Math.sign((x2-x1)*(y-y1)-(y2-y1)*(x-x1));return o(a,b,c,d,e,f)!==o(a,b,c,d,g,h)&&o(e,f,g,h,a,b)!==o(e,f,g,h,c,d)};
function passa(k,x,y){for(const s of cena().paredes||[]){if(s.andar!==andar()||!cruza(k.x,k.y,x,y,s.p))continue;if(s.t==='cerca'){const v=1+Math.floor(Math.random()*6);if(v<4){msg(`Cerca: tirou ${v}, não conseguiu passar.`);return false}msg(`Cerca: tirou ${v}, passou.`)}else if(!abertas[s.id]){msg('Caminho fechado.');return false}}return true}
function portas(c,W,H){const svg=q('#portas'),vivos=new Set();svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
for(const s of c.paredes||[]){if(!s.t||s.t==='parede'||s.andar!==andar()||(s.t==='secreta'&&!dono&&!abertas[s.id]))continue;vivos.add(s.id);let g=svg.querySelector('#'+s.id);const [a,b,d,e]=[s.p[0]*W,s.p[1]*H,s.p[2]*W,s.p[3]*H];
if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id=s.id;g.innerHTML='<line class="folha"/><circle r="11"/><text/>';svg.append(g);g.onclick=ev=>{ev.stopPropagation();if(s.t==='cerca'||modoParede)return;if(s.t==='secreta'&&!dono)return msg('Só a direção abre essa passagem.');C(`/cenas/${cid}/portas`).doc(s.id).set({a:!abertas[s.id]}).catch(fail)}}
g.setAttribute('class',s.t);const [l,o,t]=g.children;l.setAttribute('x1',a);l.setAttribute('y1',b);l.setAttribute('x2',d);l.setAttribute('y2',e);l.style.transformOrigin=`${a}px ${b}px`;l.style.transform=abertas[s.id]?'rotate(-85deg)':'none';
o.setAttribute('cx',(a+d)/2);o.setAttribute('cy',(b+e)/2);t.setAttribute('x',(a+d)/2);t.setAttribute('y',(b+e)/2);t.textContent={porta:'🚪',secreta:'✦',janela:'🪟',cerca:'#'}[s.t]}
[...svg.children].forEach(g=>vivos.has(g.id)||g.remove())}

function pingar(p){const s=document.createElement('i');s.className='ping';s.style.left=p.x*100+'%';s.style.top=p.y*100+'%';q('#area').append(s);setTimeout(()=>s.remove(),2500)}
q('#v-ping').onclick=e=>{modoPing=!modoPing;e.target.setAttribute('aria-pressed',modoPing)};
q('#v-zoom').onclick=()=>{zoom=zoom>=3?1:zoom+.5;q('#area').style.width=zoom*100+'%';pecas()};
q('#v-cheia').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('#vtt').requestFullscreen?.();
q('#v-voltar').onclick=()=>abrirMesa(M);
function trilha(){const u=E.trilha||'';if(!u)$('#ask').hidden=true;else if(!ligado&&valida(u)&&perguntado!==E.inicio){perguntado=E.inicio;perguntar(()=>{ligado=true;q('#v-som').textContent='🔊 Som ligado';trilha()})}if(!ligado||!valida(u)){som.pause();return}if(som.dataset.u!==u){som.dataset.u=u;som.src=u;som.onloadedmetadata=acertar}else acertar();som.play().catch(()=>msg('Não consegui tocar essa trilha.'))}
function acertar(){if(som.duration){const t=((Date.now()-E.inicio)/1000)%som.duration;if(Math.abs(som.currentTime-t)>2)som.currentTime=t}}
q('#v-som').onclick=e=>{ligado=!ligado;e.target.textContent=ligado?'🔊 Som ligado':'🔈 Ativar som';trilha()};
function handout(){const h=E.hand,p=$('#hand');if(!h){p.hidden=true;p.dataset.t='';return}if(p.dataset.t==h.t)return;p.dataset.t=h.t;p.hidden=false;const c=$('#carta');c.textContent='';c.className=h.td?'td':'';c.style.transform='';if(h.glb){const m=document.createElement('model-viewer');m.setAttribute('camera-controls','');m.setAttribute('auto-rotate','');m.setAttribute('touch-action','none');urlDe(h.url).then(u=>m.setAttribute('src',u),fail);c.append(m);c.className='glb'}else if(vok(h.url))c.append(midia(h.url));const t=document.createElement('p');t.textContent=h.txt;c.append(t)}
$('#carta').onpointermove=e=>{const c=e.currentTarget;if(c.className!=='td')return;const r=$('#hand').getBoundingClientRect();c.style.transform=`rotateY(${(e.clientX/r.width-.5)*50}deg) rotateX(${(.5-e.clientY/r.height)*35}deg)`};
$('#fechar-hand').onclick=()=>$('#hand').hidden=true;
// direção
$('#f-cena').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),andares=d.andares.split('\n').map(s=>s.trim()).filter(Boolean).map((s,i)=>{const [a,b]=s.split('|');return b?{nome:a.trim(),url:b.trim()}:{nome:'Andar '+(i+1),url:a}});
if(d.foto)andares.unshift({nome:'Térreo',url:d.foto});if(!andares.length||!andares.every(a=>vok(a.url))){msg('Cole links https ou escolha uma imagem.');return}
const r=C('/cenas').doc();await r.set({nome:d.nome,pasta:d.pasta.trim(),andares,grid:{tam:6,x:0,y:0}});e.target.reset();e.target.foto.value='';ver('cp');await est({cena:r.id,andar:0})};
['#g-tam','#g-x','#g-y'].forEach(i=>q(i).oninput=()=>{const c=cena();if(!c)return;c.grid={tam:+q('#g-tam').value,x:+q('#g-x').value,y:+q('#g-y').value};pecas()});
q('#g-salvar').onclick=()=>cena()&&R('/cenas/'+E.cena).update({grid:cena().grid}).then(()=>msg('Grid salvo.'),fail);
q('#v-modo').onclick=()=>est({modo:E.modo==='teatro'?'tatico':'teatro'});
q('#filtro-v').onchange=e=>est({filtro:e.target.value});q('#escuro').onchange=e=>est({escuro:+e.target.value});
q('#t-tocar').onclick=()=>{const u=q('#t-url').value.trim();if(!valida(u)){msg('Use um link https de áudio.');return}ligado=true;q('#v-som').textContent='🔊 Som ligado';const t=Date.now();perguntado=t;som.dataset.u=u;som.src=u;som.play().catch(()=>{});est({trilha:u,inicio:t})};q('#t-parar').onclick=()=>est({trilha:''});
q('#par').onclick=e=>{modoParede=!modoParede;ponta=null;e.target.setAttribute('aria-pressed',modoParede);pecas()};
q('#par-desfazer').onclick=()=>{const c=cena();if(!c?.paredes?.length)return;c.paredes=c.paredes.slice(0,-1);R('/cenas/'+c.id).update({paredes:c.paredes}).catch(fail);pecas()};
$('#cut-v').onended=()=>{fecharCut();if(dono)est({cut:null})};$('#cut-fechar').onclick=()=>{fecharCut();if(dono)est({cut:null})};
q('#c-tocar').onclick=()=>{const u=q('#c-url').value.trim();if(!vok(u)){msg('Envie um MP4 ou cole um link https.');return}est({cut:{u,t:Date.now()}})};
q('#h-mostrar').onclick=()=>est({hand:{url:q('#h-url').value.trim(),txt:q('#h-txt').value,td:q('#h-3d').checked,t:Date.now()}});q('#dina').onclick=()=>est({dina:!E.dina});
q('#m-mostrar').onclick=()=>{const u=q('#m-url').value.trim();if(!vok(u))return msg('Envie um GLB ou cole um link https.');est({hand:{url:u,glb:true,txt:q('#h-txt').value,t:Date.now()}})};
q('#h-ocultar').onclick=()=>est({hand:null});
q('#tk-add').onclick=()=>{if(!cid){msg('Exiba uma cena primeiro.');return}const j=jog.find(j=>j.id===q('#tk-ficha').value),nome=q('#tk-nome').value.trim()||j?.nome;if(!nome){msg('Dê um nome ou escolha uma ficha.');return}
C(`/cenas/${cid}/tokens`).doc().set({nome,url:q('#tk-url').value.trim()||j?.foto||'',ficha:j?.id||'',uid:j?.uid||'',arq:j?.arq||'',x:.5,y:.5,andar:andar(),luz:j?4:0}).then(()=>q('#tk-nome').value=q('#tk-url').value='',fail)};
q('#i-montar').onclick=()=>{const s=tokens.filter(k=>k.arq&&A[k.arq]).sort((a,b)=>A[a.arq][2]-A[b.arq][2]).map(k=>k.nome);est({ini:[...s,'Assassino'],turno:0})};
q('#i-prox').onclick=()=>E.ini?.length&&est({turno:(E.turno+1)%E.ini.length});q('#i-fim').onclick=()=>est({ini:[],turno:0});
addEventListener('resize',()=>M&&!$('#vtt').hidden&&pecas())})();
