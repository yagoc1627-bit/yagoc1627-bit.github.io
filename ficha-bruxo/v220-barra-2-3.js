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
if(d.atk){const o=s.wp[+d.atk],x=SK.find(y=>y[2]===o.sk);roll(c[x[0]]+(s.sk[o.sk]||0)+mods(x[1]).t,'Ataque com '+o.n+mods(x[1]).q)}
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
