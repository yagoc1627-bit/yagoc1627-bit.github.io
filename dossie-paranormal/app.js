const files = ["codigo-1.txt", "codigo-2.txt", "codigo-3.txt", "codigo-4.txt", "codigo-5.txt", "codigo-6.txt", "codigo-7.txt"];
try {
 const parts = await Promise.all(files.map(async name => { const r=await fetch(new URL(name,import.meta.url)); if(!r.ok) throw Error(name+" HTTP "+r.status); return r.text(); }));
 const url=URL.createObjectURL(new Blob(parts,{type:"text/javascript"})); try { await import(url); } finally { URL.revokeObjectURL(url); }
} catch(e) { document.querySelector("main").textContent="Não foi possível carregar a extensão. Atualize e tente novamente."; console.error(e); }
