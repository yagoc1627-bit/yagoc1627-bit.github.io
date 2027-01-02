 const pontos=(n,r)=>Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n-Math.PI/2;return{x:r*Math.cos(a),y:r*Math.sin(a)}});
 const apaga=async()=>{clearInterval(timer);if(ids.length)await OBR.scene.local.deleteItems(ids).catch(()=>{});ids=[];alvo=null};
 const atualiza=async()=>{if(!await OBR.scene.isReady())return apaga();
  const c=(await OBR.scene.getMetadata())[COMBAT],id=c?.order[c.turn]?.id,[t]=id?await OBR.scene.items.getItems([id]):[];
  if(!t||(!gm&&!t.visible))return apaga();
  const dpi=await OBR.scene.grid.getDpi(),r=.75*dpi*Math.max((t.image?.width||1)/(t.grid?.dpi||1)*Math.abs(t.scale?.x||1),.5),chave=id+":"+r;
  if(chave===alvo)return;await apaga();alvo=chave;
  const itens=[[6,r,.75],[3,r*.62,.35]].map(([n,raio,op])=>buildCurve().points(pontos(n,raio)).tension(0).closed(true)
   .fillColor("#9e2b25").fillOpacity(op).strokeColor("#f2c14e").strokeWidth(Math.max(3,dpi/30)).position(t.position)
   .layer("MOUNT").attachedTo(t.id).disableAttachmentBehavior(["ROTATION","SCALE"]).disableHit(true).locked(true).build());
  await OBR.scene.local.addItems(itens);ids=itens.map(i=>i.id);
  let ocupado=false;timer=setInterval(async()=>{if(ocupado)return;ocupado=true;
   await OBR.scene.local.updateItems(ids,l=>{for(const i of l)i.rotation=(i.rotation+6)%360}).catch(()=>{});ocupado=false},60)};
 const pede=()=>fila=fila.then(atualiza).catch(console.error);
 OBR.scene.onMetadataChange(pede);OBR.scene.items.onChange(pede);OBR.scene.onReadyChange(pede);pede();
}

