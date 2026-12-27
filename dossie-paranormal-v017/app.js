const parts = ["codigo-1.txt", "codigo-2.txt", "codigo-3.txt", "codigo-4.txt", "codigo-5.txt", "codigo-6.txt", "codigo-7.txt"];
try {
 const texts = await Promise.all(parts.map(async part => { const response = await fetch(new URL(part, import.meta.url)); if (!response.ok) throw new Error(`Falha ao carregar ${part}`); return response.text(); }));
 const url = URL.createObjectURL(new Blob(texts, {type: "text/javascript"}));
 try { await import(url); } finally { URL.revokeObjectURL(url); }
} catch (error) { document.querySelector("main").textContent = "Não foi possível carregar o Dossiê. Atualize a página e tente novamente."; console.error(error); }
