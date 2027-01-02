import OBR from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
window.__combateOBR = OBR;
for (const part of [1,2,3,4]) {
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL(`app-part${part}.js`, import.meta.url).href;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Erro ao carregar parte ${part}`));
    document.head.appendChild(script);
  });
}
delete window.__combateOBR;
