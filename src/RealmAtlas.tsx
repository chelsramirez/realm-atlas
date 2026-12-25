import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  type CSSProperties,
  type PointerEvent,
  type ChangeEvent,
} from "react";

// Standalone stand-in for the canvas host theme: system font stacks only.
const theme = {
  font: {
    family:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
  },
};

type LayerId =
  | "physical"
  | "silverCord"
  | "chrysanthemum"
  | "waitingRoom"
  | "dome"
  | "entities"
  | "astralPlanes"
  | "akashicCrown";

type CameraMode =
  | "whole"
  | "above"
  | "cutOpen"
  | "insideDome"
  | "ascend";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
  visible: boolean;
}

interface LoreEntry {
  id: string;
  layerId: LayerId;
  title: string;
  stageBadge: string;
  altitudeLabel: string;
  depthRange: [number, number];
  accentColor: string;
  geometricSignature: string;
  phenomenology: string;
  references: string[];
  pinPos: Vec3;
  focusY: number;
}

interface LayerMeta {
  id: LayerId;
  label: string;
  shortStage: string;
  color: string;
  defaultLoreId: string;
}

interface ScreenPin {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  title: string;
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  hue: string;
  speed: number;
  phase: number;
}

interface DepthStage {
  min: number;
  max: number;
  label: string;
  focusLayer: LayerId;
  targetY: number;
}

const LAYERS: LayerMeta[] = [
  { id: "physical", label: "Physical & Etheric Veil", shortStage: "Stage 0–I", color: "#38BDF8", defaultLoreId: "physical-veil" },
  { id: "silverCord", label: "Silver Cord", shortStage: "Axis", color: "#E2E8F0", defaultLoreId: "silver-cord" },
  { id: "chrysanthemum", label: "Chrysanthemum & Tunnel", shortStage: "Stage II", color: "#F59E0B", defaultLoreId: "chrysanthemum-portal" },
  { id: "waitingRoom", label: "The Waiting Room", shortStage: "Stage III", color: "#2DD4BF", defaultLoreId: "waiting-room" },
  { id: "dome", label: "The Dome (Cathedral)", shortStage: "Stage IV", color: "#C084FC", defaultLoreId: "hyperbolic-dome" },
  { id: "entities", label: "Entity Zones", shortStage: "Stage IV–V", color: "#F472B6", defaultLoreId: "machine-elves" },
  { id: "astralPlanes", label: "Astral Planes", shortStage: "Focus 10–27", color: "#818CF8", defaultLoreId: "astral-strata" },
  { id: "akashicCrown", label: "Akashic Crown & Void", shortStage: "Zenith", color: "#FDE68A", defaultLoreId: "akashic-crown" },
];

const DEPTH_STAGES: DepthStage[] = [
  { min: 0, max: 15, label: "Baseline", focusLayer: "physical", targetY: -150 },
  { min: 15, max: 30, label: "Etheric", focusLayer: "physical", targetY: -135 },
  { min: 30, max: 48, label: "Chrysanthemum Tunnel", focusLayer: "chrysanthemum", targetY: -88 },
  { min: 48, max: 64, label: "Waiting Room", focusLayer: "waitingRoom", targetY: -15 },
  { min: 64, max: 84, label: "Breakthrough Dome", focusLayer: "dome", targetY: 68 },
  { min: 84, max: 101, label: "Astral & Akashic Crown", focusLayer: "akashicCrown", targetY: 170 },
];

const LORE_ENTRIES: LoreEntry[] = [
  {
    id: "physical-veil",
    layerId: "physical",
    title: "Physical Anchor & Etheric Veil",
    stageBadge: "STAGE I · FOCUS 10 · BASELINE THRESHOLD",
    altitudeLabel: "Elevation -170 · Depth 0–25%",
    depthRange: [0, 30],
    accentColor: "#38BDF8",
    geometricSignature: "Euclidean Cartesian grid transitioning into standing-wave cyan harmonics and concentric etheric ripples.",
    phenomenology: "In experiential consciousness cartography, this base stratum represents the boundary between ordinary waking awareness and non-local perception. Accounts describe a subtle vibrational hum, bodily stillness ('mind awake, body asleep'), and the first luminous veil detaching from sensory space.",
    references: [
      "Monroe Institute — Focus 10 ('Mind Awake, Body Asleep') & Phasing Model",
      "Classical Astral Cartography — Etheric Double & Subtle Body Boundary",
      "Qualia Research Institute (QRI) — Symmetry-breaking threshold & visual tracer onset",
    ],
    pinPos: { x: -115, y: -165, z: 65 },
    focusY: -150,
  },
  {
    id: "silver-cord",
    layerId: "silverCord",
    title: "The Silver Cord (Central Axis)",
    stageBadge: "CONDUIT · VERTICAL TETHER",
    altitudeLabel: "Elevation -170 to +210 · All Depths",
    depthRange: [0, 100],
    accentColor: "#E2E8F0",
    geometricSignature: "Braided double-helix luminous filament with harmonic standing nodes at every dimensional boundary.",
    phenomenology: "A recurring motif across out-of-body literature and classical esoteric maps: an elastic, infinitely extensible thread of silver-white light anchoring subtle awareness back to the physical plane while transmitting resonant pulses across all higher strata.",
    references: [
      "Robert Monroe — Journeys Out of the Body (tether phenomenology)",
      "Sylvan Muldoon & Classical Astral Projection Cartography",
      "Comparative Mysticism — Ecclesiastes & Esoteric Subtle-Anatomy Maps",
    ],
    pinPos: { x: 18, y: -55, z: 18 },
    focusY: -35,
  },
  {
    id: "chrysanthemum-portal",
    layerId: "chrysanthemum",
    title: "The Chrysanthemum & Hyperspace Tunnel",
    stageBadge: "STAGE II · SYMMETRY PORTAL",
    altitudeLabel: "Elevation -125 to -45 · Depth 30–48%",
    depthRange: [30, 48],
    accentColor: "#F59E0B",
    geometricSignature: "Counter-rotating 12-fold and 24-fold wallpaper symmetry mandalas folding into a hyperbolic funnel throat.",
    phenomenology: "Coined by Terence McKenna, the 'Chrysanthemum' is described as a spinning, hyper-detailed floral membrane of tessellated light. Passing through its center opens an accelerating geometric tunnel lined with shifting ribbons and impossible angles.",
    references: [
      "Terence McKenna — Phenomenological accounts of the Chrysanthemum membrane",
      "Andrés Gómez Emilsson (QRI) — Wallpaper symmetry groups (p6m, p4m) & tunnel curvature",
      "Andrew Gallimore / DMTx — Early-stage transition mapping in extended-state protocols",
    ],
    pinPos: { x: 96, y: -92, z: 42 },
    focusY: -88,
  },
  {
    id: "waiting-room",
    layerId: "waitingRoom",
    title: "The Waiting Room",
    stageBadge: "STAGE III · GEOMETRIC VESTIBULE",
    altitudeLabel: "Elevation -40 to +15 · Depth 48–64%",
    depthRange: [48, 64],
    accentColor: "#2DD4BF",
    geometricSignature: "Octagonal tessellated chamber with iridescent tile lattices, glowing corner pillars, and suspended prism nodes.",
    phenomenology: "A widely reported transitional antechamber just prior to full immersion. Explorers describe a crisp, brightly lit architectural room—sometimes playful, sometimes clinical or ceremonial—where awareness stabilizes before entering the larger cathedral space.",
    references: [
      "DMTx Extended-State Cartography — Transitional vestibule reports",
      "Community DMT Phenomenology Archives — 'The Waiting Room' & Loading Chamber",
      "QRI — Shift from 2D wallpaper lattices to 3D Euclidean/hyperbolic interiors",
    ],
    pinPos: { x: -82, y: -12, z: 58 },
    focusY: -12,
  },
  {
    id: "hyperbolic-dome",
    layerId: "dome",
    title: "The Dome (Hyperbolic Cathedral)",
    stageBadge: "STAGE IV · BREAKTHROUGH ARCHITECTURE",
    altitudeLabel: "Elevation +10 to +135 · Depth 64–84%",
    depthRange: [64, 84],
    accentColor: "#C084FC",
    geometricSignature: "Negative-curvature hyperbolic vaulting, 16-fold geodesic golden ribs, stained-glass light facets, and an open zenith oculus.",
    phenomenology: "Frequently mapped as the grand central landmark of breakthrough phenomenology: a vast, impossibly spacious vaulted dome whose interior surface packs more area than Euclidean geometry allows. Every arch appears alive with self-similar filigree and luminous color.",
    references: [
      "Andrés Gómez Emilsson (QRI) — 'The Hyperbolic Geometry of DMT Experiences'",
      "Andrew Gallimore — Alien Information Theory & DMTx Spatial Mapping",
      "Alexander Shulgin & Rick Strassman — Clinical phenomenology transcripts",
    ],
    pinPos: { x: 108, y: 78, z: 52 },
    focusY: 68,
  },
  {
    id: "machine-elves",
    layerId: "entities",
    title: "Entity Zone: Machine Elves",
    stageBadge: "STAGE IV · AUTONOMOUS POLYHEDRA",
    altitudeLabel: "Elevation +58 · Inner Dome Orbit",
    depthRange: [64, 88],
    accentColor: "#F472B6",
    geometricSignature: "Self-transforming jeweled octahedra emitting nested fractal shells and harmonic light rings.",
    phenomenology: "Described in comparative phenomenology as hyper-energetic, mischievous geometric intelligences that appear to sing or fold complex impossible objects into existence, inviting the observer to focus attention on their shifting forms.",
    references: [
      "Terence McKenna — 'Self-transforming machine elves' phenomenology",
      "Johns Hopkins 2020 Survey (Davis et al.) — Autonomous entity encounter taxonomy",
      "Andrew Gallimore / DMTx — Long-duration cartography of recurring archetypes",
    ],
    pinPos: { x: 64, y: 62, z: -24 },
    focusY: 62,
  },
  {
    id: "jesters-zone",
    layerId: "entities",
    title: "Entity Zone: The Jesters",
    stageBadge: "STAGE IV · THRESHOLD TRICKSTERS",
    altitudeLabel: "Elevation +36 · Lower Dome Rim",
    depthRange: [58, 82],
    accentColor: "#FB7185",
    geometricSignature: "Spinning bipyramids with alternating checkerboard diamonds and rapid phase-inverting facets.",
    phenomenology: "One of the most cited archetypal motifs in community cartography: playful, theatrical trickster forms associated with breaking rigid expectations, dissolving egoic seriousness, and testing the explorer's composure at the dome threshold.",
    references: [
      "Community DMT Cartography — Jester & Carnival archetype clusters",
      "Carl Jung & Comparative Mythology — Trickster threshold guardian motif",
      "QRI — High-contrast checkerboard & high-frequency symmetry oscillations",
    ],
    pinPos: { x: -72, y: 42, z: -38 },
    focusY: 42,
  },
  {
    id: "guides-zone",
    layerId: "entities",
    title: "Entity Zone: Geometric Guides & Architects",
    stageBadge: "STAGE V · UPPER DOME SANCTUARY",
    altitudeLabel: "Elevation +102 · High Dome Orbit",
    depthRange: [72, 92],
    accentColor: "#34D399",
    geometricSignature: "Tall emerald-cyan hexagonal prisms wrapped in golden orbital gyroscopes.",
    phenomenology: "Calm, observant presences reported in both deep breakthrough accounts and higher astral navigation. Often perceived as spatial engineers, archivists, or calm mentors demonstrating how geometric landscapes respond to intention.",
    references: [
      "Johns Hopkins Entity Encounter Study — Benevolent guide reports",
      "Robert Monroe — Non-physical helper & Focus 27 Reception Center accounts",
      "DMTx Cartography Initiative — Structural consistency of architectural zones",
    ],
    pinPos: { x: -48, y: 105, z: 54 },
    focusY: 98,
  },
  {
    id: "astral-strata",
    layerId: "astralPlanes",
    title: "Astral Planes (Monroe Focus 10–27)",
    stageBadge: "ASTRAL CARTOGRAPHY · ORBITAL STRATA",
    altitudeLabel: "Elevation +10 to +165 · Depth 70–95%",
    depthRange: [70, 96],
    accentColor: "#818CF8",
    geometricSignature: "Three tilted concentric orbital rings—Lower (Focus 10–12), Middle No-Time (Focus 15), and Higher Reception (Focus 21–27).",
    phenomenology: "Maps from the Monroe Institute and classical astral traditions chart concentric non-physical bands around the core: Focus 12 (Expanded Awareness), Focus 15 (State of No-Time), Focus 21 (Bridge to Other Energy Systems), and Focus 27 (The Park / Reception Center).",
    references: [
      "Robert Monroe / Monroe Institute — Focus Levels 10, 12, 15, 21 & 27",
      "Classical Theosophical & Hermetic Astral Strata (Lower, Middle, Higher Planes)",
      "Thomas Campbell — My Big TOE consciousness-space models",
    ],
    pinPos: { x: 185, y: 92, z: -42 },
    focusY: 95,
  },
  {
    id: "akashic-crown",
    layerId: "akashicCrown",
    title: "Akashic Crown & The White Void",
    stageBadge: "ZENITH · CAUSAL SINGULARITY",
    altitudeLabel: "Elevation +165 to +225 · Depth 88–100%",
    depthRange: [88, 100],
    accentColor: "#FDE68A",
    geometricSignature: "Radiant star-tetrahedron crown, concentric golden archival ribbons, and a pure white-gold zenith singularity.",
    phenomenology: "The highest mapped stratum where dense hyperbolic ornamentation dissolves into pure luminosity, timeless stillness, and perceived access to archetypal memory—variously named the Akashic Library, Causal Plane, Clear Light, or the White Void.",
    references: [
      "Classical Esoteric Cartography — Akashic Records & Causal Crown",
      "QRI — Symmetry-saturation & 'White Light' high-harmony states",
      "Monroe Institute — Beyond Focus 27 & Source-field phenomenology",
    ],
    pinPos: { x: 0, y: 202, z: 0 },
    focusY: 180,
  },
];

