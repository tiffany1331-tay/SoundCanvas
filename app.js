const canvas = document.getElementById("soundCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const muteBtn = document.getElementById("muteBtn");
const driftBtn = document.getElementById("driftBtn");
const clearBtn = document.getElementById("clearBtn");
const presetSelect = document.getElementById("presetSelect");
const swatchDot = document.getElementById("swatchDot");
const activeTrackLabel = document.getElementById("activeTrackLabel");

// 30 distinct music & wave presets: each pairs a musical set + synth tone + unique wave style & colors
const PRESETS = [
  { id: "midnightSage", title: "01. Midnight Sage", waveName: "Calm Ripples", waveType: "ripples", oscType: "triangle", baseCutoff: 760, notes: [146.83, 164.81, 196.00, 220.00, 246.94, 293.66, 329.63, 440.00], c1: [138, 214, 192], c2: [110, 178, 198] },
  { id: "auroraSilk", title: "02. Aurora Silk", waveName: "Dual Ribbons", waveType: "ribbons", oscType: "sine", baseCutoff: 880, notes: [174.61, 196.00, 220.00, 261.63, 293.66, 349.23, 392.00, 523.25], c1: [98, 228, 196], c2: [168, 134, 238] },
  { id: "coralDusk", title: "03. Coral Dusk", waveName: "Horizon Arcs", waveType: "arcs", oscType: "triangle", baseCutoff: 720, notes: [164.81, 196.00, 220.00, 246.94, 329.63, 392.00, 440.00, 493.88], c1: [244, 146, 118], c2: [236, 108, 154] },
  { id: "lotusMist", title: "04. Lotus Mist", waveName: "Petal Bloom", waveType: "petals", oscType: "sine", baseCutoff: 820, notes: [196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00, 587.33], c1: [162, 178, 244], c2: [214, 162, 236] },
  { id: "celestialGold", title: "05. Celestial Gold", waveName: "Star Web", waveType: "starweb", oscType: "triangle", baseCutoff: 940, notes: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.25], c1: [242, 202, 112], c2: [126, 214, 232] },
  { id: "deepOcean", title: "06. Deep Ocean", waveName: "Long Swell", waveType: "swell", oscType: "sine", baseCutoff: 620, notes: [130.81, 196.00, 261.63, 293.66, 392.00, 440.00, 523.25], c1: [76, 186, 218], c2: [112, 228, 204] },
  { id: "springRain", title: "07. Spring Rain", waveName: "Drop & Halo", waveType: "dropHalo", oscType: "sine", baseCutoff: 920, notes: [246.94, 277.18, 329.63, 369.99, 440.00, 493.88, 554.37, 659.25], c1: [122, 198, 246], c2: [196, 232, 250] },
  { id: "amberCandle", title: "08. Amber Candle", waveName: "Warm Aura", waveType: "aura", oscType: "triangle", baseCutoff: 680, notes: [146.83, 220.00, 293.66, 329.63, 369.99, 440.00, 587.33], c1: [248, 174, 88], c2: [252, 214, 148] },
  { id: "jadeBamboo", title: "09. Jade Bamboo", waveName: "Chime Bars", waveType: "bars", oscType: "triangle", baseCutoff: 840, notes: [196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25], c1: [112, 216, 148], c2: [86, 186, 172] },
  { id: "velvetSilk", title: "10. Velvet Silk", waveName: "Diagonal Wave", waveType: "diagonal", oscType: "sine", baseCutoff: 790, notes: [174.61, 220.00, 261.63, 293.66, 349.23, 440.00, 523.25], c1: [198, 144, 238], c2: [128, 192, 242] },
  { id: "silverMoon", title: "11. Silver Moon", waveName: "Lunar Rings", waveType: "lunar", oscType: "sine", baseCutoff: 740, notes: [130.81, 164.81, 196.00, 246.94, 293.66, 329.63, 392.00], c1: [196, 216, 246], c2: [142, 174, 228] },
  { id: "prismGarden", title: "12. Prism Garden", waveName: "Tri-Color Pulse", waveType: "triPulse", oscType: "triangle", baseCutoff: 900, notes: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], c1: [122, 226, 196], c2: [242, 136, 172], c3: [146, 178, 248] },
  { id: "mossForest", title: "13. Moss Forest", waveName: "Canopy Arcs", waveType: "canopy", oscType: "sine", baseCutoff: 690, notes: [146.83, 174.61, 196.00, 220.00, 261.63, 293.66, 349.23, 440.00], c1: [106, 192, 138], c2: [164, 214, 152] },
  { id: "mistyCloud", title: "14. Misty Cloud", waveName: "Vapor Bands", waveType: "bands", oscType: "sine", baseCutoff: 710, notes: [164.81, 196.00, 246.94, 293.66, 329.63, 392.00, 493.88], c1: [152, 184, 218], c2: [206, 222, 240] },
  { id: "roseSpiral", title: "15. Rose Spiral", waveName: "Soft Spiral", waveType: "spiral", oscType: "triangle", baseCutoff: 830, notes: [220.00, 246.94, 293.66, 329.63, 369.99, 440.00, 493.88, 587.33], c1: [242, 138, 174], c2: [192, 152, 238] },
  { id: "harborBreeze", title: "16. Harbor Breeze", waveName: "Twin Tide", waveType: "twinTide", oscType: "sine", baseCutoff: 750, notes: [130.81, 174.61, 196.00, 261.63, 293.66, 349.23, 392.00], c1: [92, 194, 206], c2: [232, 194, 138] },
  { id: "berryVelvet", title: "17. Berry Velvet", waveName: "Tilted Orbits", waveType: "orbits", oscType: "triangle", baseCutoff: 770, notes: [185.00, 220.00, 246.94, 277.18, 329.63, 369.99, 440.00, 554.37], c1: [216, 124, 178], c2: [156, 134, 232] },
  { id: "aquaDew", title: "18. Aqua Dew", waveName: "Double Ring", waveType: "doubleRing", oscType: "sine", baseCutoff: 910, notes: [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25], c1: [108, 228, 214], c2: [168, 242, 204] },
  { id: "goldenDune", title: "19. Golden Dune", waveName: "Sand Contour", waveType: "contour", oscType: "triangle", baseCutoff: 670, notes: [146.83, 185.00, 220.00, 246.94, 293.66, 369.99, 440.00], c1: [234, 182, 118], c2: [224, 136, 108] },
  { id: "chimeCrystal", title: "20. Chime Crystal", waveName: "Diamond Wave", waveType: "diamond", oscType: "triangle", baseCutoff: 960, notes: [261.63, 329.63, 392.00, 440.00, 523.25, 659.25, 783.99], c1: [238, 204, 118], c2: [128, 212, 188] },
  { id: "skyHorizon", title: "21. Sky Horizon", waveName: "Line & Ripple", waveType: "lineRipple", oscType: "sine", baseCutoff: 800, notes: [174.61, 220.00, 261.63, 329.63, 349.23, 440.00, 523.25], c1: [128, 206, 236], c2: [188, 174, 238] },
  { id: "warmCedar", title: "22. Warm Cedar", waveName: "Split Arcs", waveType: "splitArcs", oscType: "triangle", baseCutoff: 660, notes: [123.47, 185.00, 246.94, 277.18, 369.99, 493.88], c1: [216, 146, 104], c2: [188, 124, 108] },
  { id: "frostGlacier", title: "23. Frost Glacier", waveName: "Ice Crest", waveType: "crest", oscType: "sine", baseCutoff: 950, notes: [220.00, 277.18, 329.63, 392.00, 440.00, 554.37, 659.25], c1: [126, 224, 246], c2: [194, 234, 252] },
  { id: "skyLantern", title: "24. Sky Lantern", waveName: "Rising Glow", waveType: "risingGlow", oscType: "triangle", baseCutoff: 810, notes: [196.00, 246.94, 293.66, 329.63, 392.00, 493.88, 587.33], c1: [248, 162, 102], c2: [248, 208, 122] },
  { id: "zenPendulum", title: "25. Zen Pendulum", waveName: "Slow Swing", waveType: "swing", oscType: "sine", baseCutoff: 730, notes: [146.83, 196.00, 220.00, 293.66, 329.63, 392.00, 440.00], c1: [148, 212, 192], c2: [188, 212, 232] },
  { id: "violetTwilight", title: "26. Violet Twilight", waveName: "Harmonic Fan", waveType: "fan", oscType: "sine", baseCutoff: 780, notes: [164.81, 207.65, 246.94, 277.18, 329.63, 415.30, 493.88], c1: [176, 134, 238], c2: [232, 144, 198] },
  { id: "mintLagoon", title: "27. Mint Lagoon", waveName: "Lagoon Rings", waveType: "lagoon", oscType: "triangle", baseCutoff: 860, notes: [174.61, 220.00, 261.63, 329.63, 392.00, 440.00, 523.25], c1: [98, 224, 184], c2: [108, 194, 228] },
  { id: "peachblossom", title: "28. Peach Blossom", waveName: "Bloom Arcs", waveType: "bloomArcs", oscType: "sine", baseCutoff: 850, notes: [220.00, 261.63, 329.63, 392.00, 440.00, 523.25, 659.25], c1: [248, 168, 152], c2: [244, 196, 156] },
  { id: "indigoDream", title: "29. Indigo Dream", waveName: "Star Ring", waveType: "starRing", oscType: "sine", baseCutoff: 740, notes: [130.81, 196.00, 246.94, 293.66, 329.63, 392.00, 493.88], c1: [132, 158, 244], c2: [212, 184, 248] },
  { id: "sanctuaryBells", title: "30. Sanctuary Bells", waveName: "Echo Mandala", waveType: "mandala", oscType: "triangle", baseCutoff: 890, notes: [196.00, 246.94, 293.66, 369.99, 392.00, 493.88, 587.33, 739.99], c1: [152, 224, 206], c2: [236, 196, 126], c3: [174, 164, 238] }
];

