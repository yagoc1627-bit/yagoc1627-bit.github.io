async function panel(){
 if(await OBR.player.getRole()!=="GM"){app.textContent="Selecione seu token para abrir o menu de ações.";return}
 const S=await sys(),op=S==="op",base=op?OP:blank,key=NS+(op?"/op":""),
  exemplos=op?{"Cultista (exemplo)":{...OP},"Criatura de Sangue (exemplo)":{...OP,agi:3,hp:45,def:17,rd:5,ini:5,acoesOP:"Garras;10;2d8+5;agi;19;2"}}:BEST;
 let best=exemplos;try{best={...exemplos,...JSON.parse(localStorage.getItem(key))}}catch{}
 let sel=[];
 const draw=async()=>{sel=await OBR.scene.items.getItems((await OBR.player.getSelection())||[]);
  const t=sel[0],f={nome:t?.text?.plainText||t?.name,...base,...t?.metadata[SHEET]};
  app.innerHTML=`<select id="sys"><option value="witcher">The Witcher</option><option value="op" ${op?"selected":""}>Ordem Paranormal</option></select> <button id="ini">Rolar iniciativa dos tokens selecionados</button> <button id="add">Adicionar ao combate</button>`+(!t?"<p>Selecione um token no mapa para criar a ficha.</p>":
  `<h3>Ficha do token</h3><select id="b"><option value="">Aplicar do bestiário…</option>${Object.keys(best).map(k=>`<option>${esc(k)}</option>`).join("")}</select>
  <form>${(op?"nome:Nome,agi:Agilidade,for:Força,int:Intelecto,pre:Presença,vig:Vigor,hp:PV,pe:PE,san:Sanidade,def:Defesa,rd:Resist. dano,ini:Iniciativa,reflexos:Reflexos,fort:Fortitude,vontade:Vontade,resist:Resist. por tipo,luta:Luta":"nome:Nome,ref:Reflexos,hp:PV,sta:Vigor,cab:PI cabeça,tor:PI tronco,bd:PI braço D,be:PI braço E,perd:PI perna D,pere:PI perna E,atord:Atordoam.,conf:Confiab. arma,ferimentos:Ferimentos,esquiva:Esquiva,bloqueio:Bloqueio,aparar:Aparar,mover:Atletismo").split(",").map(x=>{const[k,l]=x.split(":");return `<label>${l}<input name="${k}" value="${esc(f[k]??"")}"></label>`}).join("")}
  ${op?"nome;bônus;dano;atributo;ameaça;mult;PE;alcance;munição;tipo. *nome é Ritual (bônus vira a DT). Alcance 6a = área.":"nome;bônus;dano;STA;p (prata);alcance;munição. *nome é Sinal. Alcance 2a = área."}<textarea name="${op?"acoesOP":"acoes"}" rows="4">${esc(op?f.acoesOP:f.acoes)}</textarea>
  ${op?"":`<div class="row">${["monstro","morto",...ESTADOS.map(e=>e[0])].map(k=>`<span><input type="checkbox" name="${k}" ${f[k]?"checked":""}> ${k}</span>`).join("")}</div>`}
  <div class="row"><button>Salvar ficha</button><button type="button" id="sb">Salvar no bestiário</button></div></form>`)};
 const rolaIni=f=>{const x={...base,...f};return op?d20(x.agi)+x.ini:x.ref+d10()};
 const form=()=>{const o=Object.fromEntries(new FormData(app.querySelector("form")));for(const k in o)if(!["nome","resist","ferimentos"].includes(k)&&!k.startsWith("acoes"))o[k]=+o[k]||0;app.querySelectorAll("[type=checkbox]").forEach(x=>o[x.name]=x.checked);return o};
 const save=(id,f)=>OBR.scene.items.updateItems([id],l=>{l[0].metadata[SHEET]={...l[0].metadata[SHEET],...f,sys:S,max:Math.max(f.hp,l[0].metadata[SHEET]?.max||0)}});
 app.onsubmit=async e=>{e.preventDefault();await save(sel[0].id,form());OBR.notification.show("Ficha salva")};
 app.onchange=async e=>{if(e.target.id==="sys"){await OBR.scene.setMetadata({[SYS]:e.target.value,[COMBAT]:undefined});return location.reload()}if(e.target.id!=="b"||!best[e.target.value])return;for(const t of sel)await OBR.scene.items.updateItems([t.id],l=>{const f=best[e.target.value];l[0].metadata[SHEET]={...f,nome:e.target.value.replace(" (exemplo)",""),max:f.hp}});draw()};
 app.onclick=async e=>{
  if(e.target.id==="sb"){const{nome,...r}=form();best[nome]=r;try{localStorage.setItem(key,JSON.stringify(best))}catch{}draw()}
  if(e.target.id==="add"){const c=(await OBR.scene.getMetadata())[COMBAT];if(!c)return OBR.notification.show("Nenhum combate em andamento");
   const atual=c.order[c.turn].id,novos=(await OBR.scene.items.getItems(sel.map(s=>s.id))).filter(t=>t.metadata[SHEET]&&!c.order.some(o=>o.id===t.id)).map(t=>({id:t.id,ini:rolaIni(t.metadata[SHEET])}));
   const order=[...c.order,...novos].sort((a,b)=>b.ini-a.ini);return OBR.scene.setMetadata({[COMBAT]:{...c,order,turn:order.findIndex(o=>o.id===atual)}})}
  if(e.target.id==="ini"){const order=(await OBR.scene.items.getItems(sel.map(s=>s.id))).filter(t=>t.metadata[SHEET]).map(t=>({id:t.id,ini:rolaIni(t.metadata[SHEET])})).sort((a,b)=>b.ini-a.ini);
   if(!order.length)return OBR.notification.show("Selecione tokens que já tenham ficha");
   await OBR.scene.setMetadata({[COMBAT]:{order,turn:0,round:1}})}};
 const historico=async()=>{const log=(await OBR.scene.getMetadata())[LOG]||[];
  document.getElementById("log").innerHTML=log.length?`<h3>Últimos ataques</h3><button id="undo">Desfazer o último</button>${log.map(x=>`<p>${esc(x.txt)}</p>`).join("")}`:""};
 OBR.scene.onMetadataChange(historico);
 document.body.insertAdjacentHTML("beforeend",'<div id="log"></div>');historico();
 document.getElementById("log").onclick=async e=>{if(e.target.id!=="undo")return;const[x,...r]=(await OBR.scene.getMetadata())[LOG]||[];if(!x)return;
  if(x.antes)await OBR.scene.items.updateItems([x.to],l=>{l[0].metadata[SHEET]=x.antes});await OBR.scene.setMetadata({[LOG]:r});OBR.notification.show("Ataque desfeito");draw()};
 document.body.insertAdjacentHTML("beforeend",'<div id="lista"></div>');const div=document.getElementById("lista");
 const lista=async()=>{const c=(await OBR.scene.getMetadata())[COMBAT],l=(await OBR.scene.items.getItems()).filter(t=>(t.metadata["ficha-bruxo/v"]||t.metadata[SHEET])&&!c?.order.some(o=>o.id===t.id));
  div.innerHTML=l.length?"<h3>Das fichas e do bestiário</h3>"+l.map(t=>`<div class="row"><button data-add="${t.id}">+ Iniciativa</button> ${esc(t.metadata[SHEET]?.nome||t.name)}</div>`).join(""):""};
 div.onclick=async e=>{const id=e.target.dataset.add;if(!id)return;const[t]=await OBR.scene.items.getItems([id]);if(!t.metadata[SHEET])return OBR.notification.show("Aguarde a ficha sincronizar");
  const c=(await OBR.scene.getMetadata())[COMBAT]||{order:[],turn:0,round:1},atual=c.order[c.turn]?.id,order=[...c.order,{id,ini:rolaIni(t.metadata[SHEET])}].sort((a,b)=>b.ini-a.ini);
  await OBR.scene.setMetadata({[COMBAT]:{...c,order,turn:Math.max(0,order.findIndex(o=>o.id===atual))}})};
 OBR.scene.onMetadataChange(lista);OBR.scene.items.onChange(lista);lista();
 // monstros salvos no Bestiário do Mestre (mesmo endereço do site)
 if(!op){let M=[];try{M=JSON.parse(localStorage.getItem("bestiario")||"[]")}catch{}
  document.body.insertAdjacentHTML("beforeend",'<div id="mon"></div>');const box=document.getElementById("mon");
  box.innerHTML="<h3>Bestiário do Mestre</h3>"+(M.length?"<p>Selecione um ou mais tokens no mapa e toque no monstro.</p>"+M.map((m,i)=>`<div class="row"><button data-m="${i}">+ ${esc(m.nome)}</button> PV ${esc(m.pv)}</div>`).join(""):"<p>Nenhum monstro encontrado. Abra o Bestiário neste aparelho, no mesmo endereço de site.</p>");
  box.onclick=async e=>{const el=e.target.closest("[data-m]");if(!el)return;const m=M[el.dataset.m],ids=(await OBR.player.getSelection())||[];
   if(!ids.length)return OBR.notification.show("Selecione o token do monstro no mapa");
   const sp=k=>+(m.spl?.[k]??m.sp)||0,def=+m.def||0;
   const f={...blank,nome:m.nome,hp:+m.pv,max:+m.max||+m.pv,ref:+(m.REF??m.ref)||5,cab:sp("cabeca"),tor:sp("torso"),bd:sp("bd"),be:sp("be"),perd:sp("pd"),pere:sp("pe"),esquiva:def,bloqueio:def,aparar:def,mover:def,monstro:true,sys:"witcher",
    acoes:(m.armas||[]).map(a=>`${String(a.n).replace(/[;\n]/g," ")};${+a.b||0};${a.dano}`).join("\n")};
   await OBR.scene.items.updateItems(ids,l=>{for(const t of l)t.metadata[SHEET]={...f}});
   const c=(await OBR.scene.getMetadata())[COMBAT]||{order:[],turn:0,round:1},atual=c.order[c.turn]?.id;
   const order=[...c.order,...ids.filter(id=>!c.order.some(o=>o.id===id)).map(id=>({id,ini:rolaIni(f)}))].sort((a,b)=>b.ini-a.ini);
   await OBR.scene.setMetadata({[COMBAT]:{...c,order,turn:Math.max(0,order.findIndex(o=>o.id===atual))}});draw()}}
 let last;OBR.player.onChange(p=>{const k=(p.selection||[]).join();if(k!==last){last=k;draw()}});draw();
}

