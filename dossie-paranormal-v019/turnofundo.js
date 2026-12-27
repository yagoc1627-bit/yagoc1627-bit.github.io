// abre a barra de turnos para todos e gira um d20 atrás do token da vez
import OBR,{buildShape} from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
const M="dossie/dadoturno";let aberta=false,alvo="",ids=[],angulo=0,fila=Promise.resolve();
async function ver(){
 const m=await OBR.room.getMetadata(),c=m["dossie/cena"],tem=!!c?.lista.length;
 if(tem&&!aberta){aberta=true;const w=await OBR.viewport.getWidth();
  await OBR.popover.open({id:"dossie/turnos",url:"https://yagoc1627-bit.github.io/dossie-paranormal-v019/turnos.html",width:Math.min(w-16,620),height:108,anchorReference:"POSITION",anchorPosition:{left:w/2,top:0},anchorOrigin:{horizontal:"CENTER",vertical:"TOP"},transformOrigin:{horizontal:"CENTER",vertical:"TOP"},disableClickAway:true,hidePaper:true,marginThreshold:0})}
 else if(!tem&&aberta){aberta=false;await OBR.popover.close("dossie/turnos")}
 if(!await OBR.scene.isReady()){alvo="";ids=[];return}
 const p=c?.lista[c.vez],id=p&&(m["dossie/f/"+p.id]?.token||p.token);
 const [t]=id?await OBR.scene.items.getItems([id]):[];
 const gm=await OBR.player.getRole()=="GM",novo=t&&(gm||t.visible)?t.id:"";
 if(novo==alvo)return;alvo=novo;
 const velhos=await OBR.scene.local.getItems(i=>i.metadata[M]);
 if(velhos.length)await OBR.scene.local.deleteItems(velhos.map(i=>i.id));ids=[];
 if(!novo)return;
 const b=await OBR.scene.items.getItemBounds([novo]),r=Math.max(b.width,b.height)*1.5;
 const forma=(tipo,lado,cor,op)=>buildShape().shapeType(tipo).width(lado).height(lado).position(b.center).fillColor(cor).fillOpacity(op).strokeColor("#ffd27a").strokeWidth(Math.max(3,r*.025)).attachedTo(novo).layer("DRAWING").locked(true).disableHit(true).disableAttachmentBehavior(["ROTATION","SCALE"]).metadata({[M]:true}).build();
 const itens=[forma("HEXAGON",r,"#a5232e",.6),forma("TRIANGLE",r*.62,"#5a1620",.5)];
 await OBR.scene.local.addItems(itens);ids=itens.map(i=>i.id);
}
const pedir=()=>fila=fila.then(ver).catch(console.error);
export function iniciarTurnos(){
 OBR.room.onMetadataChange(pedir);OBR.scene.items.onChange(pedir);OBR.scene.onReadyChange(()=>{alvo="";pedir()});pedir();
 setInterval(()=>{if(ids.length){angulo=(angulo+4)%360;OBR.scene.local.updateItems(ids,l=>l.forEach(i=>i.rotation=angulo),true).catch(()=>{})}},60);
}
