   else{f.mortes=0;if(f.atordoado&&d(10)<(f.atord??5)){f.atordoado=false;msgs.push("recuperou do atordoamento")}}
   msgs.unshift(f.nome)});
  if(msgs.length>1){const t=`${msgs[0]}: ${msgs.slice(1).join(", ")}`;OBR.notification.show(t);OBR.broadcast.sendMessage(NS+"/aviso",t)}});
 if(gm){let fila=Promise.resolve();const liga=l=>fila=fila.then(()=>sincroniza(l)).catch(console.error);OBR.scene.items.onChange(liga);liga(await OBR.scene.items.getItems())}
 dadoDaVez(gm);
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
  animar(a,t.id,t.id);
  const r=S==="op"?d20(f[a.atr]||0):d10(),txt=`${f.nome}, ${n}: ${a.b+mod+r} (dado: ${r})`;await OBR.notification.show(txt);await OBR.broadcast.sendMessage(NS+"/aviso",txt)};
 OBR.scene.items.onChange(l=>{const n=l.find(x=>x.id===t.id)?.metadata[SHEET];if(n){Object.assign(f,n);draw()}});
 draw();
}

function res(){const m=data(),hit=m.total>m.def;
 app.innerHTML=`<div class="res ${hit?"hit":""}"><div class="row"><b>${m.total}</b> ${hit?"⚔️":"🛡️"} <b>${m.def}</b></div><div>${esc(m.txt)}</div></div>`}

function react(){const m=data(),op=m.sys==="op";
 Promise.all([OBR.scene.items.getItems([m.to]),OBR.scene.getMetadata()]).then(([[t],md])=>{const f={...(op?OP:blank),...t.metadata[SHEET]},round=md[COMBAT]?.round;
  const usou=round&&f.usou===round;
  const porTipo=+(String(f.resist||"").toLowerCase().split(",").map(p=>p.split(":")).find(p=>m.tipo&&p[0].trim()===m.tipo)?.[1]||0);
  const opts=m.ritual?[["Resistir (Vontade)","vontade","pre"],["Resistir (Fortitude)","fort","vig"]]:!op?DEF.filter(x=>f.conf>0||!["bloqueio","aparar"].includes(x[0])).map(x=>[x[1],x[0],x[2]]):[["Só Defesa",""],...(usou?[]:[["Esquivar","reflexos"],["Bloquear","fort"],["Contra-atacar","luta"]].filter(x=>f[x[1]]>0))];
  app.innerHTML=`<h3>Como você deseja reagir ao ataque?</h3><p>${esc(m.nome)} ataca ${esc(m.alvo)}: ${m.total}</p><div class="row">${opts.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join("")}</div>`;
  app.onclick=async e=>{const x=opts[e.target.dataset.i];if(!x)return;app.onclick=null;
   let info="",gasta,stun=false,dano;const rolado=dmg(op&&m.crit?crit(m.dm,m.mu):m.dm);let def,hit,red;
   if(m.ritual){def=d20(f[x[2]]||0)+(f[x[1]]||0);hit=true;red=f.rd;if(def>=m.total){dano=Math.max(0,Math.floor(rolado/2)-red);info="Resistiu: metade do dano."}}
   else if(op){def=f.def+(x[1]==="reflexos"?f.reflexos:0);hit=m.total>=def;red=f.rd+(x[1]==="fort"?f.fort:0);
    if(x[1]&&round)await OBR.scene.items.updateItems([m.to],l=>{l[0].metadata[SHEET].usou=round})}
   else{def=(ferido(f)?Math.floor(f[x[1]]/2):f[x[1]])+x[2]+d10();hit=m.total>def;
    const[k,nome,mult]=LOC[m.mira?MIRA[m.mira][2]:d(10)-1],sp=f[k]??f.pi??0,bruto=rolado*(m.estilo===2?2:1);
    dano=hit?Math.floor(Math.max(0,bruto-sp)*mult):0;if(f.monstro&&!m.prata)dano=Math.floor(dano/2);
    if(hit){info=`Local: ${nome}.`;if(bruto>sp&&sp>0)gasta=k;const c=CRIT.find(c=>m.total-def>=c[0]);
