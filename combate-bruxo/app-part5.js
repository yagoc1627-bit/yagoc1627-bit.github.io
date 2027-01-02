OBR.onReady(()=>{
 document.body.className=V;
 OBR.scene.isReady().then(async r=>{if(r&&await sys()==="op")document.body.classList.add("op")});
 if(V==="bg"){OBR.broadcast.onMessage(NS+"/aviso",e=>OBR.notification.show(e.data));
  const go=async()=>{if(await OBR.scene.isReady())background();else{const un=OBR.scene.onReadyChange(r=>{if(r){un();background()}})}};go()}
 else if(V==="aim"){app.innerHTML='<div class="row">Escolha seu alvo <button>Concluir / cancelar</button></div>';app.onclick=e=>{if(e.target.tagName==="BUTTON")send({type:"cancelar"},false)}}
 else({panel,hud,react,dock,res})[V]();
});
