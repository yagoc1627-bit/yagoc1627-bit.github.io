import OBR,{buildCurve} from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
window.__combateOBR = OBR;
window.__combateBuildCurve = buildCurve;
const parts = await Promise.all([1,2,3,4,5].map(async part => {
  const response = await fetch(new URL(`app-v2-part${part}.js`, import.meta.url));
  if (!response.ok) throw new Error(`Erro ao carregar parte ${part}: ${response.status}`);
  return response.text();
}));
const script = document.createElement("script");
script.textContent = parts.join("");
document.head.appendChild(script);
delete window.__combateOBR;
delete window.__combateBuildCurve;
