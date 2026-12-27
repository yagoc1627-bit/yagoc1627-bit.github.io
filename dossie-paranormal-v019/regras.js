const arquivos=["regras-parte-01.txt", "regras-parte-02.txt", "regras-parte-03.txt"];
const texto=(await Promise.all(arquivos.map(async n=>{const r=await fetch(new URL(n,import.meta.url));if(!r.ok)throw Error(n);return r.text()}))).join("");
const u=URL.createObjectURL(new Blob([texto],{type:"text/javascript"}));
let modulo;try{modulo=await import(u)}finally{URL.revokeObjectURL(u)}
export const REGRAS=modulo.REGRAS;
