import OBR from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
export const abrirJanela=async()=>OBR.modal.open({id:"dossie/app",url:"https://yagoc1627-bit.github.io/dossie-paranormal-v020/index.html",width:Math.round(await OBR.viewport.getWidth()*.92),height:Math.round(await OBR.viewport.getHeight()*.88)});
