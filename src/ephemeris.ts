// Lightweight pure-JS ephemeris for symbolic chart resonance.
// Sun/Moon follow the main periodic terms of Meeus, "Astronomical Algorithms" (chs. 25 & 47).
// Uranus, Neptune and Pluto use the JPL "Keplerian Elements for Approximate Positions
// of the Major Planets" (Standish) for 1800–2050. Accuracy is well within a degree for
// the Moon and a fraction of a degree for the outer planets — ample for sign-level reflection.

export interface PlanetPosition {
  tropical: number; // ecliptic longitude, degrees 0..360
  sidereal: number; // Lahiri sidereal longitude
}

export interface ChartPositions {
  julianDay: number;
  ayanamsa: number;
  sun: PlanetPosition;
  moon: PlanetPosition;
  uranus: PlanetPosition;
  neptune: PlanetPosition;
  pluto: PlanetPosition;
  northNode: PlanetPosition;
  ascendant: PlanetPosition | null; // null when birth time is unknown
  moonHouse: number | null; // whole-sign house of the Moon (tropical), null without time
  neptuneHouse: number | null;
}

const DEG = Math.PI / 180;

export function norm360(x: number): number {
  let v = x % 360;
  if (v < 0) v += 360;
  return v;
}

const sind = (d: number): number => Math.sin(d * DEG);
const cosd = (d: number): number => Math.cos(d * DEG);

/** Julian Day for a UTC date/time. month is 1..12, hours may be fractional. */
export function julianDayUTC(year: number, month: number, day: number, hours: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524.5 +
    hours / 24
  );
}

function sunLongitude(T: number): number {
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * sind(M) +
    (0.019993 - 0.000101 * T) * sind(2 * M) +
    0.000289 * sind(3 * M);
  const omega = 125.04 - 1934.136 * T;
  return norm360(L0 + C - 0.00569 - 0.00478 * sind(omega));
}

function moonLongitude(T: number): number {
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;

  // [coefficient (1e-6 deg), D, M, M', F]
  const terms: [number, number, number, number, number][] = [
    [6288774, 0, 0, 1, 0],
    [1274027, 2, 0, -1, 0],
    [658314, 2, 0, 0, 0],
    [213618, 0, 0, 2, 0],
    [-185116, 0, 1, 0, 0],
    [-114332, 0, 0, 0, 2],
    [58793, 2, 0, -2, 0],
    [57066, 2, -1, -1, 0],
    [53322, 2, 0, 1, 0],
    [45758, 2, -1, 0, 0],
    [-40923, 0, 1, -1, 0],
    [-34720, 1, 0, 0, 0],
    [-30383, 0, 1, 1, 0],
    [15327, 2, 0, 0, -2],
    [-12528, 0, 0, 1, 2],
    [10980, 0, 0, 1, -2],
    [10675, 4, 0, -1, 0],
    [10034, 0, 0, 3, 0],
    [8548, 4, 0, -2, 0],
    [-7888, 2, 1, -1, 0],
    [-6766, 2, 1, 0, 0],
    [-5163, 1, 0, -1, 0],
    [4987, 1, 1, 0, 0],
    [4036, 2, -1, 1, 0],
    [3994, 2, 0, 2, 0],
    [3861, 4, 0, 0, 0],
    [3665, 2, 0, -3, 0],
    [-2689, 0, 1, -2, 0],
    [-2602, 2, 0, -1, 2],
    [2390, 2, -1, -2, 0],
    [-2348, 1, 0, 1, 0],
    [2236, 2, -2, 0, 0],
    [-2120, 0, 1, 2, 0],
    [-2069, 0, 2, 0, 0],
    [2048, 2, -2, -1, 0],
    [-1773, 2, 0, 1, -2],
    [-1595, 2, 0, 0, 2],
    [1215, 4, -1, -1, 0],
    [-1110, 0, 0, 2, 2],
    [-892, 3, 0, -1, 0],
    [-810, 2, 1, 1, 0],
    [759, 4, -1, -2, 0],
    [-713, 0, 2, -1, 0],
    [-700, 2, 2, -1, 0],
    [691, 2, 1, -2, 0],
    [596, 2, -1, 0, -2],
    [549, 4, 0, 1, 0],
    [537, 0, 0, 4, 0],
    [520, 4, -1, 0, 0],
    [-487, 1, 0, -2, 0],
  ];
  let sum = 0;
  for (const [c, d, m, mp, f] of terms) {
    let coef = c;
    if (Math.abs(m) === 1) coef *= E;
    else if (Math.abs(m) === 2) coef *= E * E;
    sum += coef * sind(d * D + m * M + mp * Mp + f * F);
  }
  return norm360(Lp + sum / 1e6);
}

interface Elements {
  a: [number, number];
  e: [number, number];
  i: [number, number];
  L: [number, number];
  peri: [number, number];
  node: [number, number];
  b?: number; // Pluto mean-anomaly correction
}

// JPL approximate Keplerian elements, 1800–2050 (a AU, angles degrees, per Julian century)
const URANUS: Elements = {
  a: [19.18916464, -0.00196176],
  e: [0.04725744, -0.00004397],
  i: [0.77263783, -0.00242939],
  L: [313.23810451, 428.48202785],
  peri: [170.9542763, 0.40805281],
  node: [74.01692503, 0.04240589],
};
const NEPTUNE: Elements = {
  a: [30.06992276, 0.00026291],
  e: [0.00859048, 0.00005105],
  i: [1.77004347, 0.00035372],
  L: [-55.12002969, 218.45945325],
  peri: [44.96476227, -0.32241464],
  node: [131.78422574, -0.00508664],
};
const PLUTO: Elements = {
  a: [39.48211675, -0.00031596],
  e: [0.2488273, 0.0000517],
  i: [17.14001206, 0.00004818],
  L: [238.92903833, 145.20780515],
  peri: [224.06891629, -0.04062942],
  node: [110.30393684, -0.01183482],
  b: -0.01262724,
};