async function background(){
 let aim=null,prev,shown="",timer;const me=OBR.player.id,gm=await OBR.player.getRole()==="GM";
 const stop=async()=>{aim=null;await close("aim");if(prev)await OBR.tool.activateTool(prev);shown=null;await showHud(await OBR.player.getSelection())};
 const icons=[{icon:new URL("icon.svg",location.href).href,label:"Escolher alvo"}];
 await OBR.tool.create({id:NS+"/tool",icons});
 await OBR.tool.createMode({id:NS+"/mode",icons:[{...icons[0],filter:{activeTools:[NS+"/tool"]}}],
  onToolClick:async(_,e)=>{const t=e.target,f=t?.metadata[SHEET],a=aim;if(!a||!f||t.id===a.from||a.done?.includes(t.id))return false;
   const S=await sys(),[o]=await OBR.scene.items.getItems([a.from]),of={...(S==="op"?OP:blank),...o.metadata[SHEET]};
   const recusa=async msg=>{OBR.notification.show(msg);return false};
   if(a.alc){const dist=await OBR.scene.grid.getDistance(o.position,t.position)*(await OBR.scene.grid.getScale()).parsed.multiplier;
    if(dist>a.alc)return recusa("Alvo fora do alcance")}
   const golpes=S!=="op"&&a.estilo===1?2:1;
   if(!a.done){a.done=[];
    const custo=S==="op"?a.pe:(+a.c||0)+(a.extra?3:0),rec=S==="op"?"pe":"sta",bala=of.mun?.[a.n]??a.mun;
    if(of[rec]<custo){await stop();return recusa(S==="op"?"PE insuficiente":"Vigor insuficiente")}
    if(custo||a.mun)await OBR.scene.items.updateItems([a.from],l=>{const y=l[0].metadata[SHEET];if(custo)y[rec]=of[rec]-custo;if(a.mun)y.mun={...y.mun,[a.n]:Math.max(0,bala-golpes)}})}
   a.done.push(t.id);animar(a,a.from,t.id);if(!a.area)await stop();
   let b=a.b;if(S!=="op"){if(ferido(of))b=Math.floor(b/2);b+=(a.estilo===2?-3:0)-(a.extra?3:0)+MIRA[a.mira||0][1]}
   for(let i=0;i<golpes;i++){const r=a.ritual?0:S==="op"?d20(of[a.atr]||0):d10();
    await send({...a,done:0,type:"ataque",i,to:t.id,alvo:f.nome,total:b+r,dado:r,sys:S,crit:S==="op"&&!a.ritual&&r>=a.mg})}
   return false}});
 OBR.broadcast.onMessage(CH,async({data:m})=>{
  if(m.type==="mirar"){prev=await OBR.tool.getActiveTool();aim=m;await close("hud");await pop("aim","aim",300,60,"top");
   await OBR.tool.activateTool(NS+"/tool");await OBR.tool.activateMode(NS+"/tool",NS+"/mode")}
  if(m.type==="cancelar")await stop();
  if(m.type==="ataque"){OBR.notification.show(`${m.nome} ataca ${m.alvo} com ${m.n}: ${m.total} (dado: ${m.dado}${m.crit?", crítico!":""})`);
   const[t]=await OBR.scene.items.getItems([m.to]);if(!t)return;
   const online=(await OBR.party.getPlayers()).some(p=>p.id===dono(t));
   if(dono(t)===me||(gm&&!online))await pop("react"+m.to+(m.i||0),"react",340,210,"bottom",m)}
  if(m.type==="defesa"){let txt=`${m.alvo} ${m.como}: ${m.def}. ${m.hit?`Acertou${m.crit?" (crítico)":""}, ${m.dano} de dano.`:"Errou!"}`;
   if(m.contra&&!m.hit)txt+=" Contra-ataque liberado!";
   if(m.info)txt+=" "+m.info;
   let antes;if(gm){if(m.hit){const[t]=await OBR.scene.items.getItems([m.to]);antes=structuredClone(t?.metadata[SHEET]);const base=m.sys==="op"?OP.hp:blank.hp;
    await OBR.scene.items.updateItems([m.to],l=>{const f=l[0].metadata[SHEET];f.max||=f.hp??base;f.hp=(f.hp??base)-m.dano;if(m.gasta)f[m.gasta]=Math.max(0,(f[m.gasta]??0)-1);if(m.stun)f.atordoado=true})}}
   if(gm){const log=(await OBR.scene.getMetadata())[LOG]||[];await OBR.scene.setMetadata({[LOG]:[{txt,to:m.to,antes},...log].slice(0,8)})}
   await pop("res","res",320,130,"bottom",{...m,txt});clearTimeout(timer);timer=setTimeout(()=>close("res"),5000)}
 });
 OBR.player.onChange(p=>showHud(p.selection));
 async function showHud(selection){const key=(selection||[]).join();if(key===shown||aim)return;shown=key;
  const[t]=selection?.length===1?await OBR.scene.items.getItems(selection):[];
  if(t?.metadata[SHEET]&&(gm||dono(t)===me))await pop("hud","hud",360,60,"bottom",{id:t.id});else await close("hud")}
 let turno;
 if(gm)OBR.scene.onMetadataChange(async md=>{const c=md[COMBAT];if(!c){turno=null;return}
  const id=c.order[c.turn]?.id,k=c.round+":"+id,antes=turno;turno=k;if(!antes||antes===k||await sys()==="op")return;
  const msgs=[];await OBR.scene.items.updateItems([id],l=>{const f=l[0]?.metadata[SHEET];if(!f||f.morto)return;
   for(const[e,ic,v]of ESTADOS)if(f[e]&&v){f.max||=f.hp;f.hp-=v;msgs.push(`${ic} ${v} de dano`)}
   if(f.hp<=0){const r=d(10),alvo=(f.atord??5)-(f.mortes||0);f.mortes=(f.mortes||0)+1;if(r>=alvo){f.morto=true;msgs.push(`morreu (${r})`)}else msgs.push(`resistiu à morte (${r})`)}
