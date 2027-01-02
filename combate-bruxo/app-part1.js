const OBR=window.__combateOBR;
const buildCurve=window.__combateBuildCurve;
const NS="br.witcher.combate",SHEET=NS+"/ficha",COMBAT=NS+"/combate",CH=NS+"/msg";
const q=new URLSearchParams(location.search),V=q.get("v")||"panel",app=document.getElementById("app");
const url=(v,d)=>new URL(`index.html?v=${v}`+(d?`&d=${encodeURIComponent(JSON.stringify(d))}`:""),location.href).href;
const data=()=>JSON.parse(q.get("d"));
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const send=(m,all=true)=>OBR.broadcast.sendMessage(CH,m,{destination:all?"ALL":"LOCAL"});

// Regras: ajuste aqui quando o esquema completo chegar ou para outro sistema
const d=n=>1+Math.floor(Math.random()*n);
function d10(){let r=d(10);if(r===10){let x;do{x=d(10);r+=x}while(x===10)}else if(r===1){let x;r=0;do{x=d(10);r-=x}while(x===10)}return r}
const dmg=s=>(String(s).replace(/\s/g,"").match(/[+-]?(\d*d\d+|\d+)/g)||[]).reduce((t,p)=>{const g=p[0]==="-"?-1:1,[a,b]=p.replace(/[+-]/,"").split("d");if(b===undefined)return t+g*a;for(let i=0;i<(+a||1);i++)t+=g*d(+b);return t},0);
const SYS=NS+"/sistema",LOG=NS+"/log";
const sys=async()=>(await OBR.scene.getMetadata())[SYS]||"witcher";
// Ordem: d20 igual ao atributo, fica o maior; atributo 0 rola 2 e fica o pior
const d20=a=>a>0?Math.max(...Array.from({length:a},()=>d(20))):Math.min(d(20),d(20));
const crit=(s,m)=>String(s).replace(/(\d*)d(\d+)/g,(_,n,f)=>(+n||1)*m+"d"+f);
const OP={agi:2,for:2,int:1,pre:1,vig:2,hp:20,pe:5,san:16,def:12,rd:0,ini:0,reflexos:0,fort:0,luta:5,
 acoesOP:"Faca;5;1d4+2;for;19;2\nRevólver;5;2d6;agi;19;3\nPercepção;5;;pre\n*Decadência;0;2d8+2;pre;20;2;1"};
const LOC=[["cab","Cabeça",3],["tor","Tronco",1],["tor","Tronco",1],["tor","Tronco",1],["bd","Braço direito",.5],["be","Braço esquerdo",.5],["perd","Perna direita",.5],["perd","Perna direita",.5],["pere","Perna esquerda",.5],["pere","Perna esquerda",.5]];
const CRIT=[[15,10,"mortal"],[13,8,"difícil"],[10,5,"complexo"],[7,3,"simples"]];
const ESTADOS=[["sangramento","🩸",2],["fogo","🔥",5],["veneno","☠️",3],["atordoado","💫",0]];
const ferido=f=>f.hp<(f.max||f.hp)/5;
const MIRA=[["—",0],["Cabeça",-6,0],["Tronco",-1,1],["Braço",-3,4],["Perna",-2,6]];
const DEF=[["esquiva","Esquivar",0],["bloqueio","Bloquear",0],["aparar","Aparar",-3],["mover","Reposicionar",0]];
const blank={ref:5,hp:25,sta:25,cab:0,tor:0,bd:0,be:0,perd:0,pere:0,atord:5,conf:10,esquiva:3,bloqueio:3,aparar:3,mover:3,acoes:"Espada;9;2d6+2\nPercepção;7;\n*Igni;10;3d6"};
const BEST={"Bandido (exemplo)":{...blank,acoes:"Espada;9;2d6+2\nPercepção;7;"},"Lobo (exemplo)":{...blank,ref:7,hp:20,esquiva:6,acoes:"Mordida;11;3d6"},"Afogador (exemplo)":{...blank,ref:6,hp:25,pi:2,acoes:"Garras;10;3d6",monstro:true}};
const actions=(f,S)=>String(S==="op"?f.acoesOP??OP.acoesOP:f.acoes??blank.acoes).split("\n").filter(l=>l.trim()).map(l=>{const[n,b,dm,atr,mg,mu,pe]=l.split(";");const x=l.split(";"),al=(x[S==="op"?7:5]||"").trim();return{alc:parseFloat(al)||0,area:/a$/i.test(al),mun:+x[S==="op"?8:6]||0,tipo:(x[9]||"").trim().toLowerCase(),c:(atr||"").trim(),prata:(mg||"").trim()==="p",n,b:+b||0,dm:(dm||"").trim(),atr:(atr||"agi").trim().toLowerCase(),mg:+mg||20,mu:+mu||2,pe:+pe||0}});
const pop=async(id,v,w,h,where,extra)=>{const W=await OBR.viewport.getWidth(),H=await OBR.viewport.getHeight();
 w=Math.min(w,W-16);await OBR.popover.open({id:NS+id,url:url(v,extra),width:w,height:h,anchorReference:"POSITION",
 anchorPosition:{left:W/2,top:where==="top"?8:H-70},anchorOrigin:{horizontal:"CENTER",vertical:"TOP"},
 transformOrigin:{horizontal:"CENTER",vertical:where==="top"?"TOP":"BOTTOM"},disableClickAway:true,hidePaper:true})};