function populatePresets() {
  PRESETS.forEach((preset, index) => {
    const opt = document.createElement("option");
    opt.value = preset.id;
    opt.textContent = `${preset.title} — ${preset.waveName}`;
    if (index === 0) opt.selected = true;
    presetSelect.appendChild(opt);
  });
}

function getCurrentPreset() {
  return PRESETS.find((p) => p.id === presetSelect.value) || PRESETS[0];
}

function syncHudToPreset() {
  const preset = getCurrentPreset();
  const [r, g, b] = preset.c1;
  const colorStr = `rgb(${r}, ${g}, ${b})`;
  swatchDot.style.backgroundColor = colorStr;
  swatchDot.style.boxShadow = `0 0 12px ${colorStr}`;
  activeTrackLabel.textContent = `${preset.title} — ${preset.waveName}`;
}

let audioCtx = null;
let masterGain = null;
let filterNode = null;
let delayNode = null;
let isAudioStarted = false;
let isMuted = false;
let isAutoDrift = false;
let driftTimerId = null;

let activeVoice = null;
let isPointerDown = false;
let lastNoteFreq = null;
let lastSpawnTime = 0;

const elements = [];

function getViewportSize() {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  };
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const { width, height } = getViewportSize();

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initAudio() {
  if (isAudioStarted) {
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();

  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.35, audioCtx.currentTime);

  filterNode = audioCtx.createBiquadFilter();
  filterNode.type = "lowpass";
  filterNode.frequency.setValueAtTime(800, audioCtx.currentTime);
  filterNode.Q.setValueAtTime(1.25, audioCtx.currentTime);

  delayNode = audioCtx.createDelay(1.2);
  delayNode.delayTime.setValueAtTime(0.36, audioCtx.currentTime);

  const feedbackGain = audioCtx.createGain();
  feedbackGain.gain.setValueAtTime(0.3, audioCtx.currentTime);

  const wetGain = audioCtx.createGain();
  wetGain.gain.setValueAtTime(0.26, audioCtx.currentTime);

  filterNode.connect(masterGain);
  filterNode.connect(delayNode);
  delayNode.connect(feedbackGain);
  feedbackGain.connect(delayNode);
  delayNode.connect(wetGain);
  wetGain.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  isAudioStarted = true;
  muteBtn.disabled = false;
  startBtn.textContent = "Audio Active";
  startBtn.disabled = true;
}

