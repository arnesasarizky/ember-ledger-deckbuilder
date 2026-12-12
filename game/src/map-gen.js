// map-gen.js — seeded run generation: three acts of branching room maps.
// Same seed, same road; the daily seed is shown on the title screen.
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedNumber) {
  let s = seedNumber >>> 0 || 1;
  return function nextRandom() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function dailySeedText(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `EMBER-${y}${m}${d}`;
}

export const ROOM_META = {
  fight: { icon: "⚔", label: "Fight", color: "#ff7a2f" },
  elite: { icon: "☠", label: "Elite", color: "#ff4d6d" },
  rest: { icon: "♨", label: "Rest", color: "#5cd98a" },
  shop: { icon: "◈", label: "Shop", color: "#e8c96a" },
  event: { icon: "?", label: "Event", color: "#b78cff" },
  boss: { icon: "♛", label: "BOSS", color: "#ffb02f" },
  start: { icon: "◆", label: "Gate", color: "#9ad1ff" },
};

const ROW_TYPES = [
  ["fight", "fight", "event"],
  ["fight", "event", "shop", "fight"],
  ["elite", "fight", "rest", "fight"],
  ["fight", "shop", "event", "elite"],
  ["rest", "fight", "elite", "fight"],
  ["fight", "event", "rest", "shop"],
];

// One act: a start gate, six branching rows, then the boss chamber.
// Nodes carry x/y in 0..1 space for the map renderer; edges link row to row.
export function generateActMap(rng, act) {
  const nodes = [];
  const edges = [];
  let id = 0;
  const start = { id: id++, row: -1, col: 0, type: "start", x: 0.5, y: 0.93, next: [] };
  nodes.push(start);
  let prevRow = [start];
  ROW_TYPES.forEach((types, row) => {
    const shuffled = [...types].sort(() => rng() - 0.5);
    const count = 3 + Math.floor(rng() * 2); // 3-4 rooms per row
    const rowNodes = [];
    for (let col = 0; col < count; col++) {
      const node = {
        id: id++, row, col,
        type: shuffled[col % shuffled.length],
        x: count === 1 ? 0.5 : 0.14 + (0.72 * col) / (count - 1) + (rng() - 0.5) * 0.05,
        y: 0.80 - row * 0.115,
        next: [],
      };
      nodes.push(node);
      rowNodes.push(node);
    }
    for (const from of prevRow) {
      const sorted = [...rowNodes].sort((a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x));
      const links = sorted.slice(0, from.row === -1 ? rowNodes.length : 1 + Math.floor(rng() * 2));
      for (const to of links) {
        if (!from.next.includes(to.id)) { from.next.push(to.id); edges.push([from.id, to.id]); }
      }
    }
    // guarantee every node is reachable from somewhere
    for (const to of rowNodes) {
      if (!edges.some(([, t]) => t === to.id)) {
        const from = prevRow[Math.floor(rng() * prevRow.length)];
        from.next.push(to.id); edges.push([from.id, to.id]);
      }
    }
    prevRow = rowNodes;
  });
  const boss = { id: id++, row: 6, col: 0, type: "boss", x: 0.5, y: 0.09, next: [] };
  nodes.push(boss);
  for (const from of prevRow) { from.next.push(boss.id); edges.push([from.id, boss.id]); }
  return { act, nodes, edges, bossId: boss.id, startId: start.id };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}
