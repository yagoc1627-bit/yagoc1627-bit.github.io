import { OBR, KEY, SYSTEMS, getSystem, defaultMeta } from "./dados.js";

const $ = (id) => document.getElementById(id);

let meta = { ...defaultMeta };
let isGM = false;
let tokens = []; // só os que estão na lista de iniciativa

OBR.onReady(async () => {
  const role = await OBR.player.getRole();
  isGM = role === "GM";

  // select de sistemas
  const sel = $("sistema");
  SYSTEMS.forEach(s => {
    const o = document.createElement("option");
    o.value = s.id;
    o.textContent = s.name;
    sel.appendChild(o);
  });
  sel.disabled = !isGM;
  sel.onchange = async () => {
    meta.system = sel.value;
    await save();
    render();
  };

  // carrega metadata
  const sceneMeta = await OBR.scene.getMetadata();
  meta = { ...defaultMeta, ...(sceneMeta[KEY] || {}) };
  if (!meta.removed) meta.removed = [];
  sel.value = meta.system;

  await refresh();
  render();

  OBR.scene.items.onChange(async () => {
    await refresh();
    render();
  });

  OBR.scene.onMetadataChange(async (m) => {
    meta = { ...defaultMeta, ...(m[KEY] || {}) };
    if (!meta.removed) meta.removed = [];
    sel.value = meta.system;
    await refresh();
    render();
  });
});

/** Só pega tokens de personagem (IMAGE na layer CHARACTER ou sem layer especial) e que não foram removidos */
async function refresh() {
  try {
    const items = await OBR.scene.items.getItems(
      (item) => item.type === "IMAGE"
    );

    const removedSet = new Set(meta.removed || []);

    // Filtra: só tokens que parecem personagens e não foram excluídos da lista
    const candidatos = items.filter(item => {
      if (removedSet.has(item.id)) return false;
      // Preferência por layer CHARACTER, mas aceita outros se o nome existir
      const layer = (item.layer || "").toUpperCase();
      if (layer === "CHARACTER" || layer === "MOUNT" || layer === "PROP") return true;
      // fallback: qualquer IMAGE com nome
      return !!item.name;
    });

    tokens = candidatos.map(item => {
      const saved = meta.tokens[item.id] || { bonus: 0, initiative: null };
      return {
        id: item.id,
        name: item.name || "Sem nome",
        imageUrl: item.image?.url,
        bonus: saved.bonus ?? 0,
        initiative: saved.initiative ?? null,
        active: meta.combatActive && meta.order[meta.currentIndex] === item.id
      };
    });

    // Se combate ativo, ordena pela order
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

  // botões
  const ctrl = $("controles");
  ctrl.innerHTML = "";
  if (isGM) {
    ctrl.appendChild(makeBtn("Rolar Iniciativa", "btn-g", rollAll));
    if (meta.combatActive) {
      ctrl.appendChild(makeBtn("← Anterior", "btn-b", prevTurn));
      ctrl.appendChild(makeBtn("Próximo →", "btn-b", nextTurn));
      ctrl.appendChild(makeBtn("Encerrar", "btn-r", endCombat));
    }
    // botão para limpar lista de removidos (mostrar de novo todos)
    if ((meta.removed || []).length > 0) {
      ctrl.appendChild(makeBtn("Restaurar excluídos", "btn-s", restoreRemoved));
    }
  }

  // lista
  const lista = $("lista");
  lista.innerHTML = "";

  if (!tokens.length) {
    lista.innerHTML = `<div class="empty">Nenhum token na lista.<br>Coloque tokens no mapa ou restaure os excluídos.</div>`;
    return;
  }

  tokens.forEach(t => {
    const card = document.createElement("div");
    card.className = "card" + (t.active ? " active" : "");

    const img = t.imageUrl
      ? `<img class="img" src="${t.imageUrl}" alt="">`
      : `<div class="img"></div>`;

    const bonusField = isGM
      ? `<input type="number" value="${t.bonus}" style="width:58px" data-id="${t.id}">`
      : `<span>${t.bonus}</span>`;

    const removeBtn = isGM
      ? `<button class="btn-x" title="Remover da lista" data-remove="${t.id}">×</button>`
      : "";

    card.innerHTML = `
      ${img}
      <div style="flex:1;min-width:0">
        <div class="name">${esc(t.name)}</div>
        <div class="bonus">${sys.label}: ${bonusField}</div>
      </div>
      <div class="init">${t.initiative !== null && t.initiative !== undefined ? t.initiative : "—"}</div>
      ${removeBtn}
    `;

    // input de bônus
    if (isGM) {
      const input = card.querySelector("input[type=number]");
      if (input) {
        input.onchange = () => {
          const val = parseInt(input.value, 10) || 0;
          meta.tokens[t.id] = {
            bonus: val,
            initiative: meta.tokens[t.id]?.initiative ?? null
          };
          save();
        };
      }

      // botão remover
      const btnRemove = card.querySelector("[data-remove]");
      if (btnRemove) {
        btnRemove.onclick = () => removeFromList(t.id);
      }
    }

    lista.appendChild(card);
  });
}

function makeBtn(text, cls, fn) {
  const b = document.createElement("button");
  b.textContent = text;
  b.className = cls;
  b.onclick = fn;
  return b;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Remove o token só da lista de iniciativa (não apaga do mapa) */
async function removeFromList(id) {
  if (!isGM) return;
  if (!meta.removed) meta.removed = [];
  if (!meta.removed.includes(id)) meta.removed.push(id);

  // tira da order também
  meta.order = meta.order.filter(x => x !== id);
  if (meta.currentIndex >= meta.order.length) {
    meta.currentIndex = Math.max(0, meta.order.length - 1);
  }

  // limpa dados dele
  delete meta.tokens[id];

  await save();
  await refresh();
  render();
}

async function restoreRemoved() {
  if (!isGM) return;
  meta.removed = [];
  await save();
  await refresh();
  render();
}

async function rollAll() {
  if (!isGM) return;
  const sys = getSystem(meta.system);
  const newTokens = { ...meta.tokens };

  for (const t of tokens) {
    const bonus = Number(newTokens[t.id]?.bonus ?? t.bonus ?? 0);
    const result = sys.roll(bonus);
    newTokens[t.id] = { bonus, initiative: result };
  }

  // ordena do maior para o menor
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
  if (!isGM || !meta.combatActive || !meta.order.length) return;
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
  if (!isGM || !meta.combatActive || !meta.order.length) return;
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
  meta = {
    ...meta,
    combatActive: false,
    currentIndex: 0,
    order: []
  };
  await save();
  await refresh();
  render();
}