function setMuted(muteState) {
  isMuted = muteState;
  muteBtn.textContent = isMuted ? "Unmute" : "Mute";

  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(isMuted ? 0.0001 : 0.35, now, 0.04);
}

function getSoundFromPointer(x, y) {
  const { width, height } = getViewportSize();
  const preset = getCurrentPreset();
  const notes = preset.notes;

  const clampedX = Math.max(0, Math.min(width, x));
  const clampedY = Math.max(0, Math.min(height, y));

  const ratioX = width > 0 ? clampedX / width : 0;
  const noteIndex = Math.min(notes.length - 1, Math.floor(ratioX * notes.length));
  const freq = notes[noteIndex];

  const brightness = 1 - clampedY / Math.max(1, height);
  const cutoff = Math.max(360, preset.baseCutoff - 260) + brightness * 920;

  return { freq, cutoff, brightness, preset };
}

function triggerCalmNote(freq, cutoff, oscType = "triangle", sustainSec = null) {
  if (!isAudioStarted || !audioCtx || isMuted) return;
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;

  if (activeVoice && sustainSec === null) {
    releaseVoice(activeVoice, 0.24);
    activeVoice = null;
  }

  filterNode.frequency.cancelScheduledValues(now);
  filterNode.frequency.setTargetAtTime(cutoff, now, 0.08);

  const voiceGain = audioCtx.createGain();
  voiceGain.gain.setValueAtTime(0.0001, now);
  voiceGain.gain.linearRampToValueAtTime(0.17, now + 0.15);

  const oscMain = audioCtx.createOscillator();
  oscMain.type = oscType;
  oscMain.frequency.setValueAtTime(freq, now);

  const oscSub = audioCtx.createOscillator();
  oscSub.type = "sine";
  oscSub.frequency.setValueAtTime(freq * 0.5, now);

  const subGain = audioCtx.createGain();
  subGain.gain.setValueAtTime(0.34, now);

  oscMain.connect(voiceGain);
  oscSub.connect(subGain);
  subGain.connect(voiceGain);
  voiceGain.connect(filterNode);

  oscMain.start(now);
  oscSub.start(now);

  const voice = { oscMain, oscSub, voiceGain };
  if (sustainSec !== null) {
    setTimeout(() => releaseVoice(voice, 1.1), sustainSec * 1000);
  } else {
    activeVoice = voice;
  }
}

