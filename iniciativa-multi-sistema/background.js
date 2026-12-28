import { OBR, KEY } from "./dados.js";

const INDICATOR_ID = "iniciativa-active-indicator";

OBR.onReady(async () => {
  // Mantém o indicador sincronizado quando a metadata muda
  OBR.scene.onMetadataChange(async (meta) => {
    const data = meta[KEY];
    if (!data || !data.combatActive) {
      await clearIndicator();
      return;
    }
    const id = data.order?.[data.currentIndex];
    if (id) await showIndicator(id);
    else await clearIndicator();
  });
});

async function showIndicator(tokenId) {
  await clearIndicator();
  try {
    const items = await OBR.scene.items.getItems([tokenId]);
    if (!items.length) return;
    const token = items[0];

    await OBR.scene.local.addItems([{
      id: INDICATOR_ID,
      type: "SHAPE",
      name: "Turno Ativo",
      shapeType: "CIRCLE",
      width: 150,
      height: 150,
      style: {
        fillColor: "#f59e0b",
        fillOpacity: 0.22,
        strokeColor: "#fbbf24",
        strokeOpacity: 0.95,
        strokeWidth: 5,
        strokeDash: []
      },
      position: token.position,
      attachedTo: tokenId,
      layer: "MAP",
      visible: true,
      locked: true,
      rotation: 0,
      scale: { x: 1, y: 1 },
      zIndex: -10,
      metadata: {}
    }]);
  } catch (e) {
    console.warn("Indicador:", e);
  }
}

async function clearIndicator() {
  try {
    await OBR.scene.local.deleteItems([INDICATOR_ID]);
  } catch {}
}
