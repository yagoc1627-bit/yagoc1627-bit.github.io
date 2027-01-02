"use strict";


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
   a.done.push(t.id);if(!a.area)await stop();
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
   const online=(await OBR.party.getPlayers()).some(p=>p.id===t.createdUserId);
   if(t.createdUserId===me||(gm&&!online))await pop("react"+m.to+(m.i||0),"react",340,210,"bottom",m)}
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
  if(t?.metadata[SHEET]&&(gm||t.createdUserId===me))await pop("hud","hud",360,60,"bottom",{id:t.id});else await close("hud")}
 let turno;
 if(gm)OBR.scene.onMetadataChange(async md=>{const c=md[COMBAT];if(!c){turno=null;return}
  const id=c.order[c.turn]?.id,k=c.round+":"+id,antes=turno;turno=k;if(!antes||antes===k||await sys()==="op")return;
  const msgs=[];await OBR.scene.items.updateItems([id],l=>{const f=l[0]?.metadata[SHEET];if(!f||f.morto)return;
   for(const[e,ic,v]of ESTADOS)if(f[e]&&v){f.max||=f.hp;f.hp-=v;msgs.push(`${ic} ${v} de dano`)}
   if(f.hp<=0){const r=d(10),alvo=(f.atord??5)-(f.mortes||0);f.mortes=(f.mortes||0)+1;if(r>=alvo){f.morto=true;msgs.push(`morreu (${r})`)}else msgs.push(`resistiu à morte (${r})`)}
   else{f.mortes=0;if(f.atordoado&&d(10)<(f.atord??5)){f.atordoado=false;msgs.push("recuperou do atordoamento")}}
   msgs.unshift(f.nome)});
  if(msgs.length>1){const t=`${msgs[0]}: ${msgs.slice(1).join(", ")}`;OBR.notification.show(t);OBR.broadcast.sendMessage(NS+"/aviso",t)}});
 if(gm){let fila=Promise.resolve();const liga=l=>fila=fila.then(()=>sincroniza(l)).catch(console.error);OBR.scene.items.onChange(liga);liga(await OBR.scene.items.getItems())}
 let open=false;
 const dock=async m=>{const on=!!m[COMBAT];if(on===open)return;open=on;on?await pop("dock","dock",560,190,"top"):await close("dock")};
 OBR.scene.onMetadataChange(dock);
 const ready=async r=>{if(r)dock(await OBR.scene.getMetadata());else{open=false;close("dock")}};
 OBR.scene.onReadyChange(ready);ready(await OBR.scene.isReady());
}


async function hud(){
 const[t]=await OBR.scene.items.getItems([data().id]),S=await sys(),f={...(S==="op"?OP:blank),...t.metadata[SHEET]},list=actions(f,S);
 const cats=[["⚔️ Ataques",a=>a.n[0]!=="*"&&a.dm],[S==="op"?"✨ Rituais":"✨ Sinais",a=>a.n[0]==="*"],["🎲 Perícias",a=>a.n[0]!=="*"&&!a.dm]].filter(c=>list.some(c[1]));
 let open=-1,mod=0,estilo=0,extra=false,mira=0;
 const draw=async()=>{const rows=open<0?[]:list.map((a,i)=>[a,i]).filter(([a])=>cats[open][1](a));
  await OBR.popover.setHeight(NS+"hud",(S==="op"?84:132)+(rows.length?46+Math.min(rows.length,5)*46:0));
  app.innerHTML=`<div class="hud">${S==="op"?`<div class="bar"><span>PV ${f.hp} · PE ${f.pe} · SAN ${f.san}</span></div>`:`<div class="bar"><span>PV ${f.hp} · STA ${f.sta}${ferido(f)?" · ferido":""}</span></div>${rows.length?`<div class="cats mod"><button data-s="1">${["Normal","Rápido x2","Forte"][estilo]}</button><button data-x="1" class="${extra?"on":""}">Ação extra</button><button data-g="1">Mira: ${MIRA[mira][0]}</button></div>`:""}`}<div class="list">${rows.map(([a,i])=>`<button data-i="${i}"><span>${esc(a.n.replace("*",""))}</span><b>${a.mun?`[${f.mun?.[a.n.replace("*","")]??a.mun}] `:""}${a.pe?a.pe+" PE · ":""}+${a.b}${a.dm?" · "+esc(a.dm):""}</b></button>`).join("")}</div>${rows.length?`<div class="cats mod"><button data-m="-1">−</button><button data-m="0">Mod. ${mod>0?"+":""}${mod}</button><button data-m="1">+</button></div>`:""}<div class="cats">${cats.map((c,i)=>`<button data-c="${i}" class="${i===open?"on":""}">${c[0]}</button>`).join("")}</div></div>`};
 app.onclick=async e=>{const el=e.target.closest("button");if(!el)return;
  if(el.dataset.g){mira=(mira+1)%MIRA.length;return draw()}
  if(el.dataset.s){estilo=(estilo+1)%3;return draw()}
  if(el.dataset.x){extra=!extra;return draw()}
  if(el.dataset.m){mod=+el.dataset.m?mod+ +el.dataset.m:0;return draw()}
  if(el.dataset.c){open=open===+el.dataset.c?-1:+el.dataset.c;return draw()}
  const a=list[el.dataset.i],n=a.n.replace("*","");
  if(a.mun&&(f.mun?.[n]??a.mun)<=0){f.mun={...f.mun,[n]:a.mun};await OBR.scene.items.updateItems([t.id],l=>{l[0].metadata[SHEET].mun=f.mun});return OBR.notification.show(n+" recarregada")}
  if(a.dm)return send({type:"mirar",from:t.id,nome:f.nome,...a,n,b:a.b+mod,estilo,extra,mira,ritual:S==="op"&&a.n[0]==="*"},false);
  if(a.pe){if(f.pe<a.pe)return OBR.notification.show("PE insuficiente");f.pe-=a.pe;await OBR.scene.items.updateItems([t.id],l=>{l[0].metadata[SHEET].pe=f.pe});draw()}
  const r=S==="op"?d20(f[a.atr]||0):d10(),txt=`${f.nome}, ${n}: ${a.b+mod+r} (dado: ${r})`;await OBR.notification.show(txt);await OBR.broadcast.sendMessage(NS+"/aviso",txt)};
 OBR.scene.items.onChange(l=>{const n=l.find(x=>x.id===t.id)?.metadata[SHEET];if(n){Object.assign(f,n);draw()}});
 draw();
}


function res(){const m=data(),hit=m.total>m.def;
 app.innerHTML=`<div class="res ${hit?"hit":""}"><div class="row"><b>${m.total}</b> ${hit?"⚔️":"🛡️"} <b>${m.def}</b></div><div>${esc(m.txt)}</div></div>`}