function releaseVoice(voice, releaseSeconds = 1.1) {
  if (!voice || !audioCtx) return;
  const now = audioCtx.currentTime;
  const { oscMain, oscSub, voiceGain } = voice;

  voiceGain.gain.cancelScheduledValues(now);
  voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), now);
  voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + releaseSeconds);

  const stopAt = now + releaseSeconds + 0.05;
  try {
    oscMain.stop(stopAt);
    oscSub.stop(stopAt);
  } catch (_) {}

  setTimeout(() => {
    try {
      oscMain.disconnect();
      oscSub.disconnect();
      voiceGain.disconnect();
    } catch (_) {}
  }, (releaseSeconds + 0.1) * 1000);
}

function rgba(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

function spawnWave(x, y, brightness, preset = getCurrentPreset()) {
  elements.push({
    style: preset.waveType,
    c1: preset.c1,
    c2: preset.c2,
    c3: preset.c3 || preset.c1,
    x,
    y,
    brightness,
    radius: 10,
    maxRadius: 155,
    amp: 14 + brightness * 22,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.62
  });
}

function drawWaveLine(x, y, span, step, amp, freqMult, timeSec, phase, mode) {
  ctx.beginPath();
  for (let dx = -span; dx <= span; dx += step) {
    const t = dx / Math.max(1, span);
    const env = mode === "cos" ? Math.cos(t * Math.PI * 0.5) : Math.max(0, 1 - t * t);
    const wy = y + Math.sin(dx * freqMult + timeSec * 1.8 + phase) * amp * env;
    if (dx === -span) ctx.moveTo(x + dx, wy);
    else ctx.lineTo(x + dx, wy);
  }
}

function drawPresetWave(el, timeSec) {
  const { style, c1, c2, c3, x, y, radius, amp, phase, alpha } = el;

  switch (style) {
    case "ripples": {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.62, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c2, alpha * 0.72);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      break;
    }

    case "ribbons": {
      const span = Math.min(260, radius * 1.9);
      drawWaveLine(x, y, span, 8, amp, 0.04, timeSec, phase, "parabola");
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      drawWaveLine(x, y + 10, span * 0.85, 10, amp * 0.75, 0.032, -timeSec * 0.85, phase, "parabola");
      ctx.strokeStyle = rgba(c2, alpha * 0.8);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    }

    case "arcs": {
      ctx.beginPath();
      ctx.arc(x, y + 24, radius, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y + 32, radius * 0.74, Math.PI * 1.16, Math.PI * 1.84);
      ctx.strokeStyle = rgba(c2, alpha * 0.8);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    }

    case "petals": {
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const r = radius * 0.76 * (1 + 0.2 * Math.cos(a * 7 + timeSec * 1.5));
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.7;
      ctx.stroke();
      break;
    }

    case "starweb": {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + timeSec * 0.4 + phase;
        pts.push({ px: x + Math.cos(a) * radius * 0.68, py: y + Math.sin(a) * radius * 0.68 });
      }
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.px, pt.py) : ctx.lineTo(pt.px, pt.py)));
      ctx.closePath();
      ctx.strokeStyle = rgba(c2, alpha * 0.6);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      pts.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = rgba(c1, alpha);
        ctx.fill();
      });
      break;
    }

    case "swell": {
      drawWaveLine(x, y, Math.min(310, radius * 2.2), 10, amp * 0.9, 0.024, timeSec, phase, "cos");
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.4;
      ctx.stroke();
      break;
    }

    case "dropHalo": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, Math.max(2.5, radius * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = rgba(c2, alpha * 0.85);
      ctx.fill();
      break;
    }

    case "aura": {
      const pulse = 1 + 0.14 * Math.sin(timeSec * 2.2 + phase);
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.56 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.26, 0, Math.PI * 2);
      ctx.fillStyle = rgba(c2, alpha * 0.55);
      ctx.fill();
      break;
    }

    case "bars": {
      [-28, -14, 0, 14, 28].forEach((ox, i) => {
        const h = radius * 0.88 * (0.65 + 0.35 * Math.sin(timeSec * 2.1 + i * 0.9 + phase));
        ctx.beginPath();
        ctx.moveTo(x + ox, y - h * 0.5);
        ctx.lineTo(x + ox, y + h * 0.5);
        ctx.strokeStyle = rgba(i % 2 === 0 ? c1 : c2, alpha);
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.stroke();
      });
      break;
    }

    case "diagonal": {
      const span = Math.min(230, radius * 1.7);
      ctx.beginPath();
      for (let i = -span; i <= span; i += 10) {
        const wave = Math.sin(i * 0.04 + timeSec * 1.7 + phase) * 15;
        const px = x + i * 0.88;
        const py = y + i * 0.36 + wave;
        if (i === -span) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.0;
      ctx.stroke();
      break;
    }

    case "lunar": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha * 0.9);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.48, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c2, alpha * 0.65);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      break;
    }

    case "triPulse": {
      [
        { r: radius * 0.95, col: c1, a: alpha },
        { r: radius * 0.68, col: c2, a: alpha * 0.85 },
        { r: radius * 0.42, col: c3, a: alpha * 0.72 }
      ].forEach((ring) => {
        ctx.beginPath();
        ctx.arc(x, y, ring.r, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(ring.col, ring.a);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      break;
    }

    case "canopy": {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x, y + i * 10, radius * (0.88 - i * 0.18), Math.PI * 1.18, Math.PI * 1.82);
        ctx.strokeStyle = rgba(i % 2 === 0 ? c1 : c2, alpha * (1 - i * 0.18));
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      break;
    }

    case "bands": {
      const span = Math.min(250, radius * 1.8);
      drawWaveLine(x, y - 9, span, 12, 8, 0.03, timeSec * 0.7, phase, "cos");
      ctx.strokeStyle = rgba(c1, alpha * 0.9);
      ctx.lineWidth = 2.4;
      ctx.stroke();

      drawWaveLine(x, y + 9, span * 0.82, 12, 7, 0.035, -timeSec * 0.6, phase, "cos");
      ctx.strokeStyle = rgba(c2, alpha * 0.75);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    }

    case "spiral": {
      ctx.beginPath();
      for (let i = 0; i <= 56; i++) {
        const t = i / 56;
        const a = t * Math.PI * 3 + timeSec * 1.2;
        const r = radius * 0.85 * t;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.7;
      ctx.stroke();
      break;
    }

    case "twinTide": {
      drawWaveLine(x, y, Math.min(280, radius * 2.0), 10, amp * 0.65, 0.022, timeSec * 0.85, phase, "cos");
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.0;
      ctx.stroke();

      drawWaveLine(x, y + 12, Math.min(230, radius * 1.65), 12, amp * 0.45, 0.028, timeSec * 1.1, phase, "cos");
      ctx.strokeStyle = rgba(c2, alpha * 0.78);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }

    case "orbits": {
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.92, radius * 0.56, 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.7;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.68, radius * 0.42, -0.3, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c2, alpha * 0.78);
      ctx.lineWidth = 1.3;
      ctx.stroke();
      break;
    }

    case "doubleRing": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.56, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c2, alpha * 0.6);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      break;
    }

    case "contour": {
      drawWaveLine(x, y, Math.min(290, radius * 2.1), 10, amp * 0.75, 0.018, timeSec * 0.65, phase, "cos");
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.3;
      ctx.stroke();
      break;
    }

    case "diamond": {
      const d = radius * 0.78;
      ctx.beginPath();
      ctx.moveTo(x, y - d);
      ctx.lineTo(x + d, y);
      ctx.lineTo(x, y + d);
      ctx.lineTo(x - d, y);
      ctx.closePath();
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.7;
      ctx.stroke();
      break;
    }

    case "lineRipple": {
      const span = Math.min(265, radius * 1.9);
      ctx.beginPath();
      ctx.moveTo(x - span, y);
      ctx.lineTo(x + span, y);
      ctx.strokeStyle = rgba(c1, alpha * 0.8);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawWaveLine(x, y, span * 0.78, 10, 10, 0.036, timeSec, phase, "parabola");
      ctx.strokeStyle = rgba(c2, alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    }

    case "splitArcs": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.78, Math.PI * 0.14, Math.PI * 0.86);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.56, Math.PI * 1.14, Math.PI * 1.86);
      ctx.strokeStyle = rgba(c2, alpha * 0.8);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    }

    case "crest": {
      drawWaveLine(x, y, Math.min(250, radius * 1.8), 8, amp * 0.7, 0.044, timeSec * 1.1, phase, "parabola");
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.9;
      ctx.stroke();
      break;
    }

    case "risingGlow": {
      const dy = y - radius * 0.38;
      ctx.beginPath();
      ctx.arc(x, dy, radius * 0.48, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, dy, radius * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = rgba(c2, alpha * 0.7);
      ctx.fill();
      break;
    }

    case "swing": {
      const sweep = Math.sin(timeSec * 1.4 + phase) * 0.7;
      ctx.beginPath();
      ctx.arc(x, y - 24, radius * 0.86, Math.PI * 0.5 + sweep - 0.36, Math.PI * 0.5 + sweep + 0.36);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      break;
    }

    case "fan": {
      for (let i = -2; i <= 2; i++) {
        const angle = -Math.PI * 0.5 + i * 0.24 + Math.sin(timeSec + phase) * 0.08;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * radius * 0.85, y + Math.sin(angle) * radius * 0.85);
        ctx.strokeStyle = rgba(Math.abs(i) % 2 === 0 ? c1 : c2, alpha * 0.85);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      break;
    }

    case "lagoon": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.85, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.38, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c2, alpha * 0.75);
      ctx.lineWidth = 1.3;
      ctx.stroke();
      break;
    }

    case "bloomArcs": {
      for (let i = 0; i < 4; i++) {
        const startA = (i / 4) * Math.PI * 2 + timeSec * 0.4;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.72, startA, startA + 0.9);
        ctx.strokeStyle = rgba(i % 2 === 0 ? c1 : c2, alpha * 0.85);
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      break;
    }

    case "starRing": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.76, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c2, alpha * 0.55);
      ctx.lineWidth = 1.1;
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - timeSec * 0.45 + phase;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * radius * 0.76, y + Math.sin(a) * radius * 0.76, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(c1, alpha);
        ctx.fill();
      }
      break;
    }

    case "mandala":
    default: {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const d = radius * 0.58;
      ctx.beginPath();
      ctx.moveTo(x, y - d);
      ctx.lineTo(x + d, y);
      ctx.lineTo(x, y + d);
      ctx.lineTo(x - d, y);
      ctx.closePath();
      ctx.strokeStyle = rgba(c2, alpha * 0.82);
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c3, alpha * 0.75);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      break;
    }
  }
}

