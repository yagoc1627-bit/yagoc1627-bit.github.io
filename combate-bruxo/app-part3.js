"use strict";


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
     if(c){dano+=c[1];stun=d(10)>=f.atord;info+=` Ferimento ${c[2]}${stun?", atordoado":""}.`;await OBR.scene.items.updateItems([m.to],l=>{const y=l[0].metadata[SHEET];y.ferimentos=[y.ferimentos,`${c[2]}: ${nome}`].filter(Boolean).join(", ")})}}
    const usa=["bloqueio","aparar"].includes(x[1]);
    await OBR.scene.items.updateItems([m.to],l=>{const y=l[0].metadata[SHEET];if(round&&y.defR===round)y.sta=Math.max(0,(y.sta??blank.sta)-1);if(round)y.defR=round;if(usa)y.conf=Math.max(0,(y.conf??blank.conf)-1)})}
   await send({...m,type:"defesa",como:x[0].toLowerCase(),def,hit,contra:x[1]==="luta",dano:Math.max(0,(dano??(hit?Math.max(0,rolado-red):0))-(op&&hit?porTipo:0)),info,gasta,stun});close("react"+m.to+(m.i||0))}})}


async function dock(){
 const gm=await OBR.player.getRole()==="GM",me=OBR.player.id;let c,items=[];
 const find=id=>items.find(x=>x.id===id);
 const draw=()=>{if(!c)return;const L=c.order.length;
  const cards=c.order.map((_,k)=>{const o=c.order[(c.turn+k)%L],t=find(o.id),f=t?.metadata[SHEET];if(!f||(!gm&&!t.visible))return"";
   f.max||=f.hp;const p=Math.max(0,Math.min(100,100*f.hp/(f.max||1)));
   return `<div data-id="${o.id}" class="card ${k===0?"on":""} ${f.hp<=0?"dead":""}"><img src="${esc(t.image?.url)}" alt=""><i>${o.ini}</i><em>${f.morto?"💀":ESTADOS.filter(e=>f[e[0]]).map(e=>e[1]).join("")}</em><div>${esc(f.nome)}${gm||t.createdUserId===me?`<br>${f.hp}/${f.max}`:""}<s><u style="width:${p}%"></u></s></div></div>`}).join("");
  const mine=find(c.order[c.turn]?.id)?.createdUserId===me;
  app.innerHTML=`<div class="bar">${gm?'<button data-a="-1">◀</button>':""}<span>Rodada ${c.round}</span>${gm||mine?`<button data-a="1">${gm?"▶":"Passar turno"}</button>`:""}${gm?'<button data-a="fim">✕</button>':""}</div><div class="car">${cards}</div>`};
 OBR.scene.onMetadataChange(m=>{c=m[COMBAT];draw()});OBR.scene.items.onChange(l=>{items=l;draw()});
 c=(await OBR.scene.getMetadata())[COMBAT];items=await OBR.scene.items.getItems();draw();
 app.onclick=async e=>{const card=e.target.closest(".card");
  if(card)return OBR.viewport.animateToBounds(await OBR.scene.items.getItemBounds([card.dataset.id]));
  const a=e.target.dataset.a;if(!a)return;let n;
  if(a!=="fim"){let i=c.turn+ +a,round=c.round;const L=c.order.length;if(i>=L){i=0;round++}if(i<0){i=L-1;round=Math.max(1,round-1)}for(let k=0;k<L&&(x=>x?.morto||(x?.sys==="op"&&x.hp<=0))(find(c.order[i].id)?.metadata[SHEET]);k++){i+=+a;if(i>=L){i=0;round++}if(i<0){i=L-1;round=Math.max(1,round-1)}}
   n={...c,turn:i,round}}
  await OBR.scene.setMetadata({[COMBAT]:n})};
}
