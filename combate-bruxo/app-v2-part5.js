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
 // fichas dos jogadores, as do mestre e os monstros do bestiário
 if(!op){document.body.insertAdjacentHTML("beforeend",'<div id="mon"></div>');const box=document.getElementById("mon");let F=[];
  const fichas=async()=>{let M=[];try{M=JSON.parse(localStorage.getItem("bestiario")||"[]")}catch{}
   const gente=[{id:OBR.player.id,name:"Minha",metadata:await OBR.player.getMetadata()},...await OBR.party.getPlayers()];
   F=gente.flatMap(p=>Object.values(p.metadata["ficha-bruxo/resumo"]||{}).map(r=>({rotulo:`🧝 ${r.ac.nome} (${p.name})`,dono:p.id,slot:r.slot,ac:r.ac,mk:r.mk})));
   F.push(...M.map(m=>{const def=+m.def||0,sp=Object.fromEntries(["cabeca","torso","bd","be","pd","pe"].map(k=>[k,+(m.spl?.[k]??m.sp)||0]));
    return{rotulo:`👹 ${m.nome}`,ac:{nome:m.nome,ref:+(m.REF??m.ref)||5,esquiva:def,bloqueio:def,aparar:def,mover:def,monstro:true,
     acoes:(m.armas||[]).map(a=>`${String(a.n).replace(/[;\n]/g," ")};${+a.b||0};${a.dano};;;;;${a.fx?encodeURIComponent(JSON.stringify(a.fx)):""};bruxo`).join("\n")},
     mk:{hp:+m.pv,max:+m.max||+m.pv,st:0,stm:0,sp,def,marcas:[]}}}));
   box.innerHTML="<h3>Fichas</h3><p>Selecione o token no mapa e toque na ficha.</p>"+(F.map((f,i)=>`<div class="row"><button data-m="${i}">${esc(f.rotulo)}</button> PV ${esc(f.mk.hp)}</div>`).join("")||"<p>Nenhuma ficha ainda. Os jogadores precisam abrir a ficha na sala.</p>")};
  box.onclick=async e=>{const el=e.target.closest("[data-m]");if(!el)return;const x=F[el.dataset.m];let ids=(await OBR.player.getSelection())||[];
   if(!ids.length)return OBR.notification.show("Selecione o token no mapa");if(x.dono)ids=ids.slice(0,1);
   const m=x.mk,rev=Date.now(),f={...blank,...x.ac,hp:m.hp,max:m.max,...(m.stm?{sta:m.st}:{}),cab:m.sp.cabeca,tor:m.sp.torso,bd:m.sp.bd,be:m.sp.be,perd:m.sp.pd,pere:m.sp.pe,
    dono:x.dono,slot:x.slot,rev,marca:JSON.stringify(x.ac),conf0:x.ac.conf,sys:"witcher"};
   await OBR.scene.items.updateItems(ids,l=>{for(const t of l){t.metadata[SHEET]={...f};t.metadata["ficha-bruxo/acoes"]=x.ac;t.metadata["ficha-bruxo/v"]={...m,rev}}});
   const c=(await OBR.scene.getMetadata())[COMBAT]||{order:[],turn:0,round:1},atual=c.order[c.turn]?.id;
   const order=[...c.order,...ids.filter(id=>!c.order.some(o=>o.id===id)).map(id=>({id,ini:rolaIni(f)}))].sort((a,b)=>b.ini-a.ini);
   await OBR.scene.setMetadata({[COMBAT]:{...c,order,turn:Math.max(0,order.findIndex(o=>o.id===atual))}});draw()};
  OBR.party.onChange(fichas);fichas()}
 let last;OBR.player.onChange(p=>{const k=(p.selection||[]).join();if(k!==last){last=k;draw()}});draw();
}

OBR.onReady(()=>{
 document.body.className=V;
 OBR.scene.isReady().then(async r=>{if(r&&await sys()==="op")document.body.classList.add("op")});
 if(V==="bg"){OBR.broadcast.onMessage(NS+"/aviso",e=>OBR.notification.show(e.data));
  const go=async()=>{if(await OBR.scene.isReady())background();else{const un=OBR.scene.onReadyChange(r=>{if(r){un();background()}})}};go()}
 else if(V==="aim"){app.innerHTML='<div class="row">Escolha seu alvo <button>Concluir / cancelar</button></div>';app.onclick=e=>{if(e.target.tagName==="BUTTON")send({type:"cancelar"},false)}}
 else({panel,hud,react,dock,res})[V]();
});
