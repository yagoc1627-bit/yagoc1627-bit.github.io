import OBR from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";

export { OBR };

export const KEY = "com.obr.iniciativa-multi";
export const INDICATOR_ID = "iniciativa-active-indicator";

function d20() {
  return Math.floor(Math.random() * 20) + 1;
}
function d(n) {
  return Math.floor(Math.random() * Math.max(1, n)) + 1;
}

export const SYSTEMS = [
  {
    id: "ordem",
    name: "Ordem Paranormal",
    label: "Agilidade",
    desc: "Rola quantos d20 = Agilidade, pega o maior + bônus de perícia",
    // bonus = valor de Agilidade | extra não usado aqui (bônus de perícia vai no mesmo campo por simplicidade)
    roll: (agilidade) => {
      const agi = Number(agilidade) || 0;
      if (agi <= 0) {
        // atributo 0: rola 2d20 e pega o menor
        return Math.min(d20(), d20());
      }
      const rolls = Array.from({ length: agi }, () => d20());
      return Math.max(...rolls);
    }
  },
  {
    id: "dnd5e",
    name: "D&D 5e",
    label: "Mod. Des",
    desc: "1d20 + modificador de Destreza",
    roll: (mod) => d20() + (Number(mod) || 0)
  },
  {
    id: "tormenta20",
    name: "Tormenta 20",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (Number(mod) || 0)
  },
  {
    id: "pf2e",
    name: "Pathfinder 2e",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (Number(mod) || 0)
  },
  {
    id: "coc",
    name: "Call of Cthulhu",
    label: "DEX",
    desc: "Usa o valor de DEX (pode ser o valor bruto ou DEX/5)",
    roll: (dex) => Number(dex) || 0
  },
  {
    id: "savage",
    name: "Savage Worlds",
    label: "Dado (4/6/8/10/12)",
    desc: "Rola o dado de Agilidade + Wild Die d6, fica com o maior",
    roll: (dieSize) => {
      let size = Number(dieSize) || 4;
      if (![4, 6, 8, 10, 12].includes(size)) size = 4;
      const main = d(size);
      const wild = d(6);
      // Ace (máximo do dado) explode
      let totalMain = main;
      while (main === size) {
        const extra = d(size);
        totalMain += extra;
        if (extra !== size) break;
      }
      let totalWild = wild;
      while (wild === 6) {
        const extra = d(6);
        totalWild += extra;
        if (extra !== 6) break;
      }
      return Math.max(totalMain, totalWild);
    }
  },
  {
    id: "13thage",
    name: "13th Age",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (Number(mod) || 0)
  },
  {
    id: "sotdl",
    name: "Shadow of the Demon Lord",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (Number(mod) || 0)
  },
  {
    id: "dragonbane",
    name: "Dragonbane",
    label: "Valor",
    desc: "Valor fixo de iniciativa (ou ferocity)",
    roll: (value) => Number(value) || 0
  },
  {
    id: "generic",
    name: "Genérico",
    label: "Bônus",
    desc: "1d20 + bônus livre",
    roll: (bonus) => d20() + (Number(bonus) || 0)
  }
];

export function getSystem(id) {
  return SYSTEMS.find(s => s.id === id) || SYSTEMS.find(s => s.id === "generic");
}

export const defaultMeta = {
  system: "ordem",
  tokens: {},          // id -> { bonus, initiative }
  order: [],           // ids ordenados
  currentIndex: 0,
  round: 1,
  combatActive: false,
  removed: []          // ids que o mestre removeu da lista
};