const CAMERA_PRESETS: Record<
  CameraMode,
  { label: string; yaw: number; pitch: number; distance: number; targetY: number; cutaway: number }
> = {
  whole: { label: "Whole Realm", yaw: 0.55, pitch: 0.28, distance: 570, targetY: 20, cutaway: 0 },
  above: { label: "From Above", yaw: 0.4, pitch: 1.38, distance: 540, targetY: 20, cutaway: 0 },
  cutOpen: { label: "Cut Open", yaw: 0.68, pitch: 0.24, distance: 495, targetY: 22, cutaway: 1 },
  insideDome: { label: "Inside the Dome", yaw: 0.2, pitch: -0.26, distance: 155, targetY: 66, cutaway: 0 },
  ascend: { label: "Ascend Path", yaw: 0.35, pitch: 0.16, distance: 375, targetY: -120, cutaway: 0.25 },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function getDepthStage(depth: number): DepthStage {
  for (let i = 0; i < DEPTH_STAGES.length; i++) {
    const s = DEPTH_STAGES[i];
    if (depth >= s.min && depth < s.max) return s;
  }
  return DEPTH_STAGES[DEPTH_STAGES.length - 1];
}

function isInCutawayWedge(x: number, z: number, cutawayAmount: number): boolean {
  if (cutawayAmount < 0.05) return false;
  const ang = Math.atan2(z, x); // -PI..PI
  // Front-right wedge centered around +0.68 rad (width scales with cutawayAmount)
  const halfWidth = 0.88 * cutawayAmount;
  const center = 0.68;
  let diff = ang - center;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) < halfWidth;
}

