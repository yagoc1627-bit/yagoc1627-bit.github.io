import { OBR, KEY, INDICATOR_ID } from "./dados.js";

OBR.onReady(() => {
  // Atualiza o indicador sempre que a metadata da cena muda
  OBR.scene.onMetadataChange(async (meta) => {
    const data = meta[KEY];
    if (!data || !data.combatActive || !data.order?.length) {
      await clearIndicator();
      return;
    }
    const tokenId = data.order[data.currentIndex];
    if (tokenId) {
      await showIndicator(tokenId);
    } else {
      await clearIndicator();
    }
  });
});

async function showIndicator(tokenId) {
  await clearIndicator();

  try {
    const items = await OBR.scene.items.getItems([tokenId]);
    if (!items.length) return;

    const token = items[0];
    const size = Math.max(token.width || 100, token.height || 100) * 1.35;

    // Círculo dourado atrás do token (attached)
    await OBR.scene.local.addItems([
      {
        id: INDICATOR_ID,
        type: "SHAPE",
        name: "Turno Ativo",
        shapeType: "CIRCLE",
        width: size,
        height: size,
        style: {
          fillColor: "#f59e0b",
          fillOpacity: 0.28,
          strokeColor: "#fbbf24",
          strokeOpacity: 1,
          strokeWidth: 6,
          strokeDash: []
        },
        position: { ...token.position },
        attachedTo: tokenId,
        layer: "MAP",
        visible: true,
        locked: true,
        rotation: 0,
        scale: { x: 1, y: 1 },
        zIndex: -20,
        metadata: {},
        disableHit: true,
        disableAttachmentBehavior: false
      }
    ]);
  } catch (err) {
    console.warn("[Iniciativa] Não foi possível criar o indicador:", err);
  }
}

async function clearIndicator() {
  try {
    const existing = await OBR.scene.local.getItems([INDICATOR_ID]);
    if (existing.length) {
      await OBR.scene.local.deleteItems([INDICATOR_ID]);
    }
  } catch {
    // ignora
  }
}
