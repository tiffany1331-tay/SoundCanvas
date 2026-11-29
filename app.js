const canvas = document.getElementById("soundCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const muteBtn = document.getElementById("muteBtn");
const clearBtn = document.getElementById("clearBtn");
const scaleSelect = document.getElementById("scaleSelect");
const styleSelect = document.getElementById("styleSelect");

const SCALES = {
  dPentatonic: [146.83, 164.81, 196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00],
  fLydian:     [174.61, 196.00, 220.00, 246.94, 261.63, 293.66, 349.23, 392.00, 440.00],
  cAmbient:    [130.81, 196.00, 261.63, 293.66, 392.00, 440.00, 523.25, 587.33],
  aMinorPent:  [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33],
  gAmbient9:   [196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00, 493.88],
  eDorian:     [164.81, 185.00, 196.00, 220.00, 246.94, 277.18, 329.63, 369.99, 392.00],
  bSusOpen:    [123.47, 185.00, 246.94, 277.18, 369.99, 493.88, 554.37, 739.99]
};

const WAVE_STYLES = {
  ripples:   { primary: [148, 197, 184], secondary: [122, 175, 178] },
  aurora:    { primary: [110, 214, 196], secondary: [164, 152, 224] },
  sunset:    { primary: [232, 164, 124], secondary: [216, 132, 148] },
  lotus:     { primary: [154, 176, 228], secondary: [196, 186, 232] },
  starlight: { primary: [228, 204, 142], secondary: [136, 198, 214] },
  ocean:     { primary: [96,  178, 204], secondary: [124, 212, 198] },
  raindrop:  { primary: [132, 186, 226], secondary: [198, 216, 232] },
  candle:    { primary: [236, 182, 112], secondary: [244, 218, 174] },
  bamboo:    { primary: [132, 198, 148], secondary: [102, 174, 142] },
  silk:      { primary: [188, 164, 224], secondary: [142, 184, 224] },
  moonlit:   { primary: [194, 208, 234], secondary: [228, 234, 244] },
  prism:     { primary: [146, 212, 194], secondary: [224, 158, 178], tertiary: [162, 178, 232] },
  pine:      { primary: [116, 174, 142], secondary: [152, 194, 168] },
  cloud:     { primary: [158, 178, 202], secondary: [194, 208, 224] },
  petal:     { primary: [226, 156, 176], secondary: [186, 166, 224] },
  harbor:    { primary: [108, 176, 186], secondary: [214, 192, 156] },
  velvet:    { primary: [194, 138, 174], secondary: [154, 142, 212] },
  dewdrop:   { primary: [134, 214, 206], secondary: [176, 228, 208] },
  dune:      { primary: [218, 184, 142], secondary: [204, 148, 126] },
  chime:     { primary: [224, 196, 134], secondary: [144, 194, 176] },
  horizon:   { primary: [146, 198, 218], secondary: [184, 176, 222] },
  cedar:     { primary: [198, 152, 122], secondary: [176, 134, 116] },
  glacier:   { primary: [148, 216, 234], secondary: [188, 224, 242] },
  lantern:   { primary: [236, 168, 118], secondary: [236, 204, 134] },
  pendulum:  { primary: [156, 198, 182], secondary: [192, 204, 216] }
};

let audioCtx = null;
let masterGain = null;
let filterNode = null;
let delayNode = null;
let isAudioStarted = false;
let isMuted = false;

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
  filterNode.frequency.setValueAtTime(850, audioCtx.currentTime);
  filterNode.Q.setValueAtTime(1.2, audioCtx.currentTime);

  delayNode = audioCtx.createDelay(1.0);
  delayNode.delayTime.setValueAtTime(0.34, audioCtx.currentTime);

  const feedbackGain = audioCtx.createGain();
  feedbackGain.gain.setValueAtTime(0.28, audioCtx.currentTime);

  const wetGain = audioCtx.createGain();
  wetGain.gain.setValueAtTime(0.25, audioCtx.currentTime);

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

function getFreqFromPointer(x, y) {
  const { width, height } = getViewportSize();
  const scale = SCALES[scaleSelect.value] || SCALES.dPentatonic;

  const clampedX = Math.max(0, Math.min(width, x));
  const clampedY = Math.max(0, Math.min(height, y));

  const ratioX = width > 0 ? clampedX / width : 0;
  const noteIndex = Math.min(scale.length - 1, Math.floor(ratioX * scale.length));
  const freq = scale[noteIndex];

  const brightness = 1 - clampedY / Math.max(1, height);
  const cutoff = 420 + brightness * 950;

  return { freq, cutoff, brightness };
}

function triggerCalmNote(freq, cutoff) {
  if (!isAudioStarted || !audioCtx || isMuted) return;
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;

  if (activeVoice) {
    releaseVoice(activeVoice, 0.25);
    activeVoice = null;
  }

  filterNode.frequency.cancelScheduledValues(now);
  filterNode.frequency.setTargetAtTime(cutoff, now, 0.08);

  const voiceGain = audioCtx.createGain();
  voiceGain.gain.setValueAtTime(0.0001, now);
  voiceGain.gain.linearRampToValueAtTime(0.18, now + 0.16);

  const oscMain = audioCtx.createOscillator();
  oscMain.type = "triangle";
  oscMain.frequency.setValueAtTime(freq, now);

  const oscSub = audioCtx.createOscillator();
  oscSub.type = "sine";
  oscSub.frequency.setValueAtTime(freq * 0.5, now);

  const subGain = audioCtx.createGain();
  subGain.gain.setValueAtTime(0.35, now);

  oscMain.connect(voiceGain);
  oscSub.connect(subGain);
  subGain.connect(voiceGain);
  voiceGain.connect(filterNode);

  oscMain.start(now);
  oscSub.start(now);

  activeVoice = { oscMain, oscSub, voiceGain };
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
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
}

function spawnWaveElement(x, y, brightness) {
  const style = styleSelect.value || "ripples";
  const theme = WAVE_STYLES[style] || WAVE_STYLES.ripples;

  elements.push({
    style,
    theme,
    x,
    y,
    brightness,
    radius: 10,
    maxRadius: 145,
    amp: 14 + brightness * 22,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.54
  });
}

function drawWaveCurve(x, y, span, step, amp, freqMult, timeSec, phase, shapeMode) {
  ctx.beginPath();
  for (let dx = -span; dx <= span; dx += step) {
    const t = dx / Math.max(1, span);
    const env = shapeMode === "cos" ? Math.cos(t * Math.PI * 0.5) : Math.max(0, 1 - t * t);
    const wy = y + Math.sin(dx * freqMult + timeSec * 1.8 + phase) * amp * env;
    if (dx === -span) ctx.moveTo(x + dx, wy);
    else ctx.lineTo(x + dx, wy);
  }
}

function drawElement(el, timeSec) {
  const { style, theme, x, y, radius, amp, phase, alpha } = el;

  switch (style) {
    case "ripples": {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (radius > 26) {
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.65, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(theme.secondary, alpha * 0.65);
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      break;
    }

    case "aurora": {
      const span = Math.min(250, radius * 1.85);
      drawWaveCurve(x, y, span, 8, amp, 0.04, timeSec, phase, "parabola");
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.1;
      ctx.stroke();

      drawWaveCurve(x, y + 9, span * 0.82, 10, amp * 0.72, 0.035, -timeSec * 0.8, phase, "parabola");
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.75);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }

    case "sunset": {
      ctx.beginPath();
      ctx.arc(x, y + 22, radius, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.0;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y + 30, radius * 0.75, Math.PI * 1.18, Math.PI * 1.82);
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.75);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }

    case "lotus": {
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        const r = radius * 0.75 * (1 + 0.16 * Math.cos(angle * 8 + timeSec * 1.5));
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    }

    case "starlight": {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + timeSec * 0.35 + phase;
        pts.push({ px: x + Math.cos(a) * radius * 0.65, py: y + Math.sin(a) * radius * 0.65 });
      }
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.px, pt.py) : ctx.lineTo(pt.px, pt.py)));
      ctx.closePath();
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.55);
      ctx.lineWidth = 1.1;
      ctx.stroke();

      pts.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = rgba(theme.primary, alpha);
        ctx.fill();
      });
      break;
    }

    case "ocean": {
      drawWaveCurve(x, y, Math.min(290, radius * 2.1), 10, amp * 0.85, 0.025, timeSec, phase, "cos");
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.0;
      ctx.stroke();
      break;
    }

    case "raindrop": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.85, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, Math.max(2, radius * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = rgba(theme.secondary, alpha * 0.7);
      ctx.fill();
      break;
    }

    case "candle": {
      const pulse = 1 + 0.12 * Math.sin(timeSec * 2.4 + phase);
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.55 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = rgba(theme.secondary, alpha * 0.55);
      ctx.fill();
      break;
    }

    case "bamboo": {
      const barH = radius * 0.9;
      [-24, 0, 24].forEach((offsetX, idx) => {
        const h = barH * (0.75 + 0.25 * Math.sin(timeSec * 2 + idx + phase));
        ctx.beginPath();
        ctx.moveTo(x + offsetX, y - h * 0.5);
        ctx.lineTo(x + offsetX, y + h * 0.5);
        ctx.strokeStyle = rgba(idx % 2 === 0 ? theme.primary : theme.secondary, alpha);
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.stroke();
      });
      break;
    }

    case "silk": {
      const span = Math.min(220, radius * 1.6);
      ctx.beginPath();
      for (let i = -span; i <= span; i += 10) {
        const wave = Math.sin(i * 0.04 + timeSec * 1.7 + phase) * 14;
        const px = x + i * 0.85;
        const py = y + i * 0.35 + wave;
        if (i === -span) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      break;
    }

    case "moonlit": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.9, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.primary, alpha * 0.85);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.45, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.6);
      ctx.lineWidth = 1.0;
      ctx.stroke();
      break;
    }

    case "prism": {
      const rings = [
        { r: radius * 0.95, col: theme.primary, a: alpha },
        { r: radius * 0.68, col: theme.secondary, a: alpha * 0.8 },
        { r: radius * 0.42, col: theme.tertiary || theme.primary, a: alpha * 0.65 }
      ];
      rings.forEach((ring) => {
        ctx.beginPath();
        ctx.arc(x, y, ring.r, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(ring.col, ring.a);
        ctx.lineWidth = 1.3;
        ctx.stroke();
      });
      break;
    }

    case "pine": {
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        ctx.arc(x, y + layer * 10, radius * (0.85 - layer * 0.18), Math.PI * 1.2, Math.PI * 1.8);
        ctx.strokeStyle = rgba(layer % 2 === 0 ? theme.primary : theme.secondary, alpha * (1 - layer * 0.2));
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      break;
    }

    case "cloud": {
      const span = Math.min(240, radius * 1.7);
      drawWaveCurve(x, y - 8, span, 12, 8, 0.03, timeSec * 0.7, phase, "cos");
      ctx.strokeStyle = rgba(theme.primary, alpha * 0.85);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      drawWaveCurve(x, y + 10, span * 0.8, 12, 7, 0.035, -timeSec * 0.6, phase, "cos");
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.7);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    }

    case "petal": {
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const frac = i / 48;
        const angle = frac * Math.PI * 2.5 + timeSec;
        const r = radius * 0.8 * frac;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    }

    case "harbor": {
      drawWaveCurve(x, y, Math.min(270, radius * 2.0), 10, amp * 0.6, 0.022, timeSec * 0.85, phase, "cos");
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.0;
      ctx.stroke();

      drawWaveCurve(x, y + 12, Math.min(220, radius * 1.6), 12, amp * 0.4, 0.028, timeSec * 1.1, phase, "cos");
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.7);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      break;
    }

    case "velvet": {
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.9, radius * 0.55, 0.25, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.65, radius * 0.4, -0.25, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.75);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      break;
    }

    case "dewdrop": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.85, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.5);
      ctx.lineWidth = 0.9;
      ctx.stroke();
      break;
    }

    case "dune": {
      drawWaveCurve(x, y, Math.min(280, radius * 2.0), 10, amp * 0.7, 0.018, timeSec * 0.6, phase, "cos");
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      break;
    }

    case "chime": {
      const d = radius * 0.75;
      ctx.beginPath();
      ctx.moveTo(x, y - d);
      ctx.lineTo(x + d, y);
      ctx.lineTo(x, y + d);
      ctx.lineTo(x - d, y);
      ctx.closePath();
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    }

    case "horizon": {
      const span = Math.min(260, radius * 1.9);
      ctx.beginPath();
      ctx.moveTo(x - span, y);
      ctx.lineTo(x + span, y);
      ctx.strokeStyle = rgba(theme.primary, alpha * 0.75);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawWaveCurve(x, y, span * 0.75, 10, 9, 0.035, timeSec, phase, "parabola");
      ctx.strokeStyle = rgba(theme.secondary, alpha);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }

    case "cedar": {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.75, Math.PI * 0.15, Math.PI * 0.85);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.0;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, radius * 0.52, Math.PI * 1.15, Math.PI * 1.85);
      ctx.strokeStyle = rgba(theme.secondary, alpha * 0.75);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }

    case "glacier": {
      drawWaveCurve(x, y, Math.min(240, radius * 1.75), 8, amp * 0.65, 0.045, timeSec * 1.1, phase, "parabola");
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      break;
    }

    case "lantern": {
      const driftY = y - radius * 0.35;
      ctx.beginPath();
      ctx.arc(x, driftY, radius * 0.45, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, driftY, radius * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = rgba(theme.secondary, alpha * 0.65);
      ctx.fill();
      break;
    }

    case "pendulum":
    default: {
      const sweep = Math.sin(timeSec * 1.4 + phase) * 0.65;
      ctx.beginPath();
      ctx.arc(x, y - 24, radius * 0.85, Math.PI * 0.5 + sweep - 0.35, Math.PI * 0.5 + sweep + 0.35);
      ctx.strokeStyle = rgba(theme.primary, alpha);
      ctx.lineWidth = 2.0;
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

  const { freq, cutoff, brightness } = getFreqFromPointer(event.clientX, event.clientY);
  lastNoteFreq = freq;
  triggerCalmNote(freq, cutoff);
  spawnWaveElement(event.clientX, event.clientY, brightness);
  lastSpawnTime = performance.now();
}

function handlePointerMove(event) {
  if (!isPointerDown) return;

  const { freq, cutoff, brightness } = getFreqFromPointer(event.clientX, event.clientY);
  const now = performance.now();

  if (audioCtx && filterNode && !isMuted) {
    filterNode.frequency.setTargetAtTime(cutoff, audioCtx.currentTime, 0.08);
  }

  if (freq !== lastNoteFreq) {
    lastNoteFreq = freq;
    triggerCalmNote(freq, cutoff);
  }

  if (now - lastSpawnTime > 130) {
    spawnWaveElement(event.clientX, event.clientY, brightness);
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

function renderFrame(nowMs) {
  const { width, height } = getViewportSize();
  const timeSec = (nowMs || 0) * 0.001;
  ctx.clearRect(0, 0, width, height);

  for (let i = elements.length - 1; i >= 0; i--) {
    const el = elements[i];
    el.radius += 1.05;
    el.alpha *= 0.973;

    if (el.alpha <= 0.015 || el.radius >= el.maxRadius) {
      elements.splice(i, 1);
      continue;
    }

    drawElement(el, timeSec);
  }

  requestAnimationFrame(renderFrame);
}

startBtn.addEventListener("click", initAudio);

muteBtn.addEventListener("click", () => {
  setMuted(!isMuted);
});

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
