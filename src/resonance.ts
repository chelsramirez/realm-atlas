import {
  computeChart,
  formatSign,
  signIndex,
  SIGNS,
  type ChartInput,
  type ChartPositions,
} from "./ephemeris";

export interface PlacePreset {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  utcOffset: number;
}

// Generic world cities only — no personal data.
export const PLACE_PRESETS: PlacePreset[] = [
  { id: "london", label: "London", latitude: 51.51, longitude: -0.13, utcOffset: 0 },
  { id: "newyork", label: "New York", latitude: 40.71, longitude: -74.01, utcOffset: -5 },
  { id: "losangeles", label: "Los Angeles", latitude: 34.05, longitude: -118.24, utcOffset: -8 },
  { id: "chicago", label: "Chicago", latitude: 41.88, longitude: -87.63, utcOffset: -6 },
  { id: "tokyo", label: "Tokyo", latitude: 35.68, longitude: 139.69, utcOffset: 9 },
  { id: "sydney", label: "Sydney", latitude: -33.87, longitude: 151.21, utcOffset: 10 },
  { id: "saopaulo", label: "São Paulo", latitude: -23.55, longitude: -46.63, utcOffset: -3 },
  { id: "delhi", label: "New Delhi", latitude: 28.61, longitude: 77.21, utcOffset: 5.5 },
];

export interface LayerResonance {
  layerId: string;
  score: number;
  reasons: string[];
}

export interface ResonanceResult {
  chart: ChartPositions;
  layers: LayerResonance[]; // sorted, strongest first
  topLayerId: string;
  timeKnown: boolean;
}

const WATER = new Set([3, 7, 11]); // Cancer, Scorpio, Pisces
const AIR = new Set([2, 6, 10]);
const EARTH = new Set([1, 5, 9]);

/**
 * Symbolic scoring only: links chart themes traditionally associated with dreams,
 * imagination, the 12th house, Neptune and the nodes to RealmAtlas layers.
 */
export function scoreResonance(input: ChartInput): ResonanceResult {
  const chart = computeChart(input);
  const scores: Record<string, LayerResonance> = {};
  const add = (layerId: string, pts: number, reason: string): void => {
    if (!scores[layerId]) scores[layerId] = { layerId, score: 0, reasons: [] };
    scores[layerId].score += pts;
    if (!scores[layerId].reasons.includes(reason)) scores[layerId].reasons.push(reason);
  };

  const systems: { name: string; pick: (p: { tropical: number; sidereal: number }) => number }[] = [
    { name: "Tropical", pick: (p) => p.tropical },
    { name: "Sidereal", pick: (p) => p.sidereal },
  ];

  for (const sys of systems) {
    const moon = signIndex(sys.pick(chart.moon));
    const nep = signIndex(sys.pick(chart.neptune));
    const ura = signIndex(sys.pick(chart.uranus));
    const plu = signIndex(sys.pick(chart.pluto));
    const node = signIndex(sys.pick(chart.northNode));
    const moonTxt = sys.name + " Moon in " + SIGNS[moon];
    const nepTxt = sys.name + " Neptune in " + SIGNS[nep];

    // Moon — dreams, sleep, inner tides
    if (WATER.has(moon)) {
      add("physical", 2, moonTxt + " (water sign: vivid dream imagery)");
      add("waitingRoom", 1.5, moonTxt);
      add("astralPlanes", 1, moonTxt);
    } else if (AIR.has(moon)) {
      add("chrysanthemum", 1.5, moonTxt + " (air sign: pattern and motion)");
    } else if (EARTH.has(moon)) {
      add("physical", 1.5, moonTxt + " (earth sign: grounded threshold)");
    } else {
      add("dome", 1.5, moonTxt + " (fire sign: radiant imagery)");
    }
    if (moon === 11) add("akashicCrown", 1.5, moonTxt + " (Pisces: dissolving boundaries)");

    // Neptune — dreams, veils, the imaginal
    add("dome", 1, nepTxt);
    if (WATER.has(nep)) {
      add("akashicCrown", 2, nepTxt + " (water sign: oceanic, luminous states)");
      add("astralPlanes", 1.5, nepTxt);
    }
    if (nep === 11) add("akashicCrown", 1, nepTxt);
    if (nep === 9 || nep === 10) add("chrysanthemum", 1, nepTxt + " (structured or electric geometry)");

    // Uranus — sudden shifts, geometry, thresholds
    add("chrysanthemum", 1, sys.name + " Uranus in " + SIGNS[ura]);
    if (AIR.has(ura)) add("silverCord", 1, sys.name + " Uranus in " + SIGNS[ura] + " (air sign)");

    // Pluto — depth, transformation, encounters
    add("entities", 1.5, sys.name + " Pluto in " + SIGNS[plu]);
    if (plu === 7) add("entities", 1.5, sys.name + " Pluto in Scorpio");

    // Nodes — threads of continuity
    add("silverCord", 1.5, sys.name + " North Node in " + SIGNS[node]);
    if (node === 8 || node === 2) add("astralPlanes", 1, sys.name + " North Node in " + SIGNS[node]);
    if (WATER.has(node)) add("waitingRoom", 0.5, sys.name + " North Node in " + SIGNS[node]);
  }

  // Houses (tropical whole-sign) only when birth time and place are known
  if (chart.moonHouse !== null) {
    if (chart.moonHouse === 12) add("akashicCrown", 3, "Moon in the 12th house (dreams & the unseen)");
    if (chart.moonHouse === 8) add("entities", 1.5, "Moon in the 8th house (depth)");
    if (chart.moonHouse === 4) add("waitingRoom", 1.5, "Moon in the 4th house (inner sanctuary)");
    if (chart.moonHouse === 9) add("astralPlanes", 1.5, "Moon in the 9th house (far journeys)");
  }
  if (chart.neptuneHouse !== null) {
    if (chart.neptuneHouse === 12) add("akashicCrown", 2.5, "Neptune in the 12th house");
    if (chart.neptuneHouse === 1) add("physical", 1.5, "Neptune in the 1st house (thin veil)");
    if (chart.neptuneHouse === 9) add("astralPlanes", 1.5, "Neptune in the 9th house");
  }
  if (chart.ascendant) {
    const asc = signIndex(chart.ascendant.tropical);
    if (WATER.has(asc)) add("physical", 1, "Tropical Ascendant in " + SIGNS[asc]);
    if (asc === 11) add("silverCord", 1, "Tropical Ascendant in Pisces");
  }

  const all = ["physical", "silverCord", "chrysanthemum", "waitingRoom", "dome", "entities", "astralPlanes", "akashicCrown"];
  const layers = all
    .map((id) => scores[id] || { layerId: id, score: 0, reasons: [] })
    .sort((a, b) => b.score - a.score);

  return { chart, layers, topLayerId: layers[0].layerId, timeKnown: input.hour !== null };
}

export { formatSign };
