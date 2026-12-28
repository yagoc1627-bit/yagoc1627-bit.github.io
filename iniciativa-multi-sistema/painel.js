import { OBR, KEY, SYSTEMS, getSystem, defaultMeta } from "./dados.js";

const $ = (id) => document.getElementById(id);
let meta = { ...defaultMeta };
let isGM = false;
let tokens = [];

OBR.onReady(async () => {
  const role = await OBR.player.getRole();
  isGM = role === "GM";

  // preenche select de sistemas
  const sel = $("sistema");
  SYSTEMS.forEach(s => {
    const o = document.createElement("option");
    o.value = s.id;
    o.textContent = s.name;
    sel.appendChild(o);
  });
  sel.disabled = !isGM;
  sel.onchange = () => {
    meta.system = sel.value;
    save();
    render();
  };

  // carrega metadata
  const sceneMeta = await OBR.scene.getMetadata();
  meta = { ...defaultMeta, ...(sceneMeta[KEY] || {}) };
  sel.value = meta.system;

  await refresh();
  render();

  OBR.scene.items.onChange(() => refresh().then(render));
  OBR.scene.onMetadataChange((m) => {
    meta = { ...defaultMeta, ...(m[KEY] || {}) };
    sel.value = meta.system;
    refresh().then(render);
  });
});

async function refresh() {
  try {
    const items = await OBR.scene.items.getItems((item) => item.type === "IMAGE");
    tokens = items.map(item => {
      const saved = meta.tokens[item.id] || { bonus: 0, initiative: null };
      return {
        id: item.id,
        name: item.name || "Sem nome",
        imageUrl: item.image?.url,
        bonus: saved.bonus,
        initiative: saved.initiative,
        active: meta.combatActive && meta.order[meta.currentIndex] === item.id
      };
    });

    if (meta.combatActive && meta.order.length) {
      tokens.sort((a, b) => {
        const ia = meta.order.indexOf(a.id);
        const ib = meta.order.indexOf(b.id);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      });
    }
  } catch (e) {
    console.error(e);
  }
}

async function save() {
  await OBR.scene.setMetadata({ [KEY]: meta });
}

function render() {
  const sys = getSystem(meta.system);

  $("info").textContent = meta.combatActive
    ? `Rodada ${meta.round} • ${sys.name}`
    : sys.desc;

  // controles
  const ctrl = $("controles");
  ctrl.innerHTML = "";
  if (isGM) {
    const btnRoll = btn("Rolar Iniciativa", "btn-g", rollAll);
    ctrl.appendChild(btnRoll);

    if (meta.combatActive) {
      ctrl.appendChild(btn("← Anterior", "btn-b", prevTurn));
      ctrl.appendChild(btn("Próximo →", "btn-b", nextTurn));
      ctrl.appendChild(btn("Encerrar", "btn-r", endCombat));
    }
  }

  // lista
  const lista = $("lista");
  lista.innerHTML = "";

  if (!tokens.length) {
    lista.innerHTML = `<div class="empty">Nenhum token encontrado no mapa.<br>Coloque tokens na cena para começar.</div>`;
    return;
  }

  tokens.forEach(t => {
    const card = document.createElement("div");
    card.className = "card" + (t.active ? " active" : "");

    const img = t.imageUrl
      ? `<img class="img" src="${t.imageUrl}" alt="">`
      : `<div class="img"></div>`;

    const bonusHtml = isGM
      ? `<input type="number" value="${t.bonus}" style="width:58px" data-id="${t.id}">`
      : `<span>${t.bonus}</span>`;

    card.innerHTML = `
      ${img}
      <div style="flex:1;min-width:0">
        <div class="name">${escapeHtml(t.name)}</div>
        <div class="bonus">${sys.label}: ${bonusHtml}</div>
      </div>
      <div class="init">${t.initiative !== null ? t.initiative : "—"}</div>
    `;

    if (isGM) {
      const input = card.querySelector("input");
      input.onchange = () => {
        const val = parseInt(input.value) || 0;
        meta.tokens[t.id] = { ...(meta.tokens[t.id] || {}), bonus: val, initiative: meta.tokens[t.id]?.initiative ?? null };
        save();
      };
    }

    lista.appendChild(card);
  });
}

function btn(text, cls, fn) {
  const b = document.createElement("button");
  b.textContent = text;
  b.className = cls;
  b.onclick = fn;
  return b;
}

function escapeHtml(s) {
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

async function rollAll() {
  if (!isGM) return;
  const sys = getSystem(meta.system);
  const newTokens = { ...meta.tokens };

  for (const t of tokens) {
    const bonus = newTokens[t.id]?.bonus ?? 0;
    newTokens[t.id] = { bonus, initiative: sys.roll(bonus) };
  }

  const order = Object.entries(newTokens)
    .filter(([id]) => tokens.some(t => t.id === id))
    .sort((a, b) => (b[1].initiative || 0) - (a[1].initiative || 0))
    .map(([id]) => id);

  meta = {
    ...meta,
    tokens: newTokens,
    order,
    currentIndex: 0,
    round: 1,
    combatActive: true
  };
  await save();
  await refresh();
  render();
}

async function nextTurn() {
  if (!isGM || !meta.combatActive) return;
  let next = meta.currentIndex + 1;
  let round = meta.round;
  if (next >= meta.order.length) {
    next = 0;
    round += 1;
  }
  meta = { ...meta, currentIndex: next, round };
  await save();
  await refresh();
  render();
}

async function prevTurn() {
  if (!isGM || !meta.combatActive) return;
  let prev = meta.currentIndex - 1;
  let round = meta.round;
  if (prev < 0) {
    prev = meta.order.length - 1;
    round = Math.max(1, round - 1);
  }
  meta = { ...meta, currentIndex: prev, round };
  await save();
  await refresh();
  render();
}

async function endCombat() {
  if (!isGM) return;
  meta = { ...meta, combatActive: false, currentIndex: 0, order: [] };
  await save();
  await refresh();
  render();
}
