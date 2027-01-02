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
   return `<div data-id="${o.id}" class="card ${k===0?"on":""} ${f.hp<=0?"dead":""}"><img src="${esc(t.image?.url)}" alt=""><i>${o.ini}</i><em>${f.morto?"💀":ESTADOS.filter(e=>f[e[0]]).map(e=>e[1]).join("")}</em><div>${esc(f.nome)}${gm||dono(t)===me?`<br>${f.hp}/${f.max}`:""}<s><u style="width:${p}%"></u></s></div></div>`}).join("");
  const mine=find(c.order[c.turn]?.id)?.metadata[SHEET]?.dono===me;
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

async function panel(){
 if(await OBR.player.getRole()!=="GM"){const ver=async()=>{const me=OBR.player.id,l=(await OBR.scene.items.getItems()).filter(t=>t.metadata[SHEET]&&dono(t)===me);
   app.innerHTML="<p>Selecione seu token para abrir o menu de ações.</p>"+l.map(t=>{const f={...blank,...t.metadata[SHEET]};return `<h3>${esc(f.nome)}</h3><p>PV ${f.hp} · Vigor ${f.sta}</p>${actions(f).map(a=>`<div>${esc(a.n.replace("*",""))} +${a.b} ${esc(a.dm)}</div>`).join("")}`}).join("")};
  OBR.scene.items.onChange(ver);ver();return}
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