function solveKepler(M: number, e: number): number {
  // M in degrees, returns eccentric anomaly in degrees
  let E = M + (e / DEG) * sind(M);
  for (let k = 0; k < 12; k++) {
    const dM = M - (E - (e / DEG) * sind(E));
    const dE = dM / (1 - e * cosd(E));
    E += dE;
    if (Math.abs(dE) < 1e-9) break;
  }
  return E;
}

function heliocentric(el: Elements, T: number): { x: number; y: number; z: number } {
  const a = el.a[0] + el.a[1] * T;
  const e = el.e[0] + el.e[1] * T;
  const inc = el.i[0] + el.i[1] * T;
  const L = el.L[0] + el.L[1] * T;
  const peri = el.peri[0] + el.peri[1] * T;
  const node = el.node[0] + el.node[1] * T;
  const w = peri - node;
  let M = L - peri;
  if (el.b) {
    M += el.b * T * T;
  }
  M = ((M + 180) % 360 + 360) % 360 - 180;
  const E = solveKepler(M, e);
  const xp = a * (cosd(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * sind(E);
  const cw = cosd(w);
  const sw = sind(w);
  const cn = cosd(node);
  const sn = sind(node);
  const ci = cosd(inc);
  const si = sind(inc);
  return {
    x: (cw * cn - sw * sn * ci) * xp + (-sw * cn - cw * sn * ci) * yp,
    y: (cw * sn + sw * cn * ci) * xp + (-sw * sn + cw * cn * ci) * yp,
    z: sw * si * xp + cw * si * yp,
  };
}

// Earth–Moon barycenter elements (JPL, 1800–2050)
const EARTH: Elements = {
  a: [1.00000261, 0.00000562],
  e: [0.01671123, -0.00004392],
  i: [-0.00001531, -0.01294668],
  L: [100.46457166, 35999.37244981],
  peri: [102.93768193, 0.32327364],
  node: [0, 0],
};

function outerPlanetLongitude(el: Elements, T: number): number {
  const p = heliocentric(el, T);
  const earth = heliocentric(EARTH, T);
  const x = p.x - earth.x;
  const y = p.y - earth.y;
  return norm360(Math.atan2(y, x) / DEG);
}

/** Mean lunar north node (tropical). */
function meanNodeLongitude(T: number): number {
  return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);
}

/** Lahiri (Chitrapaksha) ayanamsa approximation, degrees. */
export function lahiriAyanamsa(T: number): number {
  return 23.85306 + 1.39697 * T + 0.00031 * T * T;
}

function ascendantLongitude(jd: number, T: number, latDeg: number, lonEastDeg: number): number {
  const gmst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T);
  const lst = norm360(gmst + lonEastDeg);
  const eps = 23.4392911 - 0.0130042 * T;
  const ramc = lst;
  const asc = Math.atan2(cosd(ramc), -(sind(ramc) * cosd(eps) + Math.tan(latDeg * DEG) * sind(eps))) / DEG;
  return norm360(asc);
}

export const SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

export function signIndex(lon: number): number {
  return Math.floor(norm360(lon) / 30);
}

export function formatSign(lon: number): string {
  const idx = signIndex(lon);
  const within = norm360(lon) - idx * 30;
  return SIGNS[idx] + " " + Math.floor(within) + "°";
}

export interface ChartInput {
  year: number;
  month: number; // 1..12
  day: number;
  hour: number | null; // local clock hour, null if unknown
  minute: number;
  utcOffset: number; // hours east of UTC
  latitude: number | null;
  longitude: number | null; // east positive
}

export function computeChart(input: ChartInput): ChartPositions {
  const hasTime = input.hour !== null;
  const localHours = hasTime ? (input.hour as number) + input.minute / 60 : 12;
  const utHours = localHours - input.utcOffset;
  const jd = julianDayUTC(input.year, input.month, input.day, utHours);
  const T = (jd - 2451545) / 36525;
  const ayan = lahiriAyanamsa(T);

  const pos = (lon: number): PlanetPosition => ({ tropical: lon, sidereal: norm360(lon - ayan) });

  const sun = sunLongitude(T);
  const moon = moonLongitude(T);
  const uranus = outerPlanetLongitude(URANUS, T);
  const neptune = outerPlanetLongitude(NEPTUNE, T);
  const pluto = outerPlanetLongitude(PLUTO, T);
  const node = meanNodeLongitude(T);

  let asc: number | null = null;
  if (hasTime && input.latitude !== null && input.longitude !== null) {
    asc = ascendantLongitude(jd, T, input.latitude, input.longitude);
  }
  const houseOf = (lon: number): number | null =>
    asc === null ? null : ((signIndex(lon) - signIndex(asc) + 12) % 12) + 1;

  return {
    julianDay: jd,
    ayanamsa: ayan,
    sun: pos(sun),
    moon: pos(moon),
    uranus: pos(uranus),
    neptune: pos(neptune),
    pluto: pos(pluto),
    northNode: pos(node),
    ascendant: asc === null ? null : pos(asc),
    moonHouse: houseOf(moon),
    neptuneHouse: houseOf(neptune),
  };
}
