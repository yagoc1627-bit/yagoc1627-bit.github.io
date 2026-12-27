// desenha as barras de vida dos tokens ligados a fichas; cada pessoa desenha a sua
import OBR,{buildShape} from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
const M="dossie/vida",B="dossie/barra";let antes="",fila=Promise.resolve();
async function desenhar(itens){
 const mestre=await OBR.player.getRole()=="GM";
 const alvos=itens.filter(i=>{const v=i.metadata[M];return v&&v.barra&&(mestre||(!v.gm&&i.visible))});
 const sig=JSON.stringify(alvos.map(i=>[i.id,i.metadata[M],i.visible,i.scale,i.image]));
 if(sig==antes)return;antes=sig;
 const velhos=await OBR.scene.local.getItems(i=>i.metadata[B]);
 if(velhos.length)await OBR.scene.local.deleteItems(velhos.map(i=>i.id));
 const novos=[];
 for(const i of alvos){const v=i.metadata[M],b=await OBR.scene.items.getItemBounds([i.id]),w=b.width*.9,h=Math.max(b.width*.11,8),x=b.center.x-w/2,y=b.max.y-h;
  const barra=(larg,alt,topo,cor)=>larg>0&&novos.push(buildShape().shapeType("RECTANGLE").width(larg).height(alt).position({x,y:topo}).fillColor(cor).fillOpacity(1).strokeWidth(0).attachedTo(i.id).layer("ATTACHMENT").locked(true).disableHit(true).visible(mestre||i.visible).disableAttachmentBehavior(["ROTATION","SCALE"]).metadata({[B]:true}).build());
  const p=Math.max(0,Math.min(1,v.pv/v.max));
  barra(w,h,y,"#140f18");barra(w*p,h,y,p>.5?"#3fbf5f":p>.25?"#e0a52e":"#d8343f");barra(w*Math.min(1,(v.temp||0)/v.max),h*.5,y-h*.55,"#3d8bff");
 }
 if(novos.length)await OBR.scene.local.addItems(novos);
}
const pedir=i=>fila=fila.then(()=>desenhar(i)).catch(console.error);
export function iniciarBarras(){
 const comecar=async r=>{antes="";if(r)pedir(await OBR.scene.items.getItems())};
 OBR.scene.items.onChange(pedir);OBR.scene.onReadyChange(comecar);OBR.scene.isReady().then(comecar);
}
