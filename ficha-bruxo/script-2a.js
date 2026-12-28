
const svg=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICO=['M6 26L23 9l3-5-5 3L4 24m2-4l6 6M26 26L9 9 6 4l5 3 17 17m-2-4l-6 6','M8 5h16v9c0 7-4 11-8 13-4-2-8-6-8-13zM16 10v12m-5-7h10','M11 11V8a5 5 0 0110 0v3M8 11h16l3 16H5zM12 17h8','M16 3l13 23H3zM16 12v8m-4-3h8','M16 3c2 8 10 10 8 18-2 9-14 9-16 0-1-5 3-7 4-11 2 3 3 4 4 5 2-4 1-8 0-12z','M16 8C12 5 7 5 3 7v19c4-2 9-2 13 1 4-3 9-3 13-1V7c-4-2-9-2-13 1zv19','M5 5l22 22M27 5L5 27M4 22l6 6m12 0l6-6','M12 4h8M13 4v9L6 27h20l-7-14V4M9 21h14'];
const SK=[["INT", "Consciência", "awareness"], ["INT", "Negócios", "business"], ["INT", "Dedução", "deduction"], ["INT", "Educação", "education"], ["INT", "Idioma Comum", "commonsp"], ["INT", "Fala Ancestral", "eldersp"], ["INT", "Anão", "dwarven"], ["INT", "Conh. sobre Monstros (2)", "monster"], ["INT", "Etiqueta Social", "socialetq"], ["INT", "Sabedoria das Ruas", "streetwise"], ["INT", "Táticas", "tactics"], ["INT", "Ensinar", "teaching"], ["INT", "Sobrevivência no Ermo", "wilderness"], ["REF", "Brigar", "brawling"], ["REF", "Esquivar/Escapar", "dodge"], ["REF", "Curta Distância", "melee"], ["REF", "Cavalgar", "riding"], ["REF", "Velejar", "sailing"], ["REF", "Lâminas Pequenas", "smallblades"], ["REF", "Cajado/Lança", "staffspear"], ["REF", "Esgrima", "swordsmanship"], ["WILL", "Coragem", "courage"], ["WILL", "Criar uma Hex", "hexweave"], ["WILL", "Intimidação", "intimidation"], ["WILL", "Lançar Feitiços", "spellcast"], ["WILL", "Resistir a Magia", "resistmagic"], ["WILL", "Resistir Coerção", "resistcoerc"], ["WILL", "Criar Ritual", "ritcraft"], ["DEX", "Arco e Flecha", "archery"], ["DEX", "Atletismo", "athletics"], ["DEX", "Besta", "crossbow"], ["DEX", "Prestidigitação", "sleight"], ["DEX", "Furtividade", "stealth"], ["CRA", "Alquimia", "alchemy"], ["CRA", "Criar", "crafting"], ["CRA", "Disfarce", "disguise"], ["CRA", "Primeiros Socorros", "firstaid"], ["CRA", "Falsificação", "forgery"], ["CRA", "Arrombar Fechadura", "picklock"], ["CRA", "Criar Armadilhas", "trapcraft"], ["BODY", "Físico", "physique"], ["BODY", "Tolerância", "endurance"], ["EMP", "Carisma", "charisma"], ["EMP", "Ludibriar", "deceit"], ["EMP", "Belas Artes", "finearts"], ["EMP", "Apostar", "gambling"], ["EMP", "Aparência e Estilo", "grooming"], ["EMP", "Percepção Humana", "perception"], ["EMP", "Liderança", "leadership"], ["EMP", "Persuasão", "persuasion"], ["EMP", "Apresentação", "performance"], ["EMP", "Sedução", "seduction"]],TB=["Perícias & Modificadores", "Profissão & Raça", "Equipamento & Inventário", "Magia & Feitiços", "Efeitos", "Antecedente", "Combate", "Oficina"],N=['INT','REF','DEX','BODY','SPD','EMP','CRA','WILL','LUCK'],$=id=>document.getElementById(id);
let s={},tab=0;try{s=JSON.parse(localStorage.getItem('bruxo')||'{}')||{}}catch(e){}
s=Object.assign({hb:[],wp:[],nome:'',a:Object.fromEntries(N.map(n=>[n,5])),dano:0,cans:0,it:[],di:'',sk:{},k:{},mg:[],ef:[]},s);
const save=()=>{try{localStorage.setItem(key(),JSON.stringify(s))}catch(e){}},d10=()=>dado(10);
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function show(m){aposRolar(m);$('res').hidden=false;$('res').textContent=m}
function roll(mod,label){let f=d10(),tot=f,x,txt=[f];if(f===10){do{x=d10();tot+=x;txt.push(x)}while(x===10)}if(f===1){do{x=d10();tot-=x;txt.push('−'+x)}while(x===10)}show(`${label}: ${tot+mod} (d10 ${txt.join(', ')} + ${mod})`)}
function calc(){const b=Math.floor((s.a.BODY+s.a.WILL)/2),hp=b*5;s.dano=Math.max(0,Math.min(s.dano,hp));s.cans=Math.max(0,Math.min(s.cans,hp));const v=hp-s.dano,c={...s.a};
if(v<=0)N.forEach(n=>c[n]=Math.floor(c[n]/3));else if(v<b)['REF','DEX','INT','WILL'].forEach(n=>c[n]=Math.floor(c[n]/2));return{b,hp,v,c}}
const inp=(k,l,ty='text')=>`<div class="l"><span>${l}</span><input class="n" type="${ty}" data-k="${k}" value="${esc(s.k[k])}" aria-label="${l}"></div>`;
const area=(k,l)=>`<h2>${l}</h2><textarea class="s" data-k="${k}" aria-label="${l}">${esc(s.k[k])}</textarea>`;
const list=(key,ph,w)=>`<form class="l" data-add="${key}"><input name="n" placeholder="${ph}" required>${w?'<input class="n" name="p" type="number" min="0" step="0.1" placeholder="Peso">':''}<button>Adicionar</button></form>`+(s[key].map((o,i)=>`<div class="l"><span>${esc(o.n)}${w?` (${o.p} kg)`:''}</span><button data-del="${key}" data-i="${i}">Remover</button></div>`).join('')||`<div class="vazio">${svg(ICO[w?2:key==='mg'?3:4])}<p>Nada aqui ainda. Use o campo acima para adicionar.</p></div>`);
function page(){const c=calc().c;$('pg').innerHTML=[
()=>N.map(n=>{const l=SK.filter(x=>x[0]===n);return l.length?`<h2>${n}</h2>`+l.map(([,nm,id])=>`<div class="l sk"><span>${esc(nm)}</span><input type="number" min="0" max="10" data-sk="${id}" value="${s.sk[id]||0}" aria-label="${esc(nm)}"><button data-roll="${id}">${c[n]+(s.sk[id]||0)}</button></div>`).join(''):''}).join(''),
()=>inp('raca','Raça')+inp('prof','Profissão')+inp('hab','Habilidade definidora')+area('arv','Árvore de habilidades')+hab(),
()=>list('it','Item',1)+`<p>Peso: ${+s.it.reduce((a,o)=>a+o.p,0).toFixed(1)} de ${c.BODY*10} kg</p>`+inp('coroas','Coroas','number'),
()=>magia(),
()=>list('ef','Efeito ou ferimento crítico'),
()=>area('hist','História de vida')+area('estilo','Estilo e valores')+area('diario','Anotações'),
()=>combate(),
()=>oficina()
][tab]();$('tb').innerHTML=TB.map((n,i)=>`<button data-tab="${i}" style="${i===tab?'color:var(--gd);border-color:var(--gd)':''}">${svg(ICO[i])}<br>${esc(n)}</button>`).join('')}
function draw(){const{b,hp,v,c}=calc();$('hpt').textContent=`Vida ${v} / ${hp}`;$('hpf').style.width=(hp?v/hp*100:0)+'%';$('stt').textContent=`Stamina ${hp-s.cans} / ${hp}`;
$('warn').textContent=v<=0?'Estado de morte: atributos divididos por 3.':v<b?'Abaixo do limiar de ferimento: REF, DEX, INT e WILL pela metade.':'';
$('at').innerHTML=N.map(n=>`<div class="a">${n}<br><button data-n="${n}" data-d="-1">−</button><b>${c[n]}</b><button data-n="${n}" data-d="1">+</button><button class="r" data-r="${n}">Rolar</button></div>`).join('');
$('der').innerHTML=[['Atordoar',Math.max(1,Math.min(10,b))],['Corrida',c.SPD*3+' m'],['Salto',Math.floor(c.SPD*3/5)+' m'],['Carga',c.BODY*10+' kg'],['Recuperação',b],['Ferimento',b]].map(([n,v])=>`<span>${n}<b>${v}</b></span>`).join('');page();save()}
$('ex').innerHTML=[['tox','Toxicidade'],['mortes','Testes de morte'],['rep','Reputação'],['vig','Vigor'],['esc','Escudo'],['adr','Adrenalina']].map(([k,l])=>`<label>${l}<input style="width:100%" type="number" data-k="${k}" value="${esc(s.k[k])}"></label>`).join('');
document.querySelectorAll('[data-k]').forEach(e=>e.value=s.k[e.dataset.k]??'');$('nome').value=s.nome;
if(s.di&&!s.k.diario)s.k.diario=s.di;
document.addEventListener('input',e=>{const d=e.target.dataset;if(e.target.id==='nome')s.nome=e.target.value;if(d.k)s.k[d.k]=e.target.value;if(d.sk){s.sk[d.sk]=Math.max(0,Math.min(10,+e.target.value||0));e.target.nextElementSibling.textContent=calc().c[SK.find(x=>x[2]===d.sk)[0]]+s.sk[d.sk]}save()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;const o=Object.fromEntries(new FormData(f));o.p=+o.p||0;s[f.dataset.add].push(o);draw()});
document.addEventListener('click',e=>{const t=e.target,d=t.dataset,{b,hp,c}=calc();if(t.id==='res'){t.hidden=true;return}
if(d.r)roll(c[d.r],d.r);if(d.roll){const x=SK.find(y=>y[2]===d.roll);roll(c[x[0]]+(s.sk[x[2]]||0),x[1])}
if(t.id==='ini')roll(c.REF,'Iniciativa');if(t.id==='sv'){const r=d10(),a=Math.max(1,Math.min(10,b));show(`Salvaguarda: ${r} contra ${a}, ${r<a?'passou':'falhou'}`)}
if(d.n){s.a[d.n]=Math.max(1,Math.min(13,s.a[d.n]+ +d.d));draw()}if(d.hp){s.dano+=+d.hp;draw()}if(d.st){s.cans+=+d.st;draw()}
if(t.id==='rec'){s.cans-=b;draw()}if(d.tab){tab=+d.tab;page()}if(d.del){s[d.del].splice(+d.i,1);draw()}});

const sel=(n,a)=>`<select name="${n}" aria-label="${n}">`+a.map(x=>`<option value="${x[0]}">${esc(x[1])}</option>`).join('')+'</select>';
const row=(txt,key,i,btn)=>`<div class="l"><span>${txt}</span>${btn||''}<button data-del="${key}" data-i="${i}">✕</button></div>`;
const form=(key,f)=>`<form class="l" data-add="${key}" style="flex-wrap:wrap">${f}<button>Adicionar</button></form>`;
const num=(n,ph)=>`<input class="n" name="${n}" type="number" min="0" placeholder="${ph}" aria-label="${ph}">`;
const LOC=[['cabeca','Cabeça',3],['torso','Torso',1],['bd','Braço direito',.5],['be','Braço esquerdo',.5],['pd','Perna direita',.5],['pe','Perna esquerda',.5]];
