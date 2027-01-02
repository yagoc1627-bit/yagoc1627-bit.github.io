(()=>{const h=x=>esc(String(x??''));
const PROPS=['Ablativa','Perfura armadura','Perfura armadura (aprimorado)','Sangramento','Atordoante','Equilibrada','Foco','Longo alcance','Recarga lenta','Não letal','Incendiária','Venenosa','Prata','Resist. concussiva','Resist. cortante','Resist. perfurante','Resist. elemental','Resist. sangramento','Visão restrita'];
const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;background:#15120ff7;color:#eadfc4;overflow:auto;padding:12px;z-index:99;display:none';
const nav=document.createElement('div');nav.style.cssText='position:fixed;right:6px;bottom:70px;z-index:98;display:flex;flex-direction:column;gap:6px';
nav.innerHTML='<button data-x="ev">⬆ Evoluir</button><button data-x="eq">🛡 Equipamento</button>';document.body.append(box,nav);
let aba;const custo=(v,id,nm)=>Math.max(1,v)*(/\(2\)/.test(nm)?2:1);
const draw2=()=>{s.pm=s.pm||0;s.ap=s.ap||{};box.style.display=aba?'block':'none';if(!aba)return;
 let m='<button data-x="">Fechar</button>';
 if(aba==='ev'){m+=`<h2>Pontos de Melhoria: ${s.pm}</h2><select id="gn">${[1,2,3,4,5,6,7,8,9].map(n=>`<option>${n}</option>`).join('')}</select> <button data-g="1">Ganhei estes PM</button>
 <h2>Atributos (nível × 10)</h2>${N.map(n=>`<div>${n} ${s.a[n]} <button data-a="${n}" ${s.a[n]>=10||s.pm<s.a[n]*10?'disabled':''}>+1 (${s.a[n]*10} PM)</button></div>`).join('')}
 <h2>Perícias</h2><p>Aula ou estudo rende PM só para aquela perícia. Estudo sozinho vale até o nível 2.</p>${SK.map(([,nm,id])=>{const v=+s.sk[id]||0,c=custo(v,id,nm),a=s.ap[id]||0;return `<div>${h(nm)} <b>${v}</b> <button data-s="${id}" ${v>=10||s.pm+a<c?'disabled':''}>+1 (${c} PM)</button> <button data-l="${id}">Aula/estudo +1</button>${a?` <small>${a} guardado</small>`:''}</div>`}).join('')}`}
 else{const itens=[...(s.wp||[]).map((o,i)=>['wp',i,o]),...(s.it||[]).map((o,i)=>['it',i,o])];
  m+='<h2>Propriedades, custo e melhorias</h2>'+(itens.map(([k,i,o])=>`<details data-k="${k}${i}" ${o.open?'open':''}><summary>${h(o.n)} ${o.custo?`· ${h(o.custo)} coroas`:''}<br><small>${h((o.props||[]).join(', '))}</small></summary>
  <label>Custo <input data-c="${k}:${i}" type="number" value="${h(o.custo)}"></label><br><label>Melhorias de armadura <input data-m="${k}:${i}" value="${h(o.mel)}" placeholder="nome, +PP, resistências"></label>
  <div>${PROPS.map(p=>`<label style="display:inline-block;width:48%"><input type="checkbox" data-p="${k}:${i}" value="${p}" ${o.props?.includes(p)?'checked':''}> ${p}</label>`).join('')}</div></details>`).join('')||'<p>Adicione armas ou itens na ficha primeiro.</p>')}
 box.innerHTML=m};
const item=r=>{const[k,i]=r.split(':');return s[k][+i]};
nav.onclick=e=>{const x=e.target.dataset.x;if(x){aba=x;draw2()}};
box.addEventListener('click',e=>{e.stopPropagation();const d=e.target.dataset;
 if(d.x===''){aba=null;draw();return draw2()}
 if(d.g)s.pm+=+box.querySelector('#gn').value;
 else if(d.a){const c=s.a[d.a]*10;if(s.pm<c)return;s.pm-=c;s.a[d.a]++}
 else if(d.l){if((+s.sk[d.l]||0)>=10)return;s.ap[d.l]=(s.ap[d.l]||0)+1}
 else if(d.s){const[,nm,id]=SK.find(x=>x[2]===d.s),v=+s.sk[id]||0,c=custo(v,id,nm),a=Math.min(s.ap[id]||0,c);if(s.pm<c-a)return;s.ap[id]=(s.ap[id]||0)-a;s.pm-=c-a;s.sk[id]=v+1}
 else return;
 save();draw2()});
box.addEventListener('input',e=>{e.stopPropagation();const d=e.target.dataset;
 if(d.c)item(d.c).custo=e.target.value;else if(d.m)item(d.m).mel=e.target.value;
 else if(d.p){const o=item(d.p),set=new Set(o.props);e.target.checked?set.add(e.target.value):set.delete(e.target.value);o.props=[...set]}else return;save()});
})();
// compartilha a ficha com o mestre e liga sozinha ao token escolhido na combate
let enviado='',ouvindo=false;
setInterval(async()=>{if(!OBR)return;try{
 const{v,hp,c,stm}=calc(),sp=Object.fromEntries(LOC.map(l=>[l[0],Math.max(+s.k['sp_'+l[0]]||0,RACA[s.k.rc]?.pp||0)]));
 const r={slot,ac:acoesCombate(),mk:{hp:v,max:hp,st:stm-s.cans,stm,sp,def:defesa(c),marcas:s.ef.map(o=>icone(o.n)).slice(0,8)}},j=JSON.stringify(r);
 if(j!==enviado){const todas=(await OBR.player.getMetadata())['ficha-bruxo/resumo']||{};await OBR.player.setMetadata({'ficha-bruxo/resumo':{...todas,[slot]:r}});enviado=j}
 if(await OBR.scene.isReady()){const[t]=await OBR.scene.items.getItems(i=>{const m=i.metadata['br.witcher.combate/ficha'];return m?.dono===OBR.player.id&&m.slot===slot});
  if(t&&s.token!==t.id){s.token=t.id;save();draw()}}
}catch(e){console.error(e)}},3000);
