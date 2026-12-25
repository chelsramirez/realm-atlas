// Structured plain-English descriptions for every landmark and every layer.
// Framing: creative cartography & community research — descriptive, never medical or outcome claims.

export interface ReferenceNote {
  source: string;
  note: string;
}

export interface InfoDetail {
  whatPeopleReport: string;
  motifs: string[];
  references: ReferenceNote[];
  dreamOverlap: string;
  depthZone: string;
}

export const LANDMARK_DETAILS: Record<string, InfoDetail> = {
  "physical-veil": {
    whatPeopleReport:
      "People describe this as the doorway out of ordinary waking awareness: the body goes very still while the mind stays alert. Many mention a low hum or buzzing, gentle vibrations, and a sense that a thin, luminous veil is separating from the room around them.",
    motifs: ["Low hum or buzz", "Bodily stillness", "Vibrations", "Cyan ripples", "Mind awake, body asleep"],
    references: [
      { source: "Monroe Institute — Focus 10", note: "Names this relaxed threshold 'mind awake, body asleep', the starting point of its Focus levels." },
      { source: "Classical astral cartography", note: "Describes an 'etheric double' or subtle boundary just beyond the physical body." },
      { source: "Qualia Research Institute (QRI)", note: "Studies how stable visual patterns begin to loosen and ripple at the edge of waking perception." },
    ],
    dreamOverlap:
      "Closely matches hypnagogia, the drifting imagery just as you fall asleep, and the moment in a lucid dream when you realize you are dreaming but still feel the bed beneath you.",
    depthZone: "Depth 0–30% · Stage I · Baseline threshold",
  },
  "silver-cord": {
    whatPeopleReport:
      "A recurring image across out-of-body accounts: a glowing silver-white thread that seems to connect the subtle body back to the physical one. People say it stretches without limit, pulses gently, and gives a feeling of being safely tethered.",
    motifs: ["Silver-white thread", "Braided helix", "Gentle pulsing", "Tethered safety", "Vertical axis"],
    references: [
      { source: "Robert Monroe — Journeys Out of the Body", note: "Describes noticing a cord-like connection during early out-of-body experiences." },
      { source: "Sylvan Muldoon & classical projection literature", note: "Catalogued cord observations and treated the cord as the link between bodies." },
      { source: "Comparative mysticism", note: "Cord and thread imagery appears in several traditions as a symbol of life connected to its source." },
    ],
    dreamOverlap:
      "In lucid dreams and out-of-body reports, the cord often shows up when the dreamer looks back toward where they feel their body is, acting like a landmark for 'home'.",
    depthZone: "All depths 0–100% · Central axis connecting every layer",
  },
  "chrysanthemum-portal": {
    whatPeopleReport:
      "Terence McKenna's name for a spinning, flower-like membrane of incredibly detailed, tessellated light. People describe watching it unfold in symmetrical petals, then passing through its center into a rushing tunnel of ribbons, lattices, and impossible angles.",
    motifs: ["Floral mandala", "12- & 24-fold symmetry", "Counter-rotation", "Hyperbolic tunnel", "Rushing motion"],
    references: [
      { source: "Terence McKenna", note: "Coined 'chrysanthemum' for the ornate, rotating membrane reported at the onset of visionary states." },
      { source: "Andrés Gómez Emilsson (QRI)", note: "Maps these patterns to wallpaper symmetry groups such as p6m and p4m, and studies the tunnel's curvature." },
      { source: "Andrew Gallimore / DMTx", note: "Extended-state research tracks this as an early transition stage before stable spaces appear." },
    ],
    dreamOverlap:
      "Similar to the spinning spirals and tunnels many people report in hypnagogic imagery, and to dream scenes where you are pulled through a corridor or vortex into a new setting.",
    depthZone: "Depth 30–48% · Stage II · Symmetry portal",
  },
  "waiting-room": {
    whatPeopleReport:
      "A widely reported in-between room just before full immersion. People describe a bright, crisp, architectural space — sometimes playful like a lounge, sometimes clinical or ceremonial — where the scene seems to pause and stabilize.",
    motifs: ["Octagonal chamber", "Iridescent tiles", "Glowing pillars", "Suspended prisms", "Sense of anticipation"],
    references: [
      { source: "DMTx extended-state cartography", note: "Logs a transitional 'vestibule' phase between the tunnel and the main breakthrough space." },
      { source: "Community phenomenology archives", note: "Collect many independent reports using the names 'Waiting Room' or 'Loading Chamber'." },
      { source: "Qualia Research Institute (QRI)", note: "Describes a shift from flat wallpaper patterns into structured 3D rooms." },
    ],
    dreamOverlap:
      "Resembles dream settings like lobbies, stations, and hallways — classic 'in-between' places — and the calm pause some lucid dreamers describe before a scene fully forms.",
    depthZone: "Depth 48–64% · Stage III · Geometric vestibule",
  },
  "hyperbolic-dome": {
    whatPeopleReport:
      "Often described as the grand central landmark: a vast, vaulted dome or cathedral that feels impossibly spacious. Every arch and surface seems covered in self-similar filigree, glowing color, and living geometry.",
    motifs: ["Hyperbolic geometry", "Golden ribs", "Stained-glass light", "Self-similar filigree", "Open zenith oculus"],
    references: [
      { source: "Andrés Gómez Emilsson (QRI) — 'The Hyperbolic Geometry of DMT Experiences'", note: "Proposes that the brain's visual system can render negatively curved, hyperbolic space, explaining the 'impossibly large' interiors." },
      { source: "Andrew Gallimore — Alien Information Theory", note: "Frames breakthrough spaces as structured information environments with consistent architecture." },
      { source: "Shulgin & Strassman phenomenology transcripts", note: "Record many independent descriptions of domes, temples, and cathedral-like spaces." },
    ],
    dreamOverlap:
      "Echoes lucid-dream architecture — huge temples, domes, and halls that feel bigger inside than outside — and the vivid, saturated color typical of deep lucid dreams.",
    depthZone: "Depth 64–84% · Stage IV · Breakthrough architecture",
  },
  "machine-elves": {
    whatPeopleReport:
      "Hyper-energetic, playful beings that look like jeweled, self-transforming shapes. People say they seem to sing or chatter in a visual language and fold impossible objects into existence, inviting the observer to watch closely.",
    motifs: ["Self-transforming polyhedra", "Jeweled octahedra", "Fractal shells", "Playful energy", "Visual song"],
    references: [
      { source: "Terence McKenna", note: "Popularized the phrase 'self-transforming machine elves' for these recurring figures." },
      { source: "Johns Hopkins survey (Davis et al., 2020)", note: "Surveyed thousands of entity encounters and grouped recurring types and behaviors." },
      { source: "Andrew Gallimore / DMTx", note: "Long-duration sessions map where recurring archetypes tend to appear." },
    ],
    dreamOverlap:
      "Comparable to dream characters that feel independent and surprising, and to playful figures in lucid dreams that seem to know more than the dreamer.",
    depthZone: "Depth 64–88% · Stage IV · Inner dome orbit",
  },
  "jesters-zone": {
    whatPeopleReport:
      "One of the most cited archetypes in community reports: theatrical, mischievous trickster figures near the edge of the dome. They are often described as funny, surprising, and good at breaking up seriousness.",
    motifs: ["Checkerboard diamonds", "Spinning bipyramids", "Carnival colors", "Phase inversion", "Trickster humor"],
    references: [
      { source: "Community cartography archives", note: "Cluster many reports of jester and carnival imagery at the dome threshold." },
      { source: "Carl Jung & comparative mythology", note: "The trickster is a classic threshold-guardian figure found across world folklore." },
      { source: "Qualia Research Institute (QRI)", note: "Studies high-contrast checkerboard patterns and fast symmetry flips in visual experience." },
    ],
    dreamOverlap:
      "Like the odd, funny, or shape-shifting characters in dreams that test whether you notice something is strange — often a cue that sparks lucidity.",
    depthZone: "Depth 58–82% · Stage IV · Lower dome rim",
  },
  "guides-zone": {
    whatPeopleReport:
      "Calm, observant presences reported in deep breakthrough accounts and higher astral exploration. People often perceive them as engineers, archivists, or gentle mentors who show how the surrounding landscape responds to intention.",
    motifs: ["Emerald-cyan prisms", "Golden gyroscopes", "Calm presence", "Teaching gestures", "Intention shaping space"],
    references: [
      { source: "Johns Hopkins entity encounter research", note: "Finds benevolent guide figures among the most commonly reported encounter types." },
      { source: "Robert Monroe", note: "Described helpful non-physical presences and a 'reception' area in higher Focus levels." },
      { source: "DMTx cartography initiative", note: "Notes structural consistency in the architectural zones where guides are reported." },
    ],
    dreamOverlap:
      "Similar to wise or helpful dream figures, and to guides some lucid dreamers and out-of-body explorers say they meet in calm, bright settings.",
    depthZone: "Depth 72–92% · Stage V · Upper dome sanctuary",
  },
  "astral-strata": {
    whatPeopleReport:
      "Maps from the Monroe Institute and classical astral traditions describe layered bands of non-physical space. Reports range from expanded awareness, to a timeless floating state, to bright reception areas where explorers say they meet others.",
    motifs: ["Concentric orbital rings", "Timeless floating", "Expanded awareness", "Reception areas", "Layered bands"],
    references: [
      { source: "Robert Monroe / Monroe Institute — Focus 10–27", note: "A numbered map of states: Focus 12 expanded awareness, Focus 15 'no-time', Focus 21 bridge, Focus 27 reception center." },
      { source: "Theosophical & Hermetic traditions", note: "Classical astral cartography divides the astral into lower, middle, and higher planes." },
      { source: "Thomas Campbell — My Big TOE", note: "Models consciousness as a wider information space with navigable regions." },
    ],
    dreamOverlap:
      "Strongly tied to out-of-body experiences and flying or floating lucid dreams, where dreamers describe moving between distinct 'levels' of a dream world.",
    depthZone: "Depth 70–96% · Orbital strata · Focus 10–27",
  },
  "akashic-crown": {
    whatPeopleReport:
      "The highest mapped region, where dense geometric detail is said to dissolve into pure light, stillness, and timelessness. People describe a feeling of vast memory or knowing, and name it the Akashic Library, Clear Light, or the White Void.",
    motifs: ["White-gold light", "Star tetrahedron", "Golden archival ribbons", "Timeless stillness", "Unity"],
    references: [
      { source: "Classical esoteric cartography", note: "The Akashic Records describe a symbolic archive of all memory and pattern." },
      { source: "Qualia Research Institute (QRI)", note: "Describes high-harmony 'white light' states where patterns saturate into brightness." },
      { source: "Monroe Institute — beyond Focus 27", note: "Explorers report moving past the mapped Focus levels into source-like states." },
    ],
    dreamOverlap:
      "Resembles dreams of radiant light, libraries, or infinite white space, and the peaceful, expansive feeling some people recall from the deepest dreamless-yet-aware sleep.",
    depthZone: "Depth 88–100% · Zenith · Causal crown",
  },
};

