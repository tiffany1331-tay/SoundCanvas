const canvas = document.getElementById("soundCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const muteBtn = document.getElementById("muteBtn");
const driftBtn = document.getElementById("driftBtn");
const clearBtn = document.getElementById("clearBtn");
const presetSelect = document.getElementById("presetSelect");
const swatchDot = document.getElementById("swatchDot");
const activeTrackLabel = document.getElementById("activeTrackLabel");

const PRESETS = [
  {
    id: "midnightSage",
    title: "01. Midnight Sage",
    waveName: "Calm Ripples",
    waveType: "ripples",
    oscType: "triangle",
    baseCutoff: 760,
    notes: [146.83, 164.81, 196.00, 220.00, 246.94, 293.66, 329.63, 440.00],
    c1: [138, 214, 192],
    c2: [110, 178, 198]
  },
  {
    id: "auroraSilk",
    title: "02. Aurora Silk",
    waveName: "Dual Ribbons",
    waveType: "ribbons",
    oscType: "sine",
    baseCutoff: 880,
    notes: [174.61, 196.00, 220.00, 261.63, 293.66, 349.23, 392.00, 523.25],
    c1: [98, 228, 196],
    c2: [168, 134, 238]
  },
  {
    id: "coralDusk",
    title: "03. Coral Dusk",
    waveName: "Horizon Arcs",
    waveType: "arcs",
    oscType: "triangle",
    baseCutoff: 720,
    notes: [164.81, 185.00, 196.00, 220.00, 246.94, 277.18, 329.63, 392.00],
    c1: [244, 146, 118],
    c2: [236, 108, 154]
  },
  {
    id: "lotusMist",
    title: "04. Lotus Mist",
    waveName: "Petal Bloom",
    waveType: "petals",
    oscType: "sine",
    baseCutoff: 820,
    notes: [196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00, 587.33],
    c1: [162, 178, 244],
    c2: [214, 162, 236]
  },
  {
    id: "celestialGold",
    title: "05. Celestial Gold",
    waveName: "Star Web",
    waveType: "starweb",
    oscType: "triangle",
    baseCutoff: 930,
    notes: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.25],
    c1: [242, 202, 112],
    c2: [126, 214, 232]
  },
  {
    id: "deepOcean",
    title: "06. Deep Ocean",
    waveName: "Long Swell",
    waveType: "swell",
    oscType: "sine",
    baseCutoff: 640,
    notes: [130.81, 196.00, 261.63, 293.66, 392.00, 440.00, 523.25],
    c1: [76, 186, 218],
    c2: [112, 228, 204]
  },
  {
    id: "springRain",
    title: "07. Spring Rain",
    waveName: "Drop & Halo",
    waveType: "dropHalo",
    oscType: "sine",
    baseCutoff: 910,
    notes: [246.94, 277.18, 369.99, 493.88, 554.37, 739.99],
    c1: [122, 198, 246],
    c2: [196, 232, 250]
  },
  {
    id: "amberCandle",
    title: "08. Amber Candle",
    waveName: "Warm Aura",
    waveType: "aura",
    oscType: "triangle",
    baseCutoff: 680,
    notes: [146.83, 220.00, 293.66, 329.63, 369.99, 440.00, 587.33],
    c1: [248, 174, 88],
    c2: [252, 214, 148]
  },
  {
    id: "jadeBamboo",
    title: "09. Jade Bamboo",
    waveName: "Chime Bars",
    waveType: "bars",
    oscType: "triangle",
    baseCutoff: 840,
    notes: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25],
    c1: [112, 216, 148],
    c2: [86, 186, 172]
  },
  {
    id: "velvetSilk",
    title: "10. Velvet Silk",
    waveName: "Diagonal Wave",
    waveType: "diagonal",
    oscType: "sine",
    baseCutoff: 790,
    notes: [174.61, 220.00, 261.63, 293.66, 349.23, 440.00, 523.25],
    c1: [198, 144, 238],
    c2: [128, 192, 242]
  }
];

let audioCtx = null;
let masterGain = null;
let filterNode = null;
let isAudioStarted = false;
let isMuted = false;
let isAutoDrift = false;
let driftTimerId = null;