function handlePointerDown(event) {
  if (!isAudioStarted) {
    initAudio();
  }

  isPointerDown = true;
  canvas.setPointerCapture(event.pointerId);

  const { freq, cutoff, brightness, preset } = getSoundFromPointer(event.clientX, event.clientY);
  lastNoteFreq = freq;
  triggerCalmNote(freq, cutoff, preset.oscType, null);
  spawnWave(event.clientX, event.clientY, brightness, preset);
  lastSpawnTime = performance.now();
}

function handlePointerMove(event) {
  if (!isPointerDown) return;

  const { freq, cutoff, brightness, preset } = getSoundFromPointer(event.clientX, event.clientY);
  const now = performance.now();

  if (audioCtx && filterNode && !isMuted) {
    filterNode.frequency.setTargetAtTime(cutoff, audioCtx.currentTime, 0.08);
  }

  if (freq !== lastNoteFreq) {
    lastNoteFreq = freq;
    triggerCalmNote(freq, cutoff, preset.oscType, null);
  }

  if (now - lastSpawnTime > 125) {
    spawnWave(event.clientX, event.clientY, brightness, preset);
    lastSpawnTime = now;
  }
}

function handlePointerUp(event) {
  if (!isPointerDown) return;
  isPointerDown = false;
  lastNoteFreq = null;

  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }

  if (activeVoice) {
    releaseVoice(activeVoice, 1.2);
    activeVoice = null;
  }
}