export const LAYER_DETAILS: Record<string, InfoDetail> = {
  physical: {
    whatPeopleReport:
      "The base layer of the map: ordinary waking life fading into the first altered threshold. People describe relaxation, stillness, a hum or vibration, and a subtle sense of separation from the physical senses.",
    motifs: ["Cyan grid", "Standing waves", "Vibrations", "Stillness", "First veil"],
    references: [
      { source: "Monroe Institute — Focus 10", note: "Defines the relaxed 'mind awake, body asleep' state that begins its Focus scale." },
      { source: "Classical astral cartography", note: "Places the etheric layer directly beside the physical body." },
    ],
    dreamOverlap: "The zone of sleep onset and hypnagogia, where dream imagery first begins to form.",
    depthZone: "Depth 0–30% · Stage 0–I",
  },
  silverCord: {
    whatPeopleReport:
      "The vertical axis running through every layer. In out-of-body literature it is described as a luminous cord linking subtle awareness to the physical body, stretching across all depths.",
    motifs: ["Silver-white light", "Braided helix", "Pulsing nodes", "Tether"],
    references: [
      { source: "Robert Monroe — Journeys Out of the Body", note: "Early first-person descriptions of a cord-like connection." },
      { source: "Sylvan Muldoon", note: "Systematically described the cord in classical projection literature." },
    ],
    dreamOverlap: "A 'way home' marker in lucid dreams and out-of-body reports.",
    depthZone: "All depths 0–100% · Axis",
  },
  chrysanthemum: {
    whatPeopleReport:
      "A transition layer of spinning floral symmetry that opens into a tunnel. People describe accelerating motion, vivid color, and patterns folding into one another.",
    motifs: ["Floral mandala", "Wallpaper symmetry", "Hyperbolic funnel", "Acceleration"],
    references: [
      { source: "Terence McKenna", note: "Named the chrysanthemum membrane." },
      { source: "Qualia Research Institute (QRI)", note: "Connects these visuals to symmetry groups and tunnel curvature." },
      { source: "Andrew Gallimore / DMTx", note: "Maps this as an early transition stage." },
    ],
    dreamOverlap: "Spinning spirals and tunnels common in hypnagogia and dream scene changes.",
    depthZone: "Depth 30–48% · Stage II",
  },
  waitingRoom: {
    whatPeopleReport:
      "A transitional antechamber where awareness seems to pause and stabilize before entering larger spaces. Reports describe bright rooms, tiles, and a feeling of anticipation.",
    motifs: ["Octagonal room", "Iridescent tiles", "Pillars", "Anticipation"],
    references: [
      { source: "DMTx extended-state cartography", note: "Records a vestibule phase before breakthrough." },
      { source: "Community phenomenology archives", note: "Many independent 'Waiting Room' reports." },
    ],
    dreamOverlap: "Lobbies, stations, and hallways — in-between places common in dreams.",
    depthZone: "Depth 48–64% · Stage III",
  },
  dome: {
    whatPeopleReport:
      "The central breakthrough architecture: a vast hyperbolic dome or cathedral filled with intricate, self-similar detail and luminous color.",
    motifs: ["Hyperbolic geometry", "Golden ribs", "Stained glass", "Vastness"],
    references: [
      { source: "Andrés Gómez Emilsson (QRI)", note: "Explains 'impossibly spacious' interiors through hyperbolic geometry." },
      { source: "Andrew Gallimore — Alien Information Theory", note: "Describes structured breakthrough spaces." },
    ],
    dreamOverlap: "Huge temples and halls in vivid lucid dreams.",
    depthZone: "Depth 64–84% · Stage IV",
  },
  entities: {
    whatPeopleReport:
      "Zones within and around the dome where people report encountering autonomous figures: playful machine elves, trickster jesters, and calm geometric guides.",
    motifs: ["Jeweled polyhedra", "Checkerboard jesters", "Emerald guides", "Communication"],
    references: [
      { source: "Terence McKenna", note: "Described self-transforming machine elves." },
      { source: "Johns Hopkins survey (Davis et al., 2020)", note: "Grouped entity encounter types from thousands of reports." },
      { source: "Carl Jung", note: "The trickster as a cross-cultural archetype." },
    ],
    dreamOverlap: "Independent dream characters and guides met in lucid dreams.",
    depthZone: "Depth 58–92% · Stage IV–V",
  },
  astralPlanes: {
    whatPeopleReport:
      "Layered orbital bands of non-physical space described by the Monroe Institute and classical astral traditions, from expanded awareness to timeless floating and reception areas.",
    motifs: ["Orbital rings", "No-time state", "Expanded awareness", "Reception center"],
    references: [
      { source: "Monroe Institute — Focus 10–27", note: "A numbered map of astral-style states." },
      { source: "Theosophical & Hermetic traditions", note: "Lower, middle, and higher astral planes." },
    ],
    dreamOverlap: "Out-of-body experiences and flying lucid dreams.",
    depthZone: "Depth 70–96% · Focus 10–27",
  },
  akashicCrown: {
    whatPeopleReport:
      "The zenith of the map, where detail dissolves into pure light and stillness. Described as the Akashic Library, Clear Light, or White Void.",
    motifs: ["White-gold light", "Star tetrahedron", "Stillness", "Unity"],
    references: [
      { source: "Classical esoteric cartography", note: "The Akashic Records as a symbolic archive." },
      { source: "Monroe Institute — beyond Focus 27", note: "Reports of source-like states past the mapped levels." },
    ],
    dreamOverlap: "Dreams of radiant light, libraries, or infinite calm space.",
    depthZone: "Depth 88–100% · Zenith",
  },
};
