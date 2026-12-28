import OBR from "https://cdn.jsdelivr.net/npm/@owlbear-rodeo/sdk@3.1.0/+esm";

export { OBR };

export const KEY = "com.obr.iniciativa-multi";

export const SYSTEMS = [
  {
    id: "ordem",
    name: "Ordem Paranormal",
    label: "Agilidade",
    desc: "Rola quantos d20 = Agilidade, pega o maior + bônus",
    roll: (agi, bonus = 0) => {
      const n = Math.max(1, agi || 0);
      const rolls = agi <= 0
        ? [Math.min(d20(), d20())]
        : Array.from({ length: n }, () => d20());
      return Math.max(...rolls) + (bonus || 0);
    }
  },
  {
    id: "dnd5e",
    name: "D&D 5e",
    label: "Mod. Des",
    desc: "1d20 + modificador de Destreza",
    roll: (mod) => d20() + (mod || 0)
  },
  {
    id: "tormenta20",
    name: "Tormenta 20",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (mod || 0)
  },
  {
    id: "pf2e",
    name: "Pathfinder 2e",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (mod || 0)
  },
  {
    id: "coc",
    name: "Call of Cthulhu",
    label: "DEX",
    desc: "Usa o valor de DEX diretamente",
    roll: (dex) => dex || 0
  },
  {
    id: "savage",
    name: "Savage Worlds",
    label: "Agilidade (ex: 8 = d8)",
    desc: "Dado de Agilidade + Wild Die (d6), pega o maior",
    roll: (die) => {
      const d = die || 4;
      return Math.max(rand(d), rand(6));
    }
  },
  {
    id: "13thage",
    name: "13th Age",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (mod || 0)
  },
  {
    id: "sotdl",
    name: "Shadow of the Demon Lord",
    label: "Modificador",
    desc: "1d20 + modificador",
    roll: (mod) => d20() + (mod || 0)
  },
  {
    id: "dragonbane",
    name: "Dragonbane",
    label: "Iniciativa",
    desc: "Valor fixo de iniciativa",
    roll: (v) => v || 0
  },
  {
    id: "generic",
    name: "Genérico",
    label: "Bônus",
    desc: "1d20 + bônus livre",
    roll: (b) => d20() + (b || 0)
  }
];

function d20() {
  return Math.floor(Math.random() * 20) + 1;
}
function rand(n) {
  return Math.floor(Math.random() * n) + 1;
}

export function getSystem(id) {
  return SYSTEMS.find(s => s.id === id) || SYSTEMS[9];
}

export const defaultMeta = {
  system: "ordem",
  tokens: {},
  order: [],
  currentIndex: 0,
  round: 1,
  combatActive: false
};