const close=id=>OBR.popover.close(NS+id);

const MK="ficha-bruxo/v",AC="ficha-bruxo/acoes",REG={cab:"cabeca",tor:"torso",bd:"bd",be:"be",perd:"pd",pere:"pe"};
// liga com a Ficha do Bruxo e o Bestiário (o mestre sincroniza)
async function sincroniza(items){if(await sys()!=="witcher")return;
 const ids=items.filter(t=>t.metadata[MK]).map(t=>t.id);if(!ids.length)return;
 const plano={};for(const t of items.filter(t=>ids.includes(t.id))){const v=t.metadata[MK],f=t.metadata[SHEET],x=t.metadata[AC]||{},marca=JSON.stringify(x);
  if(!f||f.rev!==(v.rev||0)||f.marca!==marca){const m=v.marcas||[],sp=Object.fromEntries(Object.entries(REG).map(([a,b])=>[a,v.sp?.[b]||0]));
   plano[t.id]={[SHEET]:{...blank,nome:t.text?.plainText||t.name,acoes:"",esquiva:v.def||0,bloqueio:v.def||0,aparar:v.def||0,mover:v.def||0,...f,...x,...sp,hp:v.hp,max:v.max,...(v.stm?{sta:v.st}:{}),
    sangramento:m.includes("🩸"),fogo:m.includes("🔥"),veneno:m.includes("☠️"),atordoado:m.includes("💫"),rev:v.rev||0,marca,conf0:x.conf,sys:"witcher"}}}
  else{const sp={...v.sp};for(const[a,b]of Object.entries(REG))sp[b]=f[a];const gasto=Math.max(0,(f.conf0??f.conf)-f.conf);
   if(f.hp!==v.hp||gasto||(v.stm&&f.sta!==v.st)||Object.values(REG).some(b=>sp[b]!==(v.sp?.[b]||0))){const rev=Date.now();
    plano[t.id]={[MK]:{...v,hp:f.hp,st:v.stm?f.sta:v.st,sp,gasto:(v.gasto||0)+gasto,rev},[SHEET]:{...f,rev,conf0:f.conf}}}}}
 if(Object.keys(plano).length)await OBR.scene.items.updateItems(Object.keys(plano),l=>{for(const i of l)Object.assign(i.metadata,plano[i.id])})}

// d20 girando atrás do token da vez (item local: cada tela desenha o seu)
async function dadoDaVez(gm){
 let ids=[],alvo=null,timer,fila=Promise.resolve();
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