let activeVoice = null;
let isPointerDown = false;
let lastNoteFreq = null;
let lastSpawnTime = 0;
const elements = [];

function getSize() {
  return { width: window.innerWidth, height: window.innerHeight };
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const { width, height } = getSize();
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function populatePresets() {
  if (!presetSelect) return;
  presetSelect.innerHTML = "";
  PRESETS.forEach((p, idx) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.title} — ${p.waveName}`;
    if (idx === 0) opt.selected = true;
    presetSelect.appendChild(opt);
  });
}

function getCurrentPreset() {
  const match = presetSelect ? PRESETS.find((p) => p.id === presetSelect.value) : null;
  return match || PRESETS[0];
}

function syncHud() {
  const p = getCurrentPreset();
  const color = `rgb(${p.c1[0]}, ${p.c1[1]}, ${p.c1[2]})`;
  if (swatchDot) {
    swatchDot.style.backgroundColor = color;
    swatchDot.style.boxShadow = `0 0 12px ${color}`;
  }
  if (activeTrackLabel) {
    activeTrackLabel.textContent = `${p.title} — ${p.waveName}`;
  }
}

function initAudio() {
  if (isAudioStarted) {
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  audioCtx = new AudioCtx();
  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.35, audioCtx.currentTime);

  filterNode = audioCtx.createBiquadFilter();
  filterNode.type = "lowpass";
  filterNode.frequency.setValueAtTime(800, audioCtx.currentTime);

  const delay = audioCtx.createDelay(1.0);
  delay.delayTime.setValueAtTime(0.34, audioCtx.currentTime);

  const feedback = audioCtx.createGain();
  feedback.gain.setValueAtTime(0.26, audioCtx.currentTime);

  const wet = audioCtx.createGain();
  wet.gain.setValueAtTime(0.24, audioCtx.currentTime);

  filterNode.connect(masterGain);
  filterNode.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  isAudioStarted = true;
  if (muteBtn) muteBtn.disabled = false;
  if (startBtn) {
    startBtn.textContent = "Audio Active";
    startBtn.disabled = true;
  }
}

function setMuted(muted) {
  isMuted = muted;
  if (muteBtn) muteBtn.textContent = isMuted ? "Unmute" : "Mute";
  if (!audioCtx || !masterGain) return;
  masterGain.gain.setTargetAtTime(isMuted ? 0.0001 : 0.35, audioCtx.currentTime, 0.04);
}

function releaseVoice(voice, sec = 1.1) {
  if (!voice || !audioCtx) return;
  const now = audioCtx.currentTime;
  voice.gain.gain.cancelScheduledValues(now);
  voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now);
  voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + sec);
  try {
    voice.oscMain.stop(now + sec + 0.05);
    voice.oscSub.stop(now + sec + 0.05);
  } catch (_) {}
}

function playNote(freq, cutoff, oscType, sustainSec = null) {
  if (!isAudioStarted || !audioCtx || isMuted) return;
  if (audioCtx.state === "suspended") audioCtx.resume();

  const now = audioCtx.currentTime;
  if (activeVoice && sustainSec === null) {
    releaseVoice(activeVoice, 0.24);
    activeVoice = null;
  }

  filterNode.frequency.setTargetAtTime(cutoff, now, 0.08);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.15);

  const oscMain = audioCtx.createOscillator();
  oscMain.type = oscType;
  oscMain.frequency.setValueAtTime(freq, now);

  const oscSub = audioCtx.createOscillator();
  oscSub.type = "sine";
  oscSub.frequency.setValueAtTime(freq * 0.5, now);

  const subGain = audioCtx.createGain();
  subGain.gain.setValueAtTime(0.32, now);

  oscMain.connect(gain);
  oscSub.connect(subGain);
  subGain.connect(gain);
  gain.connect(filterNode);

  oscMain.start(now);
  oscSub.start(now);

  const voice = { oscMain, oscSub, gain };
  if (sustainSec !== null) {
    setTimeout(() => releaseVoice(voice, 1.1), sustainSec * 1000);
  } else {
    activeVoice = voice;
  }
}

function mapPoint(x, y) {
  const { width, height } = getSize();
  const preset = getCurrentPreset();
  const rx = Math.max(0, Math.min(1, x / Math.max(1, width)));
  const ry = Math.max(0, Math.min(1, 1 - y / Math.max(1, height)));
  const idx = Math.min(preset.notes.length - 1, Math.floor(rx * preset.notes.length));
  return {
    freq: preset.notes[idx],
    cutoff: Math.max(380, preset.baseCutoff - 220) + ry * 860,
    brightness: ry,
    preset
  };
}

function rgba(c, a) {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

function spawnWave(x, y, brightness, preset = getCurrentPreset()) {
  elements.push({
    style: preset.waveType,
    c1: preset.c1,
    c2: preset.c2,
    x,
    y,
    r: 10,
    maxR: 155,
    amp: 14 + brightness * 20,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.64
  });
}

function drawWave(el, t) {
  const { style, c1, c2, x, y, r, amp, phase, alpha } = el;
  ctx.lineWidth = 1.9;

  switch (style) {
    case "ripples": {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c2, alpha * 0.75);
      ctx.stroke();
      break;
    }

    case "ribbons": {
      const span = Math.min(260, r * 1.9);
      ctx.beginPath();
      for (let dx = -span; dx <= span; dx += 10) {
        const env = Math.max(0, 1 - (dx / span) * (dx / span));
        const wy = y + Math.sin(dx * 0.038 + t * 1.8 + phase) * amp * env;
        if (dx === -span) ctx.moveTo(x + dx, wy);
        else ctx.lineTo(x + dx, wy);
      }
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();

      ctx.beginPath();
      for (let dx = -span * 0.85; dx <= span * 0.85; dx += 10) {
        const env = Math.max(0, 1 - (dx / (span * 0.85)) * (dx / (span * 0.85)));
        const wy = y + 9 + Math.cos(dx * 0.032 - t * 1.5 + phase) * amp * 0.7 * env;
        if (dx === -span * 0.85) ctx.moveTo(x + dx, wy);
        else ctx.lineTo(x + dx, wy);
      }
      ctx.strokeStyle = rgba(c2, alpha * 0.78);
      ctx.stroke();
      break;
    }

    case "arcs": {
      ctx.beginPath();
      ctx.arc(x, y + 20, r * 0.88, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y + 28, r * 0.65, Math.PI * 1.18, Math.PI * 1.82);
      ctx.strokeStyle = rgba(c2, alpha * 0.78);
      ctx.stroke();
      break;
    }

    case "petals": {
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const a = (i / 70) * Math.PI * 2;
        const mod = 1 + 0.2 * Math.cos(a * 7 + t * 1.5);
        const rad = r * 0.74 * mod;
        const px = x + Math.cos(a) * rad;
        const py = y + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();
      break;
    }

    case "starweb": {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 0.4 + phase;
        pts.push({ px: x + Math.cos(a) * r * 0.68, py: y + Math.sin(a) * r * 0.68 });
      }
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.px, pt.py) : ctx.lineTo(pt.px, pt.py)));
      ctx.closePath();
      ctx.strokeStyle = rgba(c2, alpha * 0.6);
      ctx.stroke();

      pts.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(c1, alpha);
        ctx.fill();
      });
      break;
    }

    case "swell": {
      const span = Math.min(310, r * 2.2);
      ctx.beginPath();
      for (let dx = -span; dx <= span; dx += 10) {
        const env = Math.cos((dx / span) * Math.PI * 0.5);
        const wy = y + Math.sin(dx * 0.024 + t * 1.6 + phase) * amp * 0.9 * env;
        if (dx === -span) ctx.moveTo(x + dx, wy);
        else ctx.lineTo(x + dx, wy);
      }
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();
      break;
    }

    case "dropHalo": {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, Math.max(2.5, r * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = rgba(c2, alpha * 0.85);
      ctx.fill();
      break;
    }

    case "aura": {
      const pulse = 1 + 0.14 * Math.sin(t * 2.2 + phase);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.56 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = rgba(c2, alpha * 0.55);
      ctx.fill();
      break;
    }

    case "bars": {
      [-28, -14, 0, 14, 28].forEach((ox, i) => {
        const h = r * 0.88 * (0.65 + 0.35 * Math.sin(t * 2.1 + i * 0.9 + phase));
        ctx.beginPath();
        ctx.moveTo(x + ox, y - h * 0.5);
        ctx.lineTo(x + ox, y + h * 0.5);
        ctx.strokeStyle = rgba(i % 2 === 0 ? c1 : c2, alpha);
        ctx.lineCap = "round";
        ctx.stroke();
      });
      break;
    }

    case "diagonal":
    default: {
      const span = Math.min(230, r * 1.7);
      ctx.beginPath();
      for (let i = -span; i <= span; i += 10) {
        const wave = Math.sin(i * 0.04 + t * 1.7 + phase) * 15;
        const px = x + i * 0.88;
        const py = y + i * 0.36 + wave;
        if (i === -span) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rgba(c1, alpha);
      ctx.stroke();
      break;
    }
  }
}

function render(nowMs) {
  const { width, height } = getSize();
  const t = (nowMs || 0) * 0.001;
  ctx.clearRect(0, 0, width, height);

  for (let i = elements.length - 1; i >= 0; i--) {
    const el = elements[i];
    el.r += 1.05;
    el.alpha *= 0.974;
    if (el.alpha <= 0.015 || el.r >= el.maxR) {
      elements.splice(i, 1);
      continue;
    }
    drawWave(el, t);
  }
  requestAnimationFrame(render);
}

populatePresets();
syncHud();
resizeCanvas();
requestAnimationFrame(render);

window.addEventListener("resize", resizeCanvas);
if (presetSelect) presetSelect.addEventListener("change", syncHud);
if (startBtn) startBtn.addEventListener("click", initAudio);
if (muteBtn) muteBtn.addEventListener("click", () => setMuted(!isMuted));

if (driftBtn) {
  driftBtn.addEventListener("click", () => {
    if (!isAudioStarted) initAudio();
    isAutoDrift = !isAutoDrift;
    driftBtn.textContent = isAutoDrift ? "Auto Drift: On" : "Auto Drift: Off";
    driftBtn.classList.toggle("btn-active", isAutoDrift);

    if (driftTimerId) {
      clearInterval(driftTimerId);
      driftTimerId = null;
    }
    if (isAutoDrift) {
      const emit = () => {
        const { width, height } = getSize();
        const x = width * (0.15 + Math.random() * 0.7);
        const y = height * (0.18 + Math.random() * 0.62);
        const m = mapPoint(x, y);
        playNote(m.freq, m.cutoff, m.preset.oscType, 1.3);
        spawnWave(x, y, m.brightness, m.preset);
      };
      emit();
      driftTimerId = setInterval(emit, 1800);
    }
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    elements.length = 0;
    const { width, height } = getSize();
    ctx.clearRect(0, 0, width, height);
  });
}

canvas.addEventListener("pointerdown", (e) => {
  if (!isAudioStarted) initAudio();
  isPointerDown = true;
  canvas.setPointerCapture(e.pointerId);
  const m = mapPoint(e.clientX, e.clientY);
  lastNoteFreq = m.freq;
  playNote(m.freq, m.cutoff, m.preset.oscType, null);
  spawnWave(e.clientX, e.clientY, m.brightness, m.preset);
  lastSpawnTime = performance.now();
});

canvas.addEventListener("pointermove", (e) => {
  if (!isPointerDown) return;
  const m = mapPoint(e.clientX, e.clientY);
  const now = performance.now();
  if (audioCtx && filterNode && !isMuted) {
    filterNode.frequency.setTargetAtTime(m.cutoff, audioCtx.currentTime, 0.08);
  }
  if (m.freq !== lastNoteFreq) {
    lastNoteFreq = m.freq;
    playNote(m.freq, m.cutoff, m.preset.oscType, null);
  }
  if (now - lastSpawnTime > 125) {
    spawnWave(e.clientX, e.clientY, m.brightness, m.preset);
    lastSpawnTime = now;
  }
});

const endPointer = (e) => {
  if (!isPointerDown) return;
  isPointerDown = false;
  lastNoteFreq = null;
  if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  if (activeVoice) {
    releaseVoice(activeVoice, 1.1);
    activeVoice = null;
  }
};

canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
