// Fail-closed HP authorization and update helpers.
export const HP_KEY = "br.iagocardoso.hpdinamico/hp";
export const MAX_HP_CHANGE = 10000;
export const HP_COLORS = {
  f:[1,.25,.02], g:[.25,.65,1], r:[.25,.45,1], a:[.4,.8,.05], v:[.2,.55,.15],
  n:[.25,0,.35], s:[1,.7,.15], o:[.45,.2,1], p:[1,.15,.65], t:[.3,.55,.8],
  c:[.1,.8,.35], z:[.15,.6,.1], w:[.55,.68,.9], d:[.5,.38,.24], y:[1,.55,.1],
  q:[.6,0,.03], k:[.08,.07,.1], j:[.85,.58,.05], e:[.55,.1,1], h:[.7,.75,.8],
  m:[.55,.62,.75]
};

function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function validateHPUpdate(data, colors = HP_COLORS) {
  if (!record(data) || typeof data.cura !== "boolean" ||
      typeof data.el !== "string" || !Object.hasOwn(colors, data.el) ||
      !Array.isArray(data.lista) || data.lista.length < 1 || data.lista.length > 100) return null;

  const seen = new Set(), lista = [];
  for (const entry of data.lista) {
    if (!record(entry) || typeof entry.id !== "string" || !entry.id || entry.id.length > 256 ||
        !Number.isSafeInteger(entry.n) || entry.n < 0 || entry.n > MAX_HP_CHANGE || seen.has(entry.id)) return null;
    seen.add(entry.id);
    if (entry.n > 0) lista.push({ id: entry.id, n: entry.n });
  }
  return lista.length ? { lista, cura: data.cura, el: data.el } : null;
}

// connectionId and role are supplied by Owlbear's SDK/server, never trusted from event.data.
export async function isAuthorizedGMSender(OBR, event) {
  const connectionId = event?.connectionId;
  if (typeof connectionId !== "string" || !connectionId) return false;
  if (await OBR.player.getRole() !== "GM") return false;

  const ownConnectionId = await OBR.player.getConnectionId();
  if (typeof ownConnectionId !== "string" || !ownConnectionId) return false;
  if (connectionId === ownConnectionId) return true;

  const players = await OBR.party.getPlayers();
  if (!Array.isArray(players)) return false;
  const sender = players.find(player => player?.connectionId === connectionId);
  return sender?.role === "GM";
}

function validHP(h) {
  return record(h) && Number.isSafeInteger(h.hp) && h.hp >= 0 &&
    Number.isSafeInteger(h.max) && h.max >= 0 && h.hp <= h.max &&
    (h.temp === undefined || (Number.isSafeInteger(h.temp) && h.temp >= 0));
}

export async function applyHPUpdate(OBR, data, colors = HP_COLORS, hpKey = HP_KEY) {
  if (await OBR.player.getRole() !== "GM") return false;
  const update = validateHPUpdate(data, colors);
  if (!update) return false;

  const ids = update.lista.map(entry => entry.id);
  const current = await OBR.scene.items.getItems(ids);
  if (!Array.isArray(current) || current.length !== ids.length) return false;
  const byId = new Map(current.map(item => [item.id, item]));
  if (ids.some(id => !byId.has(id) || !validHP(byId.get(id).metadata?.[hpKey]))) return false;
  // Role may have changed while the scene lookup was pending.
  if (await OBR.player.getRole() !== "GM") return false;

  const amounts = new Map(update.lista.map(entry => [entry.id, entry.n]));
  const color = "#" + colors[update.el].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
  await OBR.scene.items.updateItems(ids, items => {
    // Re-check the entire set inside the updater so a concurrent state change cannot partially apply.
    if (!Array.isArray(items) || items.length !== ids.length ||
        ids.some(id => !items.some(item => item.id === id && validHP(item.metadata?.[hpKey])))) return;
    items.forEach(item => {
      const old = item.metadata[hpKey], n = amounts.get(item.id);
      const absorbed = update.cura ? 0 : Math.min(old.temp ?? 0, n);
      item.metadata[hpKey] = {
        ...old,
        temp: (old.temp ?? 0) - absorbed,
        hp: update.cura ? Math.min(old.max, old.hp + n) : Math.max(0, old.hp - (n - absorbed)),
        ev: { id: Date.now() + Math.random(), text: (update.cura ? "+" : "-") + n,
          color: update.cura ? "#35d060" : color }
      };
    });
  });
  return true;
}

export async function applyHPMessage(OBR, event, colors = HP_COLORS, hpKey = HP_KEY) {
  if (!await isAuthorizedGMSender(OBR, event)) return false;
  return applyHPUpdate(OBR, event.data, colors, hpKey);
}
