import OBR, { buildImage } from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";
const url = f => new URL(f, import.meta.url).href;
const dorme = ms => new Promise(r => setTimeout(r, ms));
function aleatorioDeterministico(s, o, d, ang, dpi) {
  let h = 2166136261;
  for (const ch of JSON.stringify([s.nome, s.tipo, o.x, o.y, d.x, d.y, ang, dpi])) {
    h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  }
  return () => {
    h = (h + 0x6D2B79F5) | 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// sprite, ponta x/y, tiros, coice
const FOGO = { "Pistola":["pistola",150,61,2,1], "Revólver":["revolver",178,60,2,1.6], "Submetralhadora":["smg",200,61,6,.7],
  "Fuzil de caça":["fuzil",286,64,1,1.8], "Fuzil de assalto":["fuzil",286,64,4,1], "Fuzil de precisão":["precisao",314,65,1,2.4],
  "Metralhadora":["metralhadora",296,62,10,.9], "Espingarda":["espingarda",268,57,1,2.6], "Bazuca":["bazuca",300,61,1,3], "Lança-chamas":["lancachamas",276,62,0,.4] };
const BRANCA = [["katana",/Katana/],["adaga",/Adaga|Faca|Punhal|Dardo/],["machado",/Machad|Acha|Gadanho|Alabarda|Glaive/],
  ["martelo",/Martelo|Marreta|Malho|Maça|Mangual|Clava|Coronhada/],["lanca",/Lança|Azagaia|Tridente/],["bastao",/Bastão|Bordão|Cajado|Nunchaku|Corrente/],
  ["motosserra",/Moto-serra/],["arco",/^Arco/],["besta",/Besta|Balestra/],["espada",/Espada|Montante|Cimitarra|Rapieira|Florete|Machete/]];
async function cria(ativos, nome, w, h, ox, oy, porCelula, pos, rot = 0, sy = 1) {
  const i = buildImage({ url: url((["bala","clarao","fumaca","capsula"].includes(nome) ? "" : "arma-") + nome + ".png"), mime: "image/png", width: w, height: h }, { dpi: porCelula, offset: { x: ox, y: oy } })
    .position(pos).rotation(rot).scale({ x: 1, y: sy }).layer("ATTACHMENT").locked(true).disableHit(true).build();
  ativos.add(i.id); // registra antes do SDK; addItems pode falhar após persistir.
  await OBR.scene.local.addItems([i]);
  return i.id;
}
const apaga = id => OBR.scene.local.deleteItems([id]);
async function quadros(id, ms, fn) {
  const ini = Date.now(); let q = 0;
  while (q < 1) { q = Math.min(1, (Date.now() - ini) / ms); await OBR.scene.local.updateItems([id], l => l.forEach(i => fn(i, q))); await dorme(25); }
}
export async function ataque(s, o, d, ang, dpi, { circulo, gira, linha }) {
  const c = Math.cos(ang), z = Math.sin(ang), lado = c < 0 ? -1 : 1, graus = ang * 180 / Math.PI, u = dpi / 160;
  const dist = Math.hypot(d.x - o.x, d.y - o.y), m = (k, a = ang) => ({ x: o.x + Math.cos(a) * k * dpi, y: o.y + Math.sin(a) * k * dpi });
  const f = FOGO[s.nome], nome = f ? f[0] : BRANCA.find(([, r]) => r.test(s.nome))?.[0];
  if (!nome) return false; // desarmado, funda e chicote usam o efeito simples
  const arremesso = s.tipo === "D" && !["arco", "besta"].includes(nome);
  const ativos = new Set(), pendentes = new Set(), aleatorio = aleatorioDeterministico(s, o, d, ang, dpi);
  const inicia = fn => { const p = Promise.resolve().then(fn); p.catch(() => {}); pendentes.add(p); return p; };
  const remove = async id => { await apaga(id); ativos.delete(id); };
  let arma;
  try {
    arma = await cria(ativos, nome, 320, 128, 60, 70, 160, m(.35), graus - 120 * lado, lado);
    const base = m(.35);
    const poe = (i, p, r) => { i.position = p; i.rotation = r; };
    await quadros(arma, 420, (i, q) => { const e = 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2; // saque
      poe(i, base, graus - 120 * lado * (1 - e)); i.scale = { x: Math.max(.05, e), y: lado * Math.max(.05, e) }; });
    await dorme(180);
    if (f) {
      const [, mx, my, tiros, coice] = f, lx = (mx - 60) * u, ly = (my - 70) * u * lado;
      const boca = { x: base.x + c * lx - z * ly, y: base.y + z * lx + c * ly };
      const recua = () => quadros(arma, 90 + coice * 60, (i, q) => { const k = q < .25 ? q * 4 : (1 - q) / .75;
        poe(i, { x: base.x - c * k * coice * dpi * .16, y: base.y - z * k * coice * dpi * .16 }, graus - lado * k * coice * 9); });
      const clarao = async () => { const id = await cria(ativos, "clarao", 256, 128, 64, 64, 170 / (.7 + coice * .3), boca, graus); await dorme(80); await remove(id); };
      const bala = async (a, gordura) => {
        const fim = { x: boca.x + Math.cos(a) * dist, y: boca.y + Math.sin(a) * dist };
        const id = await cria(ativos, "bala", 256, 128, 216, 64, 200 / gordura, boca, a * 180 / Math.PI);
        await quadros(id, (gordura > 1.5 ? 220 : 60) + dist / dpi * (gordura > 1.5 ? 70 : 22), (i, q) => { i.position = { x: boca.x + (fim.x - boca.x) * q, y: boca.y + (fim.y - boca.y) * q }; });
        await remove(id);
        await (gordura > 1.5 ? circulo(0, "f", fim, dpi * s.raio / 1.5, 1500) : circulo(7, "y", fim, dpi * .4, 260));
      };
      const capsula = async () => { const p0 = m(.45), id = await cria(ativos, "capsula", 48, 24, 24, 12, 250, p0, graus);
        await quadros(id, 420, (i, q) => poe(i, { x: p0.x - c * q * dpi * .4 + z * lado * q * dpi * .7, y: p0.y - z * q * dpi * .4 - c * lado * q * dpi * .7 - Math.sin(q * Math.PI) * dpi * .4 }, graus + q * 720));
        await remove(id); };
      const fumaca = async () => { const id = await cria(ativos, "fumaca", 128, 128, 64, 64, 190, boca);
        await quadros(id, 800, (i, q) => { i.scale = { x: .4 + q, y: .4 + q }; i.position = { x: boca.x + c * q * dpi * .3, y: boca.y - q * dpi * .5 }; });
        await remove(id); };
      const soltas = [];
      if (s.tipo === "C") await Promise.all([linha(3, "f", boca, ang, s.m / 1.5 * dpi, s.m / 1.5 * dpi, 1500), recua()]);
      else for (let n = 0; n < tiros; n++) {
        const balas = s.tipo === "K" ? [-.17, -.11, -.05, 0, .05, .11, .17] : [(aleatorio() - .5) * (tiros > 3 ? .09 : .02)];
        soltas.push(inicia(clarao), ...balas.map(x => inicia(() => bala(ang + x, s.tipo === "X" ? 2 : 1))));
        if (s.tipo !== "X") soltas.push(inicia(capsula));
        await recua(); await dorme(tiros > 3 ? 0 : 160);
      }
      if (s.tipo !== "C") {
        soltas.push(inicia(fumaca));
        // Aguarde todas as animações lançadas; rejeição não deve deixar tarefas vivas
        // disputando sprites depois do finally que limpa os ids deste ataque.
        const resultados = await Promise.allSettled(soltas);
        const falha = resultados.find(r => r.status === "rejected");
        if (falha) throw falha.reason;
      }
    } else if (s.tipo === "D" && !arremesso) {
      await quadros(arma, 450, (i, q) => { i.position = m(.35 - q * .15); });
    }
    if (s.tipo === "D") {
      const gira_ = ["adaga", "machado"].includes(nome) && !/Dardo/.test(s.nome);
      const voa = await cria(ativos, arremesso ? nome : "flecha", 320, 128, 160, 70, 190, base, graus);
      if (arremesso) await remove(arma);
      await quadros(voa, 150 + dist / dpi * 55, (i, q) => poe(i, { x: base.x + (d.x - base.x) * q, y: base.y + (d.y - base.y) * q }, graus + (gira_ ? q * 1080 * lado : 0)));
      await circulo(7, "d", d, dpi * .6, 450); await remove(voa);
    } else if (s.tipo === "G") {
      const corte = gira(6, s.el, { x: d.x - c * dpi * .45, y: d.y - z * dpi * .45 }, ang, dpi * 2.1, dpi * 2.1, 500);
      await Promise.all([corte, quadros(arma, 380, (i, q) => { const a = ang + lado * (-1.9 + 3.4 * q * q * (3 - 2 * q)); poe(i, m(.3, a), a * 180 / Math.PI); })]);
    } else if (s.tipo === "F") {
      await quadros(arma, 360, (i, q) => { i.position = m(.35 + Math.sin(q * Math.PI) * Math.max(.3, dist / dpi - 1)); });
      await gira(8, s.el, d, ang, dpi * 1.4, dpi * .7, 350);
    } else if (s.tipo === "I") {
      await quadros(arma, 300, (i, q) => poe(i, base, graus + lado * (-100 * Math.sin(Math.min(1, q * 1.5) * Math.PI / 2) + Math.max(0, q - .66) * 390)));
      await circulo(7, "d", d, dpi, 700);
    }
    await dorme(300);
    return true;
  } finally {
    // Tasks launched before an animation error may still be updating their own sprites.
    await Promise.allSettled([...pendentes]);
    const ids = [...ativos];
    const removals = await Promise.allSettled(ids.map(id => apaga(id)));
    for (let i = 0; i < removals.length; i++) {
      if (removals[i].status === "rejected") console.warn(`Não foi possível remover sprite temporário ${ids[i]}.`, removals[i].reason);
      else ativos.delete(ids[i]);
    }
  }
}