export default function RealmAtlas() {
  const [cameraMode, setCameraMode] = useState<CameraMode>("whole");
  const [visibleLayers, setVisibleLayers] = useState<Record<LayerId, boolean>>({
    physical: true,
    silverCord: true,
    chrysanthemum: true,
    waitingRoom: true,
    dome: true,
    entities: true,
    astralPlanes: true,
    akashicCrown: true,
  });
  const [showLattice, setShowLattice] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showParticles, setShowParticles] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [filmMode, setFilmMode] = useState<boolean>(false);

  const [leftOpen, setLeftOpen] = useState<boolean>(false);
  const [rightOpen, setRightOpen] = useState<boolean>(false);
  const [pinPill, setPinPill] = useState<boolean>(false);
  const [viewportW, setViewportW] = useState<number>(390);
  const [selectedLoreId, setSelectedLoreId] = useState<string>("hyperbolic-dome");
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

  const [depth, setDepth] = useState<number>(68);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const [pulseCount, setPulseCount] = useState<number>(0);
  const [cordTraceCount, setCordTraceCount] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = (): void => {
      setViewportW(el.getBoundingClientRect().width);
    };
    update();
    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = viewportW < 820;

  // Live animation state kept in refs for smooth 60fps rendering without React re-render churn
  const camRef = useRef({
    yaw: 0.55,
    pitch: 0.28,
    distance: 570,
    targetY: 20,
    cutaway: 0,
    goalYaw: 0.55,
    goalPitch: 0.28,
    goalDistance: 570,
    goalTargetY: 20,
    goalCutaway: 0,
    userDragging: false,
    lastX: 0,
    lastY: 0,
    dragMoved: false,
  });

  const simRef = useRef({
    time: 0,
    ascendProgress: 0,
    breakthroughPulse: -1, // 0..1 active
    cordPulse: -1, // 0..1 active
    depth: 68,
    isPlaying: true,
    speed: 1,
    cameraMode: "whole" as CameraMode,
    visibleLayers: {
      physical: true,
      silverCord: true,
      chrysanthemum: true,
      waitingRoom: true,
      dome: true,
      entities: true,
      astralPlanes: true,
      akashicCrown: true,
    } as Record<LayerId, boolean>,
    showLattice: true,
    showLabels: true,
    showParticles: true,
    autoRotate: true,
    selectedLoreId: "hyperbolic-dome",
    hoveredPinId: null as string | null,
  });

  const screenPinsRef = useRef<ScreenPin[]>([]);

  // Sync React UI state into simRef
  useEffect(() => {
    simRef.current.depth = depth;
  }, [depth]);

  useEffect(() => {
    simRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    simRef.current.speed = speed;
  }, [speed]);

  useEffect(() => {
    simRef.current.cameraMode = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    simRef.current.visibleLayers = visibleLayers;
  }, [visibleLayers]);

  useEffect(() => {
    simRef.current.showLattice = showLattice;
  }, [showLattice]);

  useEffect(() => {
    simRef.current.showLabels = showLabels;
  }, [showLabels]);

  useEffect(() => {
    simRef.current.showParticles = showParticles;
  }, [showParticles]);

  useEffect(() => {
    simRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    simRef.current.selectedLoreId = selectedLoreId;
  }, [selectedLoreId]);

  useEffect(() => {
    simRef.current.hoveredPinId = hoveredPinId;
  }, [hoveredPinId]);

  // Pre-generate deterministic starfield & warp particles
  const stars = useMemo<StarParticle[]>(() => {
    const arr: StarParticle[] = [];
    const hues = ["#E0F2FE", "#DDD6FE", "#FDE68A", "#FBCFE8", "#A5F3FC", "#C7D2FE"];
    let seed = 42197;
    const rand = (): number => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 260; i++) {
      const r = 180 + rand() * 340;
      const theta = rand() * Math.PI * 2;
      const y = -230 + rand() * 520;
      arr.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        size: 0.7 + rand() * 1.9,
        hue: hues[i % hues.length],
        speed: 0.12 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  const selectedLore = useMemo<LoreEntry>(() => {
    return LORE_ENTRIES.find((item) => item.id === selectedLoreId) || LORE_ENTRIES[4];
  }, [selectedLoreId]);

  const currentStage = useMemo<DepthStage>(() => getDepthStage(depth), [depth]);

  const applyCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    const p = CAMERA_PRESETS[mode];
    camRef.current.goalYaw = p.yaw;
    camRef.current.goalPitch = p.pitch;
    camRef.current.goalDistance = p.distance;
    camRef.current.goalTargetY = p.targetY;
    camRef.current.goalCutaway = p.cutaway;
    if (mode === "ascend") {
      simRef.current.ascendProgress = 0;
    }
  }, []);

  const toggleLayer = useCallback((id: LayerId) => {
    setVisibleLayers((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const selectLayerLore = useCallback((meta: LayerMeta) => {
    setSelectedLoreId(meta.defaultLoreId);
    setPinPill(true);
    const entry = LORE_ENTRIES.find((e) => e.id === meta.defaultLoreId);
    if (entry && simRef.current.cameraMode !== "ascend") {
      camRef.current.goalTargetY = clamp(entry.focusY * 0.45, -80, 110);
    }
  }, []);

  const triggerBreakthroughPulse = useCallback(() => {
    simRef.current.breakthroughPulse = 0.001;
    setPulseCount((c) => c + 1);
    setDepth((d) => (d < 66 ? 74 : d));
  }, []);

  const triggerSilverCordTrace = useCallback(() => {
    simRef.current.cordPulse = 0.001;
    setCordTraceCount((c) => c + 1);
    setVisibleLayers((prev) => ({ ...prev, silverCord: true }));
  }, []);

  const handleDepthChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setDepth(val);
    const stage = getDepthStage(val);
    if (simRef.current.cameraMode === "whole" || simRef.current.cameraMode === "cutOpen") {
      camRef.current.goalTargetY = clamp(stage.targetY * 0.35, -60, 80);
    }
  }, []);

  // Native wheel zoom listener with passive: false
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: globalThis.WheelEvent): void => {
      e.preventDefault();
      const delta = e.deltaY * 0.45;
      camRef.current.goalDistance = clamp(camRef.current.goalDistance + delta, 115, 920);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  // Pointer orbit & pin picking
  const handlePointerDown = useCallback((e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    camRef.current.userDragging = true;
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
    camRef.current.dragMoved = false;
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (camRef.current.userDragging) {
      const dx = e.clientX - camRef.current.lastX;
      const dy = e.clientY - camRef.current.lastY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        camRef.current.dragMoved = true;
      }
      camRef.current.lastX = e.clientX;
      camRef.current.lastY = e.clientY;
      camRef.current.goalYaw -= dx * 0.0065;
      camRef.current.goalPitch = clamp(camRef.current.goalPitch + dy * 0.0055, -0.75, 1.48);
      return;
    }

    // Hover hit test against projected pins
    const pins = screenPinsRef.current;
    let bestId: string | null = null;
    let bestDist = 22;
    for (let i = 0; i < pins.length; i++) {
      const p = pins[i];
      const dist = Math.hypot(mx - p.x, my - p.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = p.id;
      }
    }
    setHoveredPinId((prev) => (prev === bestId ? prev : bestId));
  }, []);

  const handlePointerUp = useCallback((e: PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const wasDrag = camRef.current.dragMoved;
    camRef.current.userDragging = false;

    if (!wasDrag) {
      const rect = e.currentTarget.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const pins = screenPinsRef.current;
      let bestId: string | null = null;
      let bestDist = 24;
      for (let i = 0; i < pins.length; i++) {
        const p = pins[i];
        const dist = Math.hypot(mx - p.x, my - p.y);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = p.id;
        }
      }
      if (bestId) {
        setSelectedLoreId(bestId);
        setPinPill(true);
        const found = LORE_ENTRIES.find((item) => item.id === bestId);
        if (found) {
          camRef.current.goalTargetY = clamp(found.focusY * 0.45, -75, 105);
        }
      }
    }
  }, []);

  // Main 60fps 3D render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const resize = (): void => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = w + "px";
        canvas.style.height = h + "px";
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const renderFrame = (now: number): void => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      resize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      const sim = simRef.current;
      const cam = camRef.current;

      const effectiveSpeed = sim.isPlaying ? sim.speed : 0;
      sim.time += dt * effectiveSpeed;

      // Update active pulses
      if (sim.breakthroughPulse >= 0) {
        sim.breakthroughPulse += dt * 0.42;
        if (sim.breakthroughPulse >= 1) sim.breakthroughPulse = -1;
      }
      if (sim.cordPulse >= 0) {
        sim.cordPulse += dt * 0.36;
        if (sim.cordPulse >= 1) sim.cordPulse = -1;
      }

      // Auto-rotate & Ascend Path choreography
      if (sim.cameraMode === "ascend") {
        sim.ascendProgress = (sim.ascendProgress + dt * 0.065 * Math.max(0.35, sim.speed)) % 1;
        const p = sim.ascendProgress;
        // Rise smoothly from Physical (-145) to Akashic Crown (+185)
        cam.goalTargetY = lerp(-145, 185, p);
        cam.goalDistance = 355 - Math.sin(p * Math.PI) * 115;
        cam.goalPitch = lerp(0.32, -0.08, Math.sin(p * Math.PI));
        if (!cam.userDragging) {
          cam.goalYaw += dt * 0.28 * Math.max(0.4, sim.speed);
        }
      } else if (sim.autoRotate && !cam.userDragging) {
        cam.goalYaw += dt * 0.14 * (sim.isPlaying ? sim.speed : 0.35);
      }

      // Smooth camera damping
      const smooth = 1 - Math.exp(-dt * 6.5);
      cam.yaw = lerp(cam.yaw, cam.goalYaw, smooth);
      cam.pitch = lerp(cam.pitch, cam.goalPitch, smooth);
      cam.distance = lerp(cam.distance, cam.goalDistance, smooth);
      cam.targetY = lerp(cam.targetY, cam.goalTargetY, smooth);
      cam.cutaway = lerp(cam.cutaway, cam.goalCutaway, smooth);

      // Camera basis vectors
      const cosYaw = Math.cos(cam.yaw);
      const sinYaw = Math.sin(cam.yaw);
      const cosPitch = Math.cos(cam.pitch);
      const sinPitch = Math.sin(cam.pitch);
      const fov = Math.min(w, h) * 0.88;
      const cx = w * 0.5;
      const cy = h * 0.52;

      const project = (x: number, y: number, z: number): ProjectedPoint => {
        const dy = y - cam.targetY;
        // Rotate around Y by -yaw
        const rx = x * cosYaw - z * sinYaw;
        const rz = x * sinYaw + z * cosYaw;
        // Rotate around X by pitch
        const ry = dy * cosPitch - rz * sinPitch;
        const rz2 = dy * sinPitch + rz * cosPitch;
        const cz = rz2 + cam.distance;
        if (cz < 18) {
          return { x: 0, y: 0, z: cz, scale: 0, visible: false };
        }
        const scale = fov / cz;
        return {
          x: cx + rx * scale,
          y: cy - ry * scale,
          z: cz,
          scale,
          visible: true,
        };
      };

      const depthNorm = sim.depth / 100;
      const pulseBoost = sim.breakthroughPulse >= 0 ? Math.sin(sim.breakthroughPulse * Math.PI) : 0;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Deep Cosmic Nebula Backdrop
      const bgGrad = ctx.createRadialGradient(cx, cy - h * 0.08, 30, cx, cy, Math.max(w, h) * 0.78);
      if (pulseBoost > 0.01) {
        bgGrad.addColorStop(0, "rgba(76, 29, 149, 0.98)");
        bgGrad.addColorStop(0.38, "rgba(23, 18, 56, 1)");
        bgGrad.addColorStop(1, "#04050D");
      } else {
        bgGrad.addColorStop(0, depthNorm > 0.6 ? "#181236" : "#0E172E");
        bgGrad.addColorStop(0.45, "#090B1C");
        bgGrad.addColorStop(1, "#03040A");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft zenith aura glow behind the realm
      const auraCenter = project(0, 55, 0);
      if (auraCenter.visible) {
        const auraR = Math.max(120, 260 * auraCenter.scale);
        const aura = ctx.createRadialGradient(auraCenter.x, auraCenter.y, 10, auraCenter.x, auraCenter.y, auraR);
        aura.addColorStop(0, "rgba(192, 132, 252, " + (0.14 + depthNorm * 0.12 + pulseBoost * 0.18).toFixed(3) + ")");
        aura.addColorStop(0.45, "rgba(56, 189, 248, " + (0.06 + depthNorm * 0.05).toFixed(3) + ")");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);
      }

      // Helper to draw a 3D polyline with optional cutaway clipping
      const drawPolyline = (
        pts: Vec3[],
        strokeStyle: string,
        lineWidth: number,
        allowCutaway: boolean,
        additive = false
      ): void => {
        if (pts.length < 2) return;
        ctx.save();
        if (additive) ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        let drawing = false;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const p3 = pts[i];
          const cut = allowCutaway && isInCutawayWedge(p3.x, p3.z, cam.cutaway);
          const pr = project(p3.x, p3.y, p3.z);
          if (!pr.visible || cut) {
            drawing = false;
            continue;
          }
          if (!drawing) {
            ctx.moveTo(pr.x, pr.y);
            drawing = true;
          } else {
            ctx.lineTo(pr.x, pr.y);
          }
        }
        ctx.stroke();
        ctx.restore();
      };

      const drawGlowOrb = (
        x: number,
        y: number,
        z: number,
        baseRadius: number,
        coreColor: string,
        glowColor: string,
        alpha = 1
      ): ProjectedPoint => {
        const pr = project(x, y, z);
        if (!pr.visible) return pr;
        const r = Math.max(1.8, baseRadius * pr.scale);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha;
        const g = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, r * 3.2);
        g.addColorStop(0, coreColor);
        g.addColorStop(0.32, glowColor);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = coreColor;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return pr;
      };

      // 2. Ambient Cosmic Starfield & Warp Particles
      if (sim.showParticles) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          const swirl = sim.time * st.speed * 0.18 + pulseBoost * 1.1;
          const sx = st.x * Math.cos(swirl) - st.z * Math.sin(swirl);
          const sz = st.x * Math.sin(swirl) + st.z * Math.cos(swirl);
          const sy = st.y + Math.sin(sim.time * 0.7 + st.phase) * 6;
          const pr = project(sx, sy, sz);
          if (!pr.visible) continue;
          const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(sim.time * 2.2 + st.phase));
          const rad = Math.max(0.6, st.size * pr.scale * 1.25);
          ctx.globalAlpha = twinkle * (0.55 + pulseBoost * 0.45);
          ctx.fillStyle = st.hue;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
          ctx.fill();

          if (pulseBoost > 0.12) {
            // Radial warp streak during Breakthrough Pulse
            const pr2 = project(sx * 0.92, sy - 8 * pulseBoost, sz * 0.92);
            if (pr2.visible) {
              ctx.strokeStyle = st.hue;
              ctx.lineWidth = Math.max(0.6, rad * 0.7);
              ctx.beginPath();
              ctx.moveTo(pr.x, pr.y);
              ctx.lineTo(pr2.x, pr2.y);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      // 3. LAYER 1: Physical & Etheric Veil (y = -170)
      if (sim.visibleLayers.physical) {
        const baseY = -170;
        const ethericGlow = 0.42 + (depthNorm < 0.32 ? 0.45 : 0.15);
        // Perspective Cartesian grid
        const gridHalf = 175;
        const step = sim.showLattice ? 35 : 70;
        for (let g = -gridHalf; g <= gridHalf; g += step) {
          drawPolyline(
            [
              { x: -gridHalf, y: baseY, z: g },
              { x: gridHalf, y: baseY, z: g },
            ],
            "rgba(56, 189, 248, " + (0.14 * ethericGlow).toFixed(3) + ")",
            1,
            false
          );
          drawPolyline(
            [
              { x: g, y: baseY, z: -gridHalf },
              { x: g, y: baseY, z: gridHalf },
            ],
            "rgba(56, 189, 248, " + (0.14 * ethericGlow).toFixed(3) + ")",
            1,
            false
          );
        }

        // Luminous concentric Etheric Veil ripple rings
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          const radius = 78 + rIdx * 48 + Math.sin(sim.time * 1.4 - rIdx) * 4;
          const ringPts: Vec3[] = [];
          const segs = 64;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const wave = Math.sin(a * 6 + sim.time * 1.8) * 2.5;
            ringPts.push({
              x: Math.cos(a) * radius,
              y: baseY + 6 + rIdx * 5 + wave,
              z: Math.sin(a) * radius,
            });
          }
          drawPolyline(
            ringPts,
            rIdx === 0
              ? "rgba(56, 189, 248, " + (0.72 * ethericGlow).toFixed(3) + ")"
              : "rgba(125, 211, 252, " + (0.34 * ethericGlow).toFixed(3) + ")",
            rIdx === 0 ? 1.8 : 1.1,
            false,
            true
          );
        }
        drawGlowOrb(0, baseY + 4, 0, 8, "#E0F2FE", "rgba(56, 189, 248, 0.7)", 0.9);
      }

      // 4. LAYER 3: Chrysanthemum & Hyperspace Tunnel (y = -132 to -44)
      if (sim.visibleLayers.chrysanthemum) {
        const activeBoost = depthNorm >= 0.28 && depthNorm <= 0.52 ? 1.35 : 0.95;
        const spin = sim.time * (0.65 + pulseBoost * 2.6);

        // Counter-rotating Chrysanthemum floral mandala rings at y = -124
        const mandalaRings = [
          { y: -128, r: 92, petals: 12, amp: 14, dir: 1, col: "rgba(245, 158, 11, 0.85)" },
          { y: -116, r: 72, petals: 16, amp: 11, dir: -1, col: "rgba(244, 114, 182, 0.8)" },
          { y: -102, r: 54, petals: 24, amp: 7, dir: 1.4, col: "rgba(251, 191, 36, 0.78)" },
        ];
        for (let m = 0; m < mandalaRings.length; m++) {
          const mr = mandalaRings[m];
          const pts: Vec3[] = [];
          const segs = 96;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const petalWave = Math.cos(a * mr.petals + spin * mr.dir) * mr.amp;
            const rad = mr.r + petalWave;
            pts.push({
              x: Math.cos(a) * rad,
              y: mr.y + Math.sin(a * mr.petals * 0.5 + spin) * 3.5,
              z: Math.sin(a) * rad,
            });
          }
          drawPolyline(pts, mr.col, 1.5 * activeBoost, true, true);
        }

        // Flared Hyperspace Tunnel ribs rising from y = -126 to y = -44
        const tunnelRings = 7;
        for (let r = 0; r < tunnelRings; r++) {
          const t = r / (tunnelRings - 1);
          const y = lerp(-124, -44, t);
          const radius = lerp(74, 42, Math.sin(t * Math.PI * 0.75)) + Math.sin(sim.time * 3 - t * 6) * 2.5;
          const pts: Vec3[] = [];
          const segs = 48;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            pts.push({ x: Math.cos(a) * radius, y, z: Math.sin(a) * radius });
          }
          const alpha = (0.35 + 0.45 * t) * Math.min(1.2, activeBoost);
          drawPolyline(pts, "rgba(251, 146, 60, " + alpha.toFixed(3) + ")", 1.2, true, true);
        }

        if (sim.showLattice) {
          const meridians = 12;
          for (let m = 0; m < meridians; m++) {
            const baseA = (m / meridians) * Math.PI * 2 + spin * 0.25;
            const pts: Vec3[] = [];
            for (let s = 0; s <= 16; s++) {
              const t = s / 16;
              const y = lerp(-124, -44, t);
              const radius = lerp(74, 42, Math.sin(t * Math.PI * 0.75));
              const twist = baseA + t * 0.9;
              pts.push({ x: Math.cos(twist) * radius, y, z: Math.sin(twist) * radius });
            }
            drawPolyline(pts, "rgba(244, 114, 182, 0.34)", 1.0, true, true);
          }
        }
      }

      // 5. LAYER 4: The Waiting Room (y = -40 to +14)
      if (sim.visibleLayers.waitingRoom) {
        const yBot = -40;
        const yTop = 12;
        const rRoom = 78;
        const sides = 8;
        const wrHighlight = depthNorm >= 0.46 && depthNorm <= 0.66 ? 1.3 : 0.9;

        const botRing: Vec3[] = [];
        const topRing: Vec3[] = [];
        for (let i = 0; i <= sides; i++) {
          const a = (i / sides) * Math.PI * 2 + Math.PI / 8;
          botRing.push({ x: Math.cos(a) * rRoom, y: yBot, z: Math.sin(a) * rRoom });
          topRing.push({ x: Math.cos(a) * (rRoom * 1.12), y: yTop, z: Math.sin(a) * (rRoom * 1.12) });
        }
        drawPolyline(botRing, "rgba(45, 212, 191, " + (0.85 * wrHighlight).toFixed(3) + ")", 1.9, true, true);
        drawPolyline(topRing, "rgba(94, 234, 212, " + (0.75 * wrHighlight).toFixed(3) + ")", 1.6, true, true);

        // Pillars & diagonal tessellation
        for (let i = 0; i < sides; i++) {
          drawPolyline([botRing[i], topRing[i]], "rgba(45, 212, 191, 0.62)", 1.4, true, true);
          if (sim.showLattice) {
            const next = (i + 1) % sides;
            drawPolyline([botRing[i], topRing[next]], "rgba(250, 204, 21, 0.25)", 0.9, true, true);
            // Floor spoke
            drawPolyline([{ x: 0, y: yBot, z: 0 }, botRing[i]], "rgba(45, 212, 191, 0.28)", 0.9, true);
          }
          // Glowing corner prism node
          const midX = (botRing[i].x + topRing[i].x) * 0.5;
          const midZ = (botRing[i].z + topRing[i].z) * 0.5;
          if (!isInCutawayWedge(midX, midZ, cam.cutaway)) {
            drawGlowOrb(midX, (yBot + yTop) * 0.5, midZ, 3.2, "#CCFBF1", "rgba(45, 212, 191, 0.7)", 0.85);
          }
        }
      }

      // 6. LAYER 5: The Dome — Hyperbolic Cathedral (y = +12 to +140)
      if (sim.visibleLayers.dome) {
        const domeBaseY = 12;
        const domeH = 128;
        const domeR = 134;
        const domeBoost = depthNorm >= 0.62 && depthNorm <= 0.88 ? 1.25 : 0.95;

        // Subtle luminous translucent vault fill ribbons (depth-friendly wireframe + stained-glass arches)
        const latCount = 7;
        for (let l = 0; l < latCount; l++) {
          const frac = l / (latCount - 1);
          const phi = frac * Math.PI * 0.46; // 0 (equator) to near zenith oculus
          const y = domeBaseY + Math.sin(phi) * domeH;
          const rad = Math.cos(phi) * domeR;
          const pts: Vec3[] = [];
          const segs = 72;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            // Subtle hyperbolic scalloping on inner ribs
            const scallop = sim.showLattice ? Math.cos(a * 16) * (2.6 * (1 - frac)) : 0;
            pts.push({
              x: Math.cos(a) * (rad + scallop),
              y,
              z: Math.sin(a) * (rad + scallop),
            });
          }
          const col =
            l === 0
              ? "rgba(251, 191, 36, " + (0.85 * domeBoost).toFixed(3) + ")"
              : l === latCount - 1
              ? "rgba(253, 230, 138, 0.92)"
              : "rgba(192, 132, 252, " + (0.48 * domeBoost).toFixed(3) + ")";
          drawPolyline(pts, col, l === 0 || l === latCount - 1 ? 2.1 : 1.2, true, true);
        }

        // 16 golden-violet cathedral meridian arches
        const archCount = 16;
        for (let m = 0; m < archCount; m++) {
          const a = (m / archCount) * Math.PI * 2;
          const pts: Vec3[] = [];
          const steps = 22;
          for (let s = 0; s <= steps; s++) {
            const frac = s / steps;
            const phi = frac * Math.PI * 0.46;
            const y = domeBaseY + Math.sin(phi) * domeH;
            const rad = Math.cos(phi) * domeR;
            pts.push({ x: Math.cos(a) * rad, y, z: Math.sin(a) * rad });
          }
          const isMajor = m % 2 === 0;
          drawPolyline(
            pts,
            isMajor
              ? "rgba(216, 180, 254, " + (0.68 * domeBoost).toFixed(3) + ")"
              : "rgba(245, 158, 11, " + (0.34 * domeBoost).toFixed(3) + ")",
            isMajor ? 1.55 : 0.95,
            true,
            true
          );
        }

        // Hyperbolic Escher diagonal lattice inside the cathedral
        if (sim.showLattice) {
          for (let m = 0; m < 8; m++) {
            const startA = (m / 8) * Math.PI * 2;
            const ptsA: Vec3[] = [];
            const ptsB: Vec3[] = [];
            for (let s = 0; s <= 18; s++) {
              const frac = s / 18;
              const phi = frac * Math.PI * 0.44;
              const y = domeBaseY + Math.sin(phi) * domeH;
              const rad = Math.cos(phi) * domeR * 0.97;
              ptsA.push({ x: Math.cos(startA + frac * 1.1) * rad, y, z: Math.sin(startA + frac * 1.1) * rad });
              ptsB.push({ x: Math.cos(startA - frac * 1.1) * rad, y, z: Math.sin(startA - frac * 1.1) * rad });
            }
            drawPolyline(ptsA, "rgba(232, 121, 249, 0.24)", 0.85, true, true);
            drawPolyline(ptsB, "rgba(56, 189, 248, 0.22)", 0.85, true, true);
          }
        }

        // Glowing golden cutaway cross-section rim when Cut Open is active!
        if (cam.cutaway > 0.08) {
          const halfW = 0.88 * cam.cutaway;
          const cutEdges = [0.68 - halfW, 0.68 + halfW];
          for (let eIdx = 0; eIdx < cutEdges.length; eIdx++) {
            const ang = cutEdges[eIdx];
            const edgePts: Vec3[] = [];
            for (let s = 0; s <= 24; s++) {
              const frac = s / 24;
              const phi = frac * Math.PI * 0.46;
              edgePts.push({
                x: Math.cos(ang) * Math.cos(phi) * domeR,
                y: domeBaseY + Math.sin(phi) * domeH,
                z: Math.sin(ang) * Math.cos(phi) * domeR,
              });
            }
            drawPolyline(edgePts, "rgba(253, 224, 71, 0.95)", 2.8, false, true);
          }
        }
      }

      // 7. LAYER 6: Entity Zones (Orbiting Polyhedral Orbs)
      if (sim.visibleLayers.entities) {
        const entities = [
          {
            orbitR: 68,
            y: 62,
            speed: 0.45,
            phase: 0.2,
            size: 11,
            core: "#FDF2F8",
            glow: "rgba(244, 114, 182, 0.88)",
            wire: "rgba(251, 191, 36, 0.9)",
          },
          {
            orbitR: 82,
            y: 42,
            speed: -0.58,
            phase: 2.3,
            size: 10,
            core: "#FFF1F2",
            glow: "rgba(251, 113, 133, 0.85)",
            wire: "rgba(192, 132, 252, 0.9)",
          },
          {
            orbitR: 62,
            y: 102,
            speed: 0.34,
            phase: 4.1,
            size: 12,
            core: "#ECFDF5",
            glow: "rgba(52, 211, 153, 0.85)",
            wire: "rgba(103, 232, 249, 0.92)",
          },
          {
            orbitR: 48,
            y: 84,
            speed: -0.4,
            phase: 5.2,
            size: 9,
            core: "#FEF3C7",
            glow: "rgba(251, 191, 36, 0.85)",
            wire: "rgba(244, 114, 182, 0.85)",
          },
        ];

        for (let i = 0; i < entities.length; i++) {
          const en = entities[i];
          const ang = en.phase + sim.time * en.speed;
          const ex = Math.cos(ang) * en.orbitR;
          const ez = Math.sin(ang) * en.orbitR;
          const ey = en.y + Math.sin(sim.time * 1.9 + en.phase) * 5;

          // Subtle orbit trail arc
          const trail: Vec3[] = [];
          for (let t = 0; t <= 16; t++) {
            const ta = ang - t * 0.09 * Math.sign(en.speed);
            trail.push({ x: Math.cos(ta) * en.orbitR, y: ey, z: Math.sin(ta) * en.orbitR });
          }
          drawPolyline(trail, en.glow.replace("0.8", "0.28"), 1.2, false, true);

          // Spinning octahedron cage around entity
          const spinA = sim.time * 2.1 + i;
          const topPt: Vec3 = { x: ex, y: ey + en.size, z: ez };
          const botPt: Vec3 = { x: ex, y: ey - en.size, z: ez };
          const eqPts: Vec3[] = [];
          for (let k = 0; k < 4; k++) {
            const ka = spinA + (k * Math.PI) / 2;
            eqPts.push({
              x: ex + Math.cos(ka) * en.size * 0.85,
              y: ey,
              z: ez + Math.sin(ka) * en.size * 0.85,
            });
          }
          for (let k = 0; k < 4; k++) {
            const next = (k + 1) % 4;
            drawPolyline([topPt, eqPts[k], botPt], en.wire, 1.15, false, true);
            drawPolyline([eqPts[k], eqPts[next]], en.wire, 1.15, false, true);
          }
          drawGlowOrb(ex, ey, ez, 5.2, en.core, en.glow, 0.96);
        }
      }

      // 8. LAYER 7: Astral Planes — Concentric Tilted Orbital Strata (Monroe Focus 10–27)
      if (sim.visibleLayers.astralPlanes) {
        const strata = [
          { r: 175, y: 28, tiltX: 0.14, tiltZ: 0.08, col: "rgba(99, 102, 241, 0.58)", w: 1.4 },
          { r: 212, y: 86, tiltX: -0.18, tiltZ: 0.12, col: "rgba(129, 140, 248, 0.68)", w: 1.7 },
          { r: 244, y: 142, tiltX: 0.11, tiltZ: -0.14, col: "rgba(165, 243, 252, 0.56)", w: 1.4 },
        ];
        for (let s = 0; s < strata.length; s++) {
          const st = strata[s];
          const pts: Vec3[] = [];
          const segs = 96;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const px = Math.cos(a) * st.r;
            const pz = Math.sin(a) * st.r;
            const py = st.y + px * Math.sin(st.tiltZ) + pz * Math.sin(st.tiltX);
            pts.push({ x: px, y: py, z: pz });
          }
          drawPolyline(pts, st.col, st.w, false, true);

          // Orbiting Astral Beacon Node on each stratum
          const bAng = sim.time * (0.28 - s * 0.06) + s * 2.1;
          const bx = Math.cos(bAng) * st.r;
          const bz = Math.sin(bAng) * st.r;
          const by = st.y + bx * Math.sin(st.tiltZ) + bz * Math.sin(st.tiltX);
          drawGlowOrb(bx, by, bz, 4.2, "#EEF2FF", st.col, 0.92);
        }
      }

      // 9. LAYER 2: The Silver Cord (Helical Tether from Physical -170 to Akashic +210)
      if (sim.visibleLayers.silverCord) {
        const cordSteps = 110;
        const strandA: Vec3[] = [];
        const strandB: Vec3[] = [];
        for (let i = 0; i <= cordSteps; i++) {
          const t = i / cordSteps;
          const y = lerp(-170, 208, t);
          const turns = t * Math.PI * 10 - sim.time * 2.2;
          const rad = 5.5 + Math.sin(t * Math.PI) * 4.5;
          strandA.push({ x: Math.cos(turns) * rad, y, z: Math.sin(turns) * rad });
          strandB.push({ x: Math.cos(turns + Math.PI) * rad, y, z: Math.sin(turns + Math.PI) * rad });
        }
        drawPolyline(strandA, "rgba(226, 232, 240, 0.88)", 1.9, false, true);
        drawPolyline(strandB, "rgba(186, 230, 253, 0.62)", 1.35, false, true);

        // Harmonic chakra/plane nodes along the cord
        const nodeHeights = [-166, -112, -38, 12, 85, 145, 202];
        for (let n = 0; n < nodeHeights.length; n++) {
          drawGlowOrb(0, nodeHeights[n], 0, 3.6, "#FFFFFF", "rgba(186, 230, 253, 0.72)", 0.85);
        }

        // Animated Silver Cord Energy Trace Comet!
        if (sim.cordPulse >= 0) {
          const pY = lerp(-170, 210, sim.cordPulse);
          drawGlowOrb(0, pY, 0, 12, "#FFFFFF", "rgba(56, 189, 248, 0.98)", 1);
          // Expanding ring around the cord at pulse height
          const ringR = 16 + Math.sin(sim.cordPulse * Math.PI * 6) * 14 + 14;
          const ringPts: Vec3[] = [];
          for (let i = 0; i <= 40; i++) {
            const a = (i / 40) * Math.PI * 2;
            ringPts.push({ x: Math.cos(a) * ringR, y: pY, z: Math.sin(a) * ringR });
          }
          drawPolyline(ringPts, "rgba(224, 242, 254, 0.95)", 2.2, false, true);
        }
      }

      // 10. LAYER 8: Akashic Crown & The White Void (y = +165 to +225)
      if (sim.visibleLayers.akashicCrown) {
        const crownY = 196;
        const crownGlow = 0.75 + (depthNorm > 0.82 ? 0.25 : 0);

        // Radiant Zenith White-Gold Singularity
        drawGlowOrb(0, crownY, 0, 15 + pulseBoost * 6, "#FFFFFF", "rgba(253, 230, 138, 0.95)", crownGlow);

        // Rotating 6-point Star-Tetrahedron / Metatron Crown Ring
        for (let tri = 0; tri < 2; tri++) {
          const rot = sim.time * (tri === 0 ? 0.45 : -0.45) + (tri * Math.PI) / 3;
          const pts: Vec3[] = [];
          for (let v = 0; v <= 3; v++) {
            const a = rot + (v * Math.PI * 2) / 3;
            pts.push({ x: Math.cos(a) * 58, y: crownY - 12 + tri * 8, z: Math.sin(a) * 58 });
          }
          drawPolyline(pts, "rgba(253, 230, 138, 0.85)", 1.7, false, true);
        }

        // Outer Akashic Halo & Crystalline Spire
        const haloPts: Vec3[] = [];
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          haloPts.push({ x: Math.cos(a) * 76, y: crownY - 4, z: Math.sin(a) * 76 });
        }
        drawPolyline(haloPts, "rgba(254, 243, 199, 0.65)", 1.4, false, true);

        // Spire rays pointing upward to infinity
        for (let r = 0; r < 6; r++) {
          const a = (r / 6) * Math.PI * 2 + sim.time * 0.25;
          drawPolyline(
            [
              { x: Math.cos(a) * 32, y: crownY - 22, z: Math.sin(a) * 32 },
              { x: 0, y: crownY + 38, z: 0 },
            ],
            "rgba(253, 230, 138, 0.55)",
            1.15,
            false,
            true
          );
        }
      }

      // 11. Breakthrough Pulse Expanding 3D Shockwave!
      if (sim.breakthroughPulse >= 0) {
        const bp = sim.breakthroughPulse;
        const shockR = lerp(18, 285, bp);
        const alpha = (1 - bp) * 0.95;
        for (let ring = 0; ring < 3; ring++) {
          const pts: Vec3[] = [];
          const segs = 64;
          const tilt = (ring - 1) * 0.55;
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const x = Math.cos(a) * shockR;
            const z = Math.sin(a) * shockR;
            const y = 45 + x * Math.sin(tilt);
            pts.push({ x, y, z });
          }
          drawPolyline(
            pts,
            ring === 1
              ? "rgba(253, 224, 71, " + alpha.toFixed(3) + ")"
              : "rgba(232, 121, 249, " + (alpha * 0.85).toFixed(3) + ")",
            2.6 * (1 - bp * 0.5),
            false,
            true
          );
        }
      }

      // 12. Interactive 3D Hotspot Landmark Pins & Floating Labels
      const nextPins: ScreenPin[] = [];
      for (let i = 0; i < LORE_ENTRIES.length; i++) {
        const entry = LORE_ENTRIES[i];
        if (!sim.visibleLayers[entry.layerId]) continue;
        const pr = project(entry.pinPos.x, entry.pinPos.y, entry.pinPos.z);
        if (!pr.visible) continue;

        const isSelected = sim.selectedLoreId === entry.id;
        const isHovered = sim.hoveredPinId === entry.id;
        const radius = isSelected ? 7.5 : isHovered ? 6.5 : 4.8;

        nextPins.push({
          id: entry.id,
          x: pr.x,
          y: pr.y,
          z: pr.z,
          radius,
          color: entry.accentColor,
          title: entry.title,
        });

        if (sim.showLabels || isSelected || isHovered) {
          ctx.save();
          // Outer pulsing ring
          const ringR = radius + 4 + (isSelected ? Math.sin(sim.time * 4) * 2.2 : 0);
          ctx.strokeStyle = entry.accentColor;
          ctx.globalAlpha = isSelected || isHovered ? 0.95 : 0.55;
          ctx.lineWidth = isSelected ? 2 : 1.2;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, ringR, 0, Math.PI * 2);
          ctx.stroke();

          // Inner glowing dot
          ctx.fillStyle = "#FFFFFF";
          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, radius * 0.58, 0, Math.PI * 2);
          ctx.fill();

          // Crisp floating label
          ctx.font = (isSelected || isHovered ? "600 11.5px " : "500 10.5px ") + theme.font.family;
          const labelText = entry.title.replace("Entity Zone: ", "");
          const textW = ctx.measureText(labelText).width;
          const lx = pr.x + ringR + 8;
          const ly = pr.y + 3.5;

          ctx.fillStyle = isSelected ? "rgba(15, 18, 42, 0.88)" : "rgba(6, 9, 22, 0.72)";
          ctx.strokeStyle = isSelected ? entry.accentColor : "rgba(255, 255, 255, 0.14)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(lx - 6, ly - 12, textW + 12, 18, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isSelected || isHovered ? "#FFFFFF" : "rgba(226, 232, 240, 0.88)";
          ctx.fillText(labelText, lx, ly);
          ctx.restore();
        }
      }
      screenPinsRef.current = nextPins;

      ctx.restore();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [stars, theme.font.family]);

  // Shared HUD styles (translucent obsidian glass over cosmic 3D viewport)
  const panelBg = "rgba(7, 10, 24, 0.78)";
  const panelBorder = "1px solid rgba(148, 163, 184, 0.22)";
  const textMain = "#F8FAFC";
  const textMuted = "rgba(203, 213, 225, 0.74)";

  const glassStyle: CSSProperties = {
    background: panelBg,
    border: panelBorder,
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    color: textMain,
    borderRadius: 14,
    boxShadow: "0 12px 36px rgba(0, 0, 0, 0.48)",
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        minHeight: 360,
        overflow: "hidden",
        background: "#03040A",
        fontFamily: theme.font.family,
        color: textMain,
        userSelect: "none",
      }}
    >
      {/* Full-Viewport 60fps 3D Cosmic Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          cursor: hoveredPinId ? "pointer" : "grab",
          touchAction: "none",
        }}
      />

      {/* Film Mode Exit Pill */}
      {filmMode && (
        <button
          type="button"
          onClick={() => setFilmMode(false)}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            ...glassStyle,
            padding: "6px 12px",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            letterSpacing: "0.03em",
          }}
        >
          Show Controls
        </button>
      )}

      {/* TOP BAR: Layers toggle + slim single-row camera modes + Info toggle */}
      {!filmMode && (
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            right: 8,
            display: "flex",
            flexWrap: "nowrap",
            alignItems: "center",
            gap: 6,
            pointerEvents: "none",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setLeftOpen((o) => !o);
              if (narrow) setRightOpen(false);
              setPinPill(false);
            }}
            aria-label="Layers"
            style={{
              ...glassStyle,
              pointerEvents: "auto",
              flexShrink: 0,
              borderRadius: 999,
              padding: "6px 11px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              border: leftOpen ? "1px solid rgba(56, 189, 248, 0.7)" : panelBorder,
              background: leftOpen ? "rgba(14, 116, 144, 0.45)" : panelBg,
            }}
          >
            Layers
          </button>

          <div
            style={{
              ...glassStyle,
              pointerEvents: "auto",
              flex: 1,
              minWidth: 0,
              borderRadius: 999,
              padding: 3,
              display: "flex",
              flexWrap: "nowrap",
              alignItems: "center",
              gap: 3,
              overflowX: "auto",
              overflowY: "hidden",
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
            }}
          >
            {!narrow && (
              <span
                style={{
                  flexShrink: 0,
                  padding: "0 8px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  color: "#FDE68A",
                }}
              >
                Astral &amp; DMT Realm
              </span>
            )}
            {(Object.keys(CAMERA_PRESETS) as CameraMode[]).map((mode) => {
              const active = cameraMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => applyCameraMode(mode)}
                  style={{
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                    border: active ? "1px solid rgba(192, 132, 252, 0.7)" : "1px solid transparent",
                    background: active ? "rgba(139, 92, 246, 0.28)" : "transparent",
                    color: active ? "#FFFFFF" : textMuted,
                    borderRadius: 999,
                    padding: "5px 10px",
                    fontSize: 11.5,
                    fontWeight: active ? 600 : 500,
                    cursor: "pointer",
                  }}
                >
                  {CAMERA_PRESETS[mode].label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setRightOpen((o) => !o);
              if (narrow) setLeftOpen(false);
              setPinPill(false);
            }}
            aria-label="Info"
            style={{
              ...glassStyle,
              pointerEvents: "auto",
              flexShrink: 0,
              borderRadius: 999,
              padding: "6px 11px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              border: rightOpen ? "1px solid rgba(192, 132, 252, 0.7)" : panelBorder,
              background: rightOpen ? "rgba(139, 92, 246, 0.4)" : panelBg,
            }}
          >
            Info
          </button>
        </div>
      )}

      {/* LAYERS PANEL: desktop slim sidebar, narrow bottom sheet */}
      {!filmMode && leftOpen && (
        <div
          style={{
            position: "absolute",
            ...(narrow
              ? { left: 8, right: 8, bottom: 50, maxHeight: "38vh" }
              : { top: 50, left: 10, width: 240, maxHeight: "calc(100% - 112px)" }),
            display: "flex",
            flexDirection: "column",
            ...glassStyle,
            overflow: "hidden",
            zIndex: 5,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "7px 10px",
              borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
              gap: 8,
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#E2E8F0" }}>
              Realm Layers
            </span>
            <button
              type="button"
              onClick={() => setLeftOpen(false)}
              aria-label="Close layers"
              style={{
                border: "1px solid rgba(148, 163, 184, 0.3)",
                background: "rgba(30, 41, 59, 0.7)",
                color: "#FFFFFF",
                borderRadius: 999,
                width: 28,
                height: 28,
                fontSize: 18,
                lineHeight: "24px",
                fontWeight: 700,
                cursor: "pointer",
                padding: 0,
              }}
            >
              ×
            </button>
          </div>

          <div style={{ padding: "8px 10px 10px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
            {LAYERS.map((layer) => {
              const on = visibleLayers[layer.id];
              const isActiveLore = selectedLore.layerId === layer.id;
              return (
                <div
                  key={layer.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    padding: "6px 8px",
                    borderRadius: 9,
                    background: isActiveLore ? "rgba(139, 92, 246, 0.2)" : "rgba(15, 23, 42, 0.45)",
                    border: isActiveLore
                      ? "1px solid rgba(192, 132, 252, 0.48)"
                      : "1px solid rgba(148, 163, 184, 0.12)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => selectLayerLore(layer)}
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: "transparent",
                      border: "none",
                      color: on ? textMain : "rgba(148, 163, 184, 0.5)",
                      textAlign: "left",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 999,
                        background: layer.color,
                        opacity: on ? 1 : 0.25,
                        boxShadow: on ? "0 0 8px " + layer.color : "none",
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>{layer.label}</span>
                      <span style={{ fontSize: 10, color: textMuted, fontFamily: theme.font.mono }}>{layer.shortStage}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLayer(layer.id)}
                    style={{
                      border: "1px solid rgba(148, 163, 184, 0.25)",
                      background: on ? "rgba(56, 189, 248, 0.22)" : "rgba(15, 23, 42, 0.6)",
                      color: on ? "#E0F2FE" : textMuted,
                      borderRadius: 6,
                      padding: "3px 7px",
                      fontSize: 10.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {on ? "ON" : "OFF"}
                  </button>
                </div>
              );
            })}

            <div
              style={{
                marginTop: 6,
                paddingTop: 8,
                borderTop: "1px solid rgba(148, 163, 184, 0.16)",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 6,
              }}
            >
              {[
                { label: "Geometry Lattice", value: showLattice, toggle: () => setShowLattice((v) => !v) },
                { label: "Labels", value: showLabels, toggle: () => setShowLabels((v) => !v) },
                { label: "Particles", value: showParticles, toggle: () => setShowParticles((v) => !v) },
                { label: "Auto-Rotate", value: autoRotate, toggle: () => setAutoRotate((v) => !v) },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={opt.toggle}
                  style={{
                    border: opt.value
                      ? "1px solid rgba(251, 191, 36, 0.5)"
                      : "1px solid rgba(148, 163, 184, 0.2)",
                    background: opt.value ? "rgba(251, 191, 36, 0.14)" : "rgba(15, 23, 42, 0.5)",
                    color: opt.value ? "#FEF3C7" : textMuted,
                    borderRadius: 8,
                    padding: "6px 7px",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setFilmMode(true);
                setLeftOpen(false);
                setRightOpen(false);
                setPinPill(false);
              }}
              style={{
                marginTop: 4,
                width: "100%",
                border: "1px solid rgba(244, 114, 182, 0.45)",
                background: "rgba(244, 114, 182, 0.14)",
                color: "#FCE7F3",
                borderRadius: 9,
                padding: "7px 10px",
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Hide UI (Film Mode)
            </button>
          </div>
        </div>
      )}

      {/* INFO / LORE PANEL: desktop slim sidebar, narrow bottom sheet */}
      {!filmMode && rightOpen && (
        <div
          style={{
            position: "absolute",
            ...(narrow
              ? { left: 8, right: 8, bottom: 50, maxHeight: "38vh" }
              : { top: 50, right: 10, width: 300, maxHeight: "calc(100% - 112px)" }),
            display: "flex",
            flexDirection: "column",
            ...glassStyle,
            overflow: "hidden",
            zIndex: 5,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "7px 10px",
              borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
              gap: 8,
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#E2E8F0" }}>
              Cartography &amp; Lore
            </span>
            <button
              type="button"
              onClick={() => setRightOpen(false)}
              aria-label="Close info"
              style={{
                border: "1px solid rgba(148, 163, 184, 0.3)",
                background: "rgba(30, 41, 59, 0.7)",
                color: "#FFFFFF",
                borderRadius: 999,
                width: 28,
                height: 28,
                fontSize: 18,
                lineHeight: "24px",
                fontWeight: 700,
                cursor: "pointer",
                padding: 0,
              }}
            >
              ×
            </button>
          </div>

          <div style={{ padding: "10px 12px 12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 11 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 10.5,
                  fontWeight: 700,
                  fontFamily: theme.font.mono,
                  letterSpacing: "0.06em",
                  color: selectedLore.accentColor,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 999,
                    background: selectedLore.accentColor,
                    boxShadow: "0 0 8px " + selectedLore.accentColor,
                  }}
                />
                {selectedLore.stageBadge}
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.25 }}>{selectedLore.title}</div>
              <div style={{ fontSize: 11, color: textMuted, fontFamily: theme.font.mono }}>
                {selectedLore.altitudeLabel}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button
                type="button"
                onClick={triggerBreakthroughPulse}
                style={{
                  border: "1px solid rgba(251, 191, 36, 0.65)",
                  background: "linear-gradient(135deg, rgba(245, 158, 11, 0.28), rgba(232, 121, 249, 0.28))",
                  color: "#FEF3C7",
                  borderRadius: 10,
                  padding: "9px 10px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "0 0 18px rgba(245, 158, 11, 0.18)",
                }}
              >
                Breakthrough Pulse{pulseCount > 0 ? " ✦" : ""}
              </button>
              <button
                type="button"
                onClick={triggerSilverCordTrace}
                style={{
                  border: "1px solid rgba(125, 211, 252, 0.65)",
                  background: "linear-gradient(135deg, rgba(56, 189, 248, 0.26), rgba(129, 140, 248, 0.26))",
                  color: "#E0F2FE",
                  borderRadius: 10,
                  padding: "9px 10px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "0 0 18px rgba(56, 189, 248, 0.16)",
                }}
              >
                Trace Silver Cord{cordTraceCount > 0 ? " ✦" : ""}
              </button>
            </div>

            <div
              style={{
                padding: "9px 11px",
                borderRadius: 10,
                background: "rgba(15, 23, 42, 0.62)",
                border: "1px solid rgba(148, 163, 184, 0.16)",
              }}
            >
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#94A3B8", marginBottom: 4 }}>
                Geometric Signature
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.45, color: "#E2E8F0" }}>
                {selectedLore.geometricSignature}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#94A3B8", marginBottom: 4 }}>
                Experiential Phenomenology
              </div>
              <div style={{ fontSize: 12.2, lineHeight: 1.52, color: "rgba(226, 232, 240, 0.9)" }}>
                {selectedLore.phenomenology}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#94A3B8", marginBottom: 5 }}>
                Cartography &amp; Research Sources
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {selectedLore.references.map((ref) => (
                  <div
                    key={ref}
                    style={{
                      fontSize: 11.2,
                      lineHeight: 1.4,
                      color: textMuted,
                      paddingLeft: 9,
                      borderLeft: "2px solid " + selectedLore.accentColor,
                    }}
                  >
                    {ref}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ borderTop: "1px solid rgba(148, 163, 184, 0.15)", paddingTop: 9 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#94A3B8", marginBottom: 6 }}>
                Jump to Landmark
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {LORE_ENTRIES.map((item) => {
                  const active = item.id === selectedLore.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedLoreId(item.id);
                        camRef.current.goalTargetY = clamp(item.focusY * 0.45, -75, 105);
                      }}
                      style={{
                        border: active
                          ? "1px solid " + item.accentColor
                          : "1px solid rgba(148, 163, 184, 0.2)",
                        background: active ? "rgba(139, 92, 246, 0.24)" : "rgba(15, 23, 42, 0.55)",
                        color: active ? "#FFFFFF" : textMuted,
                        borderRadius: 999,
                        padding: "3px 9px",
                        fontSize: 10.5,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {item.title.replace("Entity Zone: ", "").replace(" (Monroe Focus 10–27)", "")}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ fontSize: 10, color: "rgba(148, 163, 184, 0.62)", lineHeight: 1.4 }}>
              Note: Experiential cartography &amp; phenomenology map compiled from consciousness research literature for educational and creative exploration.
            </div>
          </div>
        </div>
      )}

      {/* Tiny landmark pill after tapping a 3D pin */}
      {!filmMode && pinPill && !rightOpen && !leftOpen && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 50,
            transform: "translateX(-50%)",
            ...glassStyle,
            borderRadius: 999,
            padding: "4px 6px 4px 12px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            maxWidth: "calc(100% - 24px)",
            zIndex: 4,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 999,
              background: selectedLore.accentColor,
              boxShadow: "0 0 8px " + selectedLore.accentColor,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              minWidth: 0,
            }}
          >
            {selectedLore.title}
          </span>
          <button
            type="button"
            onClick={() => {
              setRightOpen(true);
              setLeftOpen(false);
              setPinPill(false);
            }}
            style={{
              flexShrink: 0,
              border: "1px solid rgba(192, 132, 252, 0.6)",
              background: "rgba(139, 92, 246, 0.3)",
              color: "#FFFFFF",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 11.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => setPinPill(false)}
            aria-label="Dismiss landmark"
            style={{
              flexShrink: 0,
              border: "none",
              background: "transparent",
              color: textMuted,
              fontSize: 16,
              lineHeight: 1,
              cursor: "pointer",
              padding: "0 4px",
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Creator mark — stays visible in Film Mode so screen recordings carry it */}
      <div
        aria-label="RealmAtlas, created by Chelsea Ramirez"
        style={{
          position: "absolute",
          left: 10,
          bottom: filmMode ? 10 : 54,
          pointerEvents: "none",
          zIndex: 6,
          padding: "3px 9px",
          borderRadius: 999,
          background: "rgba(7, 10, 24, 0.55)",
          border: "1px solid rgba(253, 230, 138, 0.28)",
          color: "rgba(253, 230, 138, 0.88)",
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
          textShadow: "0 1px 3px rgba(0, 0, 0, 0.8)",
        }}
      >
        RealmAtlas · Created by Chelsea Ramirez
      </div>

      {/* BOTTOM STATE / CONSCIOUSNESS DEPTH BAR — single compact row */}
      {!filmMode && (
        <div
          style={{
            position: "absolute",
            left: 8,
            right: 8,
            bottom: 8,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              ...glassStyle,
              pointerEvents: "auto",
              width: "100%",
              maxWidth: 880,
              borderRadius: 999,
              padding: "4px 10px",
              display: "flex",
              flexWrap: "nowrap",
              alignItems: "center",
              gap: 8,
            }}
          >
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              style={{
                flexShrink: 0,
                border: "1px solid rgba(192, 132, 252, 0.55)",
                background: isPlaying ? "rgba(139, 92, 246, 0.3)" : "rgba(15, 23, 42, 0.7)",
                color: "#FFFFFF",
                borderRadius: 999,
                padding: "4px 9px",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
              {[0.5, 1, 2].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  style={{
                    border:
                      speed === sp
                        ? "1px solid rgba(251, 191, 36, 0.65)"
                        : "1px solid rgba(148, 163, 184, 0.2)",
                    background: speed === sp ? "rgba(251, 191, 36, 0.18)" : "transparent",
                    color: speed === sp ? "#FEF3C7" : textMuted,
                    borderRadius: 999,
                    padding: "3px 6px",
                    fontSize: 10.5,
                    fontWeight: 600,
                    fontFamily: theme.font.mono,
                    cursor: "pointer",
                  }}
                >
                  {sp}×
                </button>
              ))}
            </div>

            <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  flexShrink: 0,
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: "#FDE68A",
                  whiteSpace: "nowrap",
                  maxWidth: narrow ? 78 : 180,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentStage.label}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={depth}
                onChange={handleDepthChange}
                aria-label="Consciousness Depth"
                style={{
                  flex: 1,
                  minWidth: 0,
                  width: "100%",
                  accentColor: "#C084FC",
                  cursor: "pointer",
                  margin: 0,
                }}
              />
              <span style={{ flexShrink: 0, fontFamily: theme.font.mono, color: "#C4B5FD", fontWeight: 700, fontSize: 11 }}>
                {depth}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