function toggleAutoDrift() {
  if (!isAudioStarted) {
    initAudio();
  }

  isAutoDrift = !isAutoDrift;
  driftBtn.textContent = isAutoDrift ? "Auto Drift: On" : "Auto Drift: Off";
  driftBtn.setAttribute("aria-pressed", String(isAutoDrift));
  driftBtn.classList.toggle("btn-active", isAutoDrift);

  if (driftTimerId) {
    clearInterval(driftTimerId);
    driftTimerId = null;
  }

  if (isAutoDrift) {
    const emitDrift = () => {
      const { width, height } = getViewportSize();
      const x = width * (0.15 + Math.random() * 0.7);
      const y = height * (0.18 + Math.random() * 0.62);
      const { freq, cutoff, brightness, preset } = getSoundFromPointer(x, y);
      triggerCalmNote(freq, cutoff, preset.oscType, 1.4);
      spawnWave(x, y, brightness, preset);
    };
    emitDrift();
    driftTimerId = setInterval(emitDrift, 1900);
  }
}

function renderFrame(nowMs) {
  const { width, height } = getViewportSize();
  const timeSec = (nowMs || 0) * 0.001;
  ctx.clearRect(0, 0, width, height);

  for (let i = elements.length - 1; i >= 0; i--) {
    const el = elements[i];
    el.radius += 1.05;
    el.alpha *= 0.974;

    if (el.alpha <= 0.015 || el.radius >= el.maxRadius) {
      elements.splice(i, 1);
      continue;
    }

    drawPresetWave(el, timeSec);
  }

  requestAnimationFrame(renderFrame);
}

populatePresets();
syncHudToPreset();

presetSelect.addEventListener("change", () => {
  syncHudToPreset();
  if (isAudioStarted && !isMuted) {
    const { width, height } = getViewportSize();
    const { freq, cutoff, brightness, preset } = getSoundFromPointer(width * 0.5, height * 0.5);
    triggerCalmNote(freq, cutoff, preset.oscType, 1.1);
    spawnWave(width * 0.5, height * 0.5, brightness, preset);
  }
});

startBtn.addEventListener("click", initAudio);

muteBtn.addEventListener("click", () => {
  setMuted(!isMuted);
});

driftBtn.addEventListener("click", toggleAutoDrift);

clearBtn.addEventListener("click", () => {
  elements.length = 0;
  const { width, height } = getViewportSize();
  ctx.clearRect(0, 0, width, height);
});

window.addEventListener("resize", resizeCanvas);
canvas.addEventListener("pointerdown", handlePointerDown);
canvas.addEventListener("pointermove", handlePointerMove);
canvas.addEventListener("pointerup", handlePointerUp);
canvas.addEventListener("pointercancel", handlePointerUp);

resizeCanvas();
requestAnimationFrame(renderFrame);
