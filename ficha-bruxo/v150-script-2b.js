function magia(){return '<h2>Magia</h2>'+catalogo('mg')+form('mg','<input name="n" placeholder="Sinal ou feitiço" required>'+num('sta','STA')+'<input class="n" name="dano" placeholder="Dano"><textarea name="ef" placeholder="Efeito e descrição"></textarea>')+s.mg.map((o,i)=>row(`${esc(o.n)} (${+o.sta||0} STA${o.dano?', '+esc(o.dano):''})<small>${esc(o.ef)}</small>`,'mg',i,`<button data-usar="mg:${i}">Usar</button><button data-cast="${i}">Conjurar</button>`)).join('')}
function combate(){s.wp=s.wp||[];const sk=['swordsmanship','smallblades','melee','staffspear','brawling','archery','crossbow','athletics'].map(id=>[id,(SK.find(x=>x[2]===id)||[0,id])[1]]);
return catalogo('wp')+'<h2>Crítico</h2><div class="l"><input id="atq" type="number" placeholder="Seu ataque" aria-label="Seu ataque"><input id="def" type="number" placeholder="Defesa" aria-label="Defesa"><button id="crit">Verificar</button></div><h2>Armas</h2>'+form('wp','<input name="n" placeholder="Arma" required><input class="n" name="dano" placeholder="5d6+2" required>'+sel('sk',sk)+'<textarea name="ef" placeholder="Efeito e descrição"></textarea><input class="n" name="pc" type="number" min="0" max="100" placeholder="%">')+s.wp.map((o,i)=>row(`${esc(o.n)} (${esc(o.dano)})<small>${esc(o.ef)}</small>`,'wp',i,`<button data-usar="wp:${i}">Usar</button><button data-atk="${i}">Atacar</button><button data-dmg="${i}">Dano</button>`)).join('')+
corpo()+inp('ev','Penalidade da armadura (EV)','number')+'<h2>Receber dano</h2><label class="l"><input type="checkbox" id="res2">Tenho resistência (metade)</label><label class="l"><input type="checkbox" id="abl">Ataque corrosivo de armadura (1d6/2+1 PP)</label><div class="l"><input id="rcv" type="number" min="0" placeholder="Dano"><button id="apl">Aplicar na parte dourada</button><button id="sort">Sortear local</button></div>'}
const G={cabeca:['M150 8c16 0 25 12 25 28 0 12-6 22-13 27l1 11h-26l1-11c-7-5-13-15-13-27 0-16 9-28 25-28z',150,40],
torso:['M137 76h26c8 7 22 7 35 14-8 18-10 30-11 44l-7 34 5 26c-10 7-23 11-35 11s-25-4-35-11l5-26-7-34c-1-14-3-26-11-44 13-7 27-7 35-14z',150,128],
bd:['M99 91c-15 3-22 14-23 32l-5 34-12 50-6 14c-2 9 2 18 8 17 7 0 11-10 12-22l18-48 9-30 9-22c-1-10-4-19-10-25z',84,142],
be:['M201 91c15 3 22 14 23 32l5 34 12 50 6 14c2 9-2 18-8 17-7 0-11-10-12-22l-18-48-9-30-9-22c1-10 4-19 10-25z',216,142],
pd:['M114 197c9 7 22 11 34 12l-4 54-3 22-5 52 2 10c-6 6-24 6-28 1l9-13 1-49-6-24c-4-22-3-45 0-65z',128,246],
pe:['M186 197c-9 7-22 11-34 12l4 54 3 22 5 52-2 10c6 6 24 6 28 1l-9-13-1-49 6-24c4-22 3-45 0-65z',172,246]};
const P={cabeca:[186,28,'start'],torso:[204,78,'start'],bd:[62,118,'end'],be:[238,118,'start'],pd:[108,305,'end'],pe:[192,305,'start']};
const sel1=()=>s.sel||'torso';
function figura(){const q=sel1();return '<svg viewBox="0 0 300 360" style="width:100%;max-width:360px;display:block;margin:auto" aria-label="Corpo por local"><defs><linearGradient id="pele" x2="0" y2="1"><stop stop-color="#5a5568"/><stop offset="1" stop-color="#2a2733"/></linearGradient></defs>'+LOC.map(([k,n])=>{const g=G[k],t=P[k],on=k===q;return `<path d="${g[0]}" data-loc="${k}" tabindex="0" role="button" aria-label="${n}" fill="${on?'#a8681f':s.k['fe_'+k]?'#7a2426':'url(#pele)'}" stroke="${on?'#ffd08a':'#b9b2c4'}" stroke-width="${on?3:1.2}" stroke-linejoin="round" style="cursor:pointer"/><text data-loc="${k}" x="${g[1]}" y="${g[2]}" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${+s.k['sp_'+k]||0}</text><text data-loc="${k}" x="${t[0]}" y="${t[1]}" text-anchor="${t[2]}" fill="#ee9b3a" font-size="11">${esc((s.k['ar_'+k]||n).slice(0,9))}</text>`}).join('')+'</svg>'}
function detalhe(){const q=sel1(),l=LOC.find(x=>x[0]===q);return `<div style="border:1px solid var(--gd);border-radius:6px;padding:8px"><b>${l[1]}</b> (dano × ${l[2]})`+inp('ar_'+q,'Nome da armadura')+inp('sp_'+q,'PP','number')+inp('fe_'+q,'Ferimento')+'</div>'}
function corpo(){return `<div style="grid-column:1/-1"><h2>Armadura e ferimentos</h2><p>Toque numa parte do corpo para editar.</p><div id="fig">${figura()}</div><div id="det">${detalhe()}</div></div>`}
function marcar(k){s.sel=k;$('fig').innerHTML=figura();$('det').innerHTML=detalhe();save()}
function oficina(){for(const k of ['rc','pistas'])s[k]=s[k]||[];const res=Math.floor((s.a.WILL+s.a.INT)/2)*5;
return '<h2>Alquimia e criação</h2>'+form('rc','<input name="n" placeholder="Item a criar" required><input name="comp" placeholder="Componentes, separados por vírgula">'+sel('sk',[['alchemy','Alquimia'],['crafting','Criar']])+num('cd','CD'))+s.rc.map((o,i)=>row(`${esc(o.n)} (CD ${+o.cd||0}${o.comp?': '+esc(o.comp):''})`,'rc',i,`<button data-criar="${i}">Criar</button>`)).join('')+
'<h2>Combate verbal</h2><p>Determinação máxima: '+res+'</p>'+inp('determ','Determinação atual','number')+'<div class="l"><button data-roll="persuasion">Persuadir</button><button data-roll="intimidation">Intimidar</button><button data-roll="resistcoerc">Resistir</button></div>'+
'<h2>Investigação</h2>'+form('pistas','<input name="n" placeholder="Pista" required>')+s.pistas.map((o,i)=>row(esc(o.n),'pistas',i)).join('')+'<button data-roll="deduction">Rolar Dedução</button>'+
''}
document.addEventListener('click',e=>{const d=e.target.dataset,id=e.target.id;
if(id==='crit'){const m=(+$('atq').value||0)-(+$('def').value||0);const n=m>15?['mortal',10]:m>13?['difícil',8]:m>10?['complexo',5]:m>7?['simples',3]:null;show(n?`Crítico ${n[0]}: +${n[1]} de dano`:m>0?'Acertou, sem crítico':'Não acertou')}
if(d.criar){const o=s.rc[+d.criar],need=(o.comp||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean),bag=[...s.it];
for(const c of need){const j=bag.findIndex(x=>x.n.toLowerCase()===c);if(j<0){show('Falta no inventário: '+c);return}bag.splice(j,1)}
const c=calc().c,sk=SK.find(x=>x[2]===o.sk),v=c[sk[0]]+(s.sk[o.sk]||0),r=d10(),ok=r+v>=(+o.cd||0);s.it=bag;if(ok)s.it.push({n:o.n,p:0});draw();show(`${o.n}: ${r+v} contra CD ${+o.cd||0}. ${ok?'Criado e guardado':'Falhou'}${need.length?', componentes gastos':''}.`)}});
function dmg(f){const m=String(f).replace(/\s/g,'').match(/^(\d{1,2})d(\d{1,2})([+-]\d+)?$/i);if(!m)return null;let r=[];for(let i=0;i<+m[1];i++)r.push(dado(+m[2]));return{t:Math.max(0,r.reduce((a,b)=>a+b,0)+ +(m[3]||0)),r}}
const hit=()=>{const r=d10();return LOC[r===1?0:r<5?1:r===5?2:r===6?3:r<9?4:5]};
document.addEventListener('click',e=>{const d=e.target.dataset,c=calc().c;
if(d.hab){const o=s.hb[+d.hab];roll(c[o.at]+(+o.nv||0),o.n)}
if(d.atk){const o=s.wp[+d.atk],x=SK.find(y=>y[2]===o.sk);roll(c[x[0]]+(s.sk[o.sk]||0),'Ataque com '+o.n)}
if(d.dmg){const o=s.wp[+d.dmg],r=dmg(o.dano);if(r&&['swordsmanship','smallblades','melee','staffspear','brawling'].includes(o.sk))r.t=Math.max(0,r.t+Math.ceil((c.BODY-6)/2)*2);show(r?`${o.n}: ${r.t} de dano (${r.r.join(', ')}), local: ${hit()[1]}${o.ef?(Math.random()*100<(+o.pc||100)?'. Efeito ativado: '+o.ef:'. Efeito não ativou'):''}`:'Escreva o dano como 5d6+2.')}
if(d.cast){const o=s.mg[+d.cast],k=+o.sta||0,v=calc();if(v.stm-s.cans<k){show('Stamina insuficiente.');return}s.cans+=k;const r=o.dano&&dmg(o.dano);draw();show(`${o.n}: gastou ${k} STA${r?', dano '+r.t:''}${o.ef?', efeito: '+o.ef:''}`)}
if(e.target.id==='sort'){const l=hit();marcar(l[0]);show('Local sorteado: '+l[1])}
if(e.target.id==='apl'){const n=+$('rcv').value||0,l=LOC.find(x=>x[0]===(s.sel||'torso')),k='sp_'+l[0],sp=+s.k[k]||0,f=Math.floor(Math.floor(Math.max(0,n-sp)*($('res2').checked?.5:1))*l[2]);if(n>sp&&sp>0)s.k[k]=Math.max(0,sp-($('abl').checked?Math.floor((1+Math.floor(Math.random()*6))/2+1):1));s.dano+=f;s.sel=l[0];draw();show(`${l[1]}: ${n} − ${sp} PP, × ${l[2]} = ${f} de dano`)}});
let slot=0;const key=()=>'bruxo'+(slot||'');
function fill(){document.querySelectorAll('[data-k]').forEach(e=>e.value=s.k[e.dataset.k]??'');$('nome').value=s.nome;$('por').innerHTML=s.foto?`<img src="${esc(s.foto)}" alt="Retrato" style="width:80px;height:80px;object-fit:cover">`:'<span style="font-size:.9rem;display:block;text-align:center">Toque para pôr foto</span>'}
$('slot').innerHTML=[0,1,2,3,4].map(i=>`<option value="${i}">Personagem ${i+1}</option>`).join('');
$('slot').onchange=e=>{save();slot=+e.target.value;let o={};try{o=JSON.parse(localStorage.getItem(key())||'{}')}catch(x){}
s=Object.assign({nome:'',a:Object.fromEntries(N.map(n=>[n,5])),dano:0,cans:0,it:[],sk:{},k:{},mg:[],ef:[]},o);fill();$('res').hidden=true;draw()};
$('foto').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const m=Math.min(i.width,i.height);c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,160,160);s.foto=c.toDataURL('image/jpeg',.8);fill();save()};i.src=URL.createObjectURL(f)};
fill();
document.addEventListener('change',e=>{const k=e.target.dataset.k||'';if(/^(mod_|hpmax|stmax)/.test(k))draw();else if(k.startsWith('fe_'))barras()});
document.addEventListener('click',e=>{const id=e.target.id;if(id==='gerar'){const b=$('bk');b.value=JSON.stringify(s);b.select();try{document.execCommand('copy')}catch(x){}show('Backup gerado. Cole em um lugar seguro.')}
if(id==='restaurar'){try{const o=JSON.parse($('bk').value);if(!o.a||!o.k)throw 0;s=Object.assign({hb:[],wp:[],it:[],sk:{},mg:[],ef:[]},o);fill();draw();show('Personagem restaurado.')}catch(x){show('Código inválido. Cole o backup inteiro.')}}});
document.addEventListener('click',e=>{const l=e.target.dataset.loc;if(l)marcar(l)});
document.addEventListener('change',e=>{if(/^(sp|ar|fe)_/.test(e.target.dataset.k||''))$('fig').innerHTML=figura()});
draw();
